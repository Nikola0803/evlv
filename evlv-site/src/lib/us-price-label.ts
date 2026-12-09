/**
 * "Up to 30% off" label, US and Australia. The price charged stays the
 * normal price; cards and product pages show it as 30% off a struck-through
 * price.
 *
 * The struck-through price is current / 0.7. It is shown ONLY when that is
 * not higher than the product's documented former price, so products without
 * a real, higher prior price get no label. A former price that was never
 * charged is a fictitious "was" price (US: FTC 16 CFR 233.1 and state pricing
 * laws; Australia: ACL s 48 / ACCC "was/now" guidance). Never add a slug or
 * raise a number here without a real price.
 *
 *  - US (Nikola, Dec 1 2026): former prices in bf-was-prices.ts (real catalog
 *    prices Oct 24 - Nov 6 2026).
 *  - AU (Nikola, Dec 9 2026): AU prices were cut to match Peptides Express.
 *    Former prices below = the AU list prices before that cut (peptide-saas
 *    prisma/evlv-au-pricing.json previousPriceCents, list of 26 Nov 2026).
 *    Oxytocin (price unchanged), BAC water (-14%), MT-2 (-26%) and
 *    Tesamorelin + Ipamorelin (-28%) fall short of 30%, so they show no label.
 *    Off while the AU Buy 2 Get 1 is on (au-stockup-offer.ts).
 *
 * Off switches: NEXT_PUBLIC_US_PERCENT_LABEL=0, NEXT_PUBLIC_AU_PERCENT_LABEL=0.
 */
import { BF_WAS_PRICES_USD } from "./bf-was-prices";
import { currentDealKind, usNormalPricing } from "./promo-offer";
import { getMarketId } from "./market";
import { isAuStockupLive } from "./au-stockup-offer";

export const US_LABEL_PERCENT = 30;

/** AU list price (A$) per single vial before the Dec 9 2026 price cut. */
export const AU_FORMER_PRICES_AUD: Record<string, number> = {
  "aod-9604-5mg": 108.00,
  "bacteriostatic-water-10ml": 29.00,
  "bpc-157-10mg": 199.00,
  "bpc-157-5mg": 108.00,
  "cjc-1295-no-dac-5mg": 108.00,
  "cjc-ipa-blend-10mg": 249.00,
  "dsip-10mg": 149.00,
  "epitalon-10mg": 149.00,
  "evlv-1-10mg": 249.00,
  "evlv-1-5mg": 158.00,
  "evlv-2-10mg": 299.00,
  "evlv-3-10mg": 249.00,
  "ghk-cu-50mg": 149.00,
  "glow-70mg": 349.00,
  "glutathione-1500mg": 158.00,
  "igf-1-lr3-1mg": 199.00,
  "ipamorelin-5mg": 108.00,
  "kisspeptin-10mg": 199.00,
  "klow-80mg": 399.00,
  "kpv-10mg": 129.00,
  "melanotan-ii-10mg": 108.00,
  "mots-c-10mg": 158.00,
  "nad-500mg": 249.00,
  "pinealon-2mg": 129.00,
  "pt-141-10mg": 108.00,
  "selank-10mg": 158.00,
  "semax-10mg": 158.00,
  "sermorelin-10mg": 169.00,
  "sermorelin-5mg": 104.00,
  "ss-31-10mg": 129.00,
  "tb-500-10mg": 189.00,
  "tb-500-5mg": 99.00,
  "tesamorelin-10mg": 229.00,
  "tesamorelin-ipamorelin-15mg": 221.00,
  "thymosin-alpha-1-10mg": 199.00,
  "wolverine-10mg": 199.00,
};

/** True while the AU "30% off" labels show. */
export function auPercentLabelLive(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_AU_PERCENT_LABEL === "0") return false;
  return getMarketId() === "AU" && !isAuStockupLive(now);
}

/** True while the US "30% off" labels show (on, normal pricing, no BOGO/B2G1). */
export function usPercentLabelLive(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_US_PERCENT_LABEL === "0") return false;
  // A live BOGO / Buy 2 Get 1 (CRM switch) is the offer; never stack the label on it.
  return usNormalPricing(now) && currentDealKind(now) === null;
}

/** True while this market shows "30% off" labels (US or AU). */
export function percentLabelLive(now = Date.now()): boolean {
  return usPercentLabelLive(now) || auPercentLabelLive(now);
}

/**
 * Struck-through single-vial price to show in this market's currency
 * (USD on the US site, AUD on the AU site), or undefined (no label).
 */
export function usLabelWasPrice(slug: string, current: number, now = Date.now()): number | undefined {
  if (!(current > 0)) return undefined;
  const former = usPercentLabelLive(now)
    ? BF_WAS_PRICES_USD[slug]
    : auPercentLabelLive(now)
    ? AU_FORMER_PRICES_AUD[slug]
    : undefined;
  if (!former) return undefined;
  const shown = Math.round((current / (1 - US_LABEL_PERCENT / 100)) * 100) / 100;
  return former >= shown ? shown : undefined;
}
