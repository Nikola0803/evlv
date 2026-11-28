import type { Metadata } from "next";
import Link from "next/link";

import { getMarket } from "@/lib/market";
import { getProductBySlug } from "@/lib/products";

const SITE_URL = getMarket().siteUrl;
const SERMORELIN_10 = getProductBySlug("sermorelin-10mg");
const SERMORELIN_5 = getProductBySlug("sermorelin-5mg");

export const metadata: Metadata = {
  title: "Buy Sermorelin | Sermorelin 5mg & 10mg Research Peptide COA & Purity",
  description:
    "Buy sermorelin research peptide for qualified laboratory use. Sermorelin 5mg and 10mg vials with reported purity, lot-specific COAs, handling data, and U.S. dispatch. Research use only.",
  alternates: { canonical: "/buy-sermorelin" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/buy-sermorelin`,
    title: "Buy Sermorelin: 5mg & 10mg Research Peptide & COA",
    description:
      "Sermorelin 5mg and 10mg research-use-only material with batch-level documentation and U.S. dispatch. Not for human or veterinary use.",
    images: [
      {
        url: "/images/certified/evlv-quality-transparency-v2.png",
        width: 1536,
        height: 1024,
        alt: "EVLV sermorelin research material with batch documentation",
      },
    ],
  },
};

const EVALUATION_POINTS = [
  {
    title: "GHRH(1-29) research peptide",
    body: "Sermorelin is a GHRH(1-29)-analog research peptide (CAS 86168-78-7). EVLV supplies it strictly as a laboratory material, with no human-use, dosing, or therapeutic guidance.",
  },
  {
    title: "Strengths EVLV carries",
    body: "EVLV stocks sermorelin at 5mg and 10mg per vial. Each listing states the exact labeled amount, SKU, and current availability so a laboratory orders the material it intends to.",
  },
  {
    title: "Lot-specific documentation",
    body: "The batch code on each sermorelin listing connects to the matching entry in the COA Library, rather than a generic or unrelated report.",
  },
  {
    title: "Clear research-use labeling",
    body: "The product page, label, and supplier policy consistently state that the material is not for human or veterinary use.",
  },
];

const FAQ = [
  {
    question: "Can I buy sermorelin from EVLV?",
    answer:
      "Yes. EVLV supplies sermorelin as a lyophilized research peptide for qualified laboratory and analytical work. It is sold strictly for research use only and is not intended or approved for human or veterinary use.",
  },
  {
    question: "What sermorelin strengths does EVLV carry?",
    answer:
      "EVLV currently lists sermorelin in 5mg and 10mg research vials. A 15mg sermorelin vial is not part of the current EVLV catalog; the 5mg and 10mg product pages show the exact labeled amount, SKU, reported purity, and current availability.",
  },
  {
    question: "Does EVLV sell sermorelin 15mg?",
    answer:
      "Not at this time. The current sermorelin research sizes are 5mg and 10mg. If you need a different labeled amount, contact EVLV support to ask about availability.",
  },
  {
    question: "Is a Certificate of Analysis available for sermorelin?",
    answer:
      "Match the lot or batch code on the sermorelin product to the corresponding entry in the EVLV COA Library. The report presents the available analytical results for that specific lot.",
  },
  {
    question: "Is sermorelin approved for human use?",
    answer:
      "No. EVLV sermorelin is supplied only as a laboratory research material. It is not for human or veterinary use, and EVLV does not provide dosing, administration, reconstitution for personal use, or therapeutic guidance.",
  },
] as const;

const pageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/buy-sermorelin#webpage`,
  url: `${SITE_URL}/buy-sermorelin`,
  name: "Buy Sermorelin Research Peptide",
  description:
    "A practical guide to buying sermorelin research peptide for laboratory use, reviewing batch documentation, and ordering the 5mg or 10mg vial from a U.S. supplier.",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: [
    { "@type": "Thing", name: "Sermorelin" },
    { "@type": "Thing", name: "Research peptides" },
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
    { "@type": "ListItem", position: 2, name: "Buy Sermorelin", item: `${SITE_URL}/buy-sermorelin` },
  ],
};

function jsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function BuySermorelinPage() {
  const price10 = SERMORELIN_10?.price;
  const price5 = SERMORELIN_5?.price;
  return (
    <div className="bg-white text-charcoal">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(pageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }} />

      <section className="-mt-[90px] bg-charcoal pb-20 pt-[150px] text-white md:-mt-[100px] md:pb-28 md:pt-[175px]">
        <div className="mx-auto max-w-[1100px] px-4 text-center md:px-8">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper">
            U.S. laboratory supply · Research use only
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-6xl">
            Buy Sermorelin Research Peptide
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/70 md:text-lg">
            EVLV supplies sermorelin as a research-use-only peptide in 5mg and 10mg vials, with searchable product
            data, lot-level documentation, and U.S. order fulfillment for qualified laboratory work.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              className="rounded-md bg-copper px-7 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal"
              href="/shop/sermorelin-10mg"
            >
              View Sermorelin 10mg{price10 ? ` · $${price10.toFixed(2)}` : ""}
            </Link>
            <Link
              className="rounded-md border border-white/30 px-7 py-3 text-xs font-semibold uppercase tracking-wide text-white"
              href="/shop/sermorelin-5mg"
            >
              View Sermorelin 5mg{price5 ? ` · $${price5.toFixed(2)}` : ""}
            </Link>
          </div>
          <p className="mt-6 text-xs font-medium text-white/45">Not for human or veterinary use.</p>
        </div>
      </section>

      <main>
        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Start with the evidence</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">
                What should you check before buying sermorelin?
              </h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                Begin with traceability. A credible sermorelin listing should let a laboratory connect the item being
                ordered to its identity, labeled quantity, current batch, and available analytical documentation.
                Marketing language is not a substitute for a lot-matched report.
              </p>
              <p className="mt-4 leading-relaxed text-soft-gray">
                EVLV lists sermorelin at two clearly labeled research strengths, 5mg and 10mg per vial. A 15mg size is
                not currently part of the catalog.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {EVALUATION_POINTS.map((item, index) => (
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
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">The products</p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Sermorelin research vials</h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                Sermorelin is a GHRH(1-29)-analog research peptide. EVLV&apos;s vials are supplied as lyophilized powder
                for laboratory analytical research, with documentation organized by lot in the COA Library.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <article className="rounded-lg border border-stone bg-white p-6">
                <h3 className="font-display text-xl font-semibold">Sermorelin 10mg</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft-gray">
                  10mg per vial. {SERMORELIN_10?.purity ? `Reported purity ${SERMORELIN_10.purity}.` : "Reported purity on the current COA."} SKU {SERMORELIN_10?.sku ?? "SER-10"}.
                </p>
                <Link className="mt-4 inline-flex text-sm font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/shop/sermorelin-10mg">View Sermorelin 10mg →</Link>
              </article>
              <article className="rounded-lg border border-stone bg-white p-6">
                <h3 className="font-display text-xl font-semibold">Sermorelin 5mg</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft-gray">
                  5mg per vial, lower-concentration research size. SKU {SERMORELIN_5?.sku ?? "SER-5"}.
                </p>
                <Link className="mt-4 inline-flex text-sm font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/shop/sermorelin-5mg">View Sermorelin 5mg →</Link>
              </article>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-sm font-semibold">
              <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/coas">Open the COA Library</Link>
              <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/ruo">Read the full RUO policy</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.85fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Common questions</p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Buying sermorelin: FAQ</h2>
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
