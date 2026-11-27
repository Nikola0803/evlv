/**
 * Black Friday 2026 offer config shared by the popup, the countdown bar and
 * the cart. Every date here is a real cutoff that the CRM also enforces:
 *  - US BOGO + kit tiers end Mon Nov 30, 11:59:59 PM PT (promo-offer.ts, kit-sale.ts).
 *  - AU 40% sale ends at the same instant (CRM au-black-friday-sale.ts, PR #70).
 *  - The free BAC water gift ends Fri Nov 27, 11:59:59 PM PT
 *    (CRM src/lib/free-bac-gift.ts gives one 10 ml vial at $0 on any order
 *    that also has another product; the site only shows and adds it).
 */
import { BOGO_ENDS_AT } from "./promo-offer";
import { getMarketId, type MarketId } from "./market";

export const BF_SALE_ENDS_AT = BOGO_ENDS_AT;
export const AU_BF_SALE_STARTS_AT = new Date("2026-11-27T00:00:00.000Z").getTime();

export const FREE_BAC_SLUG = "bacteriostatic-water-10ml";
export const FREE_BAC_PACK_LABEL = "Free gift · today only";
export const FREE_BAC_ENDS_AT = new Date("2026-11-28T07:59:59.000Z").getTime();

// Black Friday vial shot from Nikola (Nov 27). Use a new file name when
// swapping it so the image cache never serves the old one. Never bronze.
export const BF_POPUP_IMAGE = "/images/bf/evlv-bf-popup-glp3r.webp";

export type BfPopupMode = "bogo" | "kits" | "au40";

function marketId(): MarketId {
  return getMarketId();
}

export function isFreeBacLive(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_FREE_BAC_DISABLED === "1") return false;
  const market = marketId();
  if (market !== "US" && market !== "AU") return false;
  return now < FREE_BAC_ENDS_AT;
}

/**
 * AU popup, countdown bar and HIGH CRO sale section: on by default during the
 * AU sale window (evlv #148 + CRM #70 are live). NEXT_PUBLIC_AU_BF_POPUP=0
 * hides just the popup/bar/section; NEXT_PUBLIC_AU_BF_SALE_DISABLED=1 turns
 * off the whole AU sale.
 */
export function isAuBfSaleLive(now = Date.now()): boolean {
  if (marketId() !== "AU") return false;
  if (process.env.NEXT_PUBLIC_AU_BF_POPUP === "0") return false;
  if (process.env.NEXT_PUBLIC_AU_BF_SALE_DISABLED === "1") return false;
  return now >= AU_BF_SALE_STARTS_AT && now < BF_SALE_ENDS_AT;
}

export function isUsBfSaleLive(now = Date.now()): boolean {
  return marketId() === "US" && now < BF_SALE_ENDS_AT;
}

/** Sale end shown in copy, in the shopper's market time. */
export function saleEndLabel(): string {
  return marketId() === "AU" ? "Tue 1 Dec, 6:59 PM AEDT" : "Mon Nov 30, 11:59 PM PT";
}

export function freeBacEndLabel(): string {
  return marketId() === "AU" ? "Sat 28 Nov, 6:59 PM AEDT" : "tonight, 11:59 PM PT";
}
