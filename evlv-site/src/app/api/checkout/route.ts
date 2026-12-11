import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";
import { getMarket } from "@/lib/market";
import { createAllscaleCheckoutIntent, allscaleConfigured } from "@/lib/allscale";
import { Resend } from "resend";

export const runtime = "nodejs";
export const maxDuration = 30;

function text(value: unknown): string {
  return String(value ?? "").replace(/[&<>\"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[character] ?? character);
}

// Independent of the CRM: when it is unavailable, this puts an actionable
// recovery record in the operations inbox. It is never described as paid.
async function alertCheckoutFailure(input: { attemptId: string; stage: "crm" | "payment"; message: string; body: Record<string, unknown>; host: string; status?: number }) {
  // An optional independent incident endpoint (for example a queue/automation
  // owned outside this VPS) receives the structured version too. Its failure
  // does not prevent the email record below from being attempted.
  const incidentEndpoint = process.env.CHECKOUT_FAILSAFE_WEBHOOK_URL;
  let webhookRecorded = false;
  if (incidentEndpoint) {
    try {
      const response = await fetch(incidentEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.CHECKOUT_FAILSAFE_WEBHOOK_SECRET ? { Authorization: `Bearer ${process.env.CHECKOUT_FAILSAFE_WEBHOOK_SECRET}` } : {}),
        },
        body: JSON.stringify({ type: "checkout_failure", occurredAt: new Date().toISOString(), ...input }),
      });
      webhookRecorded = response.ok;
      if (!response.ok) console.error("[checkout-failsafe] incident endpoint rejected capture", { attemptId: input.attemptId, status: response.status });
    } catch (error) {
      console.error("[checkout-failsafe] incident endpoint failed", { attemptId: input.attemptId, error: error instanceof Error ? error.message : String(error) });
    }
  }
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CHECKOUT_FAILURE_ALERT_TO || "office@evlvpeptides.com";
  if (!apiKey) {
    console.error("[checkout-failsafe] RESEND_API_KEY is not configured", { attemptId: input.attemptId, stage: input.stage });
    return webhookRecorded;
  }
  const billing = input.body.billing && typeof input.body.billing === "object" ? input.body.billing as Record<string, unknown> : {};
  const items = Array.isArray(input.body.items) ? input.body.items as Array<Record<string, unknown>> : [];
  const itemSummary = items.map((item) => `${text(item.slug)} × ${text(item.quantity)}`).join("<br />") || "No cart lines received";
  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "EVLV Checkout <orders@evlvpeptides.com>",
      to: [to],
      replyTo: typeof billing.email === "string" ? billing.email : undefined,
      subject: `ACTION REQUIRED: checkout ${input.stage} failure (${input.attemptId.slice(0, 8)})`,
      html: `<h2>Checkout recovery record</h2><p><strong>This is not a completed or paid order.</strong> The storefront could not confirm the checkout and has preserved the customer cart locally.</p><p><strong>Attempt:</strong> ${text(input.attemptId)}<br /><strong>Stage:</strong> ${text(input.stage)}<br /><strong>Store:</strong> ${text(input.host)}<br /><strong>Upstream status:</strong> ${text(input.status ?? "network failure")}<br /><strong>Reason:</strong> ${text(input.message)}</p><h3>Customer</h3><p>${text(`${billing.firstName ?? ""} ${billing.lastName ?? ""}`.trim() || "Unknown")}<br />${text(billing.email)}<br />${text(billing.phone)}</p><h3>Cart</h3><p>${itemSummary}</p><p><strong>Payment method:</strong> ${text(input.body.paymentMethod)}<br /><strong>Currency:</strong> ${text(input.body.storeCurrency ?? "USD")}</p>`,
    });
    if (error) {
      console.error("[checkout-failsafe] alert delivery failed", { attemptId: input.attemptId, error: error.message });
      return webhookRecorded;
    }
    return true;
  } catch (error) {
    console.error("[checkout-failsafe] alert delivery threw", { attemptId: input.attemptId, error: error instanceof Error ? error.message : String(error) });
    return webhookRecorded;
  }
}

