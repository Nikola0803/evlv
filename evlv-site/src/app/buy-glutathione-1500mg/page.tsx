import type { Metadata } from "next";
import Link from "next/link";

import { getMarket } from "@/lib/market";
import { getProductBySlug } from "@/lib/products";

const SITE_URL = getMarket().siteUrl;
const PRODUCT = getProductBySlug("glutathione-1500mg");

export const metadata: Metadata = {
  title: "Buy Glutathione 1500mg | 1500 mg Glutathione Research Material & COA",
  description:
    "Buy glutathione 1500mg (1500 mg) research material for qualified laboratory use. Reported purity, lot-specific COAs, handling data, and U.S. dispatch. Research use only.",
  alternates: { canonical: "/buy-glutathione-1500mg" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/buy-glutathione-1500mg`,
    title: "Buy Glutathione 1500mg: Research Material & COA",
    description:
      "Glutathione 1500mg research-use-only material with batch-level documentation and U.S. dispatch. Not for human or veterinary use.",
    images: [
      {
        url: "/images/certified/evlv-quality-transparency-v2.png",
        width: 1536,
        height: 1024,
        alt: "EVLV glutathione 1500mg research material with batch documentation",
      },
    ],
  },
};

const EVALUATION_POINTS = [
  {
    title: "Exact 1500 mg strength",
    body: "EVLV carries glutathione at 1500mg per vial, so the 1500 mg material you evaluate on paper is the material you receive in the laboratory.",
  },
  {
    title: "Tripeptide research material",
    body: "Glutathione is a tripeptide (CAS 70-18-8) supplied strictly as a laboratory material, with no human-use, dosing, or therapeutic guidance.",
  },
  {
    title: "Lot-specific documentation",
    body: "The batch code on the glutathione 1500mg listing connects to the matching entry in the COA Library, rather than a generic or unrelated report.",
  },
  {
    title: "Clear research-use labeling",
    body: "The product page, label, and supplier policy consistently state that the material is not for human or veterinary use.",
  },
];

const FAQ = [
  {
    question: "Can I buy glutathione 1500mg from EVLV?",
    answer:
      "Yes. EVLV supplies glutathione as a 1500mg (1500 mg) research vial for qualified laboratory and analytical work. It is sold strictly for research use only and is not intended or approved for human or veterinary use.",
  },
  {
    question: "What glutathione strength does EVLV carry?",
    answer:
      "EVLV currently lists glutathione 1500mg per vial. The product page shows the exact labeled amount, SKU, reported purity, and current availability.",
  },
  {
    question: "Is a Certificate of Analysis available for glutathione 1500mg?",
    answer:
      "Match the lot or batch code on the glutathione 1500mg product to the corresponding entry in the EVLV COA Library. The report presents the available analytical results for that specific lot.",
  },
  {
    question: "Does EVLV ship glutathione within the USA?",
    answer:
      "Yes. EVLV ships eligible orders across the United States. In-stock orders placed before the daily cutoff are prioritized for same-day processing, with tracking supplied after carrier acceptance.",
  },
  {
    question: "Is glutathione 1500mg approved for human use?",
    answer:
      "No. EVLV glutathione 1500mg is supplied only as a laboratory research material. It is not for human or veterinary use, and EVLV does not provide dosing, administration, reconstitution for personal use, or therapeutic guidance.",
  },
] as const;

const pageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/buy-glutathione-1500mg#webpage`,
  url: `${SITE_URL}/buy-glutathione-1500mg`,
  name: "Buy Glutathione 1500mg Research Material",
  description:
    "A practical guide to buying glutathione 1500mg research material for laboratory use, reviewing batch documentation, and ordering from a U.S. supplier.",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: [
    { "@type": "Thing", name: "Glutathione" },
    { "@type": "Thing", name: "Research materials" },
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
    { "@type": "ListItem", position: 2, name: "Buy Glutathione 1500mg", item: `${SITE_URL}/buy-glutathione-1500mg` },
  ],
};

function jsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function BuyGlutathione1500Page() {
  const price = PRODUCT?.price;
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
            Buy Glutathione 1500mg
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/70 md:text-lg">
            EVLV supplies glutathione as a research-use-only 1500mg vial, with searchable product data, lot-level
            documentation, and U.S. order fulfillment for qualified laboratory work.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              className="rounded-md bg-copper px-7 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal"
              href="/shop/glutathione-1500mg"
            >
              View Glutathione 1500mg{price ? ` · $${price.toFixed(2)}` : ""}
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
        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Start with the evidence</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">
                What should you check before buying 1500 mg glutathione?
              </h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                Begin with traceability. A credible glutathione listing should let a laboratory connect the item being
                ordered to its identity, labeled quantity, current batch, and available analytical documentation.
                Marketing language is not a substitute for a lot-matched report.
              </p>
              <p className="mt-4 leading-relaxed text-soft-gray">
                EVLV lists glutathione at 1500mg per vial, a single, clearly labeled research strength.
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
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">The product</p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Glutathione 1500mg at a glance</h2>
              <p className="mt-5 leading-relaxed text-soft-gray">
                Glutathione is a tripeptide research material. EVLV&apos;s 1500mg vial is supplied for laboratory
                analytical research, independently tested for identity and purity, with documentation organized by lot
                in the COA Library.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <article className="rounded-lg border border-stone bg-white p-6">
                <h3 className="font-display text-xl font-semibold">Labeled amount</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft-gray">Glutathione 1500mg per vial. {PRODUCT?.purity ? `Reported purity ${PRODUCT.purity}.` : "Reported purity on the current COA."}</p>
              </article>
              <article className="rounded-lg border border-stone bg-white p-6">
                <h3 className="font-display text-xl font-semibold">Identity</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft-gray">{PRODUCT?.casNumber ? `CAS ${PRODUCT.casNumber}.` : ""} SKU {PRODUCT?.sku ?? "GLU1500"}, with a batch code that maps to the COA Library.</p>
              </article>
              <article className="rounded-lg border border-stone bg-white p-6">
                <h3 className="font-display text-xl font-semibold">Fulfillment</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft-gray">U.S. dispatch on eligible in-stock orders, with tracking after carrier acceptance.</p>
              </article>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-sm font-semibold">
              <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/shop/glutathione-1500mg">View the Glutathione 1500mg product page</Link>
              <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/coas">Open the COA Library</Link>
              <Link className="text-sage-deep underline decoration-sage-deep/30 underline-offset-4" href="/ruo">Read the full RUO policy</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.85fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Common questions</p>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Buying glutathione 1500mg: FAQ</h2>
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
