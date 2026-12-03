"use client";

import { getQuantityUnitPrice, QUANTITY_DISCOUNT_TIERS, TEN_PLUS_PERCENT } from "@/lib/quantity-pricing";
import { FREE_SHIPPING_THRESHOLD } from "@/components/layout/CartUpsellOffers";

/** Single-vial lines stay under 10: at 10+ the CRM switches to the 10 Pack
 * (kit) price, so bigger orders go through the 10 Pack tile instead. */
export const MAX_SINGLE_VIALS = 9;

/** Same per-line quantity ladder the CRM charges (quantity-pricing.ts in both repos). */
export function singleVialUnitPrice(retailPrice: number, qty: number) {
  return getQuantityUnitPrice(retailPrice, qty);
}

/**
 * One small nudge line under the pack tiles (US, 1 Vial selected), built only from real rules: the 3 / 5 vial quantity
 * saving and free priority shipping over $300.
 */
export function VialNudge({
  qty,
  setQty,
  retailPrice,
  formatPrice,
  hasTenPack,
  tenPackTotal,
  onTenPack,
  shippingWord = "priority shipping",
  hasWholesale = true,
}: {
  qty: number;
  setQty: (n: number) => void;
  retailPrice: number;
  formatPrice: (n: number) => string;
  hasTenPack: boolean;
  /** 10 Pack total; with onTenPack, 5+ vials point at the 10 Pack (US 15% / AU 10% off beats 7%). */
  tenPackTotal?: number;
  onTenPack?: () => void;
  /** "priority shipping" on US, "shipping" on AU. */
  shippingWord?: string;
  /** US has a Wholesale tile; AU does not. */
  hasWholesale?: boolean;
}) {
  const unit = singleVialUnitPrice(retailPrice, qty);
  const total = unit * qty;
  const next = QUANTITY_DISCOUNT_TIERS.find((tier) => tier.qty > qty && tier.qty <= MAX_SINGLE_VIALS);
  const nextTotal = next ? singleVialUnitPrice(retailPrice, next.qty) * next.qty : 0;
  const shipsFree = total >= FREE_SHIPPING_THRESHOLD;

  let nudge: { text: string; action?: { label: string; run: () => void } };
  if (!next && onTenPack && TEN_PLUS_PERCENT > 0) {
    const packFree = tenPackTotal != null && tenPackTotal >= FREE_SHIPPING_THRESHOLD;
    nudge = {
      text: `10 Pack: save ${TEN_PLUS_PERCENT}% per vial${packFree && !shipsFree ? " + free shipping" : ""}`,
      action: { label: "See 10 Pack", run: onTenPack },
    };
  } else if (next && !shipsFree) {
    const freeToo = nextTotal >= FREE_SHIPPING_THRESHOLD;
    nudge = {
      text: `${next.qty} vials: save ${next.savePercent}% per vial${freeToo ? " + free shipping" : ""}`,
      action: { label: `Make it ${next.qty}`, run: () => setQty(next.qty) },
    };
  } else if (!shipsFree) {
    let reach = qty + 1;
    while (reach <= MAX_SINGLE_VIALS && singleVialUnitPrice(retailPrice, reach) * reach < FREE_SHIPPING_THRESHOLD) reach += 1;
    nudge = {
      text: `${formatPrice(FREE_SHIPPING_THRESHOLD - total)} more for free ${shippingWord}`,
      action: reach <= MAX_SINGLE_VIALS ? { label: `Make it ${reach}`, run: () => setQty(reach) } : undefined,
    };
  } else if (next) {
    nudge = {
      text: `Free shipping unlocked · ${next.qty} vials save ${next.savePercent}% per vial`,
      action: { label: `Make it ${next.qty}`, run: () => setQty(next.qty) },
    };
  } else {
    nudge = { text: `Free ${shippingWord} unlocked` };
  }
  const atMax = qty >= MAX_SINGLE_VIALS;

  return (
    <div className="cp-vial-qty">
      {atMax ? (
        <p className="cp-vial-nudge">
          <span>9 vials is the most for single vials. For 10 or more, choose {[hasTenPack ? `the 10 Pack${TEN_PLUS_PERCENT > 0 ? ` (${TEN_PLUS_PERCENT}% off)` : ""}` : "", hasWholesale ? "Wholesale" : ""].filter(Boolean).join(" or ") || "a larger order through support"}.</span>
          {onTenPack && <button type="button" onClick={onTenPack}>See 10 Pack</button>}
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

/** Compact − / + that sits inside the active "1 Vial" tile. */
export function VialQtyControl({ qty, setQty }: { qty: number; setQty: (n: number) => void }) {
  return (
    <div className="cp-vial-stepper" role="group" aria-label="Number of vials">
      <button type="button" aria-label="One fewer vial" disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))}>
        <span aria-hidden="true">−</span>
      </button>
      <output aria-live="polite">{qty}</output>
      <button type="button" aria-label="One more vial" disabled={qty >= MAX_SINGLE_VIALS} onClick={() => setQty(Math.min(MAX_SINGLE_VIALS, qty + 1))}>
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
