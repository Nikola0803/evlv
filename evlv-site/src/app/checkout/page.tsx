"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_COST, ShippingProgressBar } from "@/components/layout/CartUpsellOffers";
import { getStoredToken, getStoredUser } from "@/lib/auth";
import { PAYMENT_GATEWAYS, type PaymentGatewayId } from "@/lib/payment-config";
import { getStoredCouponCode, setStoredCouponCode } from "@/lib/referral";
import { useCouponValidation } from "@/lib/use-coupon-validation";
import { trackEvent } from "@/lib/pixel";
import { identifyOmnisendContact, trackOmnisendStartedCheckout } from "@/lib/omnisend";
import { getProductImage } from "@/lib/product-images";
import { formatAttributionNote, getStoredAttribution } from "@/lib/campaign-attribution";
import { SantaGiftCard } from "@/components/promotion/SantaGift";
import { activeSantaClaim, SANTA_CHECKOUT_GRACE_MS, SANTA_PACK_LABEL, writeSantaState } from "@/lib/santa-gift";
import { currentDealKind, dealCopy } from "@/lib/promo-offer";
import { CheckoutCardIcons } from "@/components/ui/PaymentIcons";
import { getProductBySlug } from "@/lib/products";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY","DC",
];

const CA_PROVINCES = ["AB","BC","MB","NB","NL","NS","NT","NU","ON","PE","QC","SK","YT"];
const AU_STATES = ["ACT","NSW","NT","QLD","SA","TAS","VIC","WA"];
type CheckoutGatewayId = PaymentGatewayId | "allscale";
type CheckoutDrop = { today?: { name: string; percentOff: number; endsAt: string } | null; endDate?: string; live?: boolean };

const MEMO_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function generateMemo() {
  let code = "";
  for (let i = 0; i < 4; i++) code += MEMO_CHARS[Math.floor(Math.random() * MEMO_CHARS.length)];
  return code;
}

