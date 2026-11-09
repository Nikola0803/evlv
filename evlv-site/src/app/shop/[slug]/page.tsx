import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug, getProducts, getShopListProducts } from "@/lib/products";
import { getCatalogProducts } from "@/lib/catalog";
import { getCoaMap } from "@/lib/coa-data";
import { getCoaLotPath, getEndotoxinReport } from "@/lib/coa-lots";
import { ProductClient } from "./ProductClient";
import { getProductImage, getGeneratedProductImage } from "@/lib/product-images";
import { ProductCard } from "@/components/product/ProductCard";
import { CompoundProductAuthority } from "@/components/seo/CompoundProductAuthority";
import { getCompoundHubForProduct } from "@/lib/compound-hubs";
import { ProductResearchContext } from "@/components/seo/ProductResearchContext";
import { getProductSeoContent } from "@/lib/product-seo-content";

import { getMarket } from "@/lib/market";

const MARKET = getMarket();
const SITE_URL = MARKET.siteUrl;

export function generateStaticParams() {
  return getProducts().map((product) => ({ slug: product.slug }));
}

async function resolveProduct(slug: string) {
  return (await getCatalogProducts()).find((product) => product.slug === slug) ?? getProductBySlug(slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await resolveProduct(slug);
  if (!product) return {};
  const productType = product.category === "peptides" ? "Research Peptide" : "Research Product";
  const seoContent = getProductSeoContent(product.slug);
  const title = product.slug === "klow-80mg"
    ? "KLOW Peptide 80mg Research Blend | Composition & COA"
    : seoContent?.title ?? product.seoTitle ?? `${product.name} ${productType} | COA & Purity`;
  const description = product.slug === "klow-80mg"
    ? "KLOW peptide 80mg research blend containing GHK-Cu, KPV, TB-500, and BPC-157. Review composition, exact-product COA documentation, and laboratory specifications. Research use only."
    : seoContent?.description ?? `${product.name}: ${product.shortDescription} ${product.purity ? `Reported purity: ${product.purity}.` : ""} Review current batch documentation. Research use only; not for human or veterinary use.`.trim();
  return {
    title,
    description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      images: [{ url: getGeneratedProductImage(product) ?? "/images/certified/evlv-hero-multi-vials.webp", width: 800, height: 800, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const catalog = await getCatalogProducts();
  const product = catalog.find((item) => item.slug === slug) ?? getProductBySlug(slug);
  if (!product) notFound();

  const siblingSlugs = new Set(product.variants?.map((variant) => variant.slug) ?? [product.slug]);
  const relatedProducts = getShopListProducts(catalog)
    .filter((item) => item.category === product.category && !siblingSlugs.has(item.slug))
    .slice(0, 4);

  const coaMap = await getCoaMap();
  const coa = coaMap[product.slug];
  const image = getProductImage(product);
  const compoundHub = getCompoundHubForProduct(product);
  const seoContent = getProductSeoContent(product.slug);
  const catalogSlugs = new Set(catalog.map((item) => item.slug));
  const seoRelated = seoContent?.related.filter((item) => catalogSlugs.has(item.slug)) ?? [];
  const absoluteImage = image.startsWith("http://") || image.startsWith("https://") ? image : `${SITE_URL}${image}`;
  const productForm = product.slug === "kpv-oral-500mcg"
    ? "Tablets"
    : product.format === "oral"
      ? "Oral research format"
      : product.format === "supplies"
        ? "Laboratory supply"
        : product.format === "nasal" || product.format === "device"
          ? "Research device"
          : "Lyophilized powder";
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/shop/${product.slug}#product`,
    url: `${SITE_URL}/shop/${product.slug}`,
    name: product.name,
    sku: product.sku,
    description: `${product.shortDescription} Research use only; not for human or veterinary use.`,
    image: [absoluteImage],
    category: product.categoryLabel,
    brand: { "@type": "Brand", name: "EVLV" },
    manufacturer: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/shop/${product.slug}`,
      priceCurrency: MARKET.currency,
      price: product.price,
      itemCondition: "https://schema.org/NewCondition",
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": `${SITE_URL}/#organization` },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: MARKET.country,
        },
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 15,
          currency: MARKET.currency,
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 2,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: MARKET.country,
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
        merchantReturnLink: `${SITE_URL}/returns`,
      },
    },
  };
  const klowFaq = product.slug === "klow-80mg" ? [
    { q: "What is KLOW peptide?", a: "KLOW is a trade name used for a multi-analyte research blend rather than a single peptide. EVLV's KLOW 80mg research material identifies GHK-Cu, KPV, TB-500, and BPC-157 as its four components." },
    { q: "What is in the KLOW peptide blend?", a: "The EVLV KLOW 80mg blend contains GHK-Cu, KPV, TB-500, and BPC-157. Exact-product analytical documentation should be reviewed to determine which identity, purity, and content results were reported for the current lot." },
    { q: "How is a KLOW blend evaluated in the laboratory?", a: "A multi-analyte blend should be evaluated against documentation that names the exact product and reports the methods and results for the identified components. A report for only one ingredient is not a substitute for an exact-product blend report." },
    { q: "Is KLOW approved by the FDA for human use?", a: "No. KLOW is not an FDA-approved drug. EVLV supplies this product only as a laboratory research material, not for human or veterinary use, and provides no dosing, administration, or therapeutic guidance." },
  ] : [];
  const faqJsonLd = klowFaq.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: klowFaq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  } : null;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
      { "@type": "ListItem", position: 3, name: product.name, item: `${SITE_URL}/shop/${product.slug}` },
    ],
  };
  // One FAQPage per page: the mechanism FAQ and the hub FAQ are merged so a
  // product with both does not emit two competing FAQPage entities.
  const productFaqItems = [...(seoContent?.faq ?? []), ...(compoundHub?.faq.slice(0, 3) ?? [])];
  const productFaqJsonLd = productFaqItems.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: productFaqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  } : null;

  return (
    <div className="cp-pdp-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }} />
      {productFaqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productFaqJsonLd).replace(/</g, "\\u003c") }} />}
      {faqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />}
      <div className="mx-auto max-w-[1400px] px-4 pb-4 pt-8 md:px-8 md:pt-10">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-charcoal/50" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-charcoal">Home</Link>
          <i className="ri-arrow-right-s-line" />
          <Link href="/shop" className="transition hover:text-charcoal">Shop</Link>
          <i className="ri-arrow-right-s-line" />
          <span className="font-medium text-charcoal">{product.name}</span>
        </nav>
      </div>
      <div className="mx-auto max-w-[1400px] px-4 pb-5 md:px-8">
        <ProductClient product={product} coa={coa} coaPath={coa ? getCoaLotPath(coa) : undefined} hasEndotoxinReport={Boolean(coa && getEndotoxinReport(coa.label))} />
      </div>
      <section className="cp-pdp-details" aria-labelledby="product-description-heading">
        <div>
          <small className="cp-pdp-kicker">Product information</small>
          <h2 id="product-description-heading">Product description</h2>
          <p>{product.description}</p>
          <p>EVLV fulfills research products from the United States and publishes product-specific batch documentation when a matching laboratory report is available. Testing methods and results are specific to the product and batch identified in each report.</p>
          <p>This product is supplied in the format shown on this page: {productForm.toLowerCase()}.</p>
          <p><strong>For laboratory research use only. Not for human or veterinary use.</strong></p>
        </div>
        <div>
          <small className="cp-pdp-kicker">At a glance</small>
          <h2>Research specifications</h2>
          <dl>
            <div><dt>Product</dt><dd>{product.name}</dd></div>
            <div><dt>SKU</dt><dd>{product.sku}</dd></div>
            <div><dt>Purity</dt><dd>{product.purity || "See current COA"}</dd></div>
            <div><dt>Form</dt><dd>{productForm}</dd></div>
            {product.casNumber && <div><dt>CAS number</dt><dd>{product.casNumber}</dd></div>}
            {product.avgMass && <div><dt>Verified content</dt><dd>{product.avgMass}</dd></div>}
          </dl>
        </div>
      </section>
      {seoContent && <ProductResearchContext content={seoContent} related={seoRelated} />}
      {compoundHub && <CompoundProductAuthority product={product} hub={compoundHub} />}
      {product.slug === "klow-80mg" && (
        <section className="cp-klow-research" aria-labelledby="klow-research-heading">
          <div className="cp-klow-research-inner">
            <header>
              <small className="cp-pdp-kicker">KLOW research reference</small>
              <h2 id="klow-research-heading">What is KLOW peptide?</h2>
              <p>KLOW is a trade name used for a multi-analyte research blend, not a single peptide sequence. EVLV&apos;s KLOW 80mg research material identifies four components: GHK-Cu, KPV, TB-500, and BPC-157.</p>
            </header>
            <div className="cp-klow-grid">
              <article><h3>Four identified analytes</h3><ul><li>GHK-Cu</li><li>KPV</li><li>TB-500</li><li>BPC-157</li></ul></article>
              <article><h3>Documentation to verify</h3><ul><li>Exact product and lot match</li><li>Named analytical methods</li><li>Per-analyte reported results</li><li>Issuing laboratory and test date</li></ul></article>
              <article><h3>Strict research scope</h3><p>KLOW is not an FDA-approved drug. This material is not for human or veterinary use. EVLV does not provide dosing, administration, reconstitution, therapeutic, or body-function guidance.</p></article>
            </div>
            <div className="cp-klow-faq">
              {klowFaq.map((item) => <details key={item.q}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}
            </div>
            <div className="cp-klow-links"><Link href="/klow-peptide">Read the KLOW composition and documentation guide</Link><Link href="/coas">Search the COA library</Link></div>
          </div>
        </section>
      )}
      {relatedProducts.length > 0 && (
        <section className="cp-related" aria-labelledby="related-products-heading">
          <header>
            <div><small>Continue researching</small><h2 id="related-products-heading">Related products</h2></div>
            <Link href={`/shop?category=${product.category}`}>View all products →</Link>
          </header>
          <div className="cp-product-grid">{relatedProducts.map((item) => <ProductCard key={item.id} product={item} coaVerified={Boolean(coaMap[item.slug])} />)}</div>
        </section>
      )}
    </div>
  );
}
