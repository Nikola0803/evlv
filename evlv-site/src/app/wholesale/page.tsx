import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { blockOnNonEvlvBrand } from "@/lib/brand";

import { getMarket } from "@/lib/market";
import { WHOLESALE_APPLY_URL, WHOLESALE_LOGIN_URL } from "@/lib/wholesale-portal";
const SITE_URL = getMarket().siteUrl;

export const metadata: Metadata = {
  title: "Wholesale Peptides & Peptide Wholesale USA",
  description:
    "Peptide wholesale for approved U.S. labs, research organizations and resellers. Bulk research peptides with lot-specific COAs, clear RUO labeling, account support and U.S. fulfillment. Apply for wholesale pricing.",
  keywords: [
    "wholesale peptides",
    "peptide wholesale",
    "bulk peptides",
    "bulk peptide wholesale",
    "bulk research peptides",
    "peptide wholesale usa",
    "peptide wholesale suppliers",
    "wholesale peptides usa",
    "bulk peptide supply",
    "lab-grade peptide supply",
    "research peptide wholesale",
    "buy peptides in bulk",
    "bulk research peptides USA",
    "peptide wholesale supplier",
    "peptide reseller program",
    "peptide white label",
    "peptide private label",
    "wholesale peptides coa",
    "RUO wholesale peptides",
  ],
  alternates: { canonical: "/wholesale" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/wholesale`,
    title: "Wholesale Peptides USA — Bulk Lab-Grade Supply & White Label | EVLV",
    description: "Low-MOQ wholesale research materials for qualified U.S. businesses, with clear RUO labeling, available lot-specific analytical records, and U.S. fulfillment.",
    images: [{
      url: "/images/wholesale/evlv-b2b-fulfillment-black-vials-v2.png",
      width: 1600,
      height: 900,
      alt: "EVLV wholesale research-product fulfillment operation",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wholesale Peptides USA | Lab-Grade Bulk Supply | EVLV",
    description: "Vetted bulk research-material supply for qualified U.S. businesses, with clear RUO labeling, available lot-specific analytical records, and dedicated account support.",
    images: ["/images/wholesale/evlv-b2b-fulfillment-black-vials-v2.png"],
  },
};

const WHOLESALE_SERVICE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${SITE_URL}/wholesale#service`,
  name: "EVLV Research Peptide Wholesale and Bulk Supply",
  serviceType: "Bulk research peptide wholesale, white label, reseller supply, and U.S. fulfillment",
  provider: { "@id": `${SITE_URL}/#organization` },
  areaServed: { "@type": "Country", name: "United States" },
  audience: { "@type": "BusinessAudience", audienceType: "Qualified research-product businesses and resellers" },
  url: `${SITE_URL}/wholesale`,
  image: `${SITE_URL}/images/wholesale/evlv-b2b-fulfillment-black-vials-v2.png`,
};

const WHOLESALE_PAGE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/wholesale#webpage`,
  url: `${SITE_URL}/wholesale`,
  name: "Wholesale Peptides USA for Approved U.S. Businesses",
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: `${SITE_URL}/images/wholesale/evlv-b2b-fulfillment-black-vials-v2.png`,
  },
};

