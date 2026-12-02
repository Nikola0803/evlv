/**
 * Christmas / holiday look (snow, pine sprigs, festive accents).
 *
 * One switch: NEXT_PUBLIC_HOLIDAY_THEME on the Vercel project.
 * - "0" / "off" / "false": holiday look off right away.
 * - "1" / "on" / "true": holiday look on, ignoring the end date.
 * - unset: on until HOLIDAY_THEME_ENDS_AT, then off by itself.
 *
 * Purely visual: no prices, discounts or checkout behaviour change here.
 * Every market (US, UK, AU) shares this code, so set the env per project to
 * keep one market plain.
 */
// Thu Jan 7 2027, 11:59 PM PT (covers Dec 25 and Orthodox Christmas Jan 7).
export const HOLIDAY_THEME_ENDS_AT = new Date("2027-01-08T07:59:59Z");

export function isHolidayThemeOn(now: number = Date.now()): boolean {
  const flag = process.env.NEXT_PUBLIC_HOLIDAY_THEME?.trim().toLowerCase();
  if (flag === "0" || flag === "off" || flag === "false") return false;
  if (flag === "1" || flag === "on" || flag === "true") return true;
  return now < HOLIDAY_THEME_ENDS_AT.getTime();
}

/**
 * Christmas drops copy ("daily drops, surprise free gifts, random free carts").
 * OFF until the mechanic really exists at checkout/CRM: advertising gifts or
 * free carts that are never handed out is false advertising, and random free
 * carts tied to a purchase need sweepstakes rules (free way to enter) in the US.
 * Turn on with NEXT_PUBLIC_HOLIDAY_DROPS=1 once it is live.
 */
export function holidayDropsOn(): boolean {
  return isHolidayThemeOn() && process.env.NEXT_PUBLIC_HOLIDAY_DROPS === "1";
}
