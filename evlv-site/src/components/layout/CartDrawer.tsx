"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { ShippingProgressBar, FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_COST } from "./CartUpsellOffers";
import { getStoredCouponCode, setStoredCouponCode } from "@/lib/referral";
import { useCouponValidation } from "@/lib/use-coupon-validation";
import { getStoredUser } from "@/lib/auth";
import { getProductImage } from "@/lib/product-images";
import { trackEvent } from "@/lib/pixel";
import { FreeBacGiftCard } from "@/components/promotion/FreeBacGift";
import { SantaGiftCard } from "@/components/promotion/SantaGift";
import { SANTA_PACK_LABEL } from "@/lib/santa-gift";
import { FREE_BAC_PACK_LABEL, isWelcomeKitLive } from "@/lib/bf-offer";
import { currentDealKind, dealCopy } from "@/lib/promo-offer";

export function CartDrawer() {
  const { lines, subtotal, isOpen, closeCart, removeLine, setLineQty } = useCart();
  const { formatPrice } = useCurrency();
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoCode, setPromoCode] = useState(() => getStoredCouponCode());
  const [promoSaved, setPromoSaved] = useState(false);
  const router = useRouter();

  function handleCheckoutClick() {
    trackEvent("cart_checkout_click", {
      currency: "USD",
      valueCents: Math.round(subtotal * 100),
      item_count: lines.reduce((sum, line) => sum + line.qty, 0),
    });
    closeCart();
    router.push("/checkout");
  }

  const cartItemsForCoupon = lines.map((l) => ({ slug: l.product.slug, quantity: l.qty }));
  // The cart drawer has no email field of its own -- a personal lifetime
  // deal can only auto-preview here for a signed-in account.
  const couponCustomerEmail = getStoredUser()?.email || undefined;
  const coupon = useCouponValidation(promoCode, cartItemsForCoupon, couponCustomerEmail);
  const automaticJoin25 = coupon.valid && coupon.automaticPromotion === "JOIN25_FIRST_ORDER";
  const automaticHalloween = coupon.valid && coupon.automaticPromotion === "HALLOWEEN_BOGO_2026";
  // Same CRM promotion id for both deals; dealKind says which rule was applied.
  const deal = dealCopy(coupon.dealKind ?? currentDealKind() ?? "bogo");
  const kitTier = coupon.kitTier && coupon.kitTier.kits > 0 ? coupon.kitTier : null;
  const automaticGlpPromotion = coupon.valid && coupon.automaticPromotion === "GLP_PAIR_OCT_2026";
  const automaticResearchSet = coupon.valid && coupon.automaticPromotion === "RESEARCH_SET_OCT_2026";
  const discount = coupon.valid ? coupon.discountUsd : 0;
  const displaySubtotal = coupon.automaticPromotion && coupon.subtotalUsd != null ? coupon.subtotalUsd : subtotal;
  const discountedSubtotal = Math.max(0, displaySubtotal - discount);
  const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  const total = discountedSubtotal + shipping;

  useEffect(() => {
    if (!isOpen) return;
    trackEvent("view_cart", {
      currency: "USD",
      valueCents: Math.round(subtotal * 100),
      items: lines.map((line) => ({
        item_id: line.product.sku,
        item_name: line.product.name,
        quantity: line.qty,
        price: line.unitPrice,
      })),
    });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart, lines, subtotal]);

  return (
    <>
      <div
        aria-hidden
        onClick={closeCart}
        className={`fixed inset-0 z-[110] bg-charcoal/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`cp-cart-drawer fixed right-0 top-0 z-[120] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!isOpen}
      >
        <div className="flex items-center justify-between border-b border-stone px-5 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sage-deep">Secure checkout</p>
            <h2 className="font-display text-lg font-semibold text-charcoal">Your research cart</h2>
          </div>
          <button type="button" onClick={closeCart} aria-label="Close cart" className="flex h-8 w-8 items-center justify-center text-charcoal/60 transition hover:text-charcoal">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {lines.length === 0 ? (
            <p className="mt-10 text-center text-sm text-charcoal/50">Your cart is empty.</p>
          ) : (
            <>
              <ShippingProgressBar qualifyingSubtotal={discountedSubtotal} />
              <SantaGiftCard />
              <FreeBacGiftCard />

              <div className="space-y-5">
                {lines.map((line) => (
                  <div key={`${line.product.id}-${line.packLabel}`} className="flex gap-3">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md bg-ivory-soft">
                      <Image src={getProductImage(line.product)} alt={line.product.name} width={120} height={150} sizes="120px" className="h-full w-full object-cover" />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-charcoal">{line.product.name}</p>
                        <button
                          type="button"
                          onClick={() => removeLine(line.product.id, line.packLabel)}
                          aria-label="Remove"
                          className="text-charcoal/40 transition hover:text-charcoal"
                        >
                          <i className="ri-close-line text-sm" />
                        </button>
                      </div>
                      <p className="text-xs text-charcoal/50">{line.packLabel === SANTA_PACK_LABEL ? "Santa's gift · free at $75+" : line.packLabel === FREE_BAC_PACK_LABEL ? (isWelcomeKitLive() ? "Free welcome kit" : "Free gift · today only") : line.packLabel === "10 Pack" && line.qty % 10 === 0 ? `${line.qty / 10} kit${line.qty === 10 ? "" : "s"} · ${line.qty} vials` : line.qty === 1 ? "1 Vial" : `${line.qty} Pack`}</p>
                      {line.packLabel === FREE_BAC_PACK_LABEL || line.packLabel === SANTA_PACK_LABEL ? (
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs text-charcoal/50">Qty 1</span>
                          <span className="text-sm font-semibold text-sage-deep">FREE</span>
                        </div>
                      ) : (
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-md border border-stone px-2 py-1">
                          <button type="button" onClick={() => setLineQty(line.product.id, line.packLabel, line.qty - (line.packLabel === "Wholesale · 10-vial case" || line.packLabel === "10 Pack" ? 10 : 1))} className="text-charcoal/60 hover:text-charcoal">
                            <i className="ri-subtract-line text-xs" />
                          </button>
                          <span className="w-4 text-center text-xs font-medium">{line.qty}</span>
                          <button type="button" onClick={() => setLineQty(line.product.id, line.packLabel, line.qty + (line.packLabel === "Wholesale · 10-vial case" || line.packLabel === "10 Pack" ? 10 : 1))} className="text-charcoal/60 hover:text-charcoal">
                            <i className="ri-add-line text-xs" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-charcoal">{formatPrice(line.qty * line.unitPrice)}</span>
                      </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-stone px-5 py-5">
            {kitTier && (
              <div className="mb-3 rounded-md border border-[#39ff14]/40 bg-black p-3 text-[#39ff14]">
                <p className="flex items-center gap-1.5 text-xs font-semibold"><i className="ri-stack-line" /> Black Friday kit pricing: {kitTier.kits} kit{kitTier.kits === 1 ? "" : "s"}, {kitTier.percent}% off each kit</p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#39ff14]/80">
                  {kitTier.percent >= 40 ? "You are at the lowest kit price." : `Add 1 more kit to drop every kit to ${[0, 10, 20, 30, 40][Math.min(4, kitTier.kits)]}% off.`} Kits do not take BOGO or codes.{" "}
                  <Link href="/peptide-kits" onClick={closeCart} className="underline">See kit tiers</Link>
                </p>
              </div>
            )}
            {automaticHalloween ? (
              <div className="mb-4 rounded-md border border-[#39ff14]/40 bg-black p-3 text-[#39ff14]">
                <p className="flex items-center gap-1.5 text-xs font-semibold"><i className="ri-checkbox-circle-fill" /> {deal.applied} automatically</p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#39ff14]/80">You saved {formatPrice(discount - (kitTier?.discountUsd ?? 0))}. {deal.kind === "b2g1" ? "Every 3rd vial is free, the cheapest ones." : "Add more pairs to unlock more free items."} No stacking.</p>
                {coupon.heroesDiscountPaused && (
                  <p className="mt-1.5 border-t border-[#39ff14]/20 pt-1.5 text-[10px] leading-relaxed text-[#39ff14]/80">
                    Your 25% service discount is paused on this order because {deal.tag} saves you more. Discounts do not combine. It comes back automatically after the sale.
                  </p>
                )}
              </div>
            ) : automaticJoin25 ? (
              <div className="mb-4 rounded-md border border-sage-deep/30 bg-sage-deep/[0.07] p-3 text-sage-deep">
                <p className="flex items-center gap-1.5 text-xs font-semibold"><i className="ri-checkbox-circle-fill" /> 25% first-order reward automatically applied</p>
                <p className="mt-1 text-[10px] leading-relaxed">You saved {formatPrice(discount)}. This personal reward cannot be combined with another offer.</p>
              </div>
            ) : automaticGlpPromotion ? (
              <div className="mb-4 rounded-md border border-sage-deep/30 bg-sage-deep/[0.07] p-3 text-sage-deep">
                <p className="flex items-center gap-1.5 text-xs font-semibold"><i className="ri-checkbox-circle-fill" /> GLP Pair Event automatically applied</p>
                <p className="mt-1 text-[10px] leading-relaxed">You saved {formatPrice(discount)}. Promo and referral discounts cannot be combined with this event.</p>
              </div>
            ) : automaticResearchSet ? (
              <div className="mb-4 rounded-md border border-sage-deep/30 bg-sage-deep/[0.07] p-3 text-sage-deep">
                <p className="flex items-center gap-1.5 text-xs font-semibold"><i className="ri-checkbox-circle-fill" /> Research Set — 30% off automatically applied</p>
                <p className="mt-1 text-[10px] leading-relaxed">You saved {formatPrice(discount)} on your set of 3+. Cannot be combined with other offers.</p>
              </div>
            ) : promoOpen ? (
              <div className="mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      setPromoSaved(false);
                    }}
                    placeholder="Promo code"
                    className="flex-1 rounded-md border border-stone bg-white px-3 py-2 text-sm text-charcoal outline-none placeholder:text-charcoal/40 focus:border-copper"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setStoredCouponCode(promoCode);
                      setPromoSaved(true);
                    }}
                    className="rounded-md border border-charcoal px-3 py-2 text-xs font-semibold uppercase tracking-wide text-charcoal transition hover:bg-charcoal hover:text-ivory"
                  >
                    Apply
                  </button>
                </div>
                {coupon.checking && <p className="mt-1.5 text-xs text-charcoal/40">Checking code...</p>}
                {!coupon.checking && coupon.valid && (
                  <p className="mt-1.5 text-xs font-medium text-sage-deep">
                    {coupon.promotionLabel || (promoCode.trim() ? "Code applied" : "Member reward applied")} -- {formatPrice(coupon.discountUsd)} off
                  </p>
                )}
                {!coupon.checking && !coupon.valid && promoSaved && (
                  <p className="mt-1.5 text-xs text-charcoal/40">Saved - will still be checked as a referral code at checkout.</p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPromoOpen(true)}
                className="mb-4 text-xs text-charcoal/50 underline decoration-charcoal/30 underline-offset-2 transition hover:text-charcoal"
              >
                Have a promo code? Click here
              </button>
            )}

            <div className="space-y-1.5 text-sm">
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
                    {kitTier && kitTier.discountUsd > 0 ? (automaticHalloween && discount > kitTier.discountUsd ? `${deal.tag} + kit pricing` : "Kit pricing") : automaticHalloween ? deal.rowLabel : automaticGlpPromotion ? "GLP Pair Event" : automaticResearchSet ? "Research Set (30% off)" : "Discount"}
                  </span>
                  <span className="font-medium text-sage-deep">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-charcoal/60">Shipping</span>
                <span className="font-medium text-charcoal">{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
            </div>
            <div className="mb-4 mt-2 flex items-center justify-between border-t border-stone pt-3">
              <span className="text-sm text-charcoal/60">Total</span>
              <span className="font-display text-lg font-semibold text-charcoal">{formatPrice(total)}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckoutClick}
              className="w-full rounded-md bg-sage-deep px-5 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-charcoal"
            >
              Continue to Secure Checkout
            </button>
            <Link href="/shop" onClick={closeCart} className="mt-3 block text-center text-xs uppercase tracking-wide text-charcoal/50 transition hover:text-charcoal">
              Continue Shopping
            </Link>
            <p className="mt-4 text-center text-[10px] leading-relaxed text-charcoal/35">
              For laboratory and research use only. Not for human or veterinary use.
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
