import Image from "next/image";
import Link from "next/link";
import { getShopListProducts } from "@/lib/products";
import { getCatalogProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { getCoaEntries, getCoaMap } from "@/lib/coa-data";
import { CroHome } from "@/components/home/CroHome";
import { getChristmasDrops } from "@/lib/christmas-drops";
import { loadLiveDealKind } from "@/lib/live-deal";
import { WelcomeOffer } from "@/components/home/WelcomeOffer";
import { ResearchSetCampaignHomeHero } from "@/components/promotion/ResearchSetCampaign";
import { DeferredBackgrounds } from "@/components/performance/DeferredBackgrounds";
import { getMarket } from "@/lib/market";

const CATEGORIES = [
  { title: "Shop Peptides", sub: "Browse the research catalogue", href: "/research-peptides", image: "category-peptides.webp" },
  { title: "Bioregulators", sub: "Research catalogue and documentation", href: "/bioregulators", image: "category-bioregulators.webp" },
  { title: "Metabolic Research", sub: "Single, dual, and triple receptor classes", href: "/metabolic-research-peptides", image: "category-lipotropics.webp" },
  { title: "Peptide Blends", sub: "Multi-analyte research catalogue", href: "/peptide-blends", image: "category-capsules.webp" },
  { title: "Shop Sales", sub: "Limited-time savings", href: "/shop", image: "category-sale.webp" },
];

const WHY = [
  ["U.S.-Based Fulfillment", "Inventory is dispatched from the United States with tracked delivery.", "why-manufacturing.webp"],
  ["Independent 3rd-Party Reports", "Matching product and batch reports are published when available.", "why-testing.webp"],
  ["Real People, Real Support", "Full-time U.S.-based support via chat, phone, or email.", "why-support.webp"],
  ["Same-Day / Next-Day Shipping", "Tracked domestic delivery for dependable arrival.", "why-shipping.webp"],
];

const TICKER = [
  ["U.S. Fulfillment", 0],
  ["Product-Specific COAs", 1],
  ["Transparent Batch Data", 3],
  ["Independent Lab Reports", 2],
  ["Buy More, Save More", 3],
  ["7 days a week support", 4],
] as const;

const FAQ = [
  ["Are EVLV products intended for human use?", "No. Every product sold by EVLV is supplied strictly for laboratory and analytical research. Products are not for human or veterinary consumption."],
  ["Who can purchase research products from EVLV?", "Purchasers must be at least 21 years old, understand safe laboratory handling requirements, and have a legitimate research purpose."],
  ["How can I verify the batch I receive?", "Use the lot number on your vial or carton in our COA Library to open the corresponding Certificate of Analysis and testing documentation."],
  ["How does EVLV verify purity and identity?", "Available batches are supported by independent analytical testing, including HPLC purity reporting and identity documentation where applicable."],
  ["When will my research order dispatch?", "In-stock orders placed before 2 PM ET are prioritized for same-day processing. Tracking is provided when the shipment is accepted by the carrier."],
  ["Can I speak with someone before ordering?", "Yes. Our U.S.-based support team can help with documentation, order status, wholesale inquiries, and general product information without providing medical advice."],
] as const;

/**
 * Which landing the US homepage shows:
 * - "high-cro" = HIGH CRO landing (BOGO, kits, P2P steps, COA proof, reviews),
 *                the default on US and AU (AU gets its own version, see CroHome.tsx)
 * - "ruo"      = RUO landing, the original documentation-first page
 * HOME_LAYOUT=ruo on a Vercel project switches that site back ("cro" still
 * works as an alias for high-cro). ?home=high-cro or ?home=ruo previews
 * either one on any deploy.
 */
type HomeLanding = "high-cro" | "ruo";
function parseLanding(value: string | undefined): HomeLanding | null {
  const v = value?.trim().toLowerCase();
  if (v === "high-cro" || v === "highcro" || v === "cro") return "high-cro";
  if (v === "ruo") return "ruo";
  return null;
}
function homeLayout(param: string | string[] | undefined): HomeLanding {
  return parseLanding(Array.isArray(param) ? param[0] : param) ?? parseLanding(process.env.HOME_LAYOUT) ?? "high-cro";
}

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const market = getMarket();
  const isAu = market.id === "AU";
  const { home } = await searchParams;
  if (homeLayout(home) === "high-cro") {
    const [catalog, coas, , drops] = await Promise.all([getCatalogProducts(), getCoaEntries(), loadLiveDealKind(), getChristmasDrops()]);
    return <CroHome products={catalog} coas={coas} drops={drops} />;
  }
  const why = isAu ? [
    ["Same-Day from Sydney", "In-stock orders confirmed before the daily cutoff ship the same business day from Sydney.", "why-manufacturing.webp"],
    WHY[1],
    ["Real People, Real Support", "Responsive support for Australian catalogue and order questions.", "why-support.webp"],
    ["Tracked Dispatch", "Carrier tracking is provided after dispatch.", "why-shipping.webp"],
  ] : WHY;
  const ticker: ReadonlyArray<readonly [string, number]> = isAu ? [["Same-Day Dispatch from Sydney", 0], ...TICKER.slice(1)] : TICKER;
  const products = getShopListProducts(await getCatalogProducts()).slice(0, 8);
  const coaMap = await getCoaMap();
  return (
    <div className="cp-home">
      <DeferredBackgrounds />
      <ResearchSetCampaignHomeHero />

      <section className={`cp-ticker${isAu ? " cp-ticker-au" : ""}`} data-defer-background aria-label="EVLV trust standards"><div className="cp-ticker-track">{[0,1].map(group => <div className="cp-ticker-group" key={group}>{ticker.map(([item,icon]) => <span key={item}><i style={{backgroundPosition:`${icon * 25}% center`}} /><b>{item}</b></span>)}</div>)}</div></section>

      <section className="cp-categories cp-wrap">{CATEGORIES.map(card => <Link key={card.title} href={card.href} className="cp-category" data-defer-background data-background-key={card.image}><span><b>{card.title}</b><small>{card.sub}</small></span></Link>)}</section>

      <section className="cp-section cp-wrap" id="products"><header className="cp-section-head"><div><small>Transparent documentation</small><h2>Our Featured Collection</h2></div><p>Research-ready products with exact COA availability clearly identified.</p></header><div className="cp-product-grid">{products.map(product => <ProductCard key={product.id} product={product} coaVerified={Boolean(coaMap[product.slug])} />)}</div><div className="cp-center"><Link className="cp-primary" href="/shop">Discover All Products</Link></div></section>

      <section className="cp-quality"><div className="cp-wrap"><div><small>Quality assurance</small><h2>Documented Products.<br />Transparent Results.</h2><p>Exact product and batch reports are published when available, with unmatched documentation clearly distinguished.</p><div className="cp-quality-links"><Link href="/coas">View COA Reports</Link><Link href="/sourcing">Our testing standards</Link>{!isAu && <Link href="/research-peptides-usa">Research peptides USA guide</Link>}<Link href="/klow-peptide">What is KLOW peptide?</Link></div></div><Image src="/images/certified/evlv-quality-transparency-v2.webp" alt="EVLV GLP3-R research vial with lot-specific COA label detail" width={1200} height={800} sizes="(min-width: 981px) 50vw, 100vw" /></div></section>

      <section className="cp-section cp-proof cp-wrap"><header className="cp-proof-title"><h2>Driven by science, we deliver<br /><span>trusted documentation</span></h2></header><div className="cp-proof-grid"><article className="cp-proof-main" data-defer-background><small>DOCUMENTATION-FIRST QUALITY</small><h3>Published reports</h3><div><b>EXACT MATCHES, CLEARLY LABELED</b><p>Product, batch, purity, identity, and content details where reported.</p><Link href="/coas">View reports →</Link></div></article><article className="cp-proof-review" data-defer-background><small>VERIFIED RESEARCHER REVIEWS</small><h3>Reviewed by Researchers</h3><p>Read what researchers say.</p></article><article className="cp-proof-ship" data-defer-background><small>NEXT-DAY DISPATCH</small><h3>Shipped Priority Fast</h3></article><article className="cp-proof-science" data-defer-background><small>PREMIUM QUALITY</small><h3>Science-Driven Innovation</h3><p>Precision-led research products with transparent batch documentation where available.</p><Link href="/sourcing">Explore testing standards →</Link></article></div></section>

      <section className="cp-section cp-manufacturing cp-wrap"><Image src="/images/certified/evlv-manufacturing-lab.webp" alt="EVLV laboratory quality process" width={1000} height={1000} sizes="(min-width: 981px) 50vw, 100vw" /><div><small>PRECISION AT EVERY STEP</small><h2>Documentation-First Quality</h2><p>Our catalog emphasizes identifiable products, published reports, and traceable batch records rather than unsupported blanket claims.</p><Link className="cp-primary" href="/about">Read More About Us</Link></div></section>

      <section className="cp-section cp-why"><div className="cp-wrap"><h2>Why Choose Us?</h2><div>{why.map(([title,copy,image]) => <article key={title}><Image src={`/images/certified/${image}`} alt="" width={216} height={216} sizes="(min-width: 621px) 122px, 108px" /><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>

      <section className="cp-section cp-faq cp-wrap"><h2>Want to learn more?</h2>{FAQ.map(([q,a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{isAu ? a.replace("2 PM ET", "the published daily cutoff").replace("U.S.-based support team", "Australian-market support team") : a}</p></details>)}</section>

      <WelcomeOffer />
    </div>
  );
}
