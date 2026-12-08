import { NextResponse } from "next/server";
import { clientIp, verifyTurnstile } from "@/lib/turnstile";

export const runtime = "nodejs";

/**
 * POST /api/contact { name, email, subject, message }
 * Proxies to the CRM's /api/forms/submit, which creates a real Conversation
 * (channel: CONTACT_FORM) visible in the CRM's Support inbox. That endpoint
 * authenticates with a per-brand `publicKey` (from TrackingConfig, the same
 * key the tracking pixel uses) rather than the x-store-domain/x-store-api-key
 * pair the rest of this proxy uses -- see peptide-saas's
 * src/app/api/forms/submit/route.ts.
 *
 * Bot protection, cheapest first:
 *  1. Honeypot: `company` is a hidden field people never see. Filled = bot.
 *  2. Timing: a person can't fill this form in under 3 seconds.
 *  3. Cloudflare Turnstile token (invisible), when TURNSTILE_SECRET_KEY is set.
 * Bots caught by 1 or 2 get a fake "ok" so they don't learn to adapt.
 * The CRM call carries CRM_FORMS_SECRET so the CRM can refuse posts that
 * skip this route and hit crm.evlvpeptides.com/api/forms/submit directly.
 */
const MIN_FILL_MS = 3_000;
export async function POST(req: Request) {
  const publicKey = process.env.CRM_CONTACT_FORM_KEY;
  if (!process.env.CRM_API_URL || !publicKey) {
    return NextResponse.json({ error: "Contact form isn't connected to the CRM yet." }, { status: 503 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const source = typeof body.source === "string" ? body.source.trim() : "au-redesign-contact";

  const honeypot = typeof body.company === "string" ? body.company.trim() : "";
  const elapsedMs = typeof body.elapsedMs === "number" ? body.elapsedMs : null;
  if (honeypot || (elapsedMs !== null && elapsedMs < MIN_FILL_MS)) {
    console.warn("[contact] dropped bot submission", { honeypot: Boolean(honeypot), elapsedMs });
    return NextResponse.json({ ok: true });
  }

  const captcha = await verifyTurnstile(body.turnstileToken, clientIp(req));
  if (!captcha.ok) {
    console.warn("[contact] turnstile rejected", captcha.reason);
    return NextResponse.json(
      { error: "We couldn't verify your browser. Please refresh the page and try again, or email us directly." },
      { status: 400 },
    );
  }

  if (!name || name.length > 100 || !/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || !subject || subject.length > 100 || !message || message.length > 2000) {
    return NextResponse.json({ error: "Please check your name, email, subject and message." }, { status: 400 });
  }

  try {
    const res = await fetch(`${process.env.CRM_API_URL}/api/forms/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.CRM_FORMS_SECRET ? { "x-forms-secret": process.env.CRM_FORMS_SECRET } : {}),
      },
      body: JSON.stringify({ publicKey, name, email, phone: phone || undefined, subject, message, source }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.ok ? 200 : res.status });
  } catch (error) {
    console.error("[contact] CRM request failed", error);
    return NextResponse.json({ error: "The message service is temporarily unavailable. Please try again." }, { status: 502 });
  }
}
