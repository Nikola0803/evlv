export const BLOCKED_REDIRECT_URL = "https://warriorpeptides.com/";

const BLOCKED_EMAILS = new Set([
  "scottdumas79@gmail.com",
  "patrick.dumas1986@gmail.com",
  "jeremiahweilert6@gmail.com",
  "support@valkyriepeptides.com",
  "jerweilert@yahoo.com",
  "jw55teach@gmail.com",
  "djw231us@yahoo.com",
  "jw@seotuners.com",
  "rgnxsup@gmail.com",
  "compliance+valkyriepeps-com@review.tagadapay.io",
  "support+test@valkyriepeptides.com",
  "valkpeps05@gmail.com",
  "valkyriepeps.marina845@passmail.net",
]);

export function isBlockedEmail(email: string): boolean {
  return BLOCKED_EMAILS.has(email.toLowerCase().trim());
}