const FAQ = [
  {
    question: "Can I see wholesale peptide prices before applying?",
    answer:
      "No. Wholesale pricing is shown only to approved accounts after they sign in to the EVLV partner portal. Retail prices are always visible in the public shop. Apply once, and after approval your login shows the wholesale catalogue and tier pricing for bulk research peptides.",
  },
  {
    question: "Does EVLV sell wholesale peptides to individuals for personal use?",
    answer:
      "No. Every product is supplied for laboratory research use only and is not for human or animal use. Wholesale accounts are approved for research laboratories, research organizations and verified resellers of research-use-only materials. Applications that describe personal use are declined.",
  },
  {
    question: "Where can a qualified U.S. business buy wholesale peptides?",
    answer:
      "EVLV supplies wholesale research materials to vetted U.S. research-product businesses. Products carry clear research-use-only labeling, and available lot-specific analytical records are identified before ordering. Partner pricing and catalogue access follow a review of the business, expected volume, and RUO operating plan.",
  },
  {
    question: "What compliance labeling do EVLV wholesale peptides carry?",
    answer:
      "Products supplied through EVLV's wholesale program carry clear research-use-only labeling. Available lot-specific analytical documentation is published for partner review, with documentation gaps identified rather than represented as covered.",
  },
  {
    question: "Does EVLV offer low-MOQ wholesale peptides?",
    answer:
      "Yes. Core catalog products are available for wholesale with low minimum order quantities. Larger volume pricing and custom multi-SKU orders are available for established partners. Minimums, pricing, and catalog access are confirmed during the review process.",
  },
  {
    question: "What is the turnaround time for wholesale peptide orders?",
    answer:
      "Available catalog products are in stock and ready to fulfill. Standard wholesale orders for in-stock catalog items are prepared and dispatched within 3–5 business days. Partners receive tracked U.S. fulfillment with complete order records.",
  },
  {
    question: "Does EVLV offer dedicated account support for wholesale partners?",
    answer:
      "Yes. Approved wholesale partners receive a direct account support path for pricing quotes, volume forecasting, inventory holds, order planning, and catalog questions. Account inquiries are handled by the EVLV partner team.",
  },
  {
    question: "Is white-label peptide packaging available?",
    answer:
      "White-label projects are available to approved partners after extended compliance review. Packaging, minimums, catalog selection, documentation, and fulfillment responsibilities are agreed before launch. White label requires a documented operating plan and an additional compliance vetting step beyond standard wholesale.",
  },
  {
    question: "Can partners resell EVLV research peptides for personal use?",
    answer:
      "No. Eligible products are supplied for lawful laboratory, in-vitro, and analytical research only. They are not for human or veterinary use. Partners must preserve the research-use-only boundary in all listings, labels, and customer communications. Partners are solely responsible for the lawful handling and use of these products in their jurisdiction.",
  },
] as const;

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

const PROGRAMS = [
  {
    number: "01",
    icon: "ri-box-3-line",
    title: "Bulk Wholesale",
    eyebrow: "Stock it. Sell it.",
    body: "Purchase finished EVLV research products at volume pricing and fulfill from your own operation. Low-MOQ access is available on eligible catalogue products with clear RUO labeling.",
    points: ["Low-MOQ access on core catalog", "Lot-specific COAs on every batch", "3–5 day dispatch on in-stock items", "Flexible multi-SKU volume pricing"],
  },
  {
    number: "02",
    icon: "ri-palette-line",
    title: "White Label",
    eyebrow: "Your brand. Built properly.",
    body: "Launch a distinct research brand with custom packaging and a storefront supported by our infrastructure. Requires extended compliance review and a documented operating plan.",
    points: ["Custom brand and packaging", "Optional storefront and CRM", "Complete batch documentation", "Extended compliance vetting required"],
    featured: true,
    status: "By application — extended review",
  },
];

