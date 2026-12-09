import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isAustralianMarket } from "@/lib/market";
import { AU_PRICE_SCHEDULE } from "@/lib/au-pricing";
import { AU_CUTOFF_LABEL } from "@/lib/au-dispatch";
import { AU_CITIES, AU_SITE_URL, getAuCity, localCutoff } from "@/lib/au-local-seo";

/**
 * Dec 9 2026 AU local SEO: one delivery page per major city
 * (/peptides-australia/melbourne etc.), AU site only. Each page carries
 * facts that differ by city (local cut-off time, time zone, distance,
 * delivery notes, FAQ) so they are not doorway copies of each other.
 * RUO / TGA: stock, price, documentation and delivery only.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  if (!isAustralianMarket()) return [];
  return AU_CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city: slug } = await params;
  const city = getAuCity(slug);
  if (!city || !isAustralianMarket()) return {};
  const title = `Peptides ${city.name} | Same-Day Dispatch, AUD Prices, Lot COAs`;
  const description = `Research peptides delivered to ${city.name}, ${city.stateCode} from Australian stock. Same-day dispatch from Sydney, tracked delivery, AUD pricing and a published COA for every lot. Research use only.`;
  return {
    title: { absolute: `${title} | EVLV Australia` },
    description,
    alternates: { canonical: `/peptides-australia/${city.slug}` },
    openGraph: {
      type: "website",
      url: `${AU_SITE_URL}/peptides-australia/${city.slug}`,
      title,
      description,
      images: [{ url: "/images/certified/evlv-quality-transparency-v2.png", width: 1536, height: 1024, alt: `EVLV research peptides for ${city.name}` }],
    },
  };
}

const FEATURED = [
  { slug: "bpc-157-5mg", guide: "/journal/bpc-157-australia" },
  { slug: "tb-500-5mg", guide: "/journal/bpc-157-tb-500-australia" },
  { slug: "ghk-cu-50mg", guide: "/journal/ghk-cu-australia" },
  { slug: "wolverine-10mg", guide: "/journal/wolverine-peptide-australia" },
  { slug: "kpv-10mg", guide: "/shop/kpv-10mg" },
  { slug: "mots-c-10mg", guide: "/shop/mots-c-10mg" },
  { slug: "bacteriostatic-water-10ml", guide: "/journal/bacteriostatic-water-australia" },
];

function titleCase(name: string) {
  return name
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(\d+)(mg|ml)\b/gi, (_, n, u) => `${n}${u.toLowerCase() === "ml" ? " mL" : " mg"}`)
    .replace(/Bpc/g, "BPC")
    .replace(/Tb-/g, "TB-")
    .replace(/Ghk-Cu/g, "GHK-Cu")
    .replace(/Kpv/g, "KPV")
    .replace(/Mots-C/g, "MOTS-c");
}

function jsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default async function AuCityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = getAuCity(slug);
  if (!city || !isAustralianMarket()) notFound();

  const url = `${AU_SITE_URL}/peptides-australia/${city.slug}`;
  const cut = localCutoff(city.offset);
  const sameAllYear = cut.summer === cut.winter;
  const featured = FEATURED.filter((f) => AU_PRICE_SCHEDULE[f.slug]?.vial).map((f) => ({
    ...f,
    name: titleCase(AU_PRICE_SCHEDULE[f.slug].name),
    price: AU_PRICE_SCHEDULE[f.slug].vial as number,
  }));

  const faq = [
    {
      question: `How fast is delivery to ${city.name}?`,
      answer: `${city.deliveryNote} The tracking link is emailed as soon as the parcel is lodged.`,
    },
    ...city.faq,
    {
      question: `Are research peptides shipped to ${city.name} for human use?`,
      answer:
        "No. Every EVLV Australia product is supplied for laboratory and analytical research only. We do not provide dosing, administration, reconstitution for personal use or treatment guidance.",
    },
  ];

  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: `Peptides ${city.name}`,
    description: `Research peptide delivery to ${city.name}, ${city.state}, from EVLV Australia stock in Sydney.`,
    isPartOf: { "@id": `${AU_SITE_URL}/#website` },
    publisher: { "@id": `${AU_SITE_URL}/#organization` },
    inLanguage: "en-AU",
    spatialCoverage: {
      "@type": "City",
      name: city.name,
      containedInPlace: { "@type": "State", name: city.state, containedInPlace: { "@type": "Country", name: "Australia" } },
    },
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: AU_SITE_URL },
      { "@type": "ListItem", position: 2, name: "Peptides Australia", item: `${AU_SITE_URL}/peptides-australia` },
      { "@type": "ListItem", position: 3, name: city.name, item: url },
    ],
  };

  return (
    <div className="bg-white text-charcoal">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(pageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }} />

      {/* Hero */}
      <section className="-mt-[90px] bg-charcoal pb-16 pt-[150px] text-white md:-mt-[100px] md:pb-24 md:pt-[175px]">
        <div className="mx-auto max-w-[1100px] px-4 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-white/50">
            <Link href="/peptides-australia" className="underline underline-offset-4 hover:text-white">Peptides Australia</Link>
            <span className="mx-2">/</span>
            <span className="text-white/80">{city.name}</span>
          </nav>
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper">
            {city.name}, {city.stateCode} · Ships from Sydney · Research use only
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-6xl">Peptides {city.name}</h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/70 md:text-lg">{city.intro}</p>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-white/15 bg-white/5 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Order by ({city.name} time)</p>
              <p className="mt-2 font-display text-2xl font-semibold">
                {sameAllYear ? cut.summer : `${cut.summer} / ${cut.winter}`}
              </p>
              <p className="mt-1 text-xs text-white/50">
                {sameAllYear ? "Mon–Fri, all year" : "Oct–Apr / Apr–Oct, Mon–Fri"}
              </p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/5 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Dispatched</p>
              <p className="mt-2 font-display text-2xl font-semibold">Same day</p>
              <p className="mt-1 text-xs text-white/50">From Australian stock in Sydney</p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/5 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Delivered</p>
              <p className="mt-2 font-display text-2xl font-semibold">Next business day</p>
              <p className="mt-1 text-xs text-white/50">Typical for metro {city.name}, tracked</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="rounded-md bg-copper px-7 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal" href="/shop">
              Shop the Australian catalogue
            </Link>
            <Link className="rounded-md border border-white/30 px-7 py-3 text-xs font-semibold uppercase tracking-wide text-white" href="/coas">
              Check a COA
            </Link>
          </div>
          <p className="mt-6 text-xs font-medium text-white/45">Not for human or veterinary use.</p>
        </div>
      </section>

      {/* Delivery detail */}
      <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Delivery to {city.name}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">
              From our Sydney stock to {city.name}
            </h2>
            <p className="mt-5 leading-relaxed text-soft-gray">{city.deliveryNote}</p>
            <p className="mt-4 leading-relaxed text-soft-gray">{city.timeZoneNote}</p>
            {city.roadKm > 0 && (
              <p className="mt-4 text-sm text-soft-gray">
                Sydney to {city.name} is about {city.roadKm.toLocaleString("en-AU")} km by road. Stock never leaves
                Australia, so there is no customs clearance, no border seizure risk and no international freight delay.
              </p>
            )}
          </div>
          <div className="overflow-hidden rounded-lg border border-stone">
            <p className="bg-charcoal px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-copper">
              Same-day cut-off by city ({AU_CUTOFF_LABEL})
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-ivory-soft text-left text-[11px] uppercase tracking-[0.12em] text-soft-gray">
                  <th className="px-5 py-2 font-semibold">City</th>
                  <th className="px-5 py-2 font-semibold">Oct–Apr</th>
                  <th className="px-5 py-2 font-semibold">Apr–Oct</th>
                </tr>
              </thead>
              <tbody>
                {AU_CITIES.map((c) => {
                  const t = localCutoff(c.offset);
                  const isThis = c.slug === city.slug;
                  return (
                    <tr key={c.slug} className={`border-t border-stone ${isThis ? "bg-sage/10 font-semibold" : ""}`}>
                      <td className="px-5 py-2.5">
                        {isThis ? c.name : <Link className="underline underline-offset-4" href={`/peptides-australia/${c.slug}`}>{c.name}</Link>}
                      </td>
                      <td className="px-5 py-2.5">{t.summer}</td>
                      <td className="px-5 py-2.5">{t.winter}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="border-t border-stone px-5 py-3 text-xs text-soft-gray">
              Business days only, excluding NSW public holidays. Orders after the cut-off ship the next business day.
            </p>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section className="border-y border-stone bg-ivory-soft py-16 md:py-20">
        <div className="mx-auto max-w-[1100px] px-4 md:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Popular in {city.name}</p>
          <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Research peptides shipped to {city.name}</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-soft-gray">
            The same AUD prices apply everywhere in Australia. Each product links to its listing, where the current lot and
            its Certificate of Analysis are shown.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <div key={p.slug} className="flex items-center justify-between rounded-lg border border-stone bg-white p-5">
                <div>
                  <Link href={`/shop/${p.slug}`} className="font-semibold hover:underline">{p.name}</Link>
                  <p className="mt-1 text-sm text-soft-gray">A${p.price.toFixed(2)}</p>
                </div>
                <Link href={`/shop/${p.slug}`} className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                  View →
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-soft-gray">
            Not sure which supplier to trust? Read the{" "}
            <Link className="font-semibold text-sage-deep underline underline-offset-4" href="/journal/peptides-australia-buying-guide">
              Australian buying guide
            </Link>{" "}
            or browse the{" "}
            <Link className="font-semibold text-sage-deep underline underline-offset-4" href="/shop">full catalogue</Link>.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-[1100px] px-4 py-16 md:px-8 md:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Common questions</p>
        <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Peptides {city.name} FAQ</h2>
        <div className="mt-8 space-y-4">
          {faq.map((item) => (
            <details key={item.question} className="rounded-lg border border-stone bg-white p-5">
              <summary className="cursor-pointer list-none pr-6 font-semibold">{item.question}</summary>
              <p className="mt-3 text-sm leading-relaxed text-soft-gray">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-sm text-soft-gray">
          Delivering somewhere else?{" "}
          {AU_CITIES.filter((c) => c.slug !== city.slug).map((c, i, arr) => (
            <span key={c.slug}>
              <Link className="font-semibold text-sage-deep underline underline-offset-4" href={`/peptides-australia/${c.slug}`}>
                {c.name}
              </Link>
              {i < arr.length - 1 ? ", " : "."}
            </span>
          ))}
        </p>
      </section>
    </div>
  );
}
