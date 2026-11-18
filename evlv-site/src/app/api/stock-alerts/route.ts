import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";

export const runtime = "nodejs";

// POST /api/stock-alerts { email, productSlug } - "Notify me" on a sold-out
// product. Proxies to the CRM's /api/store/stock-alerts, which saves the
// request (StockAlertSubscription). Nothing is emailed here: the CRM's
// back-in-stock event fires later, when the product is restocked.
export async function POST(req: Request) {
  if (!crmConfigured()) {
    return NextResponse.json({ error: "Stock alerts aren't available right now." }, { status: 503 });
  }
  const body = (await req.json().catch(() => ({}))) as { email?: unknown; productSlug?: unknown };
  const email = String(body.email ?? "").trim().toLowerCase();
  const productSlug = String(body.productSlug ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !productSlug) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const { ok, status, data } = await crmFetch("/api/store/stock-alerts", { email, productSlug });
  // 409 = the CRM already shows it in stock; tell the shopper to refresh.
  return NextResponse.json(data, { status: ok ? 200 : status });
}
