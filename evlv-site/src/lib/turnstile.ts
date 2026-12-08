/**
 * Server-side check for Cloudflare Turnstile tokens (the invisible bot check
 * on the contact form). Turnstile is off until TURNSTILE_SECRET_KEY is set
 * on the Vercel project, so the form keeps working exactly as before while
 * the keys are being created.
 *
 * Docs: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */
const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileResult = { ok: true; skipped?: boolean } | { ok: false; reason: string };

export function turnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY);
}

export async function verifyTurnstile(token: unknown, remoteIp?: string | null): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true, skipped: true };
  if (typeof token !== "string" || !token || token.length > 2048) return { ok: false, reason: "missing-token" };

  const form = new URLSearchParams({ secret, response: token });
  if (remoteIp) form.set("remoteip", remoteIp);

  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean; "error-codes"?: string[] };
    if (data.success) return { ok: true };
    return { ok: false, reason: (data["error-codes"] ?? []).join(",") || "rejected" };
  } catch (error) {
    // Cloudflare unreachable: let the message through rather than lose a real
    // customer. The honeypot and timing checks in the route still apply.
    console.error("[turnstile] siteverify failed", error);
    return { ok: true, skipped: true };
  }
}

/** First IP in x-forwarded-for (Vercel sets it), for Turnstile's remoteip hint. */
export function clientIp(req: Request): string | null {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd ? fwd.split(",")[0].trim() || null : req.headers.get("x-real-ip");
}
