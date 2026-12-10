import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getJournalArticles, getJournalArticleBySlug } from "@/lib/journal-data";
import { ArticleBody, plainText } from "@/components/journal/ArticleBody";
import { blockOnNonEvlvBrand, getBrand } from "@/lib/brand";
import { hreflangLanguages } from "@/lib/hreflang";

export function generateStaticParams() {
  return getJournalArticles().map((a) => ({ slug: a.slug }));
}

import { getMarket } from "@/lib/market";

const SITE_URL = getMarket().siteUrl;
const BRAND_IS_EVLV = getBrand().id === "EVLV";

// Keep SERP titles concise while preserving the complete editorial headline
// on-page, in structured data, and in social cards.
const SEO_TITLES: Record<string, string> = {
  "glow-peptide-vs-ghk-cu": "GLOW Peptide vs GHK-Cu: Blend or Single?",
  "klow-peptide-price": "KLOW Peptide Price: What Drives the Cost",
  "5-amino-1mq-research-documentation-guide": "5-Amino-1MQ: COA & Research Guide",
  "are-research-peptides-legal-in-the-us-2026": "Research Peptides in the US: 2026 Guide",
  "bpc-157-peptide-research-documentation-guide": "BPC-157 Peptide: Research Guide, COAs and Sourcing",
  "bpc-157-us-research-guide-2026": "Is BPC-157 Legal in the US? 2026 Status for Researchers",
  "bpc-157-vs-tb-500-research-documentation": "BPC-157 vs TB-500: Key Differences Explained",
  "cjc-ipamorelin-peptide-blend-documentation-guide": "CJC/Ipamorelin: COA & Research Guide",
  "evlv-1-vs-evlv-2-receptor-selectivity-research": "EVLV-1 vs EVLV-2: Research Comparison",
  "evlv-3-us-research-guide-2026": "EVLV-3 in the US: 2026 Research Guide",
  "ghk-cu-peptide-research-documentation-guide": "GHK-Cu Peptide: Copper Chemistry, COAs and Sourcing",
  "glow-peptide-blend-research-guide": "What Is GLOW Peptide? GLOW Blend Explained",
  "glow-vs-klow-peptide-blend-research": "GLOW vs KLOW Peptide: Differences Explained",
  "where-to-buy-bpc-157": "Where to Buy BPC-157: COA Checklist",
  "where-to-buy-glow-peptide": "Where to Buy GLOW Peptide: COA Checklist",
  "how-to-review-a-semaglutide-coa": "Semaglutide COA: How to Review a Report",
  "how-to-review-a-tb-500-coa": "TB-500 COA: Which TB-500 Do You Have?",
  "how-to-review-a-tirzepatide-coa": "Tirzepatide COA: How to Review a Report",
  "wolverine-peptide-for-sale": "Wolverine Peptide for Sale: COA Checklist",
  "how-to-review-an-ss-31-coa": "SS-31 Peptide for Sale: What to Check First",
  "tb-500-peptide-for-sale": "TB-500 Peptide for Sale: What to Check First",
  "why-is-ghk-cu-blue": "Why Is GHK-Cu Blue? Copper Peptide Color Explained",
  "identifying-lyophilized-peptides": "Lyophilized Peptide Cake: Appearance Guide",
  "klow-peptide-blend-research-guide": "KLOW Peptide: What Is in the KLOW Blend?",
  "mg-versus-powder-amount": "Milligrams vs Powder Volume: Vial Guide",
  "nad-research-compound-documentation-guide": "NAD+: COA & Research Guide",
  "peptide-shipping-warm-conditions": "Lyophilized Peptide Shipping: Research Guide",
  "where-to-buy-research-peptides-with-coa": "Where to Buy Research Peptides with COAs",
  "research-peptides-us-sourcing-guide-2026": "Research Peptides in the US: Sourcing Guide",
  "semaglutide-peptide-research-documentation-guide": "Semaglutide: COA & Research Guide",
  "ss-31-peptide-research-documentation-guide": "SS-31 Peptide: Research Guide, COAs and Sourcing",
  "ss-31-vs-mots-c-research-documentation": "SS-31 vs MOTS-c: Two Mitochondrial Peptides Compared",
  "tb-500-peptide-research-documentation-guide": "TB-500 Peptide: Thymosin Beta-4 Fragment and COAs",
  "tirzepatide-peptide-research-documentation-guide": "Tirzepatide: COA & Research Guide",
  "whats-inside-a-lyophilized-peptide-vial": "Inside a Lyophilized Peptide Vial",
  "white-label-peptide-dropshipping-done-right": "Research Peptide Dropshipping: Evaluation Guide",
  "why-endotoxin-testing-matters": "Endotoxin Testing: Research Documentation Guide",
  "why-wholesale-partners-choose-batch-verified-supply": "Wholesale Peptides: Batch Documentation Guide",
  "wolverine-blend-vs-standalone-bpc-157-tb-500": "Wolverine Peptide Blend vs Separate Vials",
  "wolverine-peptide-blend-research-guide": "Wolverine Peptide Stack: BPC-157 + TB-500",
  "understanding-peptide-purity": "Peptide Purity: What the Numbers Mean",
  "batch-testing-explained": "Batch Testing: How COA Verification Works",
  "inside-the-evlv-standard": "EVLV Quality Standard: Verification Overview",
  // AU cluster 1 — buying guide
  "peptides-australia-buying-guide": "Peptides Australia: Where to Buy Research Peptides (2026)",
  "best-place-to-buy-peptides-online-australia": "Best Place to Buy Peptides Online in Australia",
  "research-peptides-australia-catalogue": "Research Peptides Australia: Catalogue & AUD Prices",
  // AU cluster 2 — BPC-157
  "bpc-157-australia": "BPC-157 Australia: Research Grade, COAs and AUD Pricing",
  "bpc-157-price-australia": "BPC-157 Price Australia: What to Expect in AUD",
  "bpc-157-tb-500-australia": "BPC-157 and TB-500 Australia: Research Comparison",
  // AU cluster 3 — GHK-Cu / GLOW / KLOW
  "ghk-cu-australia": "GHK-Cu Australia: Copper Peptide Research Guide",
  "glow-peptide-australia": "GLOW Peptide Australia: What's in the GLOW Blend?",
  "klow-peptide-australia": "KLOW Peptide Australia: Research Guide and AUD Price",
  // AU cluster 4 — Bacteriostatic water
  "bacteriostatic-water-australia": "Bacteriostatic Water Australia: What It Is and Where to Buy",
  "buy-bacteriostatic-water-australia": "Buy Bacteriostatic Water Australia: Checklist and AUD Pricing",
  // AU cluster 5 — Wolverine
  "wolverine-peptide-australia": "Wolverine Peptide Australia: BPC-157 + TB-500 Research Blend",
  "wolverine-peptide-price-australia": "Wolverine Peptide Price Australia: AUD Pricing and Comparison",
  // AU standalone trust post
  "peptides-australia-reviews": "Peptides Australia Reviews: How to Evaluate Suppliers and COAs",
  // AU cluster 6 — Buy / Where to Buy
  "buy-peptides-australia": "Buy Peptides Australia: 2026 Research Purchasing Guide",
  "where-to-buy-peptides-australia": "Where to Buy Peptides in Australia: Sourcing Checklist",
  "best-peptides-australia": "Best Peptides Australia: Quality Markers for Research Use",
  // AU cluster 7 — For Sale / Price / Legal
  "peptides-australia-for-sale": "Peptides Australia for Sale: Catalogue and AUD Prices",
  "cheapest-peptides-australia": "Cheapest Peptides Australia: AUD Price Breakdown",
  "legal-peptides-australia": "Legal Peptides Australia: TGA Classification Explained",
  // AU cluster 8 — Wholesale
  "wholesale-peptides-australia": "Wholesale Peptides Australia: Bulk Research Supply Guide",
  // AU cluster 9 — Retatrutide
  "retatrutide-australia": "Retatrutide Australia: Research Chemistry Overview and AUD Pricing",
  "retatrutide-australia-price": "Retatrutide Australia Price: AUD Cost Breakdown for 2026",
  "buy-retatrutide-australia": "Buy Retatrutide Australia: Sourcing Guide and AUD Ordering",
  // AU batch 5 — new slugs only (ghk-cu-australia, bacteriostatic-water-australia, buy-bacteriostatic-water-australia already in cluster 3/4)
  "ghk-cu-copper-peptide-australia": "GHK-Cu Copper Peptide Australia: Laboratory Research Overview",
  "hospira-bacteriostatic-water-australia": "Hospira Bacteriostatic Water Australia: What Researchers Need to Know",
  "cjc-1295-australia": "CJC-1295 Australia: Growth Hormone Secretagogue Research Overview and AUD Pricing",
  "ipamorelin-australia": "Ipamorelin Australia: Ghrelin Mimetic Research Overview and AUD Pricing",
  "cjc-1295-ipamorelin-australia": "CJC-1295 Ipamorelin Australia: Combined Secretagogue Research Overview",
  "sermorelin-australia": "Sermorelin Australia: GHRH Research Peptide Overview and AUD Pricing",
  "epitalon-australia": "Epitalon Australia: Tetrapeptide Research Chemistry Overview and AUD Pricing",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getJournalArticleBySlug(slug);
  if (!article) return {};
  const url = `${SITE_URL}/journal/${article.slug}`;
  return {
    title: SEO_TITLES[article.slug] ?? article.title,
    description: article.excerpt,
    // Posts shown in every market exist on both domains; market-only posts
    // (AU journal, US-only) get no hreflang so they never point at a 404.
    alternates: {
      canonical: `/journal/${article.slug}`,
      ...(!article.markets?.length && BRAND_IS_EVLV ? { languages: hreflangLanguages(`/journal/${article.slug}`) } : {}),
    },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedDate,
      images: [{ url: `${SITE_URL}${article.image}`, width: 1200, height: 675, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [`${SITE_URL}${article.image}`],
    },
  };
}

export default async function JournalArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  blockOnNonEvlvBrand();
  const { slug } = await params;
  const article = getJournalArticleBySlug(slug);
  if (!article) notFound();

  const all = getJournalArticles();
  // Prefer the same topic cluster (pillar + its follow-ups) for "More from the Journal".
  const pillarSlug = article.pillar ?? article.slug;
  const clusterMates = all.filter((a) => a.slug !== slug && (a.slug === pillarSlug || a.pillar === pillarSlug));
  const more = [...clusterMates, ...all.filter((a) => a.slug !== slug && !clusterMates.includes(a))].slice(0, 2);
  const modified = article.updatedDate ?? article.publishedDate;

  const faqJsonLd = article.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: article.faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: plainText(f.answer) },
        })),
      }
    : null;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: [`${SITE_URL}${article.image}`],
    datePublished: article.publishedDate,
    dateModified: modified,
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/journal/${article.slug}` },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Journal", item: `${SITE_URL}/journal` },
      { "@type": "ListItem", position: 3, name: article.title, item: `${SITE_URL}/journal/${article.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      )}
      <div className="mx-auto max-w-[900px] px-4 pt-6 md:px-8">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-charcoal/50">
          <Link href="/" className="transition hover:text-charcoal">
            Home
          </Link>
          <i className="ri-arrow-right-s-line" />
          <Link href="/journal" className="transition hover:text-charcoal">
            Journal
          </Link>
          <i className="ri-arrow-right-s-line" />
          <span className="font-medium text-charcoal">{article.title}</span>
        </nav>
      </div>

      <article className="mx-auto max-w-[760px] px-4 py-10 md:px-8 md:py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-copper">{article.label}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-charcoal md:text-5xl">{article.title}</h1>
        <div className="mt-4 flex items-center gap-3 text-xs text-charcoal/50">
          <time dateTime={article.publishedDate}>
            {new Date(article.publishedDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
          </time>
          {article.updatedDate && article.updatedDate !== article.publishedDate && (
            <>
              <span>&middot;</span>
              <span>
                Updated{" "}
                <time dateTime={article.updatedDate}>
                  {new Date(article.updatedDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
                </time>
              </span>
            </>
          )}
          <span>&middot;</span>
          <span>{article.readTime}</span>
        </div>

        <div className="mt-8 aspect-[16/9] w-full overflow-hidden rounded-lg bg-sage-mist">
          <Image src={article.image} alt={article.title} width={1200} height={675} sizes="(max-width: 1024px) 100vw, 1200px" className="h-full w-full object-cover" priority />
        </div>

        {article.relatedLinks && article.relatedLinks.length > 0 && (
          <aside className="mt-8 rounded-xl border border-stone bg-ivory-soft p-5" aria-label="Related research paths">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Related research paths</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {article.relatedLinks.map((link) => (
                <Link key={link.href} href={link.href} className="rounded-lg border border-stone bg-white p-4 transition hover:border-sage-deep/40">
                  <strong className="text-sm text-charcoal">{link.label}</strong>
                  <span className="mt-1 block text-xs leading-5 text-soft-gray">{link.description}</span>
                </Link>
              ))}
            </div>
          </aside>
        )}

        <div className="mt-10 space-y-6 text-base leading-relaxed text-charcoal/80 md:text-lg">
          <ArticleBody blocks={article.body} />
        </div>

        {article.faq && article.faq.length > 0 && (
          <section className="mt-12" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="font-display text-2xl font-semibold text-charcoal md:text-3xl">Frequently asked questions</h2>
            <div className="mt-6 divide-y divide-stone rounded-xl border border-stone bg-white">
              {article.faq.map((f) => (
                <details key={f.question} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-medium text-charcoal">
                    {f.question}
                    <i className="ri-add-line mt-0.5 shrink-0 text-copper transition group-open:rotate-45" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/70 md:text-base">{plainText(f.answer)}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {article.cta && (
          <Link
            href={article.cta.href}
            className="mt-10 inline-flex items-center gap-2 rounded-md bg-copper px-6 py-3.5 text-[12px] font-semibold uppercase tracking-[0.15em] text-charcoal transition hover:bg-copper-light"
          >
            {article.cta.label} <i className="ri-arrow-right-line" />
          </Link>
        )}

        <div className="mt-12 rounded-lg border border-stone bg-ivory-soft p-5 text-xs leading-relaxed text-charcoal/50">
          For research use only. Nothing in this article is dosing, medical or veterinary guidance.
        </div>
      </article>

      {more.length > 0 && (
        <section className="border-t border-stone bg-ivory-soft py-16 md:py-24">
          <div className="mx-auto max-w-[1400px] px-4 md:px-8">
            <h2 className="mb-8 font-display text-2xl font-semibold text-charcoal md:text-3xl">More from the Journal</h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {more.map((a) => (
                <Link key={a.slug} href={`/journal/${a.slug}`} className="group flex items-center gap-5 rounded-lg bg-ivory p-4">
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-md bg-sage-mist">
                    <Image src={a.image} alt={a.title} width={280} height={200} sizes="(max-width: 640px) 100vw, 280px" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-copper">{a.label}</p>
                    <p className="mt-1 font-display text-base font-medium text-charcoal">{a.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
