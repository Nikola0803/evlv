import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import { cookies, headers } from "next/headers";
import Script from "next/script";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import "./holiday.css";
import "./santa-gift.css";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { getCatalogProducts } from "@/lib/catalog";
import { Footer } from "@/components/layout/Footer";
import { CartToast } from "@/components/layout/CartToast";
import { ReferralCapture } from "@/components/layout/ReferralCapture";
import { VerificationSync } from "@/components/layout/VerificationSync";
import { MembershipSync } from "@/components/layout/MembershipSync";
import { AgeGate } from "@/components/layout/AgeGate";
import { UkResearchBanner } from "@/components/layout/UkResearchBanner";
import { CartProvider } from "@/lib/cart-context";
import { CurrencyProvider } from "@/lib/currency-context";
import { GoogleAnalytics } from "@/components/layout/GoogleAnalytics";
import { OmnisendSnippet } from "@/components/layout/OmnisendSnippet";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { ChunkErrorReload } from "@/components/layout/ChunkErrorReload";
import { DeferredWidgets } from "@/components/layout/DeferredWidgets";
import { currentDealKind } from "@/lib/promo-offer";
import { loadLiveDealKind } from "@/lib/live-deal";
import { LiveDealProvider } from "@/components/promotion/LiveDealProvider";
import { getMarket, getAllMarkets, type MarketId } from "@/lib/market";
import { getBrand } from "@/lib/brand";
import { isHolidayThemeOn } from "@/lib/holiday";
import { getChristmasDrops } from "@/lib/christmas-drops";
import { auOnlineStoreJsonLd } from "@/lib/au-local-seo";
import { HREFLANG_MARKETS } from "@/lib/hreflang";

const MARKET = getMarket();
const BRAND = getBrand();
const SITE_URL = MARKET.siteUrl;
// The hardcoded fallback is EVLV's own CRM tracking pixel key; it must never
// apply to another brand (see src/lib/brand.ts), or that brand's traffic
// gets attributed into EVLV's analytics.
const CRM_TRACKING_KEY = process.env.NEXT_PUBLIC_CRM_TRACKING_KEY || (BRAND.id === "EVLV" ? "cmtzmexzs002qbeckbre23u9i" : "");
const CHECKOUT_ROUTES = ["/checkout", "/order-success", "/payment-return", "/payment-failed"];
const ACCESS_ROUTES = ["/account", "/login", "/register"];
const AUTH_ONLY_ROUTES = ["/login", "/register", "/card"];

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});


