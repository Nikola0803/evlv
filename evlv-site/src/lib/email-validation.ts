import "server-only";
import { promises as dns } from "dns";

/**
 * Free, no-API-key email screening for registration. Two layers:
 * 1. A static blocklist of known disposable/throwaway email providers.
 * 2. An MX (falling back to A/AAAA) lookup on the domain, which catches
 *    typo'd or non-existent domains like "tet.com" that can't receive mail
 *    at all — the same check a $0 "is this domain real" tool would run.
 * Neither layer confirms the specific mailbox exists (that needs a paid
 * verification API); this only rejects addresses that are structurally or
 * provably undeliverable.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.info", "sharklasers.com",
  "10minutemail.com", "10minutemail.net", "temp-mail.org", "tempmail.com",
  "yopmail.com", "throwawaymail.com", "getnada.com", "trashmail.com",
  "fakeinbox.com", "mailnesia.com", "dispostable.com", "maildrop.cc",
  "mintemail.com", "mytemp.email", "spambog.com", "moakt.com",
  "emailondeck.com", "33mail.com", "mohmal.com", "tempail.com",
  "crazymailing.com", "inboxkitten.com", "spamgourmet.com", "mailcatch.com",
  "example.com", "test.com", "tet.com",
]);

export async function validateRegistrationEmail(rawEmail: unknown): Promise<string | null> {
  if (typeof rawEmail !== "string") return "Enter a valid email address.";
  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return "Enter a valid email address.";

  const domain = email.split("@")[1];
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return "Disposable or temporary email addresses can't be used to register. Use a real email address.";
  }

  try {
    const mx = await dns.resolveMx(domain);
    if (mx.length > 0) return null;
  } catch {
    // fall through to the A/AAAA fallback below
  }
  try {
    await dns.resolve(domain);
    return null;
  } catch {
    return "That email domain doesn't appear to accept mail. Check for a typo and try again.";
  }
}
