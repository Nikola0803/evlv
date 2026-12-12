import Image from "next/image";
import { US_TEN_PACK_PERCENT } from "@/lib/quantity-pricing";
import Link from "next/link";
import type { Product } from "@/lib/types";
import type { CoaEntry } from "@/lib/coa-data";
import { getCoaLotPath } from "@/lib/coa-lots";
import { getProductImage } from "@/lib/product-images";
import { currentDealKind, dealCopy, dealIsOpenEnded } from "@/lib/promo-offer";
import { isKitSaleLive } from "@/lib/kit-sale";
import { isAuBfSaleLive, saleEndLabel } from "@/lib/bf-offer";
import { getMarket } from "@/lib/market";
import { AU_24H, AU_CUTOFF_LABEL, AU_DISPATCH_CUTOFF, AU_SAME_DAY, AU_SAME_DAY_DETAIL } from "@/lib/au-dispatch";
import { getBrand } from "@/lib/brand";
import { isHolidayThemeOn } from "@/lib/holiday";
import { dropsScheduled, type ChristmasDrops } from "@/lib/christmas-drops";
import { ChristmasDrop } from "./ChristmasDrop";
import { auPercentLabelLive, usLabelWasPrice, usPercentLabelLive } from "@/lib/us-price-label";
import { AU_WELCOME_PERCENT, auWelcomeOfferLive } from "@/lib/au-welcome-offer";
import { CroCountdown, CroGiftNote, CroSellerCard } from "./CroHomeClient";
import "./cro-home.css";

/*
 * US homepage in the conversion layout (announcement bar, one-CTA hero, sale
 * strip, best sellers, trust strip, kits, three steps, COA proof, categories,
 * FAQ, final offer). Every claim here is backed by the code or the published
 * records: BOGO and kit terms mirror promo-offer.ts / kit-sale.ts (what the
 * CRM charges), the COA card is the real DPS-7594640 report, and payment
 * copy matches the checkout's "How paying works" box. There are no buyer
 * reviews on file yet, so there is no reviews section (never invent one).
 *
 * Australia gets the same layout with AU truths only: no BOGO and no kits
 * (the CRM gives AU neither), the 40% Black Friday sale only while
 * isAuBfSaleLive() (on during the AU sale unless NEXT_PUBLIC_AU_BF_POPUP=0), card
 * payment through our payment partner, tracked Australian delivery, AU support email,
 * and (since Dec 3 2026) the same lot COA card as US: the AU COA library
 * publishes the same certificate, shown exactly as printed. Since Dec 9 2026
 * AU copy leads with same-day dispatch from Sydney (au-dispatch.ts) and a
 * "Based in Australia" band; testing copy never claims an Australian lab.
 */

// Featured vials, in this order when in stock. Curated, not sales-ranked.
const FEATURED = ["evlv-3-10mg", "evlv-2-10mg", "bpc-157-10mg", "klow-80mg", "ghk-cu-50mg", "mots-c-10mg", "tesamorelin-10mg", "wolverine-10mg"];
const FEATURED_KITS = ["evlv-3-10mg", "bpc-157-10mg", "evlv-2-10mg"];

// The proof card shows one real report, exactly as printed on the PDFs
// (/coas/evlv-dps-7594640.pdf and its separate endotoxin report).
const PROOF_LOT = "DPS-7594640";

const CATEGORIES = [
  { title: "Research Peptides", sub: "Single compounds", href: "/research-peptides", image: "/images/certified/evlv-category-research-peptides-trio.png" },
  { title: "GLPs", sub: "GLP research series", href: "/metabolic-research-peptides", image: "/images/certified/evlv-category-glps-pair.png" },
  { title: "Peptide Blends", sub: "KLOW, GLOW and more", href: "/peptide-blends", image: "/images/certified/evlv-category-peptide-blends-vial.png" },
  { title: "Peptide Kits", sub: "10 vials per kit", href: "/peptide-kits", image: "/images/certified/evlv-category-peptide-kits-box.png" },
];

