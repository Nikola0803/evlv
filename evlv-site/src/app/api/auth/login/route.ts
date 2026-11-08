import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";
import { isBlockedEmail, BLOCKED_REDIRECT_URL } from "@/lib/blocked-emails";

export const runtime = "nodejs";

// POST /api/auth/login { email, password }
// Proxies to the CRM's /api/store/auth/login, scoped to the EVLV brand.
export async function POST(req: Request) {
  if (!crmConfigured()) {
    return NextResponse.json({ error: "Sign-in isn't configured yet. Set CRM_API_URL / CRM_ORG_API_KEY / CRM_STORE_DOMAIN." }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  if (typeof body.email === "string" && isBlockedEmail(body.email)) {
    return NextResponse.json({ blocked: true, redirectUrl: BLOCKED_REDIRECT_URL });
  }
  const { ok, status, data } = await crmFetch("/api/store/auth/login", body);
  return NextResponse.json(data, { status: ok ? 200 : status });
}
