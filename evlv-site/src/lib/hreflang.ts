import { getAllMarkets, type MarketConfig } from "./market";

/**
 * Dec 9 2026 AU local SEO: hreflang only between markets that are live and
 * indexed (US + AU), and only for URLs that exist on both domains.
 *
 * Before, proxy.ts sent US<->AU alternates for every path, so AU-only pages
 * (/peptides-australia, the AU journal) pointed Google at US URLs that 404,
 * and US-only posts pointed at AU 404s. Broken hreflang pairs get ignored as
 * a whole, which also weakens the valid ones.
 */
export const HREFLANG_MARKETS: MarketConfig[] = getAllMarkets().filter((m) => m.id === "US" || m.id === "AU");

/** Exact paths that exist with the same meaning on both evlvpeptides.com and .com.au. */
const SHARED_PATHS = new Set([
  "/",
  "/shop",
  "/coas",
  "/journal",
  "/faq",
  "/about",
  "/contact",
  "/shipping",
  "/returns",
  "/terms",
  "/privacy",
  "/ruo",
  "/quality",
  "/sourcing",
  "/verify-your-vial",
  "/track-order",
]);

export function isHreflangSharedPath(pathname: string): boolean {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return SHARED_PATHS.has(p);
}

/** Next.js metadata `alternates.languages` for a path that exists on both domains. */
export function hreflangLanguages(path: string): Record<string, string> {
  const us = HREFLANG_MARKETS.find((m) => m.id === "US");
  return {
    ...Object.fromEntries(HREFLANG_MARKETS.map((m) => [m.hreflangLocale, `${m.siteUrl}${path}`])),
    ...(us ? { "x-default": `${us.siteUrl}${path}` } : {}),
  };
}
