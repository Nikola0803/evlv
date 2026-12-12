import { getMarket } from "@/lib/market";
import { getBrand } from "@/lib/brand";
import { currentOffer } from "@/lib/promo-offer";

/**
 * Shared content for the Apple Wallet and Google Wallet referral passes.
 *
 * A pass carries only public information: the person's referral/partner
 * code and their public ?ref= link (the same thing the flyer QR code holds).
 * No account data, so the endpoints need no login. The code format is
 * validated so nothing arbitrary is printed on a pass.
 */
export type PassKind = "referral" | "partner";

export const PASS_CODE_RE = /^[A-Z0-9][A-Z0-9_-]{3,23}$/;

export function parsePassRequest(url: URL): { code: string; kind: PassKind } | null {
  const code = (url.searchParams.get("code") ?? "").trim().toUpperCase();
  const kind: PassKind = url.searchParams.get("kind") === "partner" ? "partner" : "referral";
  if (!PASS_CODE_RE.test(code)) return null;
  return { code, kind };
}

export function passContent(code: string, kind: PassKind) {
  const siteUrl = getMarket().siteUrl;
  const brand = getBrand().name;
  const link = `${siteUrl}/?ref=${encodeURIComponent(code)}`;
  return {
    siteUrl,
    link,
    serial: `${kind}-${code}`,
    codeLabel: "YOUR CODE",
    perkLabel: "SCAN TO SHOP",
    perkValue: currentOffer(),
    description: kind === "partner" ? `${brand} partner pass` : `${brand} referral pass`,
    terms:
      kind === "partner"
        ? "Orders placed through this link within 60 days of a scan are attributed to your partner account. Commission is 30% on a first eligible paid order and 15% on eligible repeats. No commission on your own orders."
        : `Friends who shop through this link get the current ${brand} deal automatically. You earn 30% on their first eligible paid order and 15% on eligible repeats within 60 days of a scan. Cash out at $50 or spend it in store. No commission on your own orders.`,
    ruo: "For laboratory research use only. Not for human consumption. Must be 21+ to purchase.",
  };
}

/** Env values may be pasted as PEM or as base64 of the PEM (easier in Vercel). */
export function pemFromEnv(name: string): string | null {
  const raw = process.env[name]?.trim();
  if (!raw) return null;
  if (raw.includes("-----BEGIN")) return raw.replace(/\\n/g, "\n");
  try {
    return Buffer.from(raw, "base64").toString("utf8");
  } catch {
    return null;
  }
}
