import type { MetadataRoute } from "next";
import { getMarket } from "@/lib/market";
import { getBrand } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  // Keep only genuinely private journey routes out of crawler requests. API
  // responses carry X-Robots-Tag instead, so public QR image assets are not
  // reported as "blocked" while still remaining ineligible for indexing.
  const privateRoutes = ["/checkout", "/order-success", "/payment-return", "/payment-failed", "/trade/apply", "/trade/portal"];
  const market = getMarket();
  const siteHost = new URL(market.siteUrl).host;

  // Non-US markets are pre-launch until their {MARKET_ID}_INDEXING_ENABLED=true env var is set.
  // A second brand (see src/lib/brand.ts) is never indexed -- it reuses EVLV's
  // catalog/copy verbatim and must not compete with or duplicate EVLV's own SEO.
  const isPrelaunch = (market.id !== "US" && process.env[`${market.id}_INDEXING_ENABLED`] !== "true") || getBrand().id !== "EVLV";

  if (isPrelaunch) {
    return {
      rules: { userAgent: "*", disallow: "/" },
      sitemap: `${market.siteUrl}/sitemap.xml`,
      host: siteHost,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privateRoutes,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow: privateRoutes,
      },
      {
        userAgent: "ChatGPT-User",
        allow: "/",
        disallow: privateRoutes,
      },
      {
        userAgent: "GPTBot",
        allow: "/",
        disallow: privateRoutes,
      },
      {
        userAgent: "Google-Extended",
        allow: "/",
        disallow: privateRoutes,
      },
    ],
    sitemap: `${market.siteUrl}/sitemap.xml`,
    host: siteHost,
  };
}
