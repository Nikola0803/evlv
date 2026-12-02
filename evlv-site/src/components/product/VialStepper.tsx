"use client";

import { getQuantityDiscountPercent, getQuantityUnitPrice, QUANTITY_DISCOUNT_TIERS } from "@/lib/quantity-pricing";
import { FREE_SHIPPING_THRESHOLD } from "@/components/layout/CartUpsellOffers";

/** Single-vial lines stay under 10: at 10+ the CRM switches to the 10 Pack
 * (kit) price, so bigger orders go through the 10 Pack tile instead. */
export const MAX_SINGLE_VIALS = 9;

/** Same per-line quantity ladder the CRM charges (quantity-pricing.ts in both repos). */
export function singleVialUnitPrice(retailPrice: number, qty: number) {
  return getQuantityUnitPrice(retailPrice, qty);
}

/**
 * − / + quantity for the "1 Vial" option on the US product page, plus one
 * small nudge line built only from real rules: the 3 / 5 vial quantity
 * saving and free priority shipping over $300.
 */
export function VialStepper({
  qty,
  setQty,
  retailPrice,
  formatPrice,
  hasTenPack,
}: {
  qty: number;
  setQty: (n: number) => void;
  retailPrice: number;
  formatPrice: (n: number) => string;
  hasTenPack: boolean;
}) {
  const unit = singleVialUnitPrice(retailPrice, qty);
  const total = unit * qty;
  const percent = getQuantityDiscountPercent(qty);
  const next = QUANTITY_DISCOUNT_TIERS.find((tier) => tier.qty > qty && tier.qty <= MAX_SINGLE_VIALS);
  const nextTotal = next ? singleVialUnitPrice(retailPrice, next.qty) * next.qty : 0;
  const shipsFree = total >= FREE_SHIPPING_THRESHOLD;

  let nudge: { text: string; action?: { label: string; run: () => void } };
  if (next && !shipsFree) {
    const freeToo = nextTotal >= FREE_SHIPPING_THRESHOLD;
    nudge = {
      text: `${next.qty} vials: save ${next.savePercent}% per vial${freeToo ? " + free shipping" : ""}`,
      action: { label: `Make it ${next.qty}`, run: () => setQty(next.qty) },
    };
  } else if (!shipsFree) {
    let reach = qty + 1;
    while (reach <= MAX_SINGLE_VIALS && singleVialUnitPrice(retailPrice, reach) * reach < FREE_SHIPPING_THRESHOLD) reach += 1;
    nudge = {
      text: `${formatPrice(FREE_SHIPPING_THRESHOLD - total)} more for free priority shipping`,
      action: reach <= MAX_SINGLE_VIALS ? { label: `Make it ${reach}`, run: () => setQty(reach) } : undefined,
    };
  } else if (next) {
    nudge = {
      text: `Free shipping unlocked · ${next.qty} vials save ${next.savePercent}% per vial`,
      action: { label: `Make it ${next.qty}`, run: () => setQty(next.qty) },
    };
  } else {
    nudge = { text: "Free priority shipping unlocked" };
  }
  const atMax = qty >= MAX_SINGLE_VIALS;

  return (
    <div className="cp-vial-qty">
      <div className="cp-vial-qty-row">
        <span>Quantity</span>
        <div className="cp-vial-stepper" role="group" aria-label="Number of vials">
          <button type="button" aria-label="One fewer vial" disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))}>
            <span aria-hidden="true">−</span>
          </button>
          <output aria-live="polite">{qty}</output>
          <button type="button" aria-label="One more vial" disabled={atMax} onClick={() => setQty(Math.min(MAX_SINGLE_VIALS, qty + 1))}>
            <span aria-hidden="true">+</span>
          </button>
        </div>
      </div>
      <p className="cp-vial-qty-note">
        <span>
          {qty} {qty === 1 ? "vial" : "vials"} · {formatPrice(unit)}/vial{percent > 0 ? ` · ${percent}% off applied` : ""}
        </span>
      </p>
      {atMax ? (
        <p className="cp-vial-nudge">
          <span>9 vials is the most for single vials. For 10 or more, choose {hasTenPack ? "the 10 Pack or " : ""}Wholesale.</span>
        </p>
      ) : (
        <p className="cp-vial-nudge">
          <i className={shipsFree ? "ri-truck-line" : "ri-price-tag-3-line"} aria-hidden="true" />
          <span>{nudge.text}</span>
          {nudge.action && <button type="button" onClick={nudge.action.run}>{nudge.action.label}</button>}
        </p>
      )}
    </div>
  );
}
