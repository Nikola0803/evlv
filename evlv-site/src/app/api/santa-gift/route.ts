import { NextResponse } from "next/server";
import { crmConfigured, crmFetch, crmGet } from "@/lib/crm-proxy";
import { getMarketId } from "@/lib/market";

export const runtime = "nodejs";

const SANTA_MARKETS = new Set(["US", "AU"]);

// Santa's gift drop (src/lib/santa-gift.ts). Proxies the CRM's
// /api/store/santa-gift: GET = is it running + minimum + clock,
// POST = a signed claim token for checkout. EVLV US and AU (CRM decides per brand).

export async function GET() {
  if (!SANTA_MARKETS.has(getMarketId()) || !crmConfigured()) return NextResponse.json({ live: false });
  const { ok, data } = await crmGet("/api/store/santa-gift", { revalidate: 60 });
  if (!ok || !data || typeof data !== "object" || (data as { live?: unknown }).live !== true) {
    return NextResponse.json({ live: false });
  }
  return NextResponse.json(data);
}

export async function POST() {
  if (!SANTA_MARKETS.has(getMarketId()) || !crmConfigured()) return NextResponse.json({ error: "Not available" }, { status: 409 });
  const { ok, status, data } = await crmFetch("/api/store/santa-gift", {});
  if (!ok) return NextResponse.json(data ?? { error: "Not available" }, { status: status || 409 });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
