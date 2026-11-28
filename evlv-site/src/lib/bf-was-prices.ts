/**
 * Genuine prior single-vial USD prices, shown struck through on product
 * cards during the Black Friday sale. Never edit these upward or add a slug
 * without a real prior price.
 *
 * Source: this repo's catalog (src/lib/products.ts) at commits 1cac44e
 * (Oct 24), 1ed7e9c (Oct 28), 540f886 (Nov 2) and dd7285c (Nov 6), 2026.
 * The price was identical at all four, so it was offered for at least two
 * weeks before the Nov 11 price list (7b2f885) lowered it. Excluded: SKUs
 * added after Oct 24, prices that changed in that window, SKUs whose price
 * did not drop, and two drops over 70% (5-amino-1mq-30mg, hexarelin-2mg)
 * that look like old pricing errors rather than a real regular price.
 */
import { isBogoLive } from "./promo-offer";

export const BF_WAS_PRICES_USD: Record<string, number> = {
  "aod-9604-5mg": 61.75,
  "bpc-157-10mg": 57.0,
  "bpc-157-5mg": 39.99,
  "cagrilintide-10mg": 137.75,
  "cjc-ipa-blend-10mg": 90.25,
  "cjc-ipa-blend-20mg": 142.5,
  "dsip-10mg": 42.75,
  "dsip-15mg": 57.0,
  "epitalon-10mg": 93.26,
  "epitalon-50mg": 147.25,
  "evlv-1-10mg": 66.5,
  "evlv-1-30mg": 119.99,
  "evlv-1-5mg": 49.99,
  "evlv-2-10mg": 80.75,
  "evlv-2-30mg": 147.25,
  "evlv-3-10mg": 71.25,
  "evlv-3-15mg": 129.99,
  "evlv-3-20mg": 125.99,
  "evlv-3-30mg": 180.5,
  "ghk-cu-100mg": 80.75,
  "ghk-cu-50mg": 39.99,
  "ghrp-6-5mg": 57.0,
  "glow-70mg": 147.25,
  "glutathione-1500mg": 95.0,
  "ipamorelin-10mg": 85.5,
  "klow-80mg": 171.0,
  "kpv-10mg": 71.25,
  "ll-37-10mg": 97.82,
  "melanotan-i-10mg": 66.5,
  "melanotan-ii-10mg": 47.5,
  "mots-c-10mg": 71.25,
  "nad-1000mg": 104.5,
  "nad-500mg": 76.0,
  "pt-141-10mg": 47.5,
  "selank-10mg": 71.25,
  "semax-10mg": 71.25,
  "sermorelin-10mg": 71.25,
  "sermorelin-5mg": 71.25,
  "tb-500-10mg": 71.25,
  "tesamorelin-10mg": 95.0,
};

/** The struck-through price to show, or undefined. USD single vial only. */
export function bfWasPrice(slug: string, currentUsd: number, now = Date.now()): number | undefined {
  if (!isBogoLive(now)) return undefined;
  const was = BF_WAS_PRICES_USD[slug];
  return was && was > currentUsd ? was : undefined;
}
