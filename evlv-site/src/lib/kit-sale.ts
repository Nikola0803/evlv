/**
 * Black Friday / Cyber Monday kit sale. Mirrors peptide-saas
 * src/lib/kit-tier-promotion.ts, which is what checkout actually charges:
 * every kit (10-vial pack) gets the tier for the TOTAL kits in the cart,
 * counted across products. Kits never take BOGO or codes.
 */
import { isAustralianMarket } from "./market";
import { usNormalPricing } from "./promo-offer";
// Extended with the BOGO through Thu Dec 10, 11:59:59 PM PT (CRM KIT_TIER_ENDS_AT).
export const KIT_SALE_ENDS_AT = new Date("2026-12-11T07:59:59.000Z").getTime();

export const KIT_SALE_TIERS = [
  { kits: 1, percent: 0, label: "1 kit" },
  { kits: 2, percent: 10, label: "2 kits" },
  { kits: 3, percent: 20, label: "3 kits" },
  { kits: 4, percent: 30, label: "4 kits" },
  { kits: 5, percent: 40, label: "5+ kits" },
] as const;

export function kitSalePercent(totalKits: number): number {
  let percent = 0;
  for (const tier of KIT_SALE_TIERS) if (totalKits >= tier.kits) percent = tier.percent;
  return percent;
}

// No kit sale on the Australian site: Nikola wants no deep discounts there,
// and the CRM gives AU no kit tiers (kitSaleBrand is US-only).
export function isKitSaleLive(now = Date.now()): boolean {
  if (isAustralianMarket()) return false;
  // US normal pricing from Dec 1 2026: no kit tiers (CRM KIT_TIER_ENDS_AT).
  if (usNormalPricing(now)) return false;
  return now < KIT_SALE_ENDS_AT;
}