const FULL_BUILD = {
  number: "03",
  icon: "ri-rocket-2-line",
  eyebrow: "Everything, done for you.",
  title: "Full Business Build",
  price: "$10,000",
  priceNote: "all in, one-time",
  body: "A complete, ready-to-run research supply business: your own branded website, the CRM that runs it, stock and shipping automations, and a mobile app for order alerts and tracking. Launch with $5,000 of EVLV inventory already included.",
  highlights: [
    { icon: "ri-store-2-line", label: "Branded website" },
    { icon: "ri-dashboard-3-line", label: "CRM + admin" },
    { icon: "ri-loop-right-line", label: "Stock + shipping automations" },
    { icon: "ri-smartphone-line", label: "Mobile app" },
    { icon: "ri-archive-stack-line", label: "$5,000 stock included" },
  ],
  groups: [
    {
      title: "Website and storefront",
      icon: "ri-store-2-line",
      items: [
        "Custom-branded storefront on your own domain",
        "Product pages, COA library and research-use-only compliance pages",
        "Checkout, customer accounts and order history",
        "SEO-ready structure, sitemap and analytics setup",
      ],
    },
    {
      title: "CRM and operations",
      icon: "ri-dashboard-3-line",
      items: [
        "Orders, customers, invoices and payments in one dashboard",
        "Coupons, affiliate and referral tracking",
        "Profit reporting per order and per product",
        "Staff logins with roles and two-factor sign-in",
      ],
    },
    {
      title: "Automations",
      icon: "ri-loop-right-line",
      items: [
        "Live stock sync, so sold-out items stop selling automatically",
        "Shipping labels and tracking numbers created from each order",
        "Order, shipping and delivery emails to your customers",
        "Low-stock alerts and reorder reminders",
      ],
    },
    {
      title: "Mobile app",
      icon: "ri-smartphone-line",
      items: [
        "Push notifications for every new order and payment",
        "Shipment tracking at a glance",
        "Quick order lookup and status updates on the go",
      ],
    },
    {
      title: "Inventory and catalog",
      icon: "ri-archive-stack-line",
      items: [
        "$5,000 of EVLV research inventory at wholesale pricing, included",
        "Access to the extended catalog beyond the public shop",
        "Custom RUO-compliant labels and packaging",
        "Lot-specific COAs for every batch you stock",
      ],
    },
    {
      title: "Launch support",
      icon: "ri-customer-service-2-line",
      items: [
        "Setup, configuration and data import handled by our team",
        "Walkthrough and training for you and your staff",
        "A dedicated partner contact after launch",
      ],
    },
  ],
};

const CAPABILITIES = [
  { icon: "ri-shield-check-line", title: "Clear RUO labeling", body: "Products are labeled for research use only and not for human or animal use. Available lot-specific analytical records are published for review." },
  { icon: "ri-microscope-line", title: ">98% purity, GMP-aligned supply", body: "Each lot verified at >98% purity by HPLC and identity-confirmed by mass spectrometry. Sourced from GMP-aligned manufacturing with consistent synthesis standards." },
  { icon: "ri-customer-service-2-line", title: "Dedicated account support", body: "One direct contact for quotes, inventory holds, volume forecasting, and order planning. Account inquiries handled by the EVLV partner team." },
  { icon: "ri-map-pin-2-line", title: "Low-MOQ U.S. fulfillment", body: "Low minimum order quantities on core catalog products. Domestic pick, pack, dispatch, and tracked delivery — maintaining the product record from inventory to customer." },
];

const COMPARISON = [
  {
    feature: "Low-MOQ Bulk Wholesale",
    detail: "Core catalog on the shelf. Low minimums. Volume pricing confirmed after review.",
    available: true,
  },
  {
    feature: "White Label",
    detail: "Custom packaging, catalog, storefront, and fulfillment. Extended review required.",
    available: true,
    note: "By application",
  },
  {
    feature: "Direct Dropshipping",
    detail: "Not offered. EVLV does not operate a dropshipping program.",
    available: false,
  },
  {
    feature: "Clear RUO Labeling",
    detail: "All products labeled 'For Research Use Only – Not for Human or Animal Use' on every batch.",
    available: true,
  },
  {
    feature: "Lot-Specific COAs",
    detail: "Independent third-party HPLC and mass spectrometry reports matched to specific batches.",
    available: true,
  },
  {
    feature: "Dedicated Account Support",
    detail: "Direct partner contact for quotes, inventory holds, forecasting, and order planning.",
    available: true,
  },
  {
    feature: "U.S. Fulfillment",
    detail: "Domestic pick, pack, tracked dispatch. 3–5 business day turnaround on in-stock items.",
    available: true,
  },
];

