import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";

export const runtime = "nodejs";

// POST /api/coupons/validate - proxies to the CRM's own
// /api/store/coupons/validate: a dry-run preview of exactly what a coupon
// code would discount, using the same resolveCoupons()/evaluateCoupons()
// logic runCheckout() uses for the real order (including the wholesale-
// margin floor), so the number shown here is never wrong at checkout.
// Body: { items: [{slug, quantity}], code }.
export async function POST(req: Request) {
  if (!crmConfigured()) {
    return NextResponse.json({ valid: false, discountCents: 0, errors: [{ code: "", reason: "Store not connected" }] });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const items = Array.isArray(body.items) ? body.items : [];
  const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail : undefined;
  const wholesaleCheckout = body.wholesaleCheckout === true;

  // Automatic non-stackable promotions (GLP pair, Research Set). Check without
  // a code first so a stored coupon can't combine with or replace the event.
  const automatic = await crmFetch("/api/store/coupons/validate", { items, customerEmail, wholesaleCheckout });
  if (automatic.ok) {
    const automaticData = automatic.data as Record<string, unknown>;
    if (
      automaticData.automaticPromotion === "GLP_PAIR_OCT_2026" ||
      automaticData.automaticPromotion === "RESEARCH_SET_OCT_2026" ||
      automaticData.automaticPromotion === "JOIN25_FIRST_ORDER" ||
      automaticData.automaticPromotion === "HALLOWEEN_BOGO_2026"
    ) {
      // Black Friday "extra 50%" code is the one code allowed on top of BOGO;
      // the CRM decides whether it applies (bf-extra-half.ts there).
      const typed = typeof body.code === "string" ? body.code.trim() : "";
      if (automaticData.automaticPromotion === "HALLOWEEN_BOGO_2026" && automaticData.extraHalfMode === "code" && typed) {
        const withCode = await crmFetch("/api/store/coupons/validate", { items, code: typed, customerEmail, wholesaleCheckout });
        if (withCode.ok && (withCode.data as Record<string, unknown>).extraHalfApplied === true) {
          return NextResponse.json({ ...(withCode.data as Record<string, unknown>), stackingDisabled: true });
        }
      }
      return NextResponse.json({ ...automaticData, stackingDisabled: true });
    }
  }

  const { ok, status, data } = await crmFetch("/api/store/coupons/validate", body);
  // The CRM is authoritative because it knows whether this customer is an
  // approved wholesale partner (40% ceiling) or retail (30% ceiling), and
  // applies the same calculation again when the order is actually created.
  return NextResponse.json(data, { status: ok ? 200 : status });
}
