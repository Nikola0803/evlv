/**
 * The automatic multi-buy offer, one place for every banner, badge, popup,
 * PDP panel, cart and checkout line. It switches by itself on time, with no
 * deploy at the changeover:
 *  - EVLV rebrand BOGO until Thu Dec 10, 11:59:59 PM PT: the cheapest half
 *    of your single vials is free (floor(N/2)).
 *  - Then "Buy 2, Get 1 Free" until Sun Dec 6, 11:59:59 PM PT: the cheapest
 *    of every 3 single vials is free (floor(N/3)).
 * The CRM (peptide-saas src/lib/halloween-bogo-promotion.ts) has the same
 * dates and rules and is what actually charges; keep both in sync.
 * Kits never take either deal. The Australian site has its own standing
 * Buy 2 Get 1 + free welcome kit (au-stockup-offer.ts).
 * NEXT_PUBLIC_B2G1_DISABLED=1 hides the Buy 2 Get 1 copy (CRM: EVLV_B2G1_DISABLED=1).
 */
import { getMarketId, isAustralianMarket } from "./market";
import { isAuStockupLive } from "./au-stockup-offer";

/**
 * Dec 1 2026 (Nikola): the US store is back on normal pricing. From this
 * instant the US site shows no BOGO / Buy 2 Get 1 anywhere (bar, popup, cards,
 * product page, cart) and no Black Friday kit tiers. Product pages go back to
 * the 1 Vial / 3 / 5 / 10 Pack tiles with the Wholesale tile.
 * Must match peptide-saas EVLV_HALLOWEEN_ENDS_AT + KIT_TIER_ENDS_AT.
 * UK keeps its own setting; AU never had BOGO.
 */
export const US_NORMAL_PRICING_FROM = new Date("2026-12-01T20:00:00.000Z").getTime();

export function usNormalPricing(now = Date.now()): boolean {
  return getMarketId() === "US" && now >= US_NORMAL_PRICING_FROM;
}

/**
 * US deal switch (CRM Promotions page: Off / Buy 1 Get 1 / Buy 2 Get 1).
 * The root layout loads it from the CRM (live-deal.ts, cached ~60s) and
 * LiveDealProvider sets it before any client component renders, so every
 * banner, popup, card, product page and cart line follows the CRM switch.
 * undefined = not loaded (falls back to the dates below, which are all over).
 */
let liveDealKind: DealKind | null | undefined;

export function setLiveDealKind(kind: DealKind | null | undefined) {
  liveDealKind = kind;
}

/** True when the US deal comes from the CRM switch: it has no end date, so no countdowns or "ends ..." copy. */
export function dealIsOpenEnded(): boolean {
  if (isAuStockupLive()) return true;
  return getMarketId() === "US" && liveDealKind !== undefined;
}

export const BOGO_ENDS_AT = new Date("2026-12-11T07:59:59.000Z").getTime();
export const B2G1_STARTS_AT = BOGO_ENDS_AT;
// BOGO is the active rebrand offer. Keep the later B2G1 tier disabled rather
// than allowing the UI to silently switch to a different deal on Dec 11.
export const B2G1_ENDS_AT = BOGO_ENDS_AT;
// Optional "Buy 3, Get 2 Free" tier (5 for the price of 3). Must match the
// CRM's B3G2_TIER_ENABLED. Off until Nikola says yes.
export const B3G2_TIER_ENABLED = false;

export type DealKind = "bogo" | "b2g1";

function b2g1Disabled() {
  return process.env.NEXT_PUBLIC_B2G1_DISABLED === "1";
}

/** Which deal is live right now on this market, or null. */
export function currentDealKind(now = Date.now()): DealKind | null {
  if (isAustralianMarket()) return isAuStockupLive(now) ? "b2g1" : null;
  if (getMarketId() === "US" && liveDealKind !== undefined) return liveDealKind;
  if (usNormalPricing(now)) return null;
  if (now < BOGO_ENDS_AT) return "bogo";
  if (!b2g1Disabled() && now >= B2G1_STARTS_AT && now < B2G1_ENDS_AT) return "b2g1";
  return null;
}

/** Black Friday BOGO only (was-prices, giveaway, kit-era copy). */
export function isBogoLive(now = Date.now()): boolean {
  return currentDealKind(now) === "bogo";
}

/** Any automatic multi-buy deal (BOGO or Buy 2 Get 1) is live. */
export function isMultiBuyLive(now = Date.now()): boolean {
  return currentDealKind(now) !== null;
}

export function dealEndsAt(kind: DealKind | null = currentDealKind()): number {
  return kind === "b2g1" ? B2G1_ENDS_AT : BOGO_ENDS_AT;
}

/** Free units out of N eligible single vials (always the cheapest ones). */
export function dealFreeUnits(units: number, kind: DealKind): number {
  const n = Math.max(0, Math.floor(units));
  if (kind === "bogo") return Math.floor(n / 2);
  const b2g1 = Math.floor(n / 3);
  if (!B3G2_TIER_ENABLED) return b2g1;
  return Math.max(b2g1, Math.floor(n / 5) * 2 + (n % 5 >= 3 ? 1 : 0));
}

