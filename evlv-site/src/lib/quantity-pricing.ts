import { getMarketId } from "./market";

/**
 * EVLV US 10 Pack discount (Dec 2 2026, Nikola). A 10 Pack, and any line of
 * 10+ vials, is 15% off the single-vial price, so buying 10 is always the
 * best per-vial deal: 3+ = 3%, 5+ = 7%, 10+ = 15%. Must match the CRM
 * (peptide-saas src/lib/ten-pack-discount.ts), which charges it at checkout.
 * Other markets keep 10% at 10+. NEXT_PUBLIC_TEN_PACK_PERCENT overrides it.
 */
export const US_TEN_PACK_PERCENT = 15;

export function getTenPackPercent(): number {
  if (getMarketId() !== "US") return 10;
  const raw = process.env.NEXT_PUBLIC_TEN_PACK_PERCENT;
  if (raw != null && raw.trim() !== "") {
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 0 && n < 50) return Math.max(10, n);
  }
  return US_TEN_PACK_PERCENT;
}

export const QUANTITY_DISCOUNT_TIERS = [
  { qty: 1, savePercent: 0 },
  { qty: 3, savePercent: 3 },
  { qty: 5, savePercent: 7 },
  { qty: 10, savePercent: getTenPackPercent() },
] as const;

export function getQuantityDiscountPercent(quantity: number): number {
  if (quantity >= 10) return getTenPackPercent();
  if (quantity >= 5) return 7;
  if (quantity >= 3) return 3;
  return 0;
}

export function getQuantityUnitPrice(retailPrice: number, quantity: number): number {
  const savePercent = getQuantityDiscountPercent(quantity);
  return Math.round(retailPrice * 100 * (1 - savePercent / 100)) / 100;
}

/**
 * 10 Pack total from the full-retail kit price, the same way the CRM charges
 * it: kit / 10 per vial, minus the 10 Pack percent, rounded DOWN to a whole
 * cent per vial, times 10.
 */
export function getTenPackTotal(fullKitPrice: number, percent = getTenPackPercent()): number {
  const unitCents = Math.round(fullKitPrice * 10); // kit / 10 vials, in cents
  const discounted = Math.floor((unitCents * (100 - percent)) / 100);
  return (discounted * 10) / 100;
}
