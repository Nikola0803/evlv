// Approved wholesale accounts live on the partner portal (separate app).
// The public /wholesale page on this site is the SEO landing page; prices are
// only ever shown inside the portal after an account is approved and signed in.
export const WHOLESALE_PORTAL_URL = (process.env.NEXT_PUBLIC_WHOLESALE_PORTAL_URL ?? "https://distributions.evlvpeptides.com").replace(/\/$/, "");
export const WHOLESALE_APPLY_URL = `${WHOLESALE_PORTAL_URL}/#apply`;
export const WHOLESALE_LOGIN_URL = `${WHOLESALE_PORTAL_URL}/login`;
