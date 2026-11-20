import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";
import { getMarket } from "@/lib/market";
import { createNiftipayFiatOrder, niftipayConfigured } from "@/lib/niftipay";

export const runtime = "nodejs";
export const maxDuration = 30;

// POST /api/checkout - proxies to the CRM's /api/store/checkout, which
// places a real order in the same database the CRM dashboard reads from.
// Body must match peptides-crm-app's CheckoutInput shape (lib/order-engine.ts):
// { items: [{slug, quantity}], paymentMethod, paymentMemo, billing: {...}, customerNote? }
export async function POST(req: Request) {
  const market = getMarket();
  const requestHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").split(":")[0].toLowerCase();
  // Niftipay card checkout is used only on non-US hosted markets (AU/UK/EU).
  // US uses P2P (Cash App / Venmo / Zelle) — market.paymentProvider is not
  // reliable here because it reflects infrastructure config, not checkout policy.
  const isNiftipayMarket = requestHost.endsWith("evlvpeptides.com.au")
    || requestHost.endsWith("evlvpeptides.co.uk")
    || requestHost.endsWith("evlvpeptides.eu");
  if (!crmConfigured()) {
    return NextResponse.json({ error: "Checkout isn't connected to the CRM yet." }, { status: 503 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const paymentMethod = typeof body.paymentMethod === "string" ? body.paymentMethod : "";
  const p2pMethods = ["cashapp", "venmo", "zelle"];
  if (isNiftipayMarket && paymentMethod !== "niftipay") {
    return NextResponse.json({ error: "This market only supports secure card payment through Niftipay." }, { status: 400 });
  }
  if (!isNiftipayMarket && paymentMethod !== "niftipay" && !p2pMethods.includes(paymentMethod)) {
    return NextResponse.json({ error: "Choose a payment method to continue." }, { status: 400 });
  }
  if (paymentMethod === "niftipay" && !niftipayConfigured()) {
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
  const automaticPreview = await crmFetch("/api/store/coupons/validate", { items, customerEmail, wholesaleCheckout });
  const automaticData = automaticPreview.ok ? automaticPreview.data as Record<string, unknown> : {};
  const automaticPromoId = typeof automaticData.automaticPromotion === "string" ? automaticData.automaticPromotion : null;
  const automaticPromotion = automaticPromoId === "GLP_PAIR_OCT_2026" || automaticPromoId === "RESEARCH_SET_OCT_2026" || automaticPromoId === "HALLOWEEN_BOGO_2026";
  // Black Friday extra 50%: the only code kept on top of BOGO, and only when
  // the CRM confirms it applies to this cart (auto mode needs no code).
  let extraHalfPreview: Awaited<ReturnType<typeof crmFetch>> | null = null;
  if (automaticPromoId === "HALLOWEEN_BOGO_2026" && automaticData.extraHalfMode === "code" && discountCode?.trim()) {
    const withCode = await crmFetch("/api/store/coupons/validate", { items, code: discountCode.trim(), customerEmail, wholesaleCheckout });
    if (withCode.ok && (withCode.data as Record<string, unknown>).extraHalfApplied === true) extraHalfPreview = withCode;
  }
  const extraHalfCode = extraHalfPreview ? discountCode?.trim() : undefined;
  const checkoutBody = automaticPromotion
    ? { ...body, couponCode: extraHalfCode, discountCode: extraHalfCode, discountCodes: extraHalfCode ? [extraHalfCode] : undefined, affiliateRef: undefined }
    : body;

  // Fail closed above the tier ceiling. GLP is hard-limited to 35%; Research
  // Set and wholesale coupons respect the CRM's own maximumDiscountPercent.
  const preview = extraHalfPreview
    ? extraHalfPreview
    : automaticPromotion
    ? automaticPreview
    : await crmFetch("/api/store/coupons/validate", { items, code: discountCode, customerEmail });
  if (preview.ok) {
    const result = preview.data as Record<string, unknown>;
    const subtotalCents = typeof result.subtotalCents === "number" ? result.subtotalCents : 0;
    const discountCents = typeof result.discountCents === "number" ? result.discountCents : 0;
    const maxPct = result.automaticPromotion === "HALLOWEEN_BOGO_2026" ? (result.extraHalfApplied === true ? 75 : 50)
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
  const { ok, status, data } = await crmFetch("/api/store/checkout", { ...checkoutBody, ipAddress, userAgent });
  if (!ok) return NextResponse.json(data, { status });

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
  const billing = body.billing && typeof body.billing === "object" ? body.billing as Record<string, unknown> : {};
  if (!reference || totalCents <= 0) {
    return NextResponse.json({ error: "The order was created without a valid reference or authoritative total. Payment was not started." }, { status: 502 });
  }
  try {
    const payment = await createNiftipayFiatOrder({
      amountCents: totalCents,
      reference: `EVLV-${market.id}-${reference}`.slice(0, 80),
      description: `EVLV ${market.countryName} order ${reference}`,
      currency: market.currency,
      email: String(billing.email ?? body.customerEmail ?? ""),
      firstName: String(billing.firstName ?? ""),
      lastName: String(billing.lastName ?? ""),
      phone: String(billing.phone ?? ""),
      country: String(billing.country ?? market.country),
    });
    return NextResponse.json({ ...order, paymentProvider: "niftipay", ...payment });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Niftipay could not start payment.";
    console.error("[checkout] Niftipay payment creation failed", { reference, message });
    return NextResponse.json({ error: message, orderReference: reference }, { status: 502 });
  }
}
