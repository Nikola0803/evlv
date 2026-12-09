import "server-only";
import { NextResponse } from "next/server";
import { clientIp, verifyTurnstile } from "@/lib/turnstile";

/**
 * One spam check for every public form route (contact, newsletter popups,
 * pens waitlist, giveaway, heroes discount, wholesale, account register).
 * Pairs with the useBotCheck() hook on the client, which sends `hp`,
 * `elapsedMs` and `turnstileToken` with the form.
 *
 * Cheapest first:
 *  1. Honeypot (`hp`, or the contact form's older `company`): a hidden input
 *     people never see. Filled = bot.
 *  2. Timing: filled faster than a person can type. Missing elapsedMs is
 *     allowed so a cached old page doesn't break; Turnstile covers that case.
 *  3. Cloudflare Turnstile token, required once TURNSTILE_SECRET_KEY is set.
 *
 * Bots caught by 1 or 2 get a fake success so they don't learn to adapt.
 * Returns a response to send back, or null when the submission may go on.
 */
export async function guardSubmission(
  req: Request,
  body: Record<string, unknown>,
  { label, minMs = 3_000, honeypotField = "hp" }: { label: string; minMs?: number; honeypotField?: string },
): Promise<NextResponse | null> {
  const trap = body[honeypotField];
  const honeypot = typeof trap === "string" ? trap.trim() : "";
  const elapsedMs = typeof body.elapsedMs === "number" ? body.elapsedMs : null;
  if (honeypot || (elapsedMs !== null && elapsedMs < minMs)) {
    console.warn(`[${label}] dropped bot submission`, { honeypot: Boolean(honeypot), elapsedMs });
    return NextResponse.json({ ok: true });
  }

  const captcha = await verifyTurnstile(body.turnstileToken, clientIp(req));
  if (!captcha.ok) {
    console.warn(`[${label}] turnstile rejected`, captcha.reason);
    return NextResponse.json(
      { error: "We couldn't verify your browser. Please refresh the page and try again." },
      { status: 400 },
    );
  }
  return null;
}

/** The body without the bot-check fields, for forwarding to the CRM. */
export function withoutGuardFields<T extends Record<string, unknown>>(body: T): T {
  const rest = { ...body };
  delete rest.hp;
  delete rest.elapsedMs;
  delete rest.turnstileToken;
  return rest;
}
