/**
 * Black Friday 2026 offer config shared by the popup, the countdown bar and
 * the cart. Every date here is a real cutoff that the CRM also enforces:
 *  - US BOGO + kit tiers end Mon Nov 30, 11:59:59 PM PT (promo-offer.ts, kit-sale.ts).
 *  - AU 40% sale ends at the same instant (CRM au-black-friday-sale.ts, PR #70).
 *  - The free BAC water gift ends Fri Nov 27, 11:59:59 PM PT
 *    (CRM src/lib/free-bac-gift.ts gives one 10 ml vial at $0 on any order
 *    that also has another product; the site only shows and adds it).
 */
import { currentDealKind, dealCopy, dealEndsAt } from "./promo-offer";
import { getMarketId, type MarketId } from "./market";
import { isAuStockupLive } from "./au-stockup-offer";

// AU's standalone 40% Black Friday offer retains its original cutoff. It is
// not extended by the US-only EVLV rebrand BOGO.
export const BF_SALE_ENDS_AT = new Date("2026-12-01T07:59:59.000Z").getTime();
export const AU_BF_SALE_STARTS_AT = new Date("2026-11-27T00:00:00.000Z").getTime();

export const FREE_BAC_SLUG = "bacteriostatic-water-10ml";
export const FREE_BAC_PACK_LABEL = "Free gift · today only";
export const FREE_BAC_ENDS_AT = new Date("2026-11-28T07:59:59.000Z").getTime();

// Black Friday vial shot from Nikola (Nov 27). Use a new file name when
// swapping it so the image cache never serves the old one. Never bronze.
export const BF_POPUP_IMAGE = "/images/bf/evlv-bf-popup-glp3r.webp";

export type BfPopupMode = "bogo" | "b2g1" | "kits" | "au40";

function marketId(): MarketId {
  return getMarketId();
}

/**
 * Christmas gift days (US only): the same free BAC water, for whole days
 * midnight to midnight US Eastern. The list comes from the CRM
 * (/api/store/christmas-drops, written on <body data-xmas-gift-days> by the
 * root layout), so the site never offers a gift before the CRM gives it.
 * NEXT_PUBLIC_CHRISTMAS_GIFT_DAYS overrides ("off" cancels).
 */
export function christmasGiftDays(): string[] {
  const fromCrm = typeof document !== "undefined" ? document.body?.dataset.xmasGiftDays ?? "" : "";
  const raw = (process.env.NEXT_PUBLIC_CHRISTMAS_GIFT_DAYS ?? fromCrm).trim();
  if (!raw) return [];
  if (/^(off|0|none)$/i.test(raw)) return [];
  return raw.split(",").map((d) => d.trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
}

const ET_PARTS = () =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });

/** "YYYY-MM-DD" in US Eastern for an instant. */
export function easternDay(now = Date.now()): string {
  const p = ET_PARTS().formatToParts(new Date(now));
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${g("year")}-${g("month")}-${g("day")}`;
}

/** The instant the US Eastern day containing `now` ends (next midnight ET). */
export function easternDayEnd(now = Date.now()): number {
  const p = ET_PARTS().formatToParts(new Date(now));
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  const wall = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
  const offset = wall - Math.floor(now / 1000) * 1000; // ET minus UTC, in ms
  const nextMidnightWall = Date.UTC(n("year"), n("month") - 1, n("day") + 1);
  const guess = nextMidnightWall - offset;
  // Correct across a DST change during the night.
  const p2 = ET_PARTS().formatToParts(new Date(guess));
  const h = Number(p2.find((x) => x.type === "hour")?.value ?? 0);
  return h === 0 ? guess : h === 23 ? guess + 3600_000 : guess - 3600_000;
}

function christmasGiftLive(now: number): boolean {
  return marketId() === "US" && christmasGiftDays().includes(easternDay(now));
}

export function isFreeBacLive(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_FREE_BAC_DISABLED === "1") return false;
  const market = marketId();
  if (market !== "US" && market !== "AU") return false;
  // AU welcome kit: 1 free BAC water on every order, no end date.
  return now < FREE_BAC_ENDS_AT || christmasGiftLive(now) || isAuStockupLive(now);
}

/** When the free BAC water gift that is live now ends (in the past when none is). */
export function freeBacEndsAt(now = Date.now()): number {
  if (now < FREE_BAC_ENDS_AT) return FREE_BAC_ENDS_AT;
  // AU welcome kit has no end: keep the gift clock a year ahead (never shown).
  if (isAuStockupLive(now)) return now + 365 * 86_400_000;
  return christmasGiftLive(now) ? easternDayEnd(now) : FREE_BAC_ENDS_AT;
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

/**
 * US popup + countdown bar: on while BOGO runs, then while Buy 2 Get 1 runs
 * (switches by itself at Mon Nov 30, 11:59:59 PM PT, see promo-offer.ts).
 */
/** AU welcome kit (free BAC water on every order, no end date) is live. */
export function isWelcomeKitLive(now = Date.now()): boolean {
  return isAuStockupLive(now) && isFreeBacLive(now);
}

export function isUsDealLive(now = Date.now()): boolean {
  return marketId() === "US" && currentDealKind(now) !== null;
}

/** When the sale shown in the popup / bar ends (AU 40%, US BOGO or B2G1). */
export function saleEndsAt(now = Date.now()): number {
  if (marketId() === "AU") return BF_SALE_ENDS_AT;
  return dealEndsAt(currentDealKind(now));
}

/** Sale end shown in copy, in the shopper's market time. */
export function saleEndLabel(): string {
  return marketId() === "AU" ? "Tue 1 Dec, 6:59 PM AEDT" : dealCopy().endLabel;
}

export function freeBacEndLabel(): string {
  if (Date.now() >= FREE_BAC_ENDS_AT) return "tonight, 11:59 PM ET";
  return marketId() === "AU" ? "Sat 28 Nov, 6:59 PM AEDT" : "tonight, 11:59 PM PT";
}
