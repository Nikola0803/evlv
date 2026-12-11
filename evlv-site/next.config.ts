import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.83", "localhost", "127.0.0.1"],
  turbopack: {
    root: process.cwd(),
  },
  images: {
    // Serve responsive assets in modern formats and keep Vercel's optimized
    // copies available long enough that repeat visits avoid re-encoding the
    // large source photography in /public/images.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31_536_000,
    // The CRM's live product feed (see src/lib/product-feed.ts) hands
    // back Product.imageUrl / CoaDocument.url as absolute URLs pointing
    // at the CRM's own domain (peptide-saas's /api/store/products route
    // absolutizes what's stored as a bare "/uploads/..." path -- see
    // absoluteMediaUrl there). next/image refuses to optimize *any*
    // external absolute URL unless its host is explicitly allowlisted
    // here -- without this, every product photo/COA the CRM has an
    // opinion on (which, once the CRM feed is live, is most of them --
    // mergeProducts() lets a CRM-set image win over the static catalog's
    // own working relative path) 400s from next/image's optimizer
    // instead of rendering.
    remotePatterns: [
      { protocol: "https", hostname: "evlvpeptides.com" },
      { protocol: "https", hostname: "www.evlvpeptides.com" },
      { protocol: "https", hostname: "evlvpeptides.com.au" },
      { protocol: "https", hostname: "www.evlvpeptides.com.au" },
      // The CRM (peptide-saas) itself, wherever it's hosted -- admin-
      // uploaded product photos and COA PDFs are now served as absolute
      // URLs back to the CRM's own domain (see absoluteMediaUrl in
      // peptide-saas's /api/store/products route), e.g.
      // "crm.evlvpeptides.com". Wildcarded to one subdomain level so this
      // doesn't need editing again if that subdomain changes.
      { protocol: "https", hostname: "*.evlvpeptides.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Omnisend: launcher-v2.js is served from omnisnippet1.com; the
              // launcher then loads config and sends tracking/forms data to the
              // *.omnisend.com family (cdn./api./track.omnisend.com). Without
              // these, the CSP blocks the Omnisend script and its network calls
              // and the store never verifies / tracks.
              // Omnisend loads launcher-v2.js from omnisnippet1.com, then calls
              // its settings/tracking API on omnisendlink.com (e.g.
              // wt.omnisendlink.com/REST/inShop/...) and the *.omnisend.com
              // family. All three roots must be allowed or the launcher loads
              // but can't initialize, and the store never verifies.
              // static.cloudflareinsights.com is Cloudflare Web Analytics.
              // challenges.cloudflare.com is Cloudflare Turnstile (invisible
              // bot check on the contact form): script, iframe and fetches.
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://snap.licdn.com https://static.klaviyo.com https://*.evlvpeptides.com https://omnisnippet1.com https://*.omnisend.com https://*.omnisendlink.com https://static.cloudflareinsights.com https://challenges.cloudflare.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://omnisnippet1.com https://*.omnisend.com https://*.omnisendlink.com",
              "font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net https://omnisnippet1.com https://*.omnisend.com https://*.omnisendlink.com",
              "img-src 'self' data: blob: https:",
              // *.evlvpeptides.com covers the CRM pixel's POST to
              // crm.evlvpeptides.com/api/t; omnisendlink.com covers the
              // Omnisend launcher's getSettings/tracking fetches.
              // Soundest is the delivery host Omnisend currently uses for
              // rendered forms. Keep it explicit instead of broadening the
              // policy so embedded campaign forms can load without weakening
              // the storefront's CSP.
              "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://*.evlvpeptides.com https://omnisnippet1.com https://*.omnisend.com https://*.omnisendlink.com https://forms.soundestlink.com https://cloudflareinsights.com https://challenges.cloudflare.com",
              "frame-src 'self' https://omnisnippet1.com https://*.omnisend.com https://*.omnisendlink.com https://challenges.cloudflare.com",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
      {
        // API output is operational data or an asset, never a search landing
        // page. This lets crawlers read a referenced QR SVG without indexing
        // it as a duplicate/blocked page.
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
  async redirects() {
    return [
      // Renamed to /heroes-discount (broader umbrella covering active
      // duty/veterans/reservists/first responders, not just "military").
      { source: "/military-discount", destination: "/heroes-discount", permanent: true },
      // Affiliate program rebranded/consolidated into a single Ambassador
      // Program page. Every affiliate/ambassador variant should land here.
      // Wholesale accounts, applications and pricing live on the partner
      // portal (distributions.evlvpeptides.com). /wholesale stays here as the
      // public, indexable landing page; the old on-site application (its CRM
      // module is switched off) sends people to the portal application.
      { source: "/dropshipping", destination: "/wholesale", permanent: false },
      // EVLV-only: Warrior (or any other brand sharing this codebase, see
      // src/lib/brand.ts) has no distributions.evlvpeptides.com account.
      ...(process.env.NEXT_PUBLIC_SITE_BRAND?.toUpperCase() === "WARRIOR" ? [] : [
        { source: "/wholesale/apply", destination: "https://distributions.evlvpeptides.com/#apply", permanent: false },
      ]),
      { source: "/wholesale/:path+", destination: "/wholesale", permanent: false },
      { source: "/affiliates", destination: "/ambassadors", permanent: true },
      { source: "/affiliate", destination: "/ambassadors", permanent: true },
      { source: "/affiliate-program", destination: "/ambassadors", permanent: true },
      { source: "/ambassador", destination: "/ambassadors", permanent: true },
      { source: "/ambassador-program", destination: "/ambassadors", permanent: true },
      // Discontinued SKUs — redirect to nearest available size
      { source: "/shop/bpc-157-20mg", destination: "/shop/bpc-157-10mg", permanent: true },
      { source: "/shop/oxytocin-10mg", destination: "/shop/oxytocin-5mg", permanent: true },
      { source: "/shop/ss-31-10mg", destination: "/shop/ss-31-50mg", permanent: true },
      { source: "/shop/tb-500-20mg", destination: "/shop/tb-500-10mg", permanent: true },
      { source: "/shop/tb-500-5mg", destination: "/shop/tb-500-10mg", permanent: true },
      // KPV oral tablets were withdrawn from the catalogue; see the
      // duplicate /shop/kpv-oral-500mcg redirect below in the Nov 2026
      // Search Console batch, which already sends it to /shop/kpv-10mg.
      // Legacy public product names remain in backlinks, old campaigns, and
      // historical search results. Preserve that equity instead of returning
      // a 404 after the customer-facing catalogue names changed.
      { source: "/shop/gp-3-10mg", destination: "/shop/evlv-3-10mg", permanent: true },
      { source: "/shop/tirzepatide-10mg", destination: "/shop/evlv-2-10mg", permanent: true },
      { source: "/shop/tirzepatide-15mg", destination: "/shop/evlv-2-15mg", permanent: true },
      { source: "/shop/tirzepatide-30mg", destination: "/shop/evlv-2-30mg", permanent: true },
      // Search Console "Not found (404)" cleanup (Nov 2026): old catalogue
      // sizes and products Google still crawls. Each goes to the closest
      // live product or research hub; items with no equivalent go to /shop.
      { source: "/shop/5-amino-1mq-5mg", destination: "/shop/5-amino-1mq-30mg", permanent: true },
      { source: "/shop/bacteriostatic-water-30ml", destination: "/shop/bacteriostatic-water-10ml", permanent: true },
      { source: "/shop/bpc-tb-500-blend-10mg", destination: "/shop/wolverine-10mg", permanent: true },
      { source: "/shop/bpc-tb-500-blend-20mg", destination: "/shop/wolverine-20mg", permanent: true },
      { source: "/shop/bpc-tb-500-blend-30mg", destination: "/shop/wolverine-20mg", permanent: true },
      { source: "/shop/cagrilintide-5mg", destination: "/shop/cagrilintide-10mg", permanent: true },
      { source: "/shop/cagrilintide-20mg", destination: "/shop/cagrilintide-10mg", permanent: true },
      { source: "/shop/cartalax-20mg", destination: "/bioregulators", permanent: true },
      { source: "/shop/dsip-5mg", destination: "/shop/dsip-10mg", permanent: true },
      { source: "/shop/gp-3-15mg", destination: "/shop/evlv-3-30mg", permanent: true },
      { source: "/shop/gp-3-30mg", destination: "/shop/evlv-3-30mg", permanent: true },
      { source: "/shop/gp-3-60mg", destination: "/shop/evlv-3-60mg", permanent: true },
      { source: "/shop/:retired(hcg-2000iu|hcg-5000iu|cerebrolysin-60mg|ara-290-50mg)", destination: "/shop", permanent: true },
      { source: "/shop/humanin-10mg", destination: "/mitochondrial-research-peptides", permanent: true },
      { source: "/shop/korean-pink-glutathione-1200mg", destination: "/shop/glutathione-1500mg", permanent: true },
      { source: "/shop/kpv-oral-500mcg", destination: "/shop/kpv-10mg", permanent: true },
      { source: "/shop/mots-c-20mg", destination: "/shop/mots-c-10mg", permanent: true },
      { source: "/shop/selank-5mg", destination: "/shop/selank-10mg", permanent: true },
      { source: "/shop/semax-5mg", destination: "/shop/semax-10mg", permanent: true },
      { source: "/shop/semaglutide-5mg", destination: "/shop/evlv-1-5mg", permanent: true },
      { source: "/shop/semaglutide-10mg", destination: "/shop/evlv-1-10mg", permanent: true },
      { source: "/shop/thymosin-alpha-1-5mg", destination: "/shop/thymosin-alpha-1-10mg", permanent: true },
      { source: "/shop/tirzepatide-60mg", destination: "/shop/evlv-2-30mg", permanent: true },
      // Nov 25 Warrior list: sizes no longer carried (permanent) and products
      // hidden until the list gives them a price (temporary).
      { source: "/shop/evlv-3-5mg", destination: "/shop/evlv-3-10mg", permanent: true },
      { source: "/shop/evlv-3-15mg", destination: "/shop/evlv-3-30mg", permanent: true },
      { source: "/shop/evlv-1-20mg", destination: "/shop/evlv-1-10mg", permanent: true },
      { source: "/shop/evlv-2-60mg", destination: "/shop/evlv-2-30mg", permanent: true },
      { source: "/shop/cjc-ipa-blend-20mg", destination: "/shop/cjc-ipa-blend-10mg", permanent: false },
      { source: "/shop/oxytocin-1mg", destination: "/shop/oxytocin-5mg", permanent: false },
      { source: "/shop/hexarelin-2mg", destination: "/shop/hexarelin-10mg", permanent: false },
      // 5-Amino 30mg and Pinealon 2mg are hidden until the Warrior list gives
      // them a price; send visitors to the strength that is for sale.
      { source: "/shop/5-amino-1mq-30mg", destination: "/shop/5-amino-1mq-50mg", permanent: false },
      { source: "/shop/pinealon-2mg", destination: "/shop/pinealon-10mg", permanent: false },
      // Retired bundle product pages (bundles page itself already -> /shop).
      { source: "/shop/:bundle(starter-bundle|energy-mitochondrial|flagship-90-day-full-optimization|founder-ceo-focus|fat-loss-summer-shred|gut-repair|injury-repair|longevity-long-term-thinker|muscle-building-recomp|sleep-optimization)", destination: "/shop", permanent: true },
      // Pages from the previous site build.
      { source: "/science", destination: "/quality", permanent: true },
      { source: "/journal/how-to-review-a-glow-blend-coa", destination: "/journal/where-to-buy-glow-peptide", permanent: true },
      { source: "/journal/how-to-review-a-wolverine-blend-coa", destination: "/journal/wolverine-peptide-for-sale", permanent: true },
      { source: "/journal/how-to-review-a-bpc-157-coa", destination: "/journal/where-to-buy-bpc-157", permanent: true },
      { source: "/journal/gp-3-us-research-guide-2026", destination: "/journal/evlv-3-us-research-guide-2026", permanent: true },
      { source: "/journal/tirzepatide-vs-semaglutide-research-differences", destination: "/journal/evlv-1-vs-evlv-2-receptor-selectivity-research", permanent: true },
      { source: "/journal/how-to-reconstitute-peptides-step-by-step", destination: "/journal", permanent: true },
      // Legacy/renamed top-level routes — moved here from page-level redirect()
      // calls so they are processed as proper 301s before the page renders.
      { source: "/fat-loss-peptide-research", destination: "/metabolic-research-peptides", permanent: true },
      { source: "/bundles", destination: "/shop", permanent: true },
      { source: "/research-guide", destination: "/ruo", permanent: true },
    ];
  },
};

export default nextConfig;
