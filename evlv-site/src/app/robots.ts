import type { MetadataRoute } from "next";
import { getMarket } from "@/lib/market";

export default function robots(): MetadataRoute.Robots {
  // Keep only genuinely private journey routes out of crawler requests. API
  // responses carry X-Robots-Tag instead, so public QR image assets are not
  // reported as "blocked" while still remaining ineligible for indexing.
  const privateRoutes = ["/checkout", "/order-success", "/payment-return", "/payment-failed", "/research-guide", "/trade/apply", "/trade/portal"];
  const market = getMarket();
  const siteHost = new URL(market.siteUrl).host;

  // Non-US markets are pre-launch until their {MARKET_ID}_INDEXING_ENABLED=true env var is set.
  const isPrelaunch = market.id !== "US" && process.env[`${market.id}_INDEXING_ENABLED`] !== "true";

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
