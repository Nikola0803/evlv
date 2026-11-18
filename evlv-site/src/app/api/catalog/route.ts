import { NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  // Includes sold-out products (inStock: false) so the shop grid can show
  // them with "Notify me"; see also lib/use-live-stock.ts.
  const products = await getCatalogProducts();
  return NextResponse.json({ products, syncedAt: new Date().toISOString() }, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
