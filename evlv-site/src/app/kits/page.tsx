import type { Metadata } from "next";
import { getCatalogProducts } from "@/lib/catalog";
import { notFound } from "next/navigation";
import { getMarket } from "@/lib/market";
import { getProductImage } from "@/lib/product-images";
import { KitsClient, type KitProduct } from "./KitsClient";
import { KITS_FAQ } from "./kits-content";

const TITLE = "Cheap Peptide Kits | USA Made 10-Vial Research Kits";
const DESCRIPTION =
  "Cheap peptide kits from EVLV: USA made 10-vial research kits with the price per vial on every card, lot-specific COAs and tracked U.S. shipping. Research use only.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/kits" },
  robots: { index: true, follow: true },
  keywords: ["cheap peptide kits", "USA made peptide kits", "peptide kits", "research peptide kits", "10 vial peptide kit"],
  openGraph: {
    type: "website",
    url: `${getMarket().siteUrl}/kits`,
    title: `${TITLE} | EVLV`,
    description: DESCRIPTION,
  },
};

function jsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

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

  const siteUrl = market.siteUrl;
  const pageUrl = `${siteUrl}/kits`;
  const absolute = (src: string) => (src.startsWith("http") ? src : `${siteUrl}${src}`);
  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: "Cheap Peptide Kits",
    description: DESCRIPTION,
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: {
      "@type": "ItemList",
      name: "Peptide kits (10 vials)",
      numberOfItems: kits.length,
      itemListElement: kits.map((kit, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: `${kit.name} Kit (10 vials)`,
          url: `${siteUrl}/shop/${kit.slug}?kit=1`,
          image: absolute(getProductImage(kit)),
          brand: { "@type": "Brand", name: "EVLV" },
          category: "Research peptide kit",
          offers: {
            "@type": "Offer",
            price: kit.kitPrice.toFixed(2),
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: `${siteUrl}/shop/${kit.slug}?kit=1`,
          },
        },
      })),
    },
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Peptide Kits", item: pageUrl },
    ],
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: KITS_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(collection) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faq) }} />
      <KitsClient kits={kits} products={products} isUS={market.id === "US"} />
    </>
  );
}
