import { cookies } from "next/headers";
import { getCatalogProducts } from "@/lib/catalog";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  if (cookieStore.get("evlv_research_access")?.value !== "1") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const products = await getCatalogProducts();
  const prices: Record<string, number> = {};
  const bulkOptions: Record<string, { qty: number; price: number; savePercent: number }> = {};
  for (const p of products) {
    prices[p.slug] = p.price;
    if (p.bulkOption) bulkOptions[p.slug] = p.bulkOption;
  }
  return NextResponse.json({ prices, bulkOptions });
}