export default function CheckoutPage() {
  const { lines, subtotal, clearCart, removeLine, setLineQty, openCart } = useCart();
  const { formatPrice, currency } = useCurrency();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address1, setAddress1] = useState("");
  const [city, setCity] = useState("");
  const [isAu, setIsAu] = useState(false);
  const isCanada = currency === "CAD";
  const cardOnlyMarket = isAu || isCanada;
  // A single uninterrupted checkout is easier to complete on every market.
  // Card processing still occurs on the configured hosted payment page.
  const singleStepCheckout = true;
  const [country, setCountry] = useState<"US" | "CA" | "AU">("US");
  const [stateCode, setStateCode] = useState("");
  const [zip, setZip] = useState("");
  const [smsConsent, setSmsConsent] = useState(false);
  const [ruoAttestation, setRuoAttestation] = useState(false);
  const [couponCode, setCouponCode] = useState(() => getStoredCouponCode());

  const [selectedGateway, setSelectedGateway] = useState<CheckoutGatewayId | null>("cashapp");
  const [memo] = useState(() => generateMemo());
  const [placing, setPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [freeRewardSlug, setFreeRewardSlug] = useState("");
  const [availableCreditCents, setAvailableCreditCents] = useState(0);
  const [applyStoreCredit, setApplyStoreCredit] = useState(false);
  const [activeDrop, setActiveDrop] = useState<CheckoutDrop | null>(null);
  const checkoutTracked = useRef(false);
  // One key is reused for retries of the same submission. The CRM stores it
  // uniquely, so a timeout after a successful write can never create a
  // second order when the customer clicks again.
  const checkoutAttemptId = useRef("");

  const cartItemsForCoupon = lines.map((l) => ({ slug: l.product.slug, quantity: l.qty }));
  const wholesaleCheckout = lines.some((line) => line.packLabel === "Wholesale · 10-vial case");
  const storedUserEmail = getStoredUser()?.email;
  const couponCustomerEmail = storedUserEmail || email.trim() || undefined;
  const coupon = useCouponValidation(couponCode, cartItemsForCoupon, couponCustomerEmail, wholesaleCheckout, currency === "CAD" ? "CAD" : undefined);
  const automaticJoin25 = coupon.valid && coupon.automaticPromotion === "JOIN25_FIRST_ORDER";
  const automaticHalloween = coupon.valid && coupon.automaticPromotion === "HALLOWEEN_BOGO_2026";
  // Same CRM promotion id for both deals; dealKind says which rule was applied.
  const deal = dealCopy(coupon.dealKind ?? currentDealKind() ?? "bogo");
  const kitTier = coupon.kitTier && coupon.kitTier.kits > 0 ? coupon.kitTier : null;
  const automaticGlpPromotion = coupon.valid && coupon.automaticPromotion === "GLP_PAIR_OCT_2026";
  const automaticResearchSet = coupon.valid && coupon.automaticPromotion === "RESEARCH_SET_OCT_2026";
  const exclusiveAutomaticPromotion = automaticJoin25 || automaticHalloween || automaticGlpPromotion || automaticResearchSet || Boolean(kitTier);
  const discount = coupon.valid ? coupon.discountUsd : 0;
  const displaySubtotal = coupon.automaticPromotion && coupon.subtotalUsd != null ? coupon.subtotalUsd : subtotal;
  const discountedSubtotal = Math.max(0, displaySubtotal - discount);
  const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  const total = discountedSubtotal + shipping;
  const freeRewardEligible = discountedSubtotal >= 500;
  const rewardChoices = ["bpc-157-10mg", "ghk-cu-50mg", "mots-c-10mg", "nad-500mg", "cjc-ipa-blend-10mg"]
    .map((slug) => getProductBySlug(slug)).filter((product): product is NonNullable<typeof product> => Boolean(product));
  const storeCredit = !isAu && !isCanada && currency === "USD" ? Math.min(total, availableCreditCents / 100) : 0;
  const subtotalAfterCredit = total - (applyStoreCredit ? storeCredit : 0);
  const p2pDiscount = selectedGateway && selectedGateway !== "allscale" ? Math.round(subtotalAfterCredit * 0.05 * 100) / 100 : 0;
  const payTotal = subtotalAfterCredit - p2pDiscount;
  const shippingComplete = Boolean(
    firstName.trim() && lastName.trim() && email.trim() && address1.trim() && city.trim() && stateCode && zip.trim()
  );

  useEffect(() => {
    const host = window.location.hostname.toLowerCase();
    const isAllscaleHost = host.endsWith("evlvpeptides.com.au") || host.endsWith("evlvpeptides.co.uk") || host.endsWith("evlvpeptides.eu");
    if (!isAllscaleHost) return;
    const timer = window.setTimeout(() => {
      setIsAu(true);
      setCountry(host.endsWith("evlvpeptides.com.au") ? "AU" : "US");
      setStateCode("");
      setSelectedGateway("allscale");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Canada stays on the .com storefront, but it is a distinct CAD/card
  // checkout. Keeping this tied to the selected currency prevents a Canadian
  // shopper from seeing a CAD total and then being offered US P2P rails.
  useEffect(() => {
    if (!isCanada) return;
    setCountry("CA");
    setStateCode("");
    setSelectedGateway("allscale");
  }, [isCanada]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token || isAu || isCanada || currency !== "USD") return;
    fetch("/api/account/credit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => { if (typeof data?.availableCents === "number") setAvailableCreditCents(data.availableCents); })
      .catch(() => undefined);
  }, [currency, isAu, isCanada]);

  useEffect(() => {
    const syncAppliedCoupon = (event: Event) => {
      const code = (event as CustomEvent<{ code?: string }>).detail?.code?.trim();
      if (code) setCouponCode(code);
    };
    window.addEventListener("evlv:coupon-applied", syncAppliedCoupon);
    return () => window.removeEventListener("evlv:coupon-applied", syncAppliedCoupon);
  }, []);

  useEffect(() => {
    if (checkoutTracked.current || lines.length === 0) return;
    checkoutTracked.current = true;
    trackEvent("begin_checkout", {
      currency,
      valueCents: Math.round(subtotal * 100),
      items: lines.map((line) => ({
        item_id: line.product.sku,
        item_name: line.product.name,
        item_category: line.product.category,
        quantity: line.qty,
        price: line.unitPrice,
      })),
    });
    trackOmnisendStartedCheckout(lines, subtotal, currency);
  }, [currency, lines, subtotal]);

  useEffect(() => {
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) return;
    const timer = window.setTimeout(() => {
      trackEvent("identify", { email: trimmed });
      identifyOmnisendContact(trimmed);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [email]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/christmas-drops")
      .then((res) => res.ok ? res.json() : null)
      .then((data: CheckoutDrop | null) => { if (!cancelled) setActiveDrop(data?.live ? data : null); })
      .catch(() => { if (!cancelled) setActiveDrop(null); });
    return () => { cancelled = true; };
  }, []);

  function handleContinueToPayment() {
    if (!shippingComplete) return;
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedGateway || !shippingComplete || !ruoAttestation || placing) return;
    setCheckoutError("");
    setPlacing(true);
    trackEvent("order_submit_attempt", {
      currency,
      valueCents: Math.round(total * 100),
      payment_method: selectedGateway,
    });

    const user = getStoredUser();
    const gatewayInfo = PAYMENT_GATEWAYS.find((g) => g.id === selectedGateway);
    const attribution = getStoredAttribution();
    if (!checkoutAttemptId.current) checkoutAttemptId.current = crypto.randomUUID();
    let orderId = "";
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ slug: l.product.slug, quantity: l.qty })),
          wholesaleCheckout,
          paymentMethod: selectedGateway,
          freeRewardSlug: freeRewardEligible ? freeRewardSlug || undefined : undefined,
          checkoutAttemptId: checkoutAttemptId.current,
          storeCurrency: isCanada ? "CAD" : undefined,
          applyStoreCredit: applyStoreCredit && storeCredit > 0,
          paymentMemo: memo,
          shippingCents: Math.round(shipping * 100),
          couponCode: exclusiveAutomaticPromotion ? undefined : couponCode.trim() || undefined,
          affiliateRef: exclusiveAutomaticPromotion ? undefined : couponCode.trim() || undefined,
          discountCode: exclusiveAutomaticPromotion ? undefined : couponCode.trim() || undefined,
          santaGiftToken: lines.some((l) => l.packLabel === SANTA_PACK_LABEL)
            ? activeSantaClaim(Date.now(), SANTA_CHECKOUT_GRACE_MS)?.token
            : undefined,
          customerNote: [
            `RUO attestation: purchaser confirmed laboratory/research use only at ${new Date().toISOString()}.`,
            selectedGateway === "allscale" ? `${isCanada ? "Canada (CAD)" : isAu ? "AU" : "US"} card payment initiated through AllScale.` : `P2P payment discount (5%): customer pays ${payTotal.toFixed(2)} via ${selectedGateway} (original total: ${total.toFixed(2)}).`,
            formatAttributionNote(attribution),
          ]
            .filter(Boolean)
            .join(" | "),
          ruoAttested: true,
          ruoAttestedAt: new Date().toISOString(),
          customerId: user && user.user_id !== "local" ? user.user_id : undefined,
          token: getStoredToken() || undefined,
          customerEmail: email.trim(),
          billing: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address1: address1.trim(),
            city: city.trim(),
            state: stateCode,
            zip: zip.trim(),
            country,
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { number?: string; id?: string; payUrl?: string; error?: string; message?: string; code?: string; recoveryRecorded?: boolean };
      // Santa's gift ran out: take it out of the cart so the next try goes through.
      if (data.code === "SANTA_GIFT_EXPIRED") {
        const santaLine = lines.find((l) => l.packLabel === SANTA_PACK_LABEL);
        if (santaLine) removeLine(santaLine.product.id, SANTA_PACK_LABEL);
        writeSantaState({ status: "done", at: Date.now() });
      }
      if (!res.ok) {
        const recoveryNote = data.recoveryRecorded
          ? " Our team has been notified with a recovery record; please do not try to pay again until we contact you."
          : "";
        throw new Error(`${data.error || data.message || "We could not submit your order. Please try again."}${recoveryNote}`);
      }
      orderId = data.number || data.id || "";
      if (!orderId) throw new Error("The order system did not return a confirmation number. Your cart has not been cleared.");
      if (selectedGateway === "allscale") {
        if (!data.payUrl) throw new Error("We could not open a secure payment page. Your cart has not been cleared.");
        window.location.assign(data.payUrl);
        return;
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "We could not submit your order. Please try again.";
      setCheckoutError(message);
      trackEvent("order_submit_error", {
        payment_method: selectedGateway,
        error_message: message.slice(0, 180),
      });
      setPlacing(false);
      return;
    }

    trackEvent("order_created", {
      currency,
      valueCents: Math.round(total * 100),
      order_number: orderId,
      payment_method: selectedGateway,
      campaign: attribution?.campaign,
      source: attribution?.source,
    });

    clearCart();
    checkoutAttemptId.current = "";
    const params = new URLSearchParams({
      order: orderId,
      gateway: selectedGateway,
      label: gatewayInfo?.label || "Credit Card or Crypto",
      handle: gatewayInfo?.handle || "",
      memo,
      total: payTotal.toFixed(2),
      currency,
    });
    router.push(`/order-success?${params.toString()}`);
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-charcoal">Your cart is empty</h1>
        <p className="mt-2 text-sm text-charcoal/50">Add something to your cart before checking out.</p>
        <Link href="/shop" className="mt-6 inline-block rounded-md bg-copper px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.2em] text-charcoal transition hover:bg-copper-light">
          Shop Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-14">
      {/* One EVLV form followed directly by the configured hosted payment page. */}
      {singleStepCheckout ? (
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-charcoal">Delivery &amp; secure payment</p>
          <p className="mt-2 text-sm text-charcoal/55">A simple, secure checkout with your order visible alongside every step.</p>
        </div>
      ) : (
        <div className="mb-8 flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-widest">
          <span className={step === 1 ? "text-charcoal" : "text-charcoal/35"}>
            {step === 2 && <i className="ri-check-line mr-1 text-sage-deep" />}
            Delivery
          </span>
          <span className="text-charcoal/20">—</span>
          <span className={step === 2 ? "text-charcoal" : "text-charcoal/35"}>Payment</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder}>
        {/* ── Step 1: Delivery ── */}
        {step === 1 && (
          <div className={singleStepCheckout ? "grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start" : "mx-auto max-w-lg"}>
            <div className="space-y-5">
            {singleStepCheckout && <SantaGiftCard compact />}
            {singleStepCheckout && activeDrop?.today && (
              <div className="rounded-lg border border-copper/50 bg-copper/10 p-4">
                <p className="text-sm font-semibold text-charcoal"><i className="ri-flashlight-line mr-1.5 text-copper" />Today&apos;s drop: {activeDrop.today.name} · {activeDrop.today.percentOff}% off</p>
                <p className="mt-1 text-xs text-charcoal/60">Already applied at checkout. This daily price ends at midnight Eastern.</p>
              </div>
            )}
            <div className="cp-checkout-panel">
              <h2 className="mb-5 text-sm font-semibold uppercase tracking-wider text-charcoal/50">Shipping Information</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="First Name" required value={firstName} onChange={setFirstName} placeholder="John" />
                <Field label="Last Name" required value={lastName} onChange={setLastName} placeholder="Doe" />
                <Field label="Email" required type="email" value={email} onChange={setEmail} placeholder="you@lab.edu" className="sm:col-span-2" />
                <Field label="Phone (optional)" type="tel" value={phone} onChange={setPhone} placeholder={isAu ? "+61 400 000 000" : isCanada ? "+1 (416) 555-0000" : "+1 (555) 000-0000"} className="sm:col-span-2" />
                <Field label="Street Address" required value={address1} onChange={setAddress1} placeholder="123 Research Blvd" className="sm:col-span-2" />

                <div>
                  <label className="mb-2 block text-sm font-medium text-charcoal/70">
                    Country <span className="text-copper">*</span>
                  </label>
                  {isAu || isCanada ? (
                    <div className="flex h-12 items-center rounded-md border border-stone bg-ivory-soft px-4 text-base text-charcoal">{isCanada ? "Canada" : "Australia"}</div>
                  ) : (
                    <select
                      value={country}
                      onChange={(e) => { setCountry(e.target.value as "US" | "CA"); setStateCode(""); }}
                      className="h-12 w-full rounded-md border border-stone bg-white px-4 text-base text-charcoal outline-none focus:border-copper"
                    >
                      <option value="US">United States</option><option value="CA">Canada</option>
                    </select>
                  )}
                </div>
                <Field label="City" required value={city} onChange={setCity} placeholder="Boston" />

                <div>
                  <label className="mb-2 block text-sm font-medium text-charcoal/70">
                    {country === "CA" ? "Province" : "State / Territory"} <span className="text-copper">*</span>
                  </label>
                  <select
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value)}
                    className="h-12 w-full rounded-md border border-stone bg-white px-4 text-base text-charcoal outline-none focus:border-copper"
                  >
                    <option value="" disabled>Select...</option>
                    {(country === "AU" ? AU_STATES : country === "US" ? US_STATES : CA_PROVINCES).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <Field label={isAu ? "Postcode" : "ZIP / Postal Code"} required value={zip} onChange={setZip} placeholder={isAu ? "2000" : isCanada ? "M5V 3A8" : "02110"} maxLength={10} />
              </div>

              <label className="mt-5 flex items-start gap-3 rounded-lg border border-stone bg-ivory-soft p-3.5">
                <input type="checkbox" checked={smsConsent} onChange={(e) => setSmsConsent(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-copper" />
                <span className="text-xs leading-relaxed text-charcoal/55">
                  Receive order updates by text and email (optional). Msg & data rates may apply. Reply STOP to cancel.{" "}
                  <Link href="/privacy" className="text-copper hover:underline">Privacy Policy</Link>
                </span>
              </label>
            </div>

            {singleStepCheckout ? (
              <>
                <div className={`rounded-lg border p-4 ${freeRewardEligible ? "border-sage-deep/40 bg-sage-deep/[0.07]" : "border-stone bg-ivory-soft"}`}>
                  <p className="text-sm font-semibold text-charcoal"><i className="ri-gift-line mr-1.5 text-sage-deep" />{freeRewardEligible ? "Your free vial is unlocked" : `Choose a free vial at ${formatPrice(500)}`}</p>
                  <p className="mt-1 text-xs text-charcoal/55">One eligible vial is free with a qualifying order. Choose it before placing your order.</p>
                  {freeRewardEligible && <select value={freeRewardSlug} onChange={(event) => setFreeRewardSlug(event.target.value)} className="mt-3 h-11 w-full rounded-md border border-stone bg-white px-3 text-sm text-charcoal">
                    <option value="">Choose your free vial…</option>
                    {rewardChoices.map((product) => <option key={product.slug} value={product.slug}>{product.name}</option>)}
                  </select>}
                </div>
                {!cardOnlyMarket && (
                  <div className="cp-checkout-panel">
                    <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-charcoal/50">Payment method</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        aria-pressed={selectedGateway === "allscale"}
                        onClick={() => setSelectedGateway("allscale")}
                        className={`flex w-full items-center justify-between gap-3 rounded-md border px-4 py-3 text-left transition ${selectedGateway === "allscale" ? "border-copper bg-copper/10" : "border-stone bg-white hover:border-copper/60"}`}
                      >
                        <span className="flex items-center gap-3"><i className="ri-bank-card-line text-xl text-copper" /><b className="text-sm text-charcoal">Credit Card or Crypto</b></span>
                      </button>
                      {PAYMENT_GATEWAYS.map((gateway) => (
                        <button
                          key={gateway.id}
                          type="button"
                          aria-pressed={selectedGateway === gateway.id}
                          onClick={() => setSelectedGateway(gateway.id)}
                          className={`flex w-full items-center justify-between gap-3 rounded-md border px-4 py-3 text-left transition ${selectedGateway === gateway.id ? "border-copper bg-copper/10" : "border-stone bg-white hover:border-copper/60"}`}
                        >
                          <span className="flex items-center gap-3"><i className={`${gateway.icon} text-xl text-copper`} /><b className="text-sm text-charcoal">{gateway.label}</b></span>
                          <small className="text-xs font-medium text-sage-deep">Save 5%</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-copper/50 bg-copper/10 p-4">
                  <div className="flex items-center gap-3">
                    <i className={`${selectedGateway === "allscale" ? "ri-bank-card-line" : PAYMENT_GATEWAYS.find((gateway) => gateway.id === selectedGateway)?.icon ?? "ri-bank-line"} text-2xl text-copper`} />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">{selectedGateway === "allscale" ? "Pay with Card or Crypto" : `${PAYMENT_GATEWAYS.find((gateway) => gateway.id === selectedGateway)?.label ?? "Manual"} payment — 5% savings applied`}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-charcoal/60">{selectedGateway === "allscale" ? "After submitting, you’ll continue directly to a secure hosted payment page. Your cart remains saved until the handoff succeeds." : "Place the order to receive the payment recipient and your order reference. Payment is confirmed manually."}</p>
                    </div>
                  </div>
                  {selectedGateway === "allscale" && (
                    <div className="mt-3 flex items-center gap-2 border-t border-copper/20 pt-3 text-[11px] font-semibold text-charcoal/55">
                      <i className="ri-lock-line" /><span>Safe checkout</span><CheckoutCardIcons className="cp-checkout-payment-icons" />
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-3 rounded-lg border border-stone bg-ivory-soft p-4">
                  <input
                    type="checkbox"
                    checked={ruoAttestation}
                    onChange={(e) => setRuoAttestation(e.target.checked)}
                    required
                    className="mt-0.5 h-4 w-4 shrink-0 accent-copper"
                  />
                  <span className="text-xs leading-relaxed text-charcoal/60">
                    I confirm these products are for laboratory / analytical research use only — not for human or animal consumption or therapeutic use.{" "}
                    <Link href="/ruo" className="text-copper hover:underline">Research Use Only Policy</Link>
                  </span>
                </label>

                {checkoutError && (
                  <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm leading-relaxed text-red-800">
                    <p className="font-semibold"><i className="ri-error-warning-line mr-1.5" />Order not submitted</p>
                    <p className="mt-1">{checkoutError} Your cart is still saved.</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!shippingComplete || !ruoAttestation || placing}
                  className="w-full rounded-md bg-copper px-5 py-5 text-sm font-semibold uppercase tracking-[0.12em] text-charcoal transition hover:bg-copper-light disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {placing
                    ? selectedGateway === "allscale" ? "Opening secure payment..." : "Placing order..."
                    : `${selectedGateway === "allscale" ? "Pay with Card or Crypto" : `Place order with ${PAYMENT_GATEWAYS.find((gateway) => gateway.id === selectedGateway)?.label ?? "payment"}`} · ${formatPrice(payTotal)}`}
                </button>
                {selectedGateway === "allscale" && <p className="text-center text-[11px] leading-relaxed text-charcoal/45"><i className="ri-lock-line mr-1" />Payment details are entered securely on our payment partner&apos;s page and are not collected by EVLV.</p>}
              </>
            ) : (
              <button
                type="button"
                onClick={handleContinueToPayment}
                disabled={!shippingComplete}
                className="w-full rounded-md bg-charcoal px-5 py-4 text-sm font-semibold uppercase tracking-[0.12em] text-ivory transition hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue to Payment
              </button>
            )}
            </div>
            {singleStepCheckout && (
              <CheckoutOrderSummary
                lines={lines}
                subtotal={displaySubtotal}
                discount={discount}
                shipping={shipping}
                total={payTotal}
                storeCredit={storeCredit}
                applyStoreCredit={applyStoreCredit}
                onApplyStoreCredit={setApplyStoreCredit}
                formatPrice={formatPrice}
                onEditCart={openCart}
                onRemove={removeLine}
                onQuantityChange={setLineQty}
              />
            )}
          </div>
        )}

        {/* ── Step 2: Payment ── */}
        {step === 2 && !singleStepCheckout && (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px]">
            {/* Left column */}
            <div className="space-y-5">
              {/* Delivery summary */}
              <div className="flex items-start justify-between rounded-lg border border-stone bg-ivory-soft px-5 py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/40">Delivering to</p>
                  <p className="mt-1 text-sm font-medium text-charcoal">{firstName} {lastName}</p>
                  <p className="text-sm text-charcoal/55">{address1}, {city}, {stateCode} {zip}</p>
                  <p className="text-sm text-charcoal/55">{email}</p>
                </div>
                <button type="button" onClick={() => setStep(1)} className="ml-4 shrink-0 text-xs font-medium text-copper hover:underline">
                  Edit
                </button>
              </div>

              {/* Payment method */}
              <div className="cp-checkout-panel">
                <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-charcoal/50">Payment Method</h2>
                <p className="mb-4 text-xs leading-relaxed text-charcoal/55">{cardOnlyMarket ? "Canadian orders are paid securely by card or crypto in CAD." : "Save 5% with Cash App, Venmo or Zelle, or pay by card or crypto. Pick one below for the exact steps."}</p>
                <div className="space-y-1.5">
                  {!cardOnlyMarket && <>
                    <button
                    type="button"
                    aria-pressed={selectedGateway === "cashapp"}
                    onClick={() => setSelectedGateway("cashapp")}
                    className={`flex h-12 w-full items-center justify-between gap-2.5 rounded-md border px-4 text-left transition ${selectedGateway === "cashapp" ? "border-copper bg-copper/10" : "border-stone bg-white hover:border-copper/60"}`}
                  >
                    <span className="flex items-center gap-2.5"><i className="ri-money-dollar-circle-line text-lg text-copper" /><span className="text-sm font-medium text-charcoal">Cash App</span></span>
                    <small className="rounded-full bg-sage-deep/10 px-2 py-0.5 text-[11px] font-semibold text-sage-deep">Save 5%</small>
                    </button>
                    <button
                    type="button"
                    aria-pressed={selectedGateway === "venmo"}
                    onClick={() => setSelectedGateway("venmo")}
                    className={`flex h-12 w-full items-center justify-between gap-2.5 rounded-md border px-4 text-left transition ${selectedGateway === "venmo" ? "border-copper bg-copper/10" : "border-stone bg-white hover:border-copper/60"}`}
                  >
                    <span className="flex items-center gap-2.5"><i className="ri-smartphone-line text-lg text-copper" /><span className="text-sm font-medium text-charcoal">Venmo</span></span>
                    <small className="rounded-full bg-sage-deep/10 px-2 py-0.5 text-[11px] font-semibold text-sage-deep">Save 5%</small>
                    </button>
                    <button
                    type="button"
                    aria-pressed={selectedGateway === "zelle"}
                    onClick={() => setSelectedGateway("zelle")}
                    className={`flex h-12 w-full items-center justify-between gap-2.5 rounded-md border px-4 text-left transition ${selectedGateway === "zelle" ? "border-copper bg-copper/10" : "border-stone bg-white hover:border-copper/60"}`}
                  >
                    <span className="flex items-center gap-2.5"><i className="ri-bank-line text-lg text-copper" /><span className="text-sm font-medium text-charcoal">Zelle</span></span>
                    <small className="rounded-full bg-sage-deep/10 px-2 py-0.5 text-[11px] font-semibold text-sage-deep">Save 5%</small>
                    </button>
                  </>}
                  <button
                    type="button"
                    aria-pressed={selectedGateway === "allscale"}
                    onClick={() => setSelectedGateway("allscale")}
                    className={`flex h-12 w-full items-center justify-between gap-2.5 rounded-md border px-4 text-left transition ${selectedGateway === "allscale" ? "border-copper bg-copper/10" : "border-stone bg-white hover:border-copper/60"}`}
                  >
                    <span className="flex items-center gap-2.5"><i className="ri-bank-card-line text-lg text-copper" /><span className="text-sm font-medium text-charcoal">Credit Card or Crypto</span></span>
                    <CheckoutCardIcons className="cp-checkout-payment-icons shrink-0" />
                  </button>
                  {selectedGateway === "allscale" && (
                    <div className="rounded-lg border border-copper/50 bg-copper/10 p-4">
                      <div className="flex items-center gap-3">
                        <i className="ri-bank-card-line text-2xl text-copper" />
                        <div>
                          <p className="text-sm font-semibold text-charcoal">Pay with Card or Crypto</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-charcoal/60">After submitting, you’ll continue directly to a secure hosted payment page. Your cart remains saved until the handoff succeeds. No 5% discount applies to this method.</p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2 border-t border-copper/20 pt-3 text-[11px] font-semibold text-charcoal/55">
                        <i className="ri-lock-line" /><span>Safe checkout</span><CheckoutCardIcons className="cp-checkout-payment-icons" />
                      </div>
                      <p className="mt-3 text-center text-[11px] leading-relaxed text-charcoal/45"><i className="ri-lock-line mr-1" />Payment details are entered securely on our payment partner&apos;s page and are not collected by EVLV.</p>
                    </div>
                  )}
                  {selectedGateway && selectedGateway !== "allscale" && (() => {
                    const gw = PAYMENT_GATEWAYS.find((g) => g.id === selectedGateway);
                    if (!gw) return null;
                    return (
                      <div className="rounded-lg border-2 border-copper bg-copper/5 p-5">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-charcoal/50">Pay with {gw.label}</p>
                        <p className="mb-4 font-mono text-2xl font-bold text-charcoal">{gw.handle}</p>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-charcoal/50">How to pay</p>
                        <ol className="space-y-1.5">
                          {gw.steps.map((step, i) => (
                            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-charcoal/70">
                              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-copper/20 text-[9px] font-bold text-copper">{i + 1}</span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* RUO attestation */}
              <label className="flex items-start gap-3 rounded-lg border border-stone bg-ivory-soft p-4">
                <input
                  type="checkbox"
                  checked={ruoAttestation}
                  onChange={(e) => setRuoAttestation(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-copper"
                />
                <span className="text-xs leading-relaxed text-charcoal/60">
                  I confirm these products are for laboratory / analytical research use only — not for human or animal consumption or therapeutic use.{" "}
                  <Link href="/ruo" className="text-copper hover:underline">Research Use Only Policy</Link>
                </span>
              </label>

              {checkoutError && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm leading-relaxed text-red-800">
                  <p className="font-semibold"><i className="ri-error-warning-line mr-1.5" />Order not submitted</p>
                  <p className="mt-1">{checkoutError} Your cart is still saved.</p>
                </div>
              )}

              <button
                type="submit"
                disabled={!selectedGateway || !shippingComplete || !ruoAttestation || placing}
                className="w-full rounded-md bg-copper px-5 py-5 text-sm font-semibold uppercase tracking-[0.12em] text-charcoal transition hover:bg-copper-light disabled:cursor-not-allowed disabled:opacity-40"
              >
                {placing
                  ? (selectedGateway !== "allscale" ? "Placing order..." : "Opening secure payment...")
                  : (selectedGateway && selectedGateway !== "allscale"
                    ? `Place order with ${PAYMENT_GATEWAYS.find((g) => g.id === selectedGateway)?.label ?? selectedGateway} · ${formatPrice(payTotal)}`
                    : `Pay with Card or Crypto · ${formatPrice(payTotal)}`)}
              </button>
            </div>

            {/* Right column — Order summary */}
            <div className="h-fit rounded-lg border border-stone bg-white p-6 shadow-sm lg:sticky lg:top-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-charcoal/50">Order Summary</h2>
              <ShippingProgressBar qualifyingSubtotal={discountedSubtotal} />
              <SantaGiftCard compact />
              <div className="space-y-4">
                {lines.map((line) => (
                  <div key={`${line.product.id}-${line.packLabel}`} className="flex gap-3">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-md bg-white">
                      <Image src={getProductImage(line.product)} alt={line.product.name} width={112} height={140} sizes="112px" className="h-full w-full object-cover" />
                      <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-charcoal text-[10px] font-semibold text-ivory">{line.qty}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-charcoal">{line.product.name}</p>
                      <p className="text-xs text-charcoal/50">{line.packLabel}</p>
                    </div>
                    <span className="text-sm font-semibold text-charcoal">{formatPrice(line.qty * line.unitPrice)}</span>
                  </div>
                ))}
              </div>


              {/* Promo code */}
              <div className="mt-4 border-t border-stone pt-4">
                {kitTier && (
                  <div className="mb-3 rounded-md border border-[#39ff14]/40 bg-black p-3 text-[#39ff14]">
                    <p className="flex items-center gap-2 text-xs font-semibold"><i className="ri-stack-line" /> Volume kit pricing: {kitTier.kits} kit{kitTier.kits === 1 ? "" : "s"}, {kitTier.percent}% off each kit</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#39ff14]/80">{kitTier.discountUsd > 0 ? `You saved ${formatPrice(kitTier.discountUsd)} on kits. ` : "Add a second kit to start saving. "}Kits do not take BOGO, codes or member discounts.</p>
                  </div>
                )}
                {automaticHalloween ? (
                  <div className="rounded-md border border-[#39ff14]/40 bg-black p-3 text-[#39ff14]">
                    <p className="flex items-center gap-2 text-xs font-semibold"><i className="ri-checkbox-circle-fill" /> {deal.applied}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#39ff14]/80">{deal.kind === "b2g1" ? "The cheapest of every 3 vials is free (out of 6, the 2 cheapest)." : "The cheapest half of your vials is free (out of 4, the 2 cheapest)."} You saved {formatPrice(coupon.discountUsd - (kitTier?.discountUsd ?? 0))}. No code and no stacking.</p>
                    {coupon.heroesDiscountPaused && (
                      <p className="mt-2 border-t border-[#39ff14]/20 pt-2 text-xs leading-relaxed text-[#39ff14]/80">
                        Your 25% service discount is paused on this order because {deal.tag} already gives you the bigger saving. Discounts do not combine. Your 25% is still on your account and comes back automatically when the sale ends.
                      </p>
                    )}
                  </div>
                ) : automaticJoin25 ? (
                  <div className="rounded-md border border-sage-deep/30 bg-sage-deep/[0.07] p-3 text-sage-deep">
                    <p className="flex items-center gap-2 text-xs font-semibold"><i className="ri-checkbox-circle-fill" /> 25% first-order reward applied</p>
                    <p className="mt-0.5 text-xs leading-relaxed">You saved {formatPrice(coupon.discountUsd)}. No code is needed, and this reward cannot be combined with another offer.</p>
                  </div>
                ) : automaticGlpPromotion ? (
                  <div className="rounded-md border border-sage-deep/30 bg-sage-deep/[0.07] p-3 text-sage-deep">
                    <p className="flex items-center gap-2 text-xs font-semibold"><i className="ri-checkbox-circle-fill" /> GLP Pair Event applied</p>
                    <p className="mt-0.5 text-xs leading-relaxed">Second eligible item 70% off. You saved {formatPrice(coupon.discountUsd)}.</p>
                  </div>
                ) : (
                  <>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-charcoal/50">
                      Promo / Referral Code <span className="font-normal normal-case text-charcoal/40">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => {
                        const next = e.target.value.toUpperCase();
                        setCouponCode(next);
                        setStoredCouponCode(next);
                      }}
                      placeholder="Enter a code"
                      className="h-10 w-full rounded-md border border-stone bg-white px-3 text-sm uppercase tracking-wide text-charcoal outline-none placeholder:text-charcoal/40 placeholder:normal-case focus:border-copper"
                    />
                    {coupon.checking && <p className="mt-1 text-xs text-charcoal/40">Checking...</p>}
                    {!coupon.checking && coupon.valid && (
                      <p className="mt-1 text-xs font-medium text-sage-deep">
                        {coupon.promotionLabel || (couponCode.trim() ? "Code applied" : "Member reward applied")} · {formatPrice(coupon.discountUsd)} off
                        {coupon.flooredByMargin ? " (partial)" : ""}
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="mt-4 space-y-2 border-t border-stone pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-charcoal/60">Subtotal</span>
                  <span className="font-medium text-charcoal">{formatPrice(displaySubtotal)}</span>
                </div>
                {coupon.automaticPromotion === "AU_BF40_2026" && (
                  <p className="text-xs font-medium text-sage-deep">Black Friday 40% off is already in these prices. No code needed.</p>
                )}
                {discount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sage-deep">
                      {kitTier && kitTier.discountUsd > 0 ? (automaticHalloween && discount > kitTier.discountUsd ? `${deal.tag} + kit pricing` : "Kit pricing") : automaticHalloween ? deal.rowLabel : automaticJoin25 ? "25% first-order reward" : automaticGlpPromotion ? "GLP Pair Event" : automaticResearchSet ? "Research Set" : `Discount${couponCode.trim() ? ` (${couponCode.trim()})` : " (member)"}`}
                    </span>
                    <span className="font-medium text-sage-deep">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-charcoal/60">Shipping</span>
                  <span className="font-medium text-charcoal">{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                </div>
                {storeCredit > 0 && (
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-sage-deep/20 bg-sage-deep/[0.06] px-3 py-2.5">
                    <span className="flex items-center gap-2 text-sage-deep"><input type="checkbox" checked={applyStoreCredit} onChange={(e) => setApplyStoreCredit(e.target.checked)} className="h-4 w-4 accent-sage-deep" /><span><strong className="font-semibold">Apply EVLV Credit</strong><small className="ml-1 text-xs opacity-70">({formatPrice(storeCredit)} available)</small></span></span>
                    {applyStoreCredit && <strong className="text-sage-deep">-{formatPrice(storeCredit)}</strong>}
                  </label>
                )}
                {p2pDiscount > 0 && (
                  <div className="flex items-center justify-between rounded-md bg-sage-deep/[0.07] px-2 py-1.5">
                    <span className="text-sage-deep">P2P discount (5%)</span>
                    <span className="font-medium text-sage-deep">-{formatPrice(p2pDiscount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-stone pt-3 text-base">
                  <span className="font-medium text-charcoal">Total</span>
                  <div className="text-right">
                    {(p2pDiscount > 0 || (applyStoreCredit && storeCredit > 0)) && <p className="text-xs text-charcoal/40 line-through">{formatPrice(total)}</p>}
                    <span className="font-display text-lg font-semibold text-charcoal">{formatPrice(payTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

function CheckoutOrderSummary({
  lines,
  subtotal,
  discount,
  shipping,
  total,
  storeCredit,
  applyStoreCredit,
  onApplyStoreCredit,
  formatPrice,
  onEditCart,
  onRemove,
  onQuantityChange,
}: {
  lines: ReturnType<typeof useCart>["lines"];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  storeCredit: number;
  applyStoreCredit: boolean;
  onApplyStoreCredit: (value: boolean) => void;
  formatPrice: (value: number) => string;
  onEditCart: () => void;
  onRemove: (productId: string, packLabel: string) => void;
  onQuantityChange: (productId: string, packLabel: string, quantity: number) => void;
}) {
  return (
    <aside className="lg:sticky lg:top-6">
      <div className="border border-stone bg-ivory-soft p-5 sm:p-6 lg:min-h-[calc(100vh-7rem)]">
        <div className="mb-5 flex items-center justify-between border-b border-stone pb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-charcoal">Order summary</h2>
          <button type="button" onClick={onEditCart} className="text-xs font-semibold text-copper hover:underline">Edit cart</button>
        </div>

        <ShippingProgressBar qualifyingSubtotal={subtotal - discount} />
        <div className="mt-4 space-y-4">
          {lines.map((line) => (
            <div key={`${line.product.id}-${line.packLabel}`} className="flex gap-3 border-b border-stone/70 pb-4 last:border-0">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-white">
                <Image src={getProductImage(line.product)} alt="" width={112} height={140} sizes="112px" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-tight text-charcoal">{line.product.name}</p>
                <p className="mt-0.5 text-xs text-charcoal/55">{line.packLabel}</p>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" onClick={() => line.qty <= 1 ? onRemove(line.product.id, line.packLabel) : onQuantityChange(line.product.id, line.packLabel, line.qty - 1)} aria-label={`Decrease ${line.product.name} quantity`} className="flex h-6 w-6 items-center justify-center border border-stone text-sm text-charcoal hover:border-copper">−</button>
                  <span className="min-w-4 text-center text-xs font-semibold text-charcoal">{line.qty}</span>
                  <button type="button" onClick={() => onQuantityChange(line.product.id, line.packLabel, line.qty + 1)} aria-label={`Increase ${line.product.name} quantity`} className="flex h-6 w-6 items-center justify-center border border-stone text-sm text-charcoal hover:border-copper">+</button>
                  <button type="button" onClick={() => onRemove(line.product.id, line.packLabel)} className="ml-1 text-[11px] text-charcoal/50 underline hover:text-copper">Remove</button>
                </div>
              </div>
              <p className="shrink-0 text-sm font-semibold text-charcoal">{formatPrice(line.qty * line.unitPrice)}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2 border-t border-stone pt-4 text-sm">
          <div className="flex justify-between text-charcoal/65"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          {discount > 0 && <div className="flex justify-between text-sage-deep"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
          <div className="flex justify-between text-charcoal/65"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
          {storeCredit > 0 && <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-sage-deep/20 bg-sage-deep/[0.06] px-3 py-2"><span className="flex items-center gap-2 text-sage-deep"><input type="checkbox" checked={applyStoreCredit} onChange={(event) => onApplyStoreCredit(event.target.checked)} className="h-4 w-4 accent-sage-deep" /><span className="text-xs font-semibold">Apply EVLV Credit</span></span>{applyStoreCredit ? <strong className="text-xs text-sage-deep">-{formatPrice(storeCredit)}</strong> : <span className="text-xs text-sage-deep">{formatPrice(storeCredit)}</span>}</label>}
          <div className="flex justify-between border-t border-stone pt-3 text-base font-semibold text-charcoal"><span>Total</span><span>{formatPrice(total)}</span></div>
        </div>
      </div>
    </aside>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
  maxLength,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
  maxLength?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-medium text-charcoal/70">
        {label} {required && <span className="text-copper">*</span>}
      </label>
      <input
        type={type}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-md border border-stone bg-white px-4 text-base text-charcoal outline-none placeholder:text-charcoal/40 focus:border-copper"
      />
    </div>
  );
}