const AU_FAQ: ReadonlyArray<readonly [string, string]> = [
  ["How does the Black Friday sale work?", `Every product is 40% off, already shown in the price, with no code needed. Quantity savings for 3, 5 or 10 vials still apply on top. Coupons and other discounts do not stack with the sale. It ends ${saleEndLabel()}.`],
  ["How do I pay?", "Pay with card or crypto. After you enter your delivery details you continue to our secure hosted payment page. EVLV never sees or stores your payment details."],
  ["Are EVLV products intended for human use?", "No. Every product sold by EVLV is supplied strictly for laboratory and analytical research. Products are not for human or veterinary consumption."],
  ["How can I verify the batch I receive?", "Use the lot number on your vial or carton in our COA Library to open the matching Certificate of Analysis and testing documentation."],
  ["How is each lot tested?", "Batches are sent to an independent third-party laboratory for UPLC-MS purity and identity testing, with a separate endotoxin report where available. The certificates are published in the COA Library, matched to the lot number, so you can read the result before you order."],
  ["Where do orders ship from, and how fast?", `${AU_SAME_DAY_DETAIL} Carrier tracking is emailed once the parcel is accepted.`],
  ["Can I speak with someone before ordering?", "Yes. Use the secure contact form or chat. We help with documentation and order status questions, without giving medical advice."],
];

const B2G1_FAQ: readonly [string, string] = ["How does Buy 2, Get 1 Free work?", "Add any 3 eligible single vials and the cheapest one is free, applied automatically at checkout with no code. Mix and match across the catalogue: out of 6 vials the 2 cheapest are free, out of 9 the 3 cheapest. Kits are not included, and the offer does not stack with other discounts. It ends Sun Dec 6, 11:59 PM PT."];

const FAQ: ReadonlyArray<readonly [string, string]> = [
  ["How does the EVLV Rebranding BOGO work?", "Add any 2 eligible single vials and the cheaper one is free, applied automatically at checkout with no code. Every extra pair gets another free item: out of 4 vials the 2 cheapest are free, out of 10 the 5 cheapest. Kits are not part of BOGO (they have their own kit pricing), and BOGO does not stack with other discounts. The event ends Thu Dec 10, 11:59 PM PT."],
  ["How do I pay?", "Pay by credit card, Apple Pay, Google Pay, Venmo, Zelle, Cash App or crypto. Choose Venmo, Zelle or Cash App at checkout to save 5%: the next screen gives you your exact total, a one-tap pay link (Cash App / Venmo) and your order code, and the payment account shows as Warrior Distributions, EVLV's payment partner. Card, Apple Pay, Google Pay and crypto continue to a secure hosted payment page."],
  ["Are EVLV products intended for human use?", "No. Every product sold by EVLV is supplied strictly for laboratory and analytical research. Products are not for human or veterinary consumption."],
  ["How can I verify the batch I receive?", "Use the lot number on your vial or carton in our COA Library to open the matching Certificate of Analysis and testing documentation."],
  ["When will my research order dispatch?", "In-stock orders placed before 2 PM ET are prioritized for same-day processing once payment is confirmed. Tracking is provided when the carrier accepts the shipment."],
  ["Can I speak with someone before ordering?", "Yes. Use the secure contact form or chat. We help with documentation, order status and wholesale questions, without giving medical advice."],
];

/**
 * Hero rating row ("★★★★★ 2,000+ verified reviews"), linking to EVLV's
 * reviews on VerifiedPeptideReviews.com. HOME_REVIEW_COUNT / HOME_REVIEW_URL
 * override the defaults; HOME_REVIEW_RATING adds a score like "4.9".
 */
function heroRating() {
  // Nikola (Nov 27): EVLV has 2,000+ reviews on VerifiedPeptideReviews.com.
  // Env vars can override; the star score shows only when a real rating is set.
  const rating = Number(process.env.HOME_REVIEW_RATING);
  const count = Math.floor(Number(process.env.HOME_REVIEW_COUNT || 2000));
  if (!(count > 0)) return null;
  return {
    rating: rating > 0 && rating <= 5 ? rating.toFixed(1) : "",
    count: count.toLocaleString("en-US"),
    url: process.env.HOME_REVIEW_URL || "https://verifiedpeptidereviews.com",
  };
}

function numericPurity(purity?: string) {
  return purity && /^\d+(\.\d+)?%$/.test(purity.trim()) ? purity.trim() : undefined;
}

