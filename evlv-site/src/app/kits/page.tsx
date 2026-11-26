import type { Metadata } from "next";
import { getCatalogProducts } from "@/lib/catalog";
import { notFound } from "next/navigation";
import { getMarket } from "@/lib/market";
import { KitsClient, type KitProduct } from "./KitsClient";

export const metadata: Metadata = {
  title: "Black Friday Kit Pricing",
  description: "10-vial research kits. The more kits in your cart, the lower every kit price. Through Cyber Monday.",
  alternates: { canonical: "/kits" },
  robots: { index: false, follow: true },
};

export default async function KitsPage() {
  const market = getMarket();
  // No kit sale on the Australian site.
  if (market.id === "AU") notFound();
  const catalog = await getCatalogProducts();
  const kits: KitProduct[] = catalog
    .filter((product) => product.inStock && product.bulkOption?.qty === 10 && product.format !== "supplies")
    .map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      kitPrice: product.bulkOption!.price,
      // Kits are always available from the supplier (owner, Nov 25); vial
      // stock does not limit them, only shipping time.
      maxKits: 20,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const products = Object.fromEntries(catalog.filter((p) => kits.some((k) => k.id === p.id)).map((p) => [p.id, p]));
  return <KitsClient kits={kits} products={products} isUS={market.id === "US"} />;
}
