/**
 * EVLV Australia welcome offer (Dec 9 2026, Nikola). Replaces the AU Buy 2
 * Get 1, which sells below cost at the new Peptides Express-matched prices.
 *
 * Shown: "up to 30% off" on the prices themselves (us-price-label.ts, real
 * pre-cut AU prices only) plus an extra 10% off the first order for anyone
 * who joins the email list or creates an account.
 * Charged: the personal single-use WELCOME10-xxxx code the CRM issues on
 * sign-up (peptide-saas welcome-coupon.ts) and auto-applies at checkout. On
 * AU the CRM keeps the full 10% at the new prices (au-welcome-offer.ts).
 *
 * Off switch: NEXT_PUBLIC_AU_WELCOME_OFFER=0 (hides the popup and bar copy;
 * the CRM code itself keeps working, as on every market).
 */
import { getMarketId } from "./market";
import { isAuStockupLive } from "./au-stockup-offer";

export const AU_WELCOME_PERCENT = 10;

export function auWelcomeOfferLive(now = Date.now()): boolean {
  if (process.env.NEXT_PUBLIC_AU_WELCOME_OFFER === "0") return false;
  // The Buy 2 Get 1 is its own offer; never advertise both at once.
  return getMarketId() === "AU" && !isAuStockupLive(now);
}
