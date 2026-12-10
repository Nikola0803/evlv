import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isAustralianMarket } from "@/lib/market";
import { AU_SAME_DAY_DETAIL } from "@/lib/au-dispatch";
import { AU_CITIES } from "@/lib/au-local-seo";

export function generateStaticParams() {
  return [];
}

const SITE_URL = "https://www.evlvpeptides.com.au";

export const metadata: Metadata = {
  title: "Peptides Australia | Research-Grade Compounds, COAs and AUD Pricing",
  description:
    "Buy research peptides in Australia from verified stock. EVLV Australia supplies RUO-labelled compounds with lot-matched COAs, Australian delivery and AUD pricing. No dosing or health claims.",
  alternates: { canonical: "/peptides-australia" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/peptides-australia`,
    title: "Peptides Australia — Research-Grade, COA-Verified, AUD Pricing",
    description:
      "Australian stock, AUD pricing, and lot-matched COAs on every research peptide. EVLV Australia — research use only.",
    images: [
      {
        url: "/images/certified/evlv-quality-transparency-v2.png",
        width: 1536,
        height: 1024,
        alt: "EVLV research peptide products with batch documentation",
      },
    ],
  },
};

const WHAT_TO_CHECK = [
  {
    title: "Lot-matched COA",
    body: "The batch code on your vial should connect to a Certificate of Analysis for that exact lot — not a generic report reused across all products. HPLC for purity, mass spec for identity.",
  },
  {
    title: "Australian stock",
    body: "Genuine AU stock ships the same or next business day with Australian tracking. If a supplier quotes 10–21 days, the product is likely drop-shipped internationally after your order.",
  },
  {
    title: "AUD pricing, no hidden conversion",
    body: "Some AU catalogues quote AUD but charge USD at checkout. Confirm the cart total is in AUD with no undisclosed currency conversion fee.",
  },
  {
    title: "RUO labelling throughout",
    body: "The product page, the vial label, and the supplier policy should all say the same thing: research use only, not for human or veterinary use. Any dosing or health claims are a compliance red flag.",
  },
];

const CATALOGUE_HIGHLIGHTS = [
  {
    name: "BPC-157",
    sizes: "5 mg / 10 mg",
    price: "From A$59.99",
    href: "/shop/bpc-157-5mg",
    journal: "/journal/bpc-157-australia",
  },
  {
    name: "GHK-Cu",
    sizes: "50 mg",
    price: "A$79.99",
    href: "/shop/ghk-cu-50mg",
    journal: "/journal/ghk-cu-australia",
  },
  {
    name: "GLOW Blend",
    sizes: "70 mg",
    price: "A$159.99",
    href: "/shop/glow-70mg",
    journal: "/journal/glow-peptide-australia",
  },
  {
    name: "KLOW Blend",
    sizes: "80 mg",
    price: "A$179.99",
    href: "/shop/klow-80mg",
    journal: "/journal/klow-peptide-australia",
  },
  {
    name: "TB-500",
    sizes: "5 mg / 10 mg",
    price: "From A$49.99",
    href: "/shop/tb-500-5mg",
    journal: "/journal/bpc-157-tb-500-australia",
  },
  {
    name: "Wolverine Blend",
    sizes: "10 mg",
    price: "A$139.99",
    href: "/shop/wolverine-10mg",
    journal: "/journal/wolverine-peptide-australia",
  },
  {
    name: "Bacteriostatic Water",
    sizes: "10 mL",
    price: "A$24.99",
    href: "/shop/bacteriostatic-water-10ml",
    journal: "/journal/bacteriostatic-water-australia",
  },
];

const JOURNAL_LINKS = [
  { href: "/journal/peptides-australia-buying-guide", label: "Peptides Australia buying guide", description: "What to check before you order: COAs, stock, pricing and delivery." },
  { href: "/journal/bpc-157-australia", label: "BPC-157 Australia", description: "BPC-157 research background, COA requirements and AUD pricing." },
  { href: "/journal/ghk-cu-australia", label: "GHK-Cu Australia", description: "The copper peptide — chemistry, documentation and pricing." },
  { href: "/journal/wolverine-peptide-australia", label: "Wolverine peptide Australia", description: "BPC-157 + TB-500 blend — what it is, how it is verified, what it costs." },
  { href: "/journal/bacteriostatic-water-australia", label: "Bacteriostatic water Australia", description: "What BAC water is, how it differs from sterile water, and where to buy." },
  { href: "/journal/peptides-australia-reviews", label: "How to evaluate AU suppliers", description: "A documentation and compliance checklist for the Australian market." },
];

const FAQ = [
  {
    question: "Where can I buy research peptides in Australia?",
    answer:
      "EVLV Australia holds physical stock in Australia and ships with tracked Australian delivery. Products are priced in AUD and supplied with lot-matched Certificates of Analysis from independent laboratories. All compounds are for laboratory research only.",
  },
  {
    question: "Are research peptides legal in Australia?",
    answer:
      "Many research peptides are unscheduled in Australia, meaning they are not prohibited substances, but TGA advertising rules govern how suppliers can describe them. EVLV Australia frames all products as research-use-only with no dosing or therapeutic claims.",
  },
  {
    question: "How do I verify a peptide COA from an Australian supplier?",
    answer:
      "Match the lot or batch code on the vial to the report in the EVLV COA library. The report should name the compound, the lot, the laboratory, the analytical method, the purity result, an identity result, and the analysis date.",
  },
  {
    question: "How long does delivery take in Australia?",
    answer:
      `${AU_SAME_DAY_DETAIL} Metro areas in the major cities are typically delivered the next business day; regional and remote postcodes can take longer.`,
  },
  {
    question: "What is the minimum order for Australian delivery?",
    answer:
      "There is no minimum order. Single vials ship from Australian stock. Quantity savings of 3%, 7%, and 10% apply automatically on 3, 5, and 10 vials respectively.",
  },
  {
    question: "Are these peptides for human use?",
    answer:
      "No. All EVLV Australia products are supplied strictly for laboratory and analytical research. They are not for human or veterinary use, and EVLV does not provide dosing, administration, reconstitution for personal use, or treatment guidance.",
  },
] as const;

const pageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/peptides-australia#webpage`,
  url: `${SITE_URL}/peptides-australia`,
  name: "Peptides Australia",
  description:
    "Research peptides in Australia from EVLV Australia — Australian stock, AUD pricing, lot-matched COAs, and research-use-only labelling.",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: [
    { "@type": "Thing", name: "Peptides Australia" },
    { "@type": "Thing", name: "Buy peptides Australia" },
    { "@type": "Thing", name: "Research peptides Australia" },
    { "@type": "Thing", name: "Certificates of Analysis" },
  ],
  audience: { "@type": "BusinessAudience", audienceType: "Qualified laboratory researchers" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Peptides Australia", item: `${SITE_URL}/peptides-australia` },
  ],
};

function jsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function PeptidesAustraliaPage() {
  if (!isAustralianMarket()) notFound();

  return (
    <div className="bg-white text-charcoal">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(pageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }} />

      {/* Hero */}
      <section className="-mt-[90px] bg-charcoal pb-20 pt-[150px] text-white md:-mt-[100px] md:pb-28 md:pt-[175px]">
        <div className="mx-auto max-w-[1100px] px-4 text-center md:px-8">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper">
            Australian stock · AUD pricing · Research use only
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-6xl">
            Peptides Australia
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/70 md:text-lg">
            EVLV Australia supplies research-grade peptides from verified Australian stock, priced in AUD
            with lot-matched Certificates of Analysis on every product. For laboratory and analytical
            research only.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              className="rounded-md bg-copper px-7 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal"
              href="/shop"
            >
              Browse Australian catalogue
            </Link>
            <Link
              className="rounded-md border border-white/30 px-7 py-3 text-xs font-semibold uppercase tracking-wide text-white"
              href="/coas"
            >
              Search COA library
            </Link>
          </div>
          <p className="mt-6 text-xs font-medium text-white/45">Not for human or veterinary use.</p>
        </div>
      </section>

      <main>
        {/* What to check */}
        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">
                Before you order
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">
                What to check when buying peptides in Australia
              </h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                The Australian research peptide market has grown quickly. Not every supplier operates to the
                same standard. Here are the four things that separate a credible Australian supplier from one
                you should avoid.
              </p>
              <Link
                className="mt-6 inline-flex text-sm font-semibold text-sage-deep underline underline-offset-4"
                href="/journal/peptides-australia-buying-guide"
              >
                Full 2026 buying guide →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {WHAT_TO_CHECK.map((item, index) => (
                <article key={item.title} className="rounded-lg border border-stone bg-ivory-soft p-6">
                  <p className="font-mono text-xs font-semibold text-copper">0{index + 1}</p>
                  <h3 className="mt-3 font-display text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-soft-gray">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Catalogue */}
        <section className="border-y border-stone bg-ivory-soft py-16 md:py-24">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">
                Australian catalogue
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
                Research peptides available in Australia
              </h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                All products below are held in Australian stock, priced in AUD, and supplied with
                lot-matched COAs. Volume savings of 3%, 7% and 10% apply on 3, 5 and 10 vials at checkout.
              </p>
            </div>
            <div className="mt-10 overflow-hidden rounded-lg border border-stone">
              <div className="hidden grid-cols-4 bg-charcoal text-white sm:grid">
                <p className="col-span-1 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-copper">Compound</p>
                <p className="col-span-1 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Sizes</p>
                <p className="col-span-1 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Price (AUD)</p>
                <p className="col-span-1 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Links</p>
              </div>
              {CATALOGUE_HIGHLIGHTS.map((item) => (
                <div
                  key={item.name}
                  className="grid grid-cols-1 border-t border-stone bg-white sm:grid-cols-4"
                >
                  <p className="px-6 py-4 font-semibold sm:col-span-1">{item.name}</p>
                  <p className="px-6 pb-2 pt-0 text-sm text-soft-gray sm:col-span-1 sm:border-l sm:border-stone sm:px-4 sm:py-4">
                    {item.sizes}
                  </p>
                  <p className="px-6 pb-2 pt-0 text-sm font-semibold sm:col-span-1 sm:border-l sm:border-stone sm:px-4 sm:py-4">
                    {item.price}
                  </p>
                  <div className="flex flex-wrap gap-4 px-6 pb-4 pt-0 text-sm sm:col-span-1 sm:border-l sm:border-stone sm:px-4 sm:py-4">
                    <Link className="font-semibold text-sage-deep underline underline-offset-4" href={item.href}>
                      Shop
                    </Link>
                    <Link className="text-soft-gray underline underline-offset-4" href={item.journal}>
                      Guide
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-soft-gray">
              Full catalogue including bioregulators, peptide blends and bacteriostatic water:{" "}
              <Link className="font-semibold text-sage-deep underline underline-offset-4" href="/shop">
                Shop all →
              </Link>
            </p>
          </div>
        </section>

        {/* Delivery by city (Dec 9 2026 local SEO) */}
        <section className="border-b border-stone py-16 md:py-20">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">
              Delivery by city
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
              Same-day dispatch from Sydney, Australia-wide
            </h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-soft-gray">
              Local cut-off times, time zones and delivery notes for each major city.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {AU_CITIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/peptides-australia/${c.slug}`}
                  className="rounded-full border border-stone bg-white px-5 py-2.5 text-sm font-semibold transition-colors hover:border-sage-deep hover:text-sage-deep"
                >
                  Peptides {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Research journal */}
        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">
              Research journal
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
              Australian peptide research guides
            </h2>
            <p className="mt-5 leading-relaxed text-soft-gray">
              Documentation and sourcing guides specific to the Australian market — COA requirements,
              compound backgrounds, AUD pricing comparisons, and supplier evaluation.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {JOURNAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg border border-stone bg-white p-6 transition-shadow hover:shadow-md"
              >
                <h3 className="font-display text-lg font-semibold">{link.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft-gray">{link.description}</p>
                <p className="mt-4 text-xs font-semibold text-sage-deep">Read →</p>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-stone bg-ivory-soft py-16 md:py-24">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <div className="grid gap-12 lg:grid-cols-[1fr_0.85fr]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">
                  Common questions
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
                  Peptides Australia FAQ
                </h2>
                <div className="mt-8 space-y-4">
                  {FAQ.map((item) => (
                    <details key={item.question} className="rounded-lg border border-stone bg-white p-5">
                      <summary className="cursor-pointer list-none pr-6 font-semibold">
                        {item.question}
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-soft-gray">{item.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
              <aside className="h-fit rounded-lg bg-charcoal p-8 text-white lg:sticky lg:top-28">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-copper">
                  Research-use boundary
                </p>
                <h2 className="mt-3 font-display text-2xl font-semibold">What EVLV can help with</h2>
                <p className="mt-4 text-sm leading-relaxed text-white/65">
                  Support can help with product identity, labeled quantity, batch documentation,
                  unopened-product storage, order status, shipping, and institutional inquiries. EVLV
                  Australia cannot provide dosing, administration, reconstitution for personal use,
                  treatment, or veterinary guidance.
                </p>
                <Link
                  className="mt-6 inline-flex text-sm font-semibold text-copper underline underline-offset-4"
                  href="/faq"
                >
                  View all support questions →
                </Link>
              </aside>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
