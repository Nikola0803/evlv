// Dec 2 2026 (Nikola): on the US site any line of 10+ vials of one product
// (the 10 Pack) is 15% off the single-vial price, so the 10 Pack is always the
// best per-vial deal: 3+ = 3%, 5+ = 7%, 10+ = 15%. Other markets keep 10% at
// 10+ and their own 10-pack prices. Must match peptide-saas
// src/lib/quantity-pricing.ts (EVLV_US_TEN_PACK_PERCENT), which is what
// checkout charges. NEXT_PUBLIC_US_TEN_PACK_PERCENT overrides it at build time
// (set it to the same value as the CRM's EVLV_US_TEN_PACK_PERCENT).
const DEFAULT_US_TEN_PACK_PERCENT = 15;

function isUsMarket(): boolean {
  const market = process.env.NEXT_PUBLIC_SITE_MARKET?.toUpperCase();
  return !market || market === "US";
}

function readUsTenPackPercent(): number {
  const raw = process.env.NEXT_PUBLIC_US_TEN_PACK_PERCENT;
  if (raw != null && raw.trim() !== "") {
    const value = Number(raw);
    if (Number.isFinite(value) && value >= 0 && value < 50) return value;
  }
  return DEFAULT_US_TEN_PACK_PERCENT;
}

/** US 10 Pack discount in percent; 0 on other markets (their 10-pack price stays as listed). */
export const US_TEN_PACK_PERCENT = isUsMarket() ? readUsTenPackPercent() : 0;

/** Discount at 10+ vials on one line for this market. */
export const TEN_PLUS_PERCENT = isUsMarket() ? US_TEN_PACK_PERCENT : 10;

export const QUANTITY_DISCOUNT_TIERS = [
  { qty: 1, savePercent: 0 },
  { qty: 3, savePercent: 3 },
  { qty: 5, savePercent: 7 },
  { qty: 10, savePercent: TEN_PLUS_PERCENT },
] as const;

export function getQuantityDiscountPercent(quantity: number): number {
  if (quantity >= 10) return TEN_PLUS_PERCENT;
  if (quantity >= 5) return 7;
  if (quantity >= 3) return 3;
  return 0;
}

export function getQuantityUnitPrice(retailPrice: number, quantity: number): number {
  const savePercent = getQuantityDiscountPercent(quantity);
  return Math.round(retailPrice * 100 * (1 - savePercent / 100)) / 100;
}

/**
 * US 10 Pack total from the listed single-vial price and the full-retail
 * 10-vial price, rounded per vial the same way the CRM charges it.
 */
export function usTenPackTotal(vialPrice: number, fullKitPrice: number): number {
  const unitCents = Math.min(Math.round(fullKitPrice * 100) / 10, Math.round(vialPrice * 100));
  const discountedUnitCents = Math.round((unitCents * (100 - US_TEN_PACK_PERCENT)) / 100);
  return (discountedUnitCents * 10) / 100;
}
