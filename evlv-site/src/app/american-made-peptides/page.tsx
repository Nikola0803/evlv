import type { Metadata } from "next";
import Link from "next/link";

import { getMarket } from "@/lib/market";
const SITE_URL = getMarket().siteUrl;

export const metadata: Metadata = {
  title: "American-Made Research Peptides | USA Dispatch & Lot COAs",
  description:
    "What \"American-made peptides\" really means for research buyers: U.S. handling and dispatch, lot-matched Certificates of Analysis, and research-use-only labeling. Verify before you order.",
  alternates: { canonical: "/american-made-peptides" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/american-made-peptides`,
    title: "American-Made Research Peptides: USA Dispatch & Verified Lots",
    description:
      "A practical guide to USA-made research peptides — domestic dispatch, batch-level documentation, and how to verify what you receive. Research use only.",
    images: [
      {
        url: "/images/certified/evlv-quality-transparency-v2.png",
        width: 1536,
        height: 1024,
        alt: "EVLV research material with batch documentation",
      },
    ],
  },
};

const MEANING_POINTS = [
  {
    title: "Domestic handling & dispatch",
    body: "Orders are processed and shipped from within the United States, so lead times, carriers, and chain-of-custody stay inside one jurisdiction instead of crossing borders.",
  },
  {
    title: "Lot-matched documentation",
    body: "An \"American-made\" claim means little without a report tied to the exact lot you receive. The batch code on the vial should resolve to a Certificate of Analysis for that same lot.",
  },
  {
    title: "Transparent testing",
    body: "Look for the analytical method, the reported purity result, the sample identifier, and the test date — not a generic statement of quality that applies to no particular batch.",
  },
  {
    title: "Consistent research-use labeling",
    body: "The listing, the label, and the supplier policy should all state the same thing: the material is for laboratory and analytical research, not for human or veterinary use.",
  },
];

const WHY_CARDS = [
  {
    title: "Consistency",
    body: "Materials handled under one set of domestic standards reduce the lot-to-lot variability that can quietly undermine a research result.",
  },
  {
    title: "Traceability",
    body: "A domestic supply chain with batch records lets a laboratory connect the item ordered to the documentation published for that lot.",
  },
  {
    title: "Accountability",
    body: "A U.S.-based supplier is reachable for product identity, batch, storage, and order questions under a single policy framework.",
  },
];

const LOOK_FOR = [
  {
    good: "A batch code on the product that resolves to a lot-specific COA",
    bad: "A single generic \"quality\" statement reused across every product",
  },
  {
    good: "Stated analytical method, purity result, and test date",
    bad: "Purity claimed in marketing copy with no report behind it",
  },
  {
    good: "Clear \"Research Use Only — not for human or animal use\" labeling",
    bad: "Wellness, dosing, or personal-use language on a research product",
  },
  {
    good: "U.S. dispatch with tracking after carrier acceptance",
    bad: "Unclear origin, long unexplained lead times, or no tracking",
  },
];

const FAQ = [
  {
    question: "What does \"American-made peptides\" mean?",
    answer:
      "For research buyers it describes materials handled, documented, and dispatched within the United States under a consistent set of standards. The useful signal is not the phrase itself but what backs it: a lot-matched Certificate of Analysis, clear research-use labeling, and domestic dispatch with tracking.",
  },
  {
    question: "Are peptides made in the USA better for research?",
    answer:
      "What matters for a research result is purity, identity, batch consistency, and documentation — not geography alone. A domestic supply chain helps because it keeps handling and records under one framework, but a USA label is only meaningful when a lot-specific report and transparent testing stand behind it.",
  },
  {
    question: "Does EVLV supply USA-dispatched research peptides?",
    answer:
      "Yes. EVLV processes and ships eligible orders from within the United States for qualified laboratory and analytical use. In-stock orders placed before the daily cutoff are prioritized for same-day processing, with tracking provided after carrier acceptance.",
  },
  {
    question: "How do I verify an American-made research peptide batch?",
    answer:
      "Match the lot or batch code on the vial to the corresponding entry in the EVLV COA Library, or use the Verify Your Vial tool. The report presents the available analytical results for that specific lot, so you can confirm the documentation applies to what you actually received.",
  },
  {
    question: "Are these research peptides for human or animal use?",
    answer:
      "No. EVLV products are supplied strictly for lawful laboratory and analytical research. They are not for human or veterinary use, and EVLV does not provide dosing, administration, reconstitution for personal use, or treatment guidance.",
  },
  {
    question: "Does a Certificate of Analysis make an American-made peptide safe for personal use?",
    answer:
      "No. A Certificate of Analysis reports test results for a sample or lot. It does not make a research-use-only material approved, safe, or appropriate for human or veterinary use, regardless of where it was produced.",
  },
] as const;

const pageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/american-made-peptides#webpage`,
  url: `${SITE_URL}/american-made-peptides`,
  name: "American-Made Research Peptides",
  description:
    "A practical guide to USA-made research peptides: what the term means for laboratory buyers, why domestic handling and documentation matter, and how to verify a lot before ordering.",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: [
    { "@type": "Thing", name: "American made peptides" },
    { "@type": "Thing", name: "Peptides made in USA" },
    { "@type": "Thing", name: "Research use only materials" },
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
    {
      "@type": "ListItem",
      position: 2,
      name: "American-Made Research Peptides",
      item: `${SITE_URL}/american-made-peptides`,
    },
  ],
};

function jsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function AmericanMadePeptidesPage() {
  return (
    <div className="bg-white text-charcoal">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(pageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }} />

      <section className="-mt-[90px] bg-charcoal pb-20 pt-[150px] text-white md:-mt-[100px] md:pb-28 md:pt-[175px]">
        <div className="mx-auto max-w-[1100px] px-4 text-center md:px-8">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper">
            Made &amp; dispatched in the USA · Research use only
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-6xl">
            American-Made Research Peptides
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/70 md:text-lg">
            &ldquo;American-made&rdquo; should mean more than a label. For laboratory buyers it means domestic
            handling, lot-matched documentation, and the ability to verify exactly what you receive. Here is what to
            look for — and how EVLV backs it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link className="rounded-md bg-copper px-7 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal" href="/shop?category=peptides">
              Browse research products
            </Link>
            <Link className="rounded-md border border-white/30 px-7 py-3 text-xs font-semibold uppercase tracking-wide text-white" href="/coas">
              Search COA library
            </Link>
          </div>
          <p className="mt-6 text-xs font-medium text-white/45">Not for human or veterinary use.</p>
        </div>
      </section>

      <main>
        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Beyond the label</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">
                What should &ldquo;made in the USA&rdquo; mean for research peptides?
              </h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                Plenty of suppliers print &ldquo;American-made&rdquo; or &ldquo;peptides made in the USA.&rdquo; On its
                own that is a marketing phrase. For a laboratory, the term is only useful when it comes with
                verifiable substance: where the material is handled, what documentation travels with the lot, and
                whether the purity claim can be checked against a report for that exact batch.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {MEANING_POINTS.map((item, index) => (
                <article key={item.title} className="rounded-lg border border-stone bg-ivory-soft p-6">
                  <p className="font-mono text-xs font-semibold text-copper">0{index + 1}</p>
                  <h3 className="mt-3 font-display text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-soft-gray">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-stone bg-ivory-soft py-16 md:py-24">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <div className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Why domestic supply helps</p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
                Why a U.S.-based supply chain matters for reliable research
              </h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                Geography alone does not determine quality — purity, identity, and batch consistency do. But a
                domestic supply chain makes those easier to maintain and to prove, because handling, records, and
                support stay under one consistent framework instead of being split across borders and intermediaries.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {WHY_CARDS.map((card) => (
                <article key={card.title} className="rounded-lg border border-stone bg-white p-6">
                  <h3 className="font-display text-xl font-semibold">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-soft-gray">{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">How EVLV backs it</p>
            <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">
              How EVLV supports its USA-dispatched research materials
            </h2>
            <p className="mt-5 leading-relaxed text-soft-gray">
              EVLV ships eligible orders from within the United States and ties every product to batch-level
              documentation you can check before and after purchase. The point is not the claim — it is that you can
              independently verify it.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <article className="rounded-lg border border-stone bg-white p-6">
              <h3 className="font-display text-xl font-semibold">U.S. dispatch</h3>
              <p className="mt-2 text-sm leading-relaxed text-soft-gray">In-stock orders are processed and shipped domestically, with tracking supplied after carrier acceptance.</p>
            </article>
            <article className="rounded-lg border border-stone bg-white p-6">
              <h3 className="font-display text-xl font-semibold">Lot-matched COAs</h3>
              <p className="mt-2 text-sm leading-relaxed text-soft-gray">Each batch code resolves to a Certificate of Analysis in the COA Library for that specific lot.</p>
            </article>
            <article className="rounded-lg border border-stone bg-white p-6">
              <h3 className="font-display text-xl font-semibold">Verify your vial</h3>
              <p className="mt-2 text-sm leading-relaxed text-soft-gray">Use the batch code on the label to confirm the documentation matches the material you received.</p>
            </article>
          </div>
          <div className="mt-8 flex flex-wrap gap-5 text-sm font-semibold">
            <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/coas">Open the COA Library</Link>
            <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/verify-your-vial">Verify your vial</Link>
            <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/sourcing">Read our testing standards</Link>
            <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/research-peptides-usa">Research peptides in the USA</Link>
          </div>
        </section>

        <section className="border-y border-stone bg-ivory-soft py-16 md:py-24">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <div className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">A quick checklist</p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">What to look for before you order</h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                Use this when comparing any &ldquo;American-made&rdquo; or &ldquo;USA-made&rdquo; research peptide
                supplier. The left column is a dependable signal; the right is a reason to slow down.
              </p>
            </div>
            <div className="mt-10 overflow-hidden rounded-lg border border-stone">
              <div className="grid grid-cols-1 sm:grid-cols-2 bg-charcoal text-white">
                <p className="px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-copper">Dependable signal</p>
                <p className="hidden sm:block px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Reason to slow down</p>
              </div>
              {LOOK_FOR.map((row) => (
                <div key={row.good} className="grid grid-cols-1 gap-y-2 border-t border-stone bg-white sm:grid-cols-2">
                  <p className="px-6 py-4 text-sm leading-relaxed text-charcoal">{row.good}</p>
                  <p className="px-6 pb-4 pt-0 text-sm leading-relaxed text-soft-gray sm:border-l sm:border-stone sm:py-4 sm:pt-4">{row.bad}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.85fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Common questions</p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">American-made peptides FAQ</h2>
              <div className="mt-8 space-y-4">
                {FAQ.map((item) => (
                  <details key={item.question} className="rounded-lg border border-stone bg-white p-5">
                    <summary className="cursor-pointer list-none pr-6 font-semibold">{item.question}</summary>
                    <p className="mt-3 text-sm leading-relaxed text-soft-gray">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
            <aside className="h-fit rounded-lg bg-charcoal p-8 text-white lg:sticky lg:top-28">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-copper">Research-use boundary</p>
              <h2 className="mt-3 font-display text-2xl font-semibold">What EVLV can help with</h2>
              <p className="mt-4 text-sm leading-relaxed text-white/65">
                Support can help with product identity, labeled quantity, batch documentation, unopened-product
                storage, order status, shipping, and institutional inquiries. EVLV cannot provide dosing,
                administration, reconstitution for personal use, treatment, or veterinary guidance.
              </p>
              <Link className="mt-6 inline-flex text-sm font-semibold text-copper underline underline-offset-4" href="/faq">
                View all support questions →
              </Link>
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}