export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-pathname") ?? "";
  const isAccessRoute = ACCESS_ROUTES.some((route) => pathname.startsWith(route));
  // Unknown path (proxy did not run): emit no canonical rather than a wrong one.
  const canonicalPath = pathname.startsWith("/") ? pathname.replace(/(.)\/+$/, "$1") : null;
  // isBogoLive is false on the AU site (no BOGO there).
  await loadLiveDealKind();
  const dealKind = currentDealKind();
  const blackFridayLive = dealKind === "bogo";
  const b2g1Live = dealKind === "b2g1";
  const MARKET_TITLES: Record<string, string> = {
    AU: `Research Peptides Australia | Same-Day Sydney Dispatch | ${BRAND.name}`,
    GB: `Research Peptides UK | Verified COAs | ${BRAND.name}`,
    EU: `Research Peptides Europe | Verified COAs | ${BRAND.name}`,
  };
  const title = MARKET_TITLES[MARKET.id] ?? `Research Peptides for Sale in the USA | Verified COAs | ${BRAND.name}`;
  const description = MARKET.id === "AU"
    ? "Research peptides in Australia, shipped from Sydney. Order before 2 PM for same-day dispatch and 24-hour tracked delivery. Every lot third-party tested with published COAs. Research use only."
    : `${MARKET.fulfillmentLabel} research peptides for laboratory and in-vitro analytical research, with exact product and batch COAs clearly labeled when available. Research use only.`;
  const socialImage = BRAND.id === "WARRIOR" ? "/images/warrior/evlv-3-10mg.jpeg" : "/images/certified/evlv-hero-multi-vials.webp";
  const socialTitle = blackFridayLive ? `${BRAND.name} Rebrand Event | Buy 1, Get 1 Free` : b2g1Live ? `${BRAND.name} Stock-Up Week | Buy 2, Get 1 Free` : title;
  const socialDescription = blackFridayLive
    ? `To celebrate the ${BRAND.name} rebrand, buy any two eligible research products and the cheaper one is free. Automatic discount and free priority shipping at $300. Research use only.`
    : b2g1Live
    ? "Buy any 3 eligible single vials and the cheapest one is free, mix and match, no limit. Automatic discount and free priority shipping at $300. Research use only."
    : description;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${BRAND.name}` },
    description,
    icons: {
      icon: [{ url: BRAND.id === "WARRIOR" ? "/icons/warrior-favicon.png" : "/icons/evlv-favicon.png", type: "image/png", sizes: "512x512" }],
      apple: [{ url: BRAND.id === "WARRIOR" ? "/icons/warrior-favicon.png" : "/icons/evlv-favicon.png", type: "image/png", sizes: "512x512" }],
    },
    keywords: [
      "research peptides",
      "BPC-157",
      "research use only peptides",
      "peptide COA",
      "third-party tested peptides",
      "research chemicals",
    ],
    // Self-referencing default. Pages that set their own alternates override
    // this. Before, every page without its own canonical (e.g. /pens, /plans,
    // /shipping, /terms) inherited canonical "/" and told Google it was a
    // duplicate of the homepage. Query strings (?age_verified=1, ?ref=...)
    // are dropped because the path comes from x-pathname, not the full URL.
    alternates: canonicalPath
      ? {
          canonical: canonicalPath,
          // Market hreflang stays on the homepage only; per-path US/AU
          // hreflang is already sent as a Link header by proxy.ts.
          ...(canonicalPath === "/"
            ? {
                // Only markets that are live and indexed (US + AU). Listing
                // CA/GB/EU pointed Google at domains that are not indexable.
                languages: {
                  ...Object.fromEntries(HREFLANG_MARKETS.map((m) => [m.hreflangLocale, `${m.siteUrl}/`])),
                  "x-default": `${HREFLANG_MARKETS[0].siteUrl}/`,
                },
              }
            : {}),
        }
      : undefined,
    openGraph: {
      type: "website",
      url: SITE_URL,
      siteName: BRAND.name,
      title: socialTitle,
      description: socialDescription,
      images: [{ url: socialImage, width: 1200, height: 630, alt: blackFridayLive ? `${BRAND.name} rebrand BOGO buy one get one free event` : b2g1Live ? `${BRAND.name} Stock-Up Week buy 2 get 1 free` : `${BRAND.name} research peptides` }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [socialImage],
    },
    // Account screens are conversion infrastructure, not authority pages.
    // Keep crawl budget focused on public research, product, and COA routes.
    // A second brand (see src/lib/brand.ts) reuses EVLV's catalog/copy and
    // must never be indexed -- that would be duplicate content against EVLV.
    robots: (isAccessRoute || BRAND.id !== "EVLV") ? { index: false, follow: false } : { index: true, follow: true },
  };
}

const ORGANIZATION_JSON_LD = MARKET.id === "AU" && BRAND.id === "EVLV"
  ? auOnlineStoreJsonLd(`${SITE_URL}/logo/${BRAND.attr}-logo-light.png`, BRAND.instagramUrl)
  : {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: BRAND.name,
  url: SITE_URL,
  logo: `${SITE_URL}/logo/${BRAND.attr}-logo-light.png`,
  description: MARKET.id === "AU"
    ? "Australian supplier of research peptides for laboratory and in-vitro analytical research. Stock held in Sydney, same-day dispatch and 24-hour tracked delivery across Australia. Every lot third-party tested, Certificates of Analysis published. Not for human or animal use."
    : "High-purity research peptides supplied for laboratory and in-vitro analytical research. Batch-level Certificates of Analysis published. Not for human or animal use.",
  legalName: MARKET.legalEntity,
  ...(MARKET.id === "AU" ? { address: { "@type": "PostalAddress", addressLocality: "Sydney", addressRegion: "NSW", addressCountry: "AU" } } : {}),
  areaServed: MARKET.country,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    areaServed: MARKET.country,
    availableLanguage: "English",
  },
  ...(BRAND.instagramUrl ? { sameAs: [BRAND.instagramUrl] } : {}),
};

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: BRAND.name,
  url: SITE_URL,
  inLanguage: MARKET.locale,
  publisher: { "@id": `${SITE_URL}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/shop?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [liveDeal, xmasDrops] = await Promise.all([loadLiveDealKind(), getChristmasDrops()]);
  // Gift days come from the CRM, so the cart only offers a free gift checkout really gives.
  const xmasGiftDays = xmasDrops?.days.filter((d) => d.giftDay).map((d) => d.date).join(",") ?? "";
  const hdrs = await headers();
  const pathname = hdrs.get("x-pathname") ?? "";
  // Prefer x-market (set by proxy.ts from the actual request hostname) so currency
  // is always correct even when NEXT_PUBLIC_SITE_MARKET is misconfigured.
  const xMarket = hdrs.get("x-market") as MarketId | null;
  const REQUEST_MARKET = xMarket ? (getAllMarkets().find(m => m.id === xMarket) ?? MARKET) : MARKET;
  const isCheckoutRoute = CHECKOUT_ROUTES.some((r) => pathname.startsWith(r));
  const isAccessRoute = ACCESS_ROUTES.some((r) => pathname.startsWith(r));
  const isAuthOnlyRoute = AUTH_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  const isGateBypass = ["/login", "/register", "/account", "/join25", "/card"].some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const accessCookie = REQUEST_MARKET.id === "US" && (await cookies()).get("evlv_research_access")?.value === "1";

  const products = isCheckoutRoute ? [] : await getCatalogProducts();
  const storefront = (
    <>
      <UkResearchBanner />
      <AnnouncementBar />
      <Header products={products} />
      <main className="flex-1 bg-white pt-[90px] md:pt-[100px]">{children}</main>
      <Footer />
      <CartToast />
      <DeferredWidgets showQuiz={REQUEST_MARKET.id === "AU"} />
    </>
  );

  return (
    <html lang={REQUEST_MARKET.locale} data-brand={BRAND.attr} className={`${poppins.variable} ${inter.variable} h-full antialiased`}>
      <head>
        {/* Non-render-blocking: fetched in background, applied when ready. Eliminates ~200ms+ CSS block on first load. */}
        <link rel="preload" href="https://cdn.jsdelivr.net/npm/remixicon@4.3.0/fonts/remixicon.css" as="style" />
        <script dangerouslySetInnerHTML={{ __html: `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='https://cdn.jsdelivr.net/npm/remixicon@4.3.0/fonts/remixicon.css';document.head.appendChild(l)})()` }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD).replace(/</g, "\\u003c") }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD).replace(/</g, "\\u003c") }} />
      </head>
      <body data-xmas-gift-days={xmasGiftDays || undefined} className={`flex min-h-full flex-col bg-ivory text-charcoal${isHolidayThemeOn() ? " evlv-holiday" : ""}`}>
        <ScrollToTop />
        <ChunkErrorReload />
        <GoogleAnalytics />
        <OmnisendSnippet />
        {/* Queues window.cc(...) goal calls made before the lazy pixel loads. */}
        <Script id="cc-queue" strategy="afterInteractive">
          {"window.cc=window.cc||function(){(window.cc.q=window.cc.q||[]).push(arguments)}"}
        </Script>
        {/* Analytics script and events go through this site's own domain
            (/api/s/*) so ad blockers don't drop visits; see src/app/api/s. */}
        {CRM_TRACKING_KEY && <Script src="/api/s/j" data-key={CRM_TRACKING_KEY} data-api="/api/s/e" strategy="lazyOnload" />}
        <ReferralCapture />
        <VerificationSync />
        <MembershipSync />
        <LiveDealProvider kind={liveDeal}>
        <CurrencyProvider marketCurrency={REQUEST_MARKET.currency}>
          <CartProvider>
            {isCheckoutRoute ? (
              <>
                <header className="border-b border-stone bg-ivory">
                  <div className="flex h-16 items-center justify-center px-4">
                    <Link href="/" className="inline-flex shrink-0 items-center">
                      <Image src={BRAND.id === "WARRIOR" ? "/images/warrior/warrior-peptides-wordmark.png" : "/logo/evlv-logo-dark.webp"} alt={BRAND.id === "WARRIOR" ? "Warrior Peptides" : BRAND.name} width={BRAND.id === "WARRIOR" ? 2172 : 252} height={BRAND.id === "WARRIOR" ? 724 : 84} sizes="140px" className="h-8 w-auto" priority />
                    </Link>
                  </div>
                </header>
                <main className="flex-1 bg-white">{children}</main>
                <footer className="border-t border-stone py-5 text-center">
                  <p className="text-[11px] text-charcoal/40">
                    &copy; {BRAND.name} {new Date().getFullYear()} &middot; {REQUEST_MARKET.legalEntity} &middot;{" "}
                    <Link href="/ruo" className="hover:underline">Research Use Only</Link>
                  </p>
                </footer>
              </>
            ) : isAuthOnlyRoute ? (
              <main className="flex-1 bg-[#f7fbf9]">{children}</main>
            ) : REQUEST_MARKET.id !== "US" ? (
              storefront
            ) : (
              <AgeGate initialAccepted={isGateBypass || accessCookie}>
                {storefront}
              </AgeGate>
            )}
          </CartProvider>
        </CurrencyProvider>
        </LiveDealProvider>
      </body>
    </html>
  );
}