const STEPS = [
  { number: "01", title: "Apply", body: "Complete the short partner application: business name, contact, website or storefront, the audience you serve, and your expected volume. It takes about two minutes.", link: { label: "Start the application", href: WHOLESALE_APPLY_URL } },
  { number: "02", title: "Review", body: "The EVLV partner team reviews every application by hand, usually within one to two business days, and may ask a follow-up question about your research-use-only operating plan." },
  { number: "03", title: "Approval and sign-in", body: "Approved accounts sign in to the partner portal to see the wholesale catalogue, tier pricing, minimums and documentation. Prices are never shown publicly.", link: { label: "Approved account login", href: WHOLESALE_LOGIN_URL } },
  { number: "04", title: "Order and fulfill", body: "Order bulk research peptides as often as you need. Receive RUO-labeled products backed by lot-specific COAs, traceability records and partner-level account support." },
];

export default function WholesalePage() {
  blockOnNonEvlvBrand();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(WHOLESALE_SERVICE_JSON_LD).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(WHOLESALE_PAGE_JSON_LD).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />

      <div className="border-b border-stone bg-white py-2.5 text-center text-xs text-charcoal/60">
        Already a partner?{" "}
        <a href={WHOLESALE_LOGIN_URL} className="font-semibold text-sage-deep underline underline-offset-2 hover:text-charcoal">
          Sign in to the partner portal
        </a>
      </div>

      {/* Hero */}
      <section className="px-3 pb-12 pt-5 md:px-6 md:pb-16 md:pt-7">
        <div className="relative mx-auto min-h-[650px] max-w-[1400px] overflow-hidden rounded-[26px] bg-[#050505] text-white shadow-[0_24px_70px_rgba(0,0,0,0.2)] md:min-h-[690px]">
          <Image
            src="/images/wholesale/evlv-b2b-fulfillment-black-vials-v2.png"
            alt="EVLV wholesale research peptide fulfillment and lab-grade supply operation"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1400px"
            className="object-cover object-[64%_center] md:object-center"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.98)_0%,rgba(0,0,0,.92)_34%,rgba(0,0,0,.42)_61%,rgba(0,0,0,.08)_100%)] md:bg-[linear-gradient(90deg,rgba(0,0,0,.98)_0%,rgba(0,0,0,.92)_35%,rgba(0,0,0,.35)_62%,rgba(0,0,0,.04)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/70 to-transparent md:hidden" />

          <div className="relative z-10 flex min-h-[650px] items-center px-6 py-14 sm:px-10 md:min-h-[690px] md:px-16 lg:px-20">
            <div className="max-w-[650px]">
              <p className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/65">
                <span className="h-px w-8 bg-white/50" /> Wholesale Peptides USA · EVLV Partner Program
              </p>
              <h1 className="font-display text-[42px] font-semibold leading-[1.02] tracking-[-0.025em] text-white sm:text-5xl md:text-6xl lg:text-[68px]">
                Peptide wholesale for approved labs and resellers.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
                Wholesale peptides and bulk research peptides for qualified U.S. research businesses. Low-MOQ access,
                clearly labeled RUO products, available lot-specific analytical records, and dedicated account support.
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">
                Wholesale pricing is visible only to approved accounts after sign-in. Wholesale and white label are available after review.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={WHOLESALE_APPLY_URL} className="rounded-md bg-white px-6 py-3.5 text-[12px] font-bold uppercase tracking-[0.16em] text-black transition hover:bg-white/85">
                  Apply for partner access <i className="ri-arrow-right-line" />
                </a>
                <a href={WHOLESALE_LOGIN_URL} className="rounded-md border border-white/35 bg-white/5 px-6 py-3.5 text-[12px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm transition hover:bg-white/12">
                  Approved account login
                </a>
              </div>
              <div className="mt-10 grid max-w-xl grid-cols-2 gap-3 border-t border-white/15 pt-7 text-xs text-white/75 sm:grid-cols-4">
                <span className="flex items-center gap-2"><i className="ri-archive-2-line text-white/65" /> Low-MOQ access</span>
                <span className="flex items-center gap-2"><i className="ri-time-line text-white/65" /> 3–5 day dispatch</span>
                <span className="flex items-center gap-2"><i className="ri-customer-service-2-line text-white/65" /> Account support</span>
                <span className="flex items-center gap-2"><i className="ri-shield-check-line text-white/65" /> Clear RUO labeling</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance notice */}
      <section className="border-b border-stone bg-[#f5f3ef] py-5">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <p className="text-center text-xs leading-relaxed text-charcoal/65">
            <i className="ri-shield-check-line mr-1.5 text-sage-deep" />
            Products supplied through this program are labeled &quot;For Research Use Only – Not for Human or Animal Use.&quot; Partners are responsible for obtaining qualified advice on all laws and regulations applicable to their operations.
            Partners are solely responsible for the lawful handling, marketing, and use of research products in their jurisdiction.
          </p>
        </div>
      </section>

      {/* Programs */}
      <section id="programs" className="pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <Reveal className="mx-auto mb-11 max-w-3xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sage-deep">Three ways to partner</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-charcoal md:text-5xl">Choose the operating model that fits.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-charcoal/60 md:text-base">
              Bulk wholesale, white label, or the full build with everything set up for you. Every proposal is scoped around your catalog, volume, and fulfillment needs.
            </p>
          </Reveal>

          <Reveal stagger className="mx-auto grid max-w-[900px] grid-cols-1 gap-5 md:grid-cols-2">
            {PROGRAMS.map((program) => (
              <article key={program.title} className={`relative overflow-hidden rounded-2xl border p-7 md:p-8 ${program.featured ? "border-black bg-[#f7f7f7] shadow-[0_16px_45px_rgba(0,0,0,.08)]" : "border-stone bg-white"}`}>
                {"status" in program && program.status && <span className="absolute right-5 top-5 rounded-full bg-charcoal px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-white/80">{program.status}</span>}
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-deep text-xl text-white"><i className={program.icon} /></div>
                <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-sage-deep">{program.number} · {program.eyebrow}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-charcoal">{program.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/60">{program.body}</p>
                <ul className="mt-6 space-y-3 border-t border-charcoal/10 pt-5">
                  {program.points.map((point) => <li key={point} className="flex items-center gap-2.5 text-sm text-charcoal/75"><i className="ri-check-line text-sage-deep" />{point}</li>)}
                </ul>
                <a href={WHOLESALE_APPLY_URL} className="mt-7 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-sage-deep">Apply for this model <i className="ri-arrow-right-line" /></a>
              </article>
            ))}
          </Reveal>

          {/* Full business build: turnkey package */}
          <Reveal className="mx-auto mt-5 max-w-[900px]">
            <article id="full-build" className="relative overflow-hidden rounded-2xl bg-black p-7 text-white shadow-[0_22px_60px_rgba(0,0,0,.28)] md:p-10">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
              <span className="absolute right-5 top-5 rounded-full bg-white px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-black">Turnkey · Most complete</span>
              <div className="relative grid gap-8 md:grid-cols-[1.25fr_.75fr] md:items-end">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-xl text-white"><i className={FULL_BUILD.icon} /></div>
                  <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">{FULL_BUILD.number} · {FULL_BUILD.eyebrow}</p>
                  <h3 className="mt-2 font-display text-3xl font-semibold md:text-4xl">{FULL_BUILD.title}</h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">{FULL_BUILD.body}</p>
                </div>
                <div style={{ borderColor: "rgba(255,255,255,.15)" }} className="rounded-xl border bg-white/[.06] p-5 md:text-right">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/50">Package price</p>
                  <p className="mt-1 font-display text-4xl font-semibold text-white md:text-5xl">{FULL_BUILD.price}</p>
                  <p className="mt-1 text-xs text-white/60">{FULL_BUILD.priceNote}</p>
                  <p className="mt-3 text-xs font-semibold text-white/85">Includes $5,000 in stock</p>
                </div>
              </div>

              <ul style={{ borderColor: "rgba(255,255,255,.10)" }} className="relative mt-8 flex flex-wrap gap-2.5 border-t pt-6">
                {FULL_BUILD.highlights.map((h) => (
                  <li key={h.label} style={{ borderColor: "rgba(255,255,255,.15)" }} className="inline-flex items-center gap-2 rounded-full border bg-white/[.05] px-3.5 py-2 text-xs text-white/85"><i className={`${h.icon} text-white/65`} />{h.label}</li>
                ))}
              </ul>

              <details style={{ borderColor: "rgba(255,255,255,.10)" }} className="group relative mt-6 rounded-xl border bg-white/[.03] [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-[11px] font-bold uppercase tracking-[0.15em] text-white">
                  See everything included
                  <i className="ri-arrow-down-s-line text-lg transition-transform group-open:rotate-180" />
                </summary>
                <div style={{ borderColor: "rgba(255,255,255,.10)" }} className="grid gap-x-8 gap-y-7 border-t px-5 py-6 sm:grid-cols-2 lg:grid-cols-3">
                  {FULL_BUILD.groups.map((g) => (
                    <div key={g.title}>
                      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/65"><i className={`${g.icon} text-sm`} />{g.title}</p>
                      <ul className="mt-3 space-y-2.5">
                        {g.items.map((item) => <li key={item} className="flex items-start gap-2 text-[13px] leading-snug text-white/75"><i className="ri-check-line mt-0.5 text-white/65" />{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
                <p style={{ borderColor: "rgba(255,255,255,.10)" }} className="border-t px-5 py-4 text-[11px] leading-relaxed text-white/45">
                  All products remain for laboratory research use only. The package covers software, setup and inventory; it is not a franchise and carries no earnings guarantee. Final scope is confirmed in writing after review.
                </p>
              </details>

              <div className="relative mt-7 flex flex-col gap-3 sm:flex-row">
                <a href={WHOLESALE_APPLY_URL} className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.15em] text-black transition hover:bg-white/85">Apply for the full build <i className="ri-arrow-right-line" /></a>
                <a href="/contact?topic=full-build#contact-form" style={{ borderColor: "rgba(255,255,255,.25)" }} className="inline-flex items-center justify-center gap-2 rounded-md border px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-white/10">Talk to the team</a>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Infrastructure / reputation section */}
      <section className="bg-[#f7f7f7] py-20 md:py-28">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white shadow-[0_20px_60px_rgba(10,52,53,.10)]">
            <Image src="/images/wholesale/evlv-white-label-dropship-black-vials-v2.png" alt="EVLV white-label packaging and wholesale fulfillment operation" fill sizes="(max-width: 1024px) 100vw, 650px" className="object-cover" />
          </Reveal>
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sage-deep">More than product supply</p>
            <h2 className="mt-3 max-w-xl font-display text-3xl font-semibold leading-tight text-charcoal md:text-5xl">Your supplier&apos;s compliance record is your reputation.</h2>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-charcoal/60 md:text-base">
              Institutional buyers and serious researchers review documentation. EVLV supplies lot-specific COAs,
              clearly labeled RUO inventory and available batch records—so your supply chain can withstand scrutiny.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-charcoal/60">
              You drive the marketing and own the customer relationship. EVLV provides the compliant catalog,
              account support, optional branded storefront, and U.S. fulfillment behind it.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {CAPABILITIES.map((item) => (
                <div key={item.title} className="border-t border-charcoal/10 pt-4">
                  <div className="flex items-center gap-2.5"><i className={`${item.icon} text-lg text-sage-deep`} /><h3 className="font-display text-base font-semibold text-charcoal">{item.title}</h3></div>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/55">{item.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-[1100px] px-5 md:px-8">
          <Reveal className="mb-10 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sage-deep">Program overview</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-charcoal md:text-4xl">What sets EVLV wholesale apart.</h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/60">
              A documented supply chain is what protects resellers, distributors, and white-label operators in the research peptide market.
            </p>
          </Reveal>
          <Reveal>
            <div className="overflow-x-auto rounded-xl border border-stone">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone bg-ivory-soft">
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-charcoal/50">Feature</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-charcoal/50">How it helps your operation</th>
                    <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-[0.12em] text-charcoal/50">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row, i) => (
                    <tr key={row.feature} className={`border-b border-stone last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-ivory-soft/40"}`}>
                      <td className="px-5 py-4 font-semibold text-charcoal">{row.feature}</td>
                      <td className="px-5 py-4 leading-relaxed text-charcoal/60">{row.detail}</td>
                      <td className="px-5 py-4 text-center">
                        {row.available
                          ? <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f1f1] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-black">{row.note ?? "Available"}</span>
                          : <span className="inline-flex items-center gap-1.5 rounded-full bg-stone/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-charcoal/40">Not offered</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Steps */}
      <section className="border-t border-stone pb-20 md:pb-28">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <Reveal className="mb-10 max-w-2xl pt-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sage-deep">A clear path to launch</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-charcoal md:text-5xl">From first conversation to fulfillment.</h2>
          </Reveal>
          <Reveal stagger className="grid grid-cols-1 border-y border-charcoal/10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <div key={step.number} className={`py-7 sm:p-7 ${index > 0 ? "border-t border-charcoal/10 sm:border-t-0 sm:border-l" : ""} ${index === 2 ? "sm:border-l-0 lg:border-l" : ""}`}>
                <p className="text-[11px] font-bold tracking-[0.18em] text-sage-deep">{step.number}</p>
                <h3 className="mt-5 font-display text-xl font-semibold text-charcoal">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/55">{step.body}</p>
                {"link" in step && step.link && (
                  <Link href={step.link.href} className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-sage-deep">
                    {step.link.label} <i className="ri-arrow-right-line" />
                  </Link>
                )}
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Long-form guide */}
      <section className="border-t border-stone bg-white py-20 md:py-28">
        <div className="mx-auto max-w-[860px] px-5 md:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sage-deep">Buyer&apos;s guide</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-charcoal md:text-4xl">Wholesale peptides and bulk research peptides, explained</h2>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-charcoal/70 md:text-base">
            <p>
              Sourcing research compounds in volume is different from buying a single vial. Laboratories and resellers need consistent lots,
              documentation they can file, predictable lead times, and pricing that improves as order size grows. The EVLV peptide wholesale
              program is set up for exactly that: approved accounts get a dedicated wholesale catalogue with tier pricing, priority allocation
              when stock is limited, and a direct contact for reorders and documentation questions.
            </p>
            <h3 className="pt-3 font-display text-xl font-semibold text-charcoal md:text-2xl">Who qualifies for peptide wholesale</h3>
            <p>
              Wholesale accounts are approved for independent and university-affiliated research laboratories, research organizations and
              contract research teams with recurring supply needs, procurement teams buying bulk research peptides on behalf of a lab, and
              verified resellers or distributors of research-use-only materials who operate a compliant storefront. Approval is not automatic,
              and applications that do not fit a research-use-only model are declined.
            </p>
            <h3 className="pt-3 font-display text-xl font-semibold text-charcoal md:text-2xl">How wholesale pricing works</h3>
            <p>
              Wholesale peptide pricing is tiered: the per-unit price drops as order quantity grows, and larger multi-SKU orders are quoted for
              established partners. Because pricing depends on your tier, minimums and catalogue access, it is shown only inside the partner
              portal after your account is approved and you sign in. Retail prices stay visible in the public shop for anyone who needs a
              single research kit.
            </p>
            <h3 className="pt-3 font-display text-xl font-semibold text-charcoal md:text-2xl">Documentation you can match to every vial</h3>
            <p>
              The biggest risk when buying wholesale peptides is inconsistency between lots. A reseller who ships a vial that does not match its
              label loses customers; a lab that runs an assay on impure material loses weeks. Every EVLV lot is checked by an independent
              third-party laboratory, and the certificate of analysis for that lot is available before and after purchase. A useful COA shows
              identity (usually confirmed by mass spectrometry), purity by HPLC, the lot number and the test date, and the lot number on the
              vials you receive should match it. Our guide on <Link href="/coas" className="font-semibold text-sage-deep underline underline-offset-2">reading a peptide COA</Link> walks through each field.
            </p>
            <h3 className="pt-3 font-display text-xl font-semibold text-charcoal md:text-2xl">U.S. fulfillment instead of overseas bulk</h3>
            <p>
              Many low-cost bulk peptide suppliers ship directly from overseas, with long customs delays, thin paperwork, and no reliable way
              to match a vial to a test result. EVLV wholesale orders ship from inside the United States with tracking, so lead times stay
              short and predictable. Lyophilized research peptides are packed to stay cold, dry and protected from light in transit, and
              storage guidance is included with every order.
            </p>
            <h3 className="pt-3 font-display text-xl font-semibold text-charcoal md:text-2xl">A focused catalogue, sold only when in stock</h3>
            <p>
              Rather than listing hundreds of compounds that cannot be kept on the shelf, the wholesale catalogue concentrates on the research
              peptides and blends that laboratories and resellers reorder most often. Items are offered only when they are actually in stock,
              which keeps allocation honest and protects your own customer commitments.
            </p>
            <p className="rounded-lg border border-stone bg-ivory-soft p-4 text-xs leading-relaxed text-charcoal/60">
              All EVLV products are sold strictly for laboratory research use only. They are not drugs, foods, dietary supplements or
              cosmetics, are not intended for human or animal use, and are not intended to diagnose, treat, cure or prevent any disease.
              Statements on this page have not been evaluated by the FDA.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-ivory-soft py-20 md:py-28">
        <div className="mx-auto max-w-[980px] px-5 md:px-8">
          <Reveal>
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-deep">Partner questions</p>
            <h2 className="mt-3 text-center font-display text-3xl font-semibold text-charcoal md:text-4xl">Wholesale peptides FAQ</h2>
          </Reveal>
          <Reveal className="mt-9 space-y-4">
            {FAQ.map((item) => (
              <details key={item.question} className="rounded-lg border border-stone bg-white p-5">
                <summary className="cursor-pointer list-none pr-6 font-semibold text-charcoal">{item.question}</summary>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/60">{item.answer}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Apply CTA */}
      <section className="bg-black py-20 text-white md:py-28">
        <div className="mx-auto max-w-[860px] px-5 text-center md:px-8">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/65">Partner application</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight md:text-5xl">Ready to apply?</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/65 md:text-base">
              The partner application collects what we need to review your business, confirm catalogue access and assign an account contact. Approved accounts sign in to see wholesale pricing.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a
                href={WHOLESALE_APPLY_URL}
                className="rounded-md bg-white px-8 py-4 text-[12px] font-bold uppercase tracking-[0.16em] text-black transition hover:bg-white/85"
              >
                Apply for wholesale access <i className="ri-arrow-right-line" />
              </a>
              <a
                href={WHOLESALE_LOGIN_URL}
                className="rounded-md border border-white/35 bg-white/5 px-8 py-4 text-[12px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm transition hover:bg-white/12"
              >
                Approved account login
              </a>
            </div>
            <div className="mx-auto mt-10 max-w-2xl grid grid-cols-1 gap-3 border-t border-white/15 pt-7 text-xs text-white/65 sm:grid-cols-2">
              <p className="flex items-start gap-2.5 text-left"><i className="ri-check-line mt-0.5 shrink-0 text-white/65" /> Products carry clear RUO labeling; available lot-specific analytical documentation is identified before ordering.</p>
              <p className="flex items-start gap-2.5 text-left"><i className="ri-check-line mt-0.5 shrink-0 text-white/65" /> Low-MOQ wholesale with 3–5 day dispatch on in-stock catalog products. White label by application.</p>
              <p className="flex items-start gap-2.5 text-left"><i className="ri-check-line mt-0.5 shrink-0 text-white/65" /> Documentation-first supply chain supports institutional-grade transparency for your operation.</p>
              <p className="flex items-start gap-2.5 text-left"><i className="ri-check-line mt-0.5 shrink-0 text-white/65" /> Partners are solely responsible for the lawful handling, marketing, and use of supplied products in their jurisdiction.</p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