/** Price of N vials of one product under the deal (this product alone). */
export function dealTotal(unitPrice: number, vials: number, kind: DealKind): number {
  return unitPrice * (vials - dealFreeUnits(vials, kind));
}

/** Vials to add before the next free one. */
export function vialsToNextFree(units: number, kind: DealKind): number {
  const now = dealFreeUnits(units, kind);
  let n = units;
  while (dealFreeUnits(n, kind) === now && n - units < 6) n += 1;
  return n - units;
}

export interface DealCopy {
  kind: DealKind;
  /** Event name, e.g. "Black Friday" / "Stock-Up Week". */
  event: string;
  /** "Buy 1, Get 1 Free" style headline. */
  name: string;
  /** Short lowercase form for sentences. */
  nameLower: string;
  /** Very short bar label. */
  short: string;
  /** Card badge: big text + small text. */
  badgeBig: string;
  badgeSmall: string;
  badgeTitle: string;
  /** One-line rule. */
  rule: string;
  /** Rule with mixing explained. */
  ruleLong: string;
  /** Applied banner title in cart/checkout. */
  applied: string;
  /** Discount row label in totals. */
  rowLabel: string;
  /** Short name for combined rows ("BOGO + kit pricing"). */
  tag: string;
  /** Minimum vials to unlock the first free one. */
  minUnits: number;
  endLabel: string;
  endShort: string;
  utm: string;
}

const COPY: Record<DealKind, DealCopy> = {
  bogo: {
    kind: "bogo",
    event: "EVLV Rebranding",
    name: "Buy 1, Get 1 Free",
    nameLower: "buy one, get one free",
    short: "BOGO sale",
    badgeBig: "−50%",
    badgeSmall: "BOGO · Buy 2",
    badgeTitle: "Buy 1, get 1 free: add 2 and the cheaper one is free (50% off a pair of the same product). Auto-applied at checkout.",
    rule: "Buy any 2 vials, the cheaper one is free.",
    ruleLong: "Mix any products: the cheapest half of your vials is free (out of 4, the 2 cheapest).",
    applied: "EVLV Rebranding BOGO applied",
    rowLabel: "EVLV Rebranding BOGO",
    tag: "BOGO",
    minUnits: 2,
    endLabel: "Thu Dec 10, 11:59 PM PT",
    endShort: "Dec 10",
    utm: "evlv_rebrand_bogo_2026",
  },
  b2g1: {
    kind: "b2g1",
    event: "Stock-Up Week",
    name: B3G2_TIER_ENABLED ? "Buy 2, Get 1 Free · Buy 3, Get 2 Free" : "Buy 2, Get 1 Free",
    nameLower: "buy 2, get 1 free",
    short: "Buy 2 Get 1",
    badgeBig: B3G2_TIER_ENABLED ? "−40%" : "−33%",
    badgeSmall: "Buy 2 · Get 1",
    badgeTitle: "Buy 2, get 1 free: add 3 single vials and the cheapest one is free. Auto-applied at checkout.",
    rule: B3G2_TIER_ENABLED ? "Buy 2, get 1 free. Buy 3, get 2 free." : "Buy any 2 vials, get a 3rd free.",
    ruleLong: B3G2_TIER_ENABLED
      ? "Mix any products: the cheapest of every 3 vials is free, and 5 vials cost the price of 3."
      : "Mix any products: the cheapest of every 3 vials is free (out of 6, the 2 cheapest).",
    applied: "Buy 2, Get 1 Free applied",
    rowLabel: "Buy 2, Get 1 Free",
    tag: "Buy 2 Get 1",
    minUnits: 3,
    endLabel: "Sun Dec 6, 11:59 PM PT",
    endShort: "Sun Dec 6",
    utm: "b2g1_stockup_2026",
  },
};

export function dealCopy(kind: DealKind | null = currentDealKind()): DealCopy {
  const copy = COPY[kind ?? "bogo"];
  // AU standing offer: Buy 2 Get 1 + free welcome kit, no end date, no kits on AU.
  if (copy.kind === "b2g1" && isAuStockupLive()) {
    return {
      ...copy,
      event: "EVLV",
      name: "Buy 2, Get 1 Free",
      short: "Buy 2 Get 1 + free kit",
      badgeTitle: "Buy 2, get 1 free: add 3 vials and the cheapest one is free. Auto-applied at checkout.",
      ruleLong: "Mix any products: the cheapest of every 3 vials is free (out of 6, the 2 cheapest), plus a free welcome kit with every order.",
      applied: "Buy 2, Get 1 Free applied",
      rowLabel: "Buy 2, Get 1 Free",
      endLabel: "",
      endShort: "",
      utm: "au_b2g1_welcome_kit",
    };
  }
  // CRM switch deals are not tied to the rebrand event or a date.
  if (dealIsOpenEnded()) return { ...copy, event: "EVLV", applied: `${copy.name} applied`, rowLabel: copy.name, endLabel: "", endShort: "" };
  return copy;
}

/** Offer printed on the shareable flyer and the wallet passes. */
export function currentOffer(now = Date.now()): string {
  const kind = currentDealKind(now);
  return kind ? COPY[kind].name : "evlvpeptides.com";
}
