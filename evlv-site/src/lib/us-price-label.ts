/**
 * US "30% off" label (Nikola, Dec 1 2026): the price charged stays the normal
 * price; cards and product pages show it as 30% off a struck-through price.
 *
 * The struck-through price is current / 0.7. It is shown ONLY when that is
 * not higher than the product's documented former price in
 * bf-was-prices.ts (real catalog prices Oct 24 - Nov 6 2026). A former price
 * that was never charged is a fictitious "was" price under FTC 16 CFR 233.1
 * and state pricing laws, so products without a real, higher prior price get
 * no label. Never add a slug or raise a number here without a real price.
 *
 * Off switch: NEXT_PUBLIC_US_PERCENT_LABEL=0.
 */
import { BF_WAS_PRICES_USD } from "./bf-was-prices";
import { currentDealKind, usNormalPricing } from "./promo-offer";

export const US_LABEL_PERCENT = 30;

/** True while the US "30% off" labels show (on, normal pricing, no BOGO/B2G1). */
export function usPercentLabelLive(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_US_PERCENT_LABEL === "0") return false;
  // A live BOGO / Buy 2 Get 1 (CRM switch) is the offer; never stack the label on it.
  return usNormalPricing(now) && currentDealKind(now) === null;
}

/** Struck-through USD single-vial price to show, or undefined (no label). */
export function usLabelWasPrice(slug: string, currentUsd: number, now = Date.now()): number | undefined {
  if (!usPercentLabelLive(now) || !(currentUsd > 0)) return undefined;
  const former = BF_WAS_PRICES_USD[slug];
  if (!former) return undefined;
  const shown = Math.round((currentUsd / (1 - US_LABEL_PERCENT / 100)) * 100) / 100;
  return former >= shown ? shown : undefined;
}
