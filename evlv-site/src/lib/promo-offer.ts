/**
 * The offer printed on the shareable flyer and the wallet passes. One place
 * to change it when the promotion changes. Black Friday BOGO ends
 * Nov 30, 11:59 PM PT (same cutoff as the layout metadata).
 */
export const BOGO_ENDS_AT = new Date("2026-12-01T07:59:59.000Z").getTime();

export function currentOffer(now = Date.now()): string {
  return now < BOGO_ENDS_AT ? "Buy 1, Get 1 Free" : "evlvpeptides.com";
}

export function isBogoLive(now = Date.now()): boolean {
  return now < BOGO_ENDS_AT;
}
