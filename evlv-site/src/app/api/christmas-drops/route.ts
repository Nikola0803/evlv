import { NextResponse } from "next/server";
import { crmConfigured, crmGet } from "@/lib/crm-proxy";

export const dynamic = "force-dynamic";

/** Browser-safe view of the CRM's live deal calendar for checkout. */
export async function GET() {
  if (!crmConfigured()) return NextResponse.json({ live: false }, { status: 503 });
  const { ok, data } = await crmGet("/api/store/christmas-drops", { revalidate: 0 });
  return NextResponse.json(data ?? { live: false }, { status: ok ? 200 : 503 });
}
