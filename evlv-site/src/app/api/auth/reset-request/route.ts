import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";

export const runtime = "nodejs";

// POST /api/auth/reset-request { email }
// Proxies to the CRM's /api/store/auth/reset-request, scoped to this brand.
// Always 200s (the CRM itself avoids user enumeration) unless CRM is down.
export async function POST(req: Request) {
  if (!crmConfigured()) {
    return NextResponse.json({ error: "Password reset isn't configured yet. Set CRM_API_URL / CRM_ORG_API_KEY / CRM_STORE_DOMAIN." }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  const { ok, status, data } = await crmFetch("/api/store/auth/reset-request", body);
  return NextResponse.json(data, { status: ok ? 200 : status });
}
