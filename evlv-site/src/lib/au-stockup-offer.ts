/**
 * AU standing offer (Dec 3 2026, Nikola): "Buy 2 vials, get 1 free" plus a
 * free welcome kit (1 x BAC water 10 ml) on every AU order. It matches the
 * supplier's own offer and has no end date.
 * The CRM (peptide-saas src/lib/au-stockup-offer.ts) is what actually charges:
 * the cheapest of every 3 vials is free and one BAC water is $0. Keep the
 * start date in sync.
 *
 * Dec 9 2026: OFF by default. AU prices now match Peptides Express, which is
 * close to our cost, so a free third vial (and a free BAC water) would sell
 * at a loss. Turn it back on with NEXT_PUBLIC_AU_STOCKUP_ENABLED=1 here and
 * AU_STOCKUP_ENABLED=1 in the CRM (both, or the site promises what checkout
 * won't charge). NEXT_PUBLIC_AU_STOCKUP_DISABLED=1 still forces it off.
 */
import { getMarketId } from "./market";

export const AU_STOCKUP_STARTS_AT = new Date("2026-12-03T00:00:00.000Z").getTime();

export function isAuStockupLive(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_AU_STOCKUP_DISABLED === "1") return false;
  if (process.env.NEXT_PUBLIC_AU_STOCKUP_ENABLED !== "1") return false;
  return getMarketId() === "AU" && now >= AU_STOCKUP_STARTS_AT;
}

/**
 * AU Christmas drops (Dec 4-16): a vial at today's drop price is its own deal
 * and does not count toward Buy 2 Get 1 (CRM auDropSkipsMultiBuy). Both
 * switch to stacking with NEXT_PUBLIC_AU_DROPS_STACK_B2G1=1 / AU_DROPS_STACK_B2G1=1.
 */
export function auDropSkipsDeal(): boolean {
  return isAuStockupLive() && process.env.NEXT_PUBLIC_AU_DROPS_STACK_B2G1 !== "1";
}