export function CroHome({ products, coas, drops: dropData = null }: { products: Product[]; coas: CoaEntry[]; drops?: ChristmasDrops | null }) {
  const brand = getBrand();
  const warrior = brand.id === "WARRIOR";
  const visual = (warriorImage: string, evlvImage: string) => warrior ? `/images/warrior/${warriorImage}` : evlvImage;
  const market = getMarket();
  const au = market.id === "AU";
  // AU and UK both show the "Stacks & bundles" band instead of the US kits banner.
  const useStacks = au || market.id === "GB";
  // The EVLV rebrand BOGO runs through Thu Dec 10, 11:59 PM PT.
  // AU: standing Buy 2 Get 1 + free welcome kit (au-stockup-offer.ts).
  const kind = currentDealKind();
  const bogo = kind !== null;
  const deal = dealCopy(kind);
  const b2g1 = kind === "b2g1";
  const au40 = au && isAuBfSaleLive();
  const onSale = bogo || au40;
  const kitSale = isKitSaleLive();
  const holiday = isHolidayThemeOn();
  // Christmas sale line only where the 30% labels really show (US, no BOGO).
  const xmasSale = holiday && market.id === "US" && usPercentLabelLive();
  // Drops copy only when the CRM really has drops scheduled (christmas-drops.ts).
  const drops = holiday && (market.id === "US" || au) && dropsScheduled(dropData);
  const dropProduct = drops && dropData?.today ? products.find((p) => p.slug === dropData.today!.slug) : undefined;
  const campaign = au40 ? "bf_au40_2026" : bogo ? deal.utm : "site";
  const openEnded = dealIsOpenEnded();
  const stripEnd = (q: readonly [string, string]): readonly [string, string] => openEnded ? [q[0], q[1].replace(/ (It|The event) ends [^.]*PT\./, "")] : q;
  const faq = (au ? AU_FAQ.slice(au40 ? 0 : 1) : b2g1 ? [B2G1_FAQ, ...FAQ.slice(1)] : bogo ? FAQ : FAQ.slice(1)).map(stripEnd);
  // AU has no /peptide-kits page (proxy redirects it home), but every AU
  // product page sells a 10 Pack, so the Kits card points AU visitors at /shop.
  const categories = (au ? CATEGORIES.map((c) => c.href === "/peptide-kits" ? { ...c, href: "/shop" } : c) : CATEGORIES).map((category) => warrior
    ? { ...category, image: "/images/warrior/warrior-vial-studio.png" }
    : category);
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  // Latest numeric purity per product slug, from the published COA list.
  const purityBySlug = new Map<string, string>();
  for (const coa of coas) {
    const value = numericPurity(coa.purity);
    if (value) purityBySlug.set(coa.slug, value);
  }

  const sellers = FEATURED.map((slug) => bySlug.get(slug)).filter((p): p is Product => !!p && p.inStock);
  for (const p of products) {
    if (sellers.length >= 6) break;
    if (p.inStock && p.format !== "supplies" && !sellers.includes(p)) sellers.push(p);
  }
  const isKit = (p?: Product): p is Product => !!p && p.inStock && p.bulkOption?.qty === 10 && p.format !== "supplies";
  const kits = FEATURED_KITS.map((slug) => bySlug.get(slug)).filter(isKit);
  for (const p of products) {
    if (kits.length >= 3) break;
    if (isKit(p) && !kits.includes(p)) kits.push(p);
  }
  // AU has no kits; it gets the same banner design as "Stacks & bundles",
  // populated from the pre-combined research blends the AU catalogue carries.
  const bundles = products.filter((p) => p.inStock && p.format === "blend").slice(0, 3);

  const proof = coas.find((c) => c.label === PROOF_LOT);
  const reportCount = new Set(coas.map((c) => c.url)).size;
  const reviews = heroRating();
  // AU (Dec 9 2026): new lower prices shown as up to 30% off a struck-through
  // price, same rule as the cards (us-price-label.ts, real pre-cut prices only).
  const auPriceCut = au && !bogo && !au40 && auPercentLabelLive();
  const auHeroExample = auPriceCut
    ? sellers.map((p) => ({ p, was: usLabelWasPrice(p.slug, p.price) })).find((x) => x.was !== undefined)
    : undefined;

  return (
    <div className="cro-home">
      {/* Hero */}
      <div>
      <section className="cro-hero">
        <div className="cro-hero-copy">
          <small className="cro-kicker">{auPriceCut ? "New lower prices · Up to 30% off" : au && b2g1 ? "Buy 2, get 1 free · Free welcome kit" : b2g1 ? "Stock-Up Week · Buy 2, get 1 free" : bogo ? "EVLV Rebranding · Buy one, get one free" : au40 ? "Black Friday · 40% off sitewide" : au ? "Research peptides · Shipped from Sydney" : xmasSale ? "Christmas sale · Up to 30% off" : holiday ? "Happy holidays · Documentation first" : "Documentation first"}</small>
          <h1 className={au ? "cro-h1-au" : undefined}>{au ? <>Research peptides<br />Australia. <span>Proven by lot.</span></> : <>Precision.<br />Proven by lot.</>}</h1>
          <p>{au
            ? "Lab-tested research peptides held in Sydney and delivered across Australia. Every lot is independently tested by UPLC-MS, with its Certificate of Analysis published before you buy."
            : "Independent third-party testing with published Certificates of Analysis you can check before you buy."}</p>
          <Link className="cro-btn cro-btn-light" href={`/shop?utm_source=site&utm_medium=hero&utm_campaign=${campaign}`}>{au ? "Shop research peptides" : "Shop all compounds"}</Link>
          {reviews && (
            <span className="cro-rating"><i aria-hidden>★★★★★</i>{reviews.rating && <><b>{reviews.rating}</b> · </>}<a href={reviews.url} target="_blank" rel="noopener">{reviews.count}+ verified reviews</a></span>
          )}
          <span className="cro-hero-proof">✓ {reportCount}+ published lab reports &nbsp;·&nbsp; {au ? <>UPLC-MS tested &nbsp;·&nbsp; Prices in AUD</> : <>HPLC / UPLC-MS &nbsp;·&nbsp; U.S. fulfillment</>}</span>
          {au && (
            <div className="cro-dispatch" aria-label={`${AU_24H}: order before ${AU_CUTOFF_LABEL}, ${AU_SAME_DAY.toLowerCase()}`}>
              <small className="cro-dispatch-label"><span aria-hidden />Australian dispatch</small>
              <ol>
                <li><i className="ri-time-line" aria-hidden /><span><b>Order by {AU_DISPATCH_CUTOFF}</b><small>Sydney time, Mon–Fri</small></span></li>
                <li><i className="ri-box-3-line" aria-hidden /><span><b>Ships same day</b><small>From Sydney stock</small></span></li>
                <li><i className="ri-truck-line" aria-hidden /><span><b>Delivered in 24h</b><small>Australia-wide</small></span></li>
              </ol>
            </div>
          )}
          {bogo && (
            <div className="cro-hero-strip">
              <span className="cro-pill">{b2g1 ? "3 FOR 2" : "BOGO FREE"}</span>
              <p><b>{b2g1 ? "Buy 2, get 1 free" : "Buy one, get one free"}</b> {au ? "on every vial, mix any products" : "on single vials"}. Auto-applied at checkout, no code. <CroGiftNote /></p>
              {!openEnded && <CroCountdown />}
            </div>
          )}
          {xmasSale && (
            <div className="cro-hero-strip xmas-hero-strip">
              <span className="cro-pill">CHRISTMAS SALE</span>
              <p><b>Up to 30% off</b> across the catalogue, already in the price. No code needed.{drops && <> Plus a new <b>daily drop</b> until Dec 10 and <b>free BAC water</b> on gift days.</>}</p>
            </div>
          )}
          {auPriceCut && (
            <div className="cro-hero-strip cro-hero-pricecut">
              <span className="cro-pill">UP TO 30% OFF</span>
              <p><b>New lower Australian prices</b>, already in the price. No code needed.{auWelcomeOfferLive() && <> Join and take an <b>extra {AU_WELCOME_PERCENT}% off</b> your first order.</>}</p>
              {auHeroExample && (
                <Link className="cro-hero-example" href={`/shop/${auHeroExample.p.slug}`}>
                  <span>{auHeroExample.p.name}</span>
                  <s>A${auHeroExample.was!.toFixed(2)}</s>
                  <b>A${auHeroExample.p.price.toFixed(2)}</b>
                </Link>
              )}
            </div>
          )}
          {au40 && (
            <div className="cro-hero-strip">
              <span className="cro-pill">40% OFF</span>
              <p><b>40% off sitewide</b>, already in the price. No code needed, and quantity savings still apply. <CroGiftNote /></p>
              {!openEnded && <CroCountdown />}
            </div>
          )}
        </div>
        <div className="cro-hero-image">
          <Image src={visual("warrior-vial-hero.png", "/images/certified/evlv-hero-lineup-official-mark-v2.png")} alt={`${brand.name} research vial presentation`} fill priority fetchPriority="high" sizes="(min-width: 981px) 50vw, 100vw" />
        </div>
      </section>
      </div>

      <section className="cro-value" aria-label="EVLV order benefits"><div className="cro-value-card"><div className="cro-value-lead"><small>{bogo ? "EVLV BOGO is live" : "EVLV order benefits"}</small><strong>{bogo ? (b2g1 ? "Buy 2. Get 1 free." : "Buy more. Get more free.") : "Better value, built in."}</strong><p>{bogo ? "The lowest-priced eligible vial in each pair is automatically free at checkout." : "Clear shipping, account credit, and volume savings—shown before checkout."}</p><Link href={`/shop?utm_source=site&utm_medium=benefits&utm_campaign=${campaign}`}>Shop the catalogue <span aria-hidden>→</span></Link></div><div className="cro-value-points">{bogo && !b2g1 ? <><span><b>1 + 1</b><small>1 vial free</small></span><span><b>2 + 2</b><small>2 vials free</small></span><span><b>3 + 3</b><small>3 vials free</small></span></> : <><Link href="/shipping"><b>Free shipping</b><small>{au ? "Tracked Australia-wide" : "Over $300"}</small></Link><Link href="/gift-cards"><b>{market.id === "US" ? "$20 EVLV Credit" : "EVLV Credit"}</b><small>{market.id === "US" ? "After a paid $200+ order" : "Digital cards & balance"}</small></Link><Link href="/shop"><b>Research support</b><small>{au ? "Free BAC water included" : drops ? "BAC water on gift days" : "See active offers"}</small></Link></>}</div><div className="cro-value-art"><Image src="/images/promotion/evlv-bogo-pairs.png" alt="Pairs of EVLV research vials with the free vial highlighted" fill sizes="(max-width: 980px) 100vw, 34vw" /></div></div></section>

      {drops && dropData && <ChristmasDrop drops={dropData} product={dropProduct} />}

      {/* Best sellers + trust strip */}
      <section className="cro-sellers-band">
        <div className="cro-wrap">
          <header className="cro-head">
            <div><small className="cro-eyebrow">{b2g1 ? "Buy 2, get 1 free" : bogo ? "Buy one, get one free" : au40 ? "40% off sitewide" : "Featured"}</small><h2>{b2g1 ? "Stock-up picks" : bogo ? "Rebrand picks" : au40 ? "Black Friday picks" : "Featured compounds"}</h2></div>
            <Link href="/shop" className="cro-link">View all</Link>
          </header>
          <div className="cro-sellers">
            {sellers.slice(0, 6).map((product) => <CroSellerCard key={product.id} product={product} purity={purityBySlug.get(product.slug)} au40={au40} />)}
          </div>
          <div className="cro-trust">
            <div><i className="ri-flask-line" /><span><b>Third-party lab tested</b><small>HPLC / UPLC-MS by Horizon Analytical and OPTIQ</small></span></div>
            <div><i className="ri-file-text-line" /><span><b>COAs published by lot</b><Link href="/coas">View lab reports</Link></span></div>
            {au
              ? <div><i className="ri-truck-line" /><span><b>{AU_SAME_DAY}</b><small>Order before {AU_CUTOFF_LABEL} (Mon–Fri), tracked Australia-wide</small></span></div>
              : <div><i className="ri-truck-line" /><span><b>Order before 2 PM ET</b><small>Same-day processing, tracked U.S. shipping</small></span></div>}
            <div><i className="ri-customer-service-2-line" /><span><b>Real support, 7 days</b><Link href="/contact">Contact support</Link></span></div>
          </div>
        </div>
      </section>

      {/* AU only: local stock + testing, for Australian research buyers */}
      {au && (
        <section className="cro-au-local" aria-labelledby="cro-au-local-title">
          <div className="cro-wrap">
            <small className="cro-eyebrow">Based in Australia</small>
            <h2 id="cro-au-local-title">Local stock. Lab-tested lots.<br />No overseas wait.</h2>
            <p className="cro-au-local-intro">EVLV Australia supplies research compounds to Australian laboratories and analytical researchers from stock already held in Sydney, so your order travels domestically, not from overseas.</p>
            <div className="cro-au-local-grid">
              <article><i className="ri-map-pin-2-line" /><strong>Shipped from Sydney, same day</strong><small>Orders confirmed before {AU_CUTOFF_LABEL} on a business day leave the same day.</small></article>
              <article><i className="ri-truck-line" /><strong>Domestic, tracked delivery</strong><small>Australia-wide tracked shipping. No international freight, no customs holds. Free over $300 AUD.</small></article>
              <article><i className="ri-flask-line" /><strong>Every lot independently tested</strong><small>UPLC-MS purity and identity by a third-party lab, plus endotoxin where available.</small></article>
              <article><i className="ri-file-text-line" /><strong>COA before you buy</strong><small>Match the lot number on your vial to its published certificate. <Link href="/coas">Open the COA Library</Link></small></article>
            </div>
            <p className="cro-au-local-ruo">Priced in AUD. Supplied for laboratory and analytical research use only. Not for human or veterinary use.</p>
          </div>
        </section>
      )}

      {/* Same slot, same design: US shows kits; AU/UK show Stacks & bundles */}
      {useStacks ? (<>
      <section className="cro-kits-banner">
        <div className="cro-wrap cro-kits-inner">
          <div>
            <small className="cro-eyebrow cro-eyebrow-light">Stacks &amp; bundles</small>
            <h2>Complete stacks.</h2>
            <p>Compounds ordered together, supplied as one set with batch documentation.</p>
            <Link className="cro-btn cro-btn-light" href="/peptide-blends">Shop stacks</Link>
          </div>
          <div className="cro-kits-image"><Image src={visual("warrior-vial-hero.png", "/images/certified/evlv-kit-pyramid-wide-green-v1.png")} alt={`${brand.name} research vial presentation`} fill sizes="(min-width: 981px) 1320px, 100vw" /></div>
        </div>
      </section>
      {bundles.length > 0 && (
        <section className="cro-wrap cro-kit-cards">
          {bundles.map((b) => (
            <Link key={b.id} href={`/shop/${b.slug}`} className="cro-kit-card">
              <Image src={getProductImage(b)} alt={b.name} width={180} height={180} sizes="96px" />
              <span>
                <b>{b.name}</b>
                <strong>${b.price.toFixed(2)}</strong>
                <small>{b.shortDescription}</small>
                <em>View stack</em>
              </span>
            </Link>
          ))}
        </section>
      )}
      </>) : (<>
      <section className="cro-kits-banner">
        <div className="cro-wrap cro-kits-inner">
          <div>
            <small className="cro-eyebrow cro-eyebrow-light">Peptide kits · 10 vials each</small>
            <h2>{kitSale ? "Kits. Up to 40% off." : US_TEN_PACK_PERCENT > 0 ? `10-vial kits, ${US_TEN_PACK_PERCENT}% off.` : "Complete 10-vial kits."}</h2>
            <p>{kitSale ? "Christmas volume pricing: 2 kits 10% off, 3 kits 20%, 4 kits 30%, 5 or more 40%. Counted across every kit in your cart. Kits have their own pricing and are not part of BOGO." : US_TEN_PACK_PERCENT > 0 ? `Ten vials of one compound at ${US_TEN_PACK_PERCENT}% off the single-vial price, shipped together with the batch documentation.` : "Ten vials of one compound, shipped together with the batch documentation."}</p>
            <Link className="cro-btn cro-btn-light" href="/peptide-kits">Shop kits</Link>
          </div>
          <div className="cro-kits-image"><Image src={visual("warrior-vial-hero.png", "/images/certified/evlv-kit-pyramid-wide-green-v1.png")} alt={`${brand.name} research vial presentation`} fill sizes="(min-width: 981px) 1320px, 100vw" /></div>
        </div>
      </section>
      {kits.length > 0 && (
        <section className="cro-wrap cro-kit-cards">
          {kits.map((kit) => (
            <Link key={kit.id} href={`/shop/${kit.slug}?kit=1`} className="cro-kit-card">
              {kitSale && <span className="cro-badge">UP TO 40% OFF</span>}
              <Image src={getProductImage(kit)} alt={`${kit.name} kit`} width={180} height={180} sizes="96px" />
              <span>
                <b>{kit.name} Kit</b>
                <strong>${kit.bulkOption!.price.toFixed(2)} <small>/ 10 vials</small></strong>
                <small>${(kit.bulkOption!.price / 10).toFixed(2)} per vial{kitSale ? " before kit discount" : ""}</small>
                <em>View kit</em>
              </span>
            </Link>
          ))}
        </section>
      )}
      </>)}

      {/* Three steps */}
      <section className="cro-steps-band">
        <div className="cro-wrap">
          <small className="cro-eyebrow">How ordering works</small>
          <h2>Order in three steps.</h2>
          <div className="cro-steps">
            {au ? (<>
            <article><b>1</b><span><strong>Choose your compounds</strong><small>{au40 ? "40% off is already in every price. Buy 3, 5 or 10 vials for extra quantity savings." : "Pick single vials or 3, 5 or 10 vial packs. Every product page links its lab reports."}</small></span></article>
            <article><b>2</b><span><strong>Pay with card or crypto</strong><small>Safe checkout on our secure hosted payment page. EVLV never sees your payment details.</small></span></article>
            <article><b>3</b><span><strong>Ships same day from Sydney</strong><small>Confirmed before {AU_CUTOFF_LABEL} on a business day: dispatched that day, tracked Australia-wide. Free tracked shipping over $300 AUD.</small></span></article>
            </>) : (<>
            <article><b>1</b><span><strong>Choose your compounds</strong><small>{b2g1 ? "Add any 3 eligible vials and the cheapest one is free. Applied automatically, no code." : bogo ? "Add any 2 eligible vials and the cheaper one is free. Applied automatically, no code." : "Pick vials or kits. Every product page links its lab reports."}</small></span></article>
            <article><b>2</b><span><strong>Pay by card, Apple Pay, Google Pay, Venmo, Zelle, Cash App or crypto</strong><small>Save 5% with Venmo, Zelle or Cash App: you get a one-tap pay link and your order code, shown as Warrior Distributions, our payment partner. Card, Apple Pay, Google Pay and crypto go through a secure hosted payment page.</small></span></article>
            <article><b>3</b><span><strong>Ships once payment is confirmed</strong><small>Before 2 PM ET: same-day processing, tracked. Free priority shipping over $300.</small></span></article>
            </>)}
          </div>
          <Link href="/shipping" className="cro-link">Shipping details</Link>
        </div>
      </section>

      {/* COA proof */}
      {proof && (
        <div className="cro-proof-band"><section className="cro-wrap cro-proof">
          <div className="cro-proof-image"><Image src={visual("warrior-vial-studio.png", "/images/certified/evlv-coa-lab-black-label.png")} alt={`${brand.name} research vial and documentation`} fill sizes="(min-width: 981px) 45vw, 100vw" /></div>
          <div className="cro-proof-copy">
            <small className="cro-eyebrow">Certificates published by lot</small>
            <h2>Read the certificate before you buy.</h2>
            <p>Batches go to an independent U.S. lab for UPLC-MS purity and identity testing, with a separate endotoxin report where available. The reports are public. This is one of them, exactly as printed.</p>
            <Link className="cro-btn cro-btn-outline" href="/coas">View lab reports</Link>
          </div>
          <article className="cro-coa-card">
            <header><small>Certificate of analysis</small><span>COA</span></header>
            <h3>{proof.productName}</h3>
            <p className="cro-coa-meta">{proof.lab} · Lot {proof.label} · Analyzed Nov 6, 2026</p>
            <dl>
              <div><dt>Purity<small>UPLC-MS · spec &gt;98%</small></dt><dd>✓ {proof.purity}</dd></div>
              <div><dt>Identity<small>UPLC-MS</small></dt><dd>✓ Matches</dd></div>
              <div><dt>Quantity<small>Labeled 10 mg</small></dt><dd>✓ 9.85 mg</dd></div>
              <div><dt>Endotoxin<small>Separate report</small></dt><dd>✓ &lt;0.05 EU/mL</dd></div>
            </dl>
            <footer><Link href={getCoaLotPath(proof)}>Open the full report</Link><a href={proof.url} target="_blank" rel="noopener">PDF ↗</a></footer>
          </article>
        </section></div>
      )}

      {/* Categories */}
      <section className="cro-wrap cro-cats-section">
        <header className="cro-head">
          <div><small className="cro-eyebrow">Find your starting point</small><h2>One standard.<br />More ways to research.</h2></div>
          <Link href="/shop" className="cro-link">View all products</Link>
        </header>
        <div className="cro-cats" style={{ ["--cro-cat-cols" as string]: categories.length }}>
          {categories.map((cat) => (
            <Link key={cat.title} href={cat.href} className="cro-cat">
              <span className="cro-cat-shot"><Image src={cat.image} alt="" fill sizes="(min-width: 981px) 220px, 44vw" /></span>
              <b>{cat.title}</b><small>{cat.sub}</small>
            </Link>
          ))}
        </div>
      </section>

      {/* AU: FAQ as structured data, so search and AI answer engines can quote it */}
      {au && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }).replace(/</g, "\\u003c") }} />
      )}

      {/* FAQ */}
      <section className="cro-wrap cro-faq">
        <div><small className="cro-eyebrow">Frequently asked questions</small><h2>Want to learn more?</h2><p>Clear answers, before you order.</p><Link href="/faq" className="cro-link">View all FAQs</Link></div>
        <div>{faq.map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div>
      </section>

      {/* Final offer */}
      <section className="cro-final">
        <div className="cro-wrap cro-final-inner">
          <div>
            {bogo && <span className="cro-pill cro-pill-dark">{b2g1 ? "3 FOR 2" : "BOGO FREE"}</span>}
            {au40 && <span className="cro-pill cro-pill-dark">40% OFF</span>}
            <h2>{b2g1 ? "Buy 2, get 1 free." : bogo ? "Buy one, get one free." : au40 ? "40% off sitewide." : "Documented. Tested. Ready to ship."}</h2>
            <p>{b2g1 ? `Add any 3 eligible single vials and the cheapest one is free, applied automatically at checkout. ${openEnded ? "No code needed." : `Stock-Up Week ends ${saleEndLabel()}.`}${au ? " Plus a free welcome kit with every order, shipped same day from Sydney. Free tracked shipping over $300 AUD." : " Free priority shipping over $300."}` : bogo ? `Add any 2 eligible single vials and the cheaper one is free, applied automatically at checkout. ${openEnded ? "No code needed." : `The EVLV Rebranding BOGO ends ${saleEndLabel()}.`} Free priority shipping over $300.` : au40 ? `Every product is 40% off, already in the price, with no code needed. Quantity savings still apply. Black Friday ends ${saleEndLabel()}.` : au ? `Lab-tested lots, published certificates and same-day dispatch from Sydney. Free tracked shipping over $300 AUD.` : "Browse the catalog with a published lab report behind every listed lot."}</p>
            {onSale && !openEnded && <CroCountdown label="Sale ends in" />}
            <Link className="cro-btn cro-btn-dark cro-btn-wide" href={`/shop?utm_source=site&utm_medium=home_final&utm_campaign=${campaign}`}>Shop all compounds</Link>
          </div>
          <div className="cro-final-image"><Image src={visual("warrior-vial-studio.png", "/images/certified/evlv-bogo-floating-vials-official-design.png")} alt={`${brand.name} research vial presentation`} fill sizes="(min-width: 981px) 40vw, 100vw" /></div>
        </div>
      </section>
    </div>
  );
}
