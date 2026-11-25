// Approved wholesale accounts live on the partner portal (separate app).
// The public /wholesale page on this site is the SEO landing page; prices are
// only ever shown inside the portal after an account is approved and signed in.
export const WHOLESALE_PORTAL_URL = (process.env.NEXT_PUBLIC_WHOLESALE_PORTAL_URL ?? "https://distributions.evlvpeptides.com").replace(/\/$/, "");
export const WHOLESALE_APPLY_URL = `${WHOLESALE_PORTAL_URL}/#apply`;
// Approved partners order through their www account (Wholesale tab), which
// shows CRM case pricing only after the CRM confirms an APPROVED partner.
export const WHOLESALE_LOGIN_URL = "/account?tab=wholesale";
