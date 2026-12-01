import { getQuantityDiscountPercent, getQuantityUnitPrice } from "./quantity-pricing";

/**
 * EVLV UK and AU "mix & match" packs: every retail vial in the order counts toward
 * one 3/5/10 discount tier (3% / 7% / 10%), across strengths and products. So
 * 2 x BPC-157 10mg + 1 x 5mg is a 3-pack. The CRM charges the same way
 * (peptide-saas src/lib/quantity-pricing.ts sharesQuantityTier); keep them in step.
 * The US store keeps the per-line tier. Kill switch: NEXT_PUBLIC_MIX_SHARED_TIER=0
 * (set it together with the CRM's QUANTITY_SHARED_TIER_DISABLED=1).
 */
const MARKET = (process.env.NEXT_PUBLIC_SITE_MARKET ?? "US").toUpperCase();
export const MIX_SHARED_TIER = (MARKET === "AU" || MARKET === "GB") && process.env.NEXT_PUBLIC_MIX_SHARED_TIER !== "0";

export type MixLine = { slug: string; price: number; qty: number };

export function mixUnitPrice(line: MixLine, totalVials: number, shared = MIX_SHARED_TIER) {
  return getQuantityUnitPrice(line.price, shared ? totalVials : line.qty);
}

export function mixTotals(lines: MixLine[], shared = MIX_SHARED_TIER) {
  const vials = lines.reduce((sum, line) => sum + line.qty, 0);
  const full = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const total = lines.reduce((sum, line) => sum + mixUnitPrice(line, vials, shared) * line.qty, 0);
  return { vials, full, total, saved: Math.max(0, full - total), percent: shared ? getQuantityDiscountPercent(vials) : 0 };
}

/** Next pack size and its saving, for the "add N more to save X%" hint. */
export function nextTier(vials: number) {
  for (const qty of [3, 5, 10]) {
    if (vials < qty) return { qty, missing: qty - vials, percent: getQuantityDiscountPercent(qty) };
  }
  return null;
}
