import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";
import { PENS } from "@/lib/pens-catalog";

export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" };

// POST /api/pens { token } - returns the VIP pens catalogue only when the
// server can confirm access: an APPROVED membership resolved by the CRM from
// the session token, or a request Vercel geolocates to Canada (the existing
// Canadian-market exception). Everyone else gets 403 and no product data.
export async function POST(req: Request) {
  const isCanada = req.headers.get("x-vercel-ip-country") === "CA";
  let approved = false;
  if (!isCanada && crmConfigured()) {
    const body = await req.json().catch(() => ({}));
    const token = typeof body?.token === "string" ? body.token : "";
    if (token) {
      const { ok, data } = await crmFetch("/api/store/membership/status", { token });
      approved = ok && data?.status === "APPROVED";
    }
  }
  if (!isCanada && !approved) {
    return NextResponse.json({ pens: [] }, { status: 403, headers: NO_STORE });
  }
  return NextResponse.json({ pens: PENS, isCanada }, { headers: NO_STORE });
}
