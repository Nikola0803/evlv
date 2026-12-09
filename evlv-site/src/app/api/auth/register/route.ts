import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";
import { validateRegistrationEmail } from "@/lib/email-validation";
import { guardSubmission, withoutGuardFields } from "@/lib/bot-guard";

export const runtime = "nodejs";

// POST /api/auth/register { email, password, name?, marketingOptIn? }
// Proxies to the CRM's /api/store/auth/register, scoped to the EVLV brand.
export async function POST(req: Request) {
  if (!crmConfigured()) {
    return NextResponse.json({ error: "Account creation isn't configured yet. Set CRM_API_URL / CRM_ORG_API_KEY / CRM_STORE_DOMAIN." }, { status: 503 });
  }
  const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const blocked = await guardSubmission(req, raw, { label: "register" });
  if (blocked) return blocked;
  const body = withoutGuardFields(raw);
  const emailError = await validateRegistrationEmail((body as { email?: unknown }).email);
  if (emailError) {
    return NextResponse.json({ error: emailError }, { status: 400 });
  }
  const { ok, status, data } = await crmFetch("/api/store/auth/register", body);
  return NextResponse.json(data, { status: ok ? 200 : status });
}
