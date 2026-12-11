import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!crmConfigured()) return NextResponse.json({ error: "Gift cards are not connected yet." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  if (!body || typeof body.token !== "string" || typeof body.code !== "string") {
    return NextResponse.json({ error: "Sign in and enter a gift-card code." }, { status: 400 });
  }
  const { ok, status, data } = await crmFetch("/api/store/gift-cards/redeem", body);
  return NextResponse.json(data, { status: ok ? 200 : status });
}
