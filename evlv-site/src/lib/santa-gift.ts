/**
 * Santa's gift drop (EVLV US + AU, Christmas 2026; AU from Dec 9 with the same
 * $75 minimum in A$, once the AU welcome kit was switched off).
 *
 * After a visitor has been on the site for SANTA_DELAY_SECONDS, a Santa sled
 * flies over the page and drops one free BAC water (10 ml) into the cart. A
 * claim clock starts (10 minutes). The gift is free on orders whose products
 * reach the minimum (default $75, set by the CRM). When the clock runs out
 * the gift leaves the cart.
 *
 * The CRM makes it real (peptide-saas src/lib/santa-gift.ts):
 *  - GET  /api/store/santa-gift  says whether the drop runs, the minimum and the clock;
 *  - POST /api/store/santa-gift  returns a signed claim token;
 *  - checkout with santaGiftToken prices one BAC unit at $0, and refuses an
 *    expired claim (SANTA_GIFT_EXPIRED) or a cart under the minimum
 *    (SANTA_GIFT_MIN_SPEND).
 * If the CRM does not answer (older deploy, kill switch), nothing shows.
 *
 * Site switches: NEXT_PUBLIC_SANTA_GIFT=0 hides it, NEXT_PUBLIC_SANTA_GIFT_DELAY_SECONDS
 * changes the delay. Preview right away with ?santa=1.
 */

export const SANTA_GIFT_SLUG = "bacteriostatic-water-10ml";
export const SANTA_PACK_LABEL = "Santa's gift";

/** Nikola's own Santa artwork goes here (transparent PNG/WebP, sled facing right). Empty = drawn sled. */
export const SANTA_SLED_IMAGE = process.env.NEXT_PUBLIC_SANTA_SLED_IMAGE ?? "";

const DEFAULT_DELAY_SECONDS = 20;
/** A visitor whose gift ran out (or who removed it) can get a new drop after this long. */
export const SANTA_REDROP_AFTER_MS = 48 * 60 * 60 * 1000;
/** On the checkout page the CRM still honours the claim this long after the clock (CRM SANTA_GIFT_GRACE_MS is 15 min). */
export const SANTA_CHECKOUT_GRACE_MS = 10 * 60 * 1000;

export const SANTA_HIDDEN_ROUTES = ["/checkout", "/order-success", "/payment", "/login", "/register", "/account", "/card", "/wholesale"];

export function santaDelayMs(): number {
  const raw = Number(process.env.NEXT_PUBLIC_SANTA_GIFT_DELAY_SECONDS);
  return (Number.isFinite(raw) && raw >= 0 ? raw : DEFAULT_DELAY_SECONDS) * 1000;
}

export function santaSwitchedOff(): boolean {
  const flag = process.env.NEXT_PUBLIC_SANTA_GIFT?.trim().toLowerCase();
  return flag === "0" || flag === "off" || flag === "false";
}

export interface SantaConfig {
  live: true;
  minSpendCents: number;
  claimSeconds: number;
  gift: { slug: string; name: string; regularPriceCents: number };
}

export type SantaState =
  | { status: "claimed"; token: string; expiresAt: number; minSpendCents: number }
  | { status: "done"; at: number };

const STATE_KEY = "evlv_santa_gift_v1";
const ARRIVED_KEY = "evlv_santa_arrived_v1";
export const SANTA_EVENT = "evlv:santa-gift";

export function readSantaState(): SantaState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.status === "claimed" && typeof parsed.token === "string" && typeof parsed.expiresAt === "number") return parsed;
    if (parsed?.status === "done" && typeof parsed.at === "number") return parsed;
  } catch { /* storage unavailable */ }
  return null;
}

export function writeSantaState(state: SantaState | null) {
  try {
    if (state) window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
    else window.localStorage.removeItem(STATE_KEY);
  } catch { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent(SANTA_EVENT));
}

/** The live claim, or null once the clock (plus checkout grace when asked) has run out. */
export function activeSantaClaim(now = Date.now(), graceMs = 0) {
  const state = readSantaState();
  if (state?.status !== "claimed") return null;
  return now < state.expiresAt + graceMs ? state : null;
}

/** First page view of this browser session: the delay counts across page changes. */
export function santaArrivedAt(now = Date.now()): number {
  try {
    const raw = Number(window.sessionStorage.getItem(ARRIVED_KEY));
    if (Number.isFinite(raw) && raw > 0 && raw <= now) return raw;
    window.sessionStorage.setItem(ARRIVED_KEY, String(now));
  } catch { /* storage unavailable */ }
  return now;
}

/** Can this visitor get a drop now (no live claim, no recent one)? */
export function santaCanDrop(now = Date.now()): boolean {
  const state = readSantaState();
  if (!state) return true;
  if (state.status === "claimed") return false;
  return now - state.at > SANTA_REDROP_AFTER_MS;
}