// POST /api/checkout - proxies to the CRM's /api/store/checkout, which
// places a real order in the same database the CRM dashboard reads from.
// Body must match peptides-crm-app's CheckoutInput shape (lib/order-engine.ts):
// { items: [{slug, quantity}], paymentMethod, paymentMemo, billing: {...}, customerNote? }
export async function POST(req: Request) {
  const market = getMarket();
  const requestHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").split(":")[0].toLowerCase();
  // AllScale card-to-crypto checkout is used only on non-US hosted markets
  // (AU/UK/EU) — dropped in to replace Niftipay, which stopped processing
  // this niche. US uses P2P (Cash App / Venmo / Zelle) — market.paymentProvider
  // is not reliable here because it reflects infrastructure config, not
  // checkout policy.
  if (!crmConfigured()) {
    return NextResponse.json({ error: "Checkout isn't connected to the CRM yet." }, { status: 503 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const checkoutAttemptId = typeof body.checkoutAttemptId === "string" && /^[a-zA-Z0-9_-]{16,128}$/.test(body.checkoutAttemptId)
    ? body.checkoutAttemptId
    : crypto.randomUUID();
  const billing = body.billing && typeof body.billing === "object" ? body.billing as Record<string, unknown> : {};
  // Canada lives on the .com storefront, so hostname alone cannot decide the
  // currency. Require both the selected CAD market and a Canadian delivery
  // address before opening a Canadian card checkout.
  const canadaCheckout = body.storeCurrency === "CAD" && billing.country === "CA";
  const checkoutMarket = canadaCheckout
    ? { id: "CA", currency: "CAD", countryName: "Canada", siteUrl: "https://www.evlvpeptides.com" }
    : market;
  const isAllscaleMarket = requestHost.endsWith("evlvpeptides.com.au")
    || requestHost.endsWith("evlvpeptides.co.uk")
    || requestHost.endsWith("evlvpeptides.eu")
    || canadaCheckout;
  const paymentMethod = typeof body.paymentMethod === "string" ? body.paymentMethod : "";
  const p2pMethods = ["cashapp", "venmo", "zelle"];
  if (isAllscaleMarket && paymentMethod !== "allscale") {
    return NextResponse.json({ error: "This market only supports secure card payment through AllScale." }, { status: 400 });
  }
  if (!isAllscaleMarket && paymentMethod !== "allscale" && !p2pMethods.includes(paymentMethod)) {
    return NextResponse.json({ error: "Choose a payment method to continue." }, { status: 400 });
  }
  if (paymentMethod === "allscale" && !allscaleConfigured()) {
    return NextResponse.json({ error: "Secure card checkout is not configured yet." }, { status: 503 });
  }
  const items = Array.isArray(body.items) ? body.items : [];
  const discountCode = typeof body.discountCode === "string" ? body.discountCode : undefined;
  const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail : undefined;
  const wholesaleCheckout = body.wholesaleCheckout === true;

  // Resolve automatic non-stackable promotions without any customer/code inputs
  // first. A qualifying automatic event owns the discount slot for this order;
  // coupon and affiliate discount fields are stripped before the authoritative
  // checkout call so the event cannot stack with another percentage reduction.
  // Santa's gift drop claim: the CRM prices its BAC vial at $0 (santa-gift.ts).
  const santaGiftToken = typeof body.santaGiftToken === "string" ? body.santaGiftToken : undefined;
  const automaticPreview = await crmFetch("/api/store/coupons/validate", { items, customerEmail, wholesaleCheckout, santaGiftToken, storeCurrency: canadaCheckout ? "CAD" : undefined });
  const automaticData = automaticPreview.ok ? automaticPreview.data as Record<string, unknown> : {};
  const automaticPromoId = typeof automaticData.automaticPromotion === "string" ? automaticData.automaticPromotion : null;
  const automaticPromotion = automaticPromoId === "GLP_PAIR_OCT_2026" || automaticPromoId === "RESEARCH_SET_OCT_2026" || automaticPromoId === "HALLOWEEN_BOGO_2026" || automaticPromoId === "BF_KIT_TIERS_2026" || automaticPromoId === "AU_BF40_2026";
  const checkoutBody = automaticPromotion
    ? { ...body, couponCode: undefined, discountCode: undefined, affiliateRef: undefined }
    : body;

  // Fail closed above the tier ceiling. GLP is hard-limited to 35%; Research
  // Set and wholesale coupons respect the CRM's own maximumDiscountPercent.
  const preview = automaticPromotion
    ? automaticPreview
    : await crmFetch("/api/store/coupons/validate", { items, code: discountCode, customerEmail, santaGiftToken, storeCurrency: canadaCheckout ? "CAD" : undefined });
  if (preview.ok) {
    const result = preview.data as Record<string, unknown>;
    const subtotalCents = typeof result.subtotalCents === "number" ? result.subtotalCents : 0;
    const discountCents = typeof result.discountCents === "number" ? result.discountCents : 0;
    const maxPct = result.automaticPromotion === "HALLOWEEN_BOGO_2026" ? 50
      : result.automaticPromotion === "BF_KIT_TIERS_2026" ? 40
      : result.automaticPromotion === "GLP_PAIR_OCT_2026" ? 35
      : result.automaticPromotion === "RESEARCH_SET_OCT_2026" ? 30
      : result.maximumDiscountPercent === 40 ? 40 : 30;
    if (subtotalCents > 0 && discountCents > Math.floor(subtotalCents * (maxPct / 100))) {
      return NextResponse.json({ error: `This promotion exceeds EVLV's ${maxPct}% maximum discount and cannot be applied.` }, { status: 422 });
    }
  }
  // The CRM sits behind this server, so it can only ever see this
  // server's own IP unless we forward the real one -- used for fraud
  // review (see Order.ipAddress in the CRM), not for anything that blocks
  // checkout.
  const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || undefined;
  const userAgent = req.headers.get("user-agent") || undefined;
  // The CRM pixel's first-party visitor cookie: lets CRM Analytics credit
  // this order to the visit and campaign that brought the buyer. The CRM
  // ignores the field if it doesn't know it, so this is safe on any version.
  const rawVisitorId = req.headers.get("cookie")?.match(/(?:^|;\s*)_cc_vid=([^;]*)/)?.[1];
  const visitorId = rawVisitorId && /^[A-Za-z0-9-]{8,64}$/.test(rawVisitorId) ? rawVisitorId : undefined;
  const { ok, status, data } = await crmFetch("/api/store/checkout", { ...checkoutBody, checkoutAttemptId, storeCurrency: canadaCheckout ? "CAD" : undefined, ipAddress, userAgent, visitorId });
  if (!ok) {
    const message = typeof (data as Record<string, unknown>)?.error === "string" ? (data as Record<string, unknown>).error as string : "CRM could not confirm the order";
    const recoveryRecorded = status >= 500
      ? await alertCheckoutFailure({ attemptId: checkoutAttemptId, stage: "crm", message, body, host: requestHost, status })
      : false;
    return NextResponse.json({ ...(data as Record<string, unknown>), checkoutAttemptId, recoveryRecorded }, { status });
  }

  const order = data && typeof data === "object" ? data as Record<string, unknown> : {};
  if (p2pMethods.includes(paymentMethod)) return NextResponse.json(order);
  const reference = String(order.number ?? order.id ?? "");
  const grossCents = typeof order.grossCents === "number" ? order.grossCents : 0;
  const shippingCents = typeof order.shippingCents === "number" ? order.shippingCents : 0;
  const decimalTotal = typeof order.total === "string" || typeof order.total === "number"
    ? Number(order.total)
    : Number.NaN;
  const totalCents = typeof order.totalCents === "number"
    ? order.totalCents
    : grossCents > 0
      ? grossCents + shippingCents
      : Number.isFinite(decimalTotal) ? Math.round(decimalTotal * 100) : 0;
  if (!reference || totalCents <= 0) {
    const recoveryRecorded = await alertCheckoutFailure({ attemptId: checkoutAttemptId, stage: "payment", message: "Order response did not contain a valid reference or total", body, host: requestHost, status: 502 });
    return NextResponse.json({ error: "The order was created without a valid reference or authoritative total. Payment was not started.", checkoutAttemptId, recoveryRecorded }, { status: 502 });
  }
  try {
    const firstName = String(billing.firstName ?? "");
    const lastName = String(billing.lastName ?? "");
    const intent = await createAllscaleCheckoutIntent({
      amountCents: totalCents,
      currency: checkoutMarket.currency,
      orderId: `EVLV-${checkoutMarket.id}-${reference}`.slice(0, 80),
      orderDescription: `EVLV ${checkoutMarket.countryName} order ${reference}`,
      userId: String(billing.email ?? body.customerEmail ?? ""),
      userName: [firstName, lastName].filter(Boolean).join(" ") || undefined,
      redirectUrl: `${checkoutMarket.siteUrl}/payment-return?gateway=allscale`,
    });
    return NextResponse.json({
      ...order,
      paymentProvider: "allscale",
      payUrl: intent.checkoutUrl,
      orderId: intent.intentId,
      orderKey: intent.intentId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AllScale could not start payment.";
    console.error("[checkout] AllScale payment creation failed", { reference, message });
    const recoveryRecorded = await alertCheckoutFailure({ attemptId: checkoutAttemptId, stage: "payment", message, body, host: requestHost, status: 502 });
    return NextResponse.json({ error: message, orderReference: reference, checkoutAttemptId, recoveryRecorded }, { status: 502 });
  }
}
