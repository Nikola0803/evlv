import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getMarket } from "@/lib/market";
import { isHreflangSharedPath } from "@/lib/hreflang";

// In-memory sliding-window rate limiter for the login endpoint.
// 10 attempts per 15 minutes per IP. Per-instance (Vercel edge),
// which is sufficient for single-box traffic; swap to @upstash/ratelimit
// for distributed enforcement at high scale.
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now >= entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) return false;
  entry.count++;
  return true;
}

const BLOCKED_IPS = new Set([
  "185.146.234.236",
  "3.229.72.123",
]);

// EVLV only serves the three storefronts below.  Do this at the proxy rather
// than in the React access gate: client-side geo checks are trivial to bypass
// and still leak catalogue/API data before the overlay is painted.
const MARKET_ORIGINS = {
  US: "https://www.evlvpeptides.com",
  AU: "https://www.evlvpeptides.com.au",
  GB: "https://www.evlvpeptides.co.uk",
} as const;

type ServedCountry = keyof typeof MARKET_ORIGINS;
// Serbia is an intentional operator-access exception and uses the US
// storefront. It is not presented as a fourth market.
const COUNTRY_MARKETS: Record<string, ServedCountry> = {
  US: "US",
  AU: "AU",
  GB: "GB",
  RS: "US",
};

// Operator countries may browse ANY of the three live storefronts (for QA and
// support), instead of being pinned to a single market origin. Serbia is the
// operator-access exception; a visitor from here on .com.au or .co.uk should
// see that store, not get bounced back to .com. Non-operator visitors are
// unaffected and still routed to their own market.
const OPERATOR_COUNTRIES = new Set(["RS"]);

const SERVED_HOSTS = new Set(
  Object.values(MARKET_ORIGINS).map((origin) => new URL(origin).hostname),
);

function requestCountry(request: NextRequest): string {
  // Vercel supplies x-vercel-ip-country. CF-IPCountry keeps the same policy
  // working if a Cloudflare proxy sits in front of the deployment.
  return (
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    ""
  ).trim().toUpperCase();
}

function isLocalRequest(request: NextRequest): boolean {
  const hostname = request.nextUrl.hostname.toLowerCase();
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

// Vercel preview/branch deployments (evlv-git-<branch>-<team>.vercel.app and
// the unique per-commit *.vercel.app hosts) are never one of the three real
// storefront origins, so the single-origin market pin below would redirect
// every preview visitor straight to production and make the preview
// unreachable. Recognize and exempt them instead of pinning to a market.
function isPreviewDeployment(request: NextRequest): boolean {
  return request.nextUrl.hostname.toLowerCase().endsWith(".vercel.app");
}

function unavailableResponse(request: NextRequest, comingSoon = false) {
  const destination = request.nextUrl.clone();
  destination.pathname = "/unavailable";
  destination.search = comingSoon ? "?market=ca" : "";
  return NextResponse.redirect(destination, 307);
}

export function proxy(request: NextRequest) {
  const country = requestCountry(request);
  const pathname = request.nextUrl.pathname;
  const isAvailabilityPage = pathname === "/unavailable";

  // Let the dedicated explanation page render after the redirect, but do not
  // allow a blocked market to render any other site route or API response.
  // Scoped to the three EVLV storefront hosts only: another brand running
  // this same codebase on its own domain (see src/lib/brand.ts) must not be
  // pinned/redirected to an EVLV origin by this EVLV-specific geo logic.
  const onEvlvHost = SERVED_HOSTS.has(request.nextUrl.hostname.toLowerCase());
  if (onEvlvHost && !isLocalRequest(request) && !isAvailabilityPage && !isPreviewDeployment(request)) {
    // Operators (e.g. Serbia) may view any of the three live storefronts for QA,
    // so skip the single-origin pin when they are already on a served host.
    const operatorBrowsing =
      OPERATOR_COUNTRIES.has(country) && SERVED_HOSTS.has(request.nextUrl.hostname.toLowerCase());

    if (!operatorBrowsing) {
      const marketId = COUNTRY_MARKETS[country];
      if (!marketId) {
        return unavailableResponse(request, country === "CA");
      }

      const targetOrigin = MARKET_ORIGINS[marketId];
      if (request.nextUrl.origin !== targetOrigin) {
        const target = request.nextUrl.clone();
        target.protocol = "https:";
        target.hostname = new URL(targetOrigin).hostname;
        target.port = "";
        return NextResponse.redirect(target, 307);
      }
    }
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "";

  // Rate-limit login attempts: 10 POSTs per IP per 15 minutes.
  if (request.nextUrl.pathname === "/api/auth/login" && request.method === "POST") {
    if (!checkLoginRateLimit(ip || "unknown")) {
      return new NextResponse(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { "Content-Type": "application/json", "Retry-After": "900" },
      });
    }
  }
  if (ip && BLOCKED_IPS.has(ip)) {
    return NextResponse.redirect(new URL("https://warriorpeptides.com/"));
  }

  const market = getMarket();
  const requestHost = request.nextUrl.hostname.toLowerCase();
  const isAustralianHost = requestHost.endsWith("evlvpeptides.com.au");
  // Derive market from hostname so the x-market header is always correct,
  // even when NEXT_PUBLIC_SITE_MARKET is misconfigured on a deployment.
  const hostMarketId = isAustralianHost ? "AU"
    : requestHost.endsWith("evlvpeptides.co.uk") ? "GB"
    : requestHost.endsWith("evlvpeptides.eu") ? "EU"
    : "US";
  const auBlockedRoutes = ["/research-peptides-usa", "/american-made-peptides", "/heroes-discount", "/compare", "/wholesale", "/peptide-kits", "/kits"];
  if (hostMarketId === "AU" && auBlockedRoutes.some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`))) {
    return NextResponse.redirect(new URL("/", request.url), 307);
  }
  const bareHostname = market.hostname.replace(/^www\./, "");
  // Guard against a self-redirect loop: if market.hostname has no "www."
  // prefix (e.g. a brand's {MARKET}_HOSTNAME env var is set to the bare
  // domain), bareHostname === market.hostname and this would redirect the
  // bare host to itself forever instead of only canonicalizing apex -> www.
  if (market.hostname !== bareHostname && request.nextUrl.hostname === bareHostname) {
    const canonical = request.nextUrl.clone();
    canonical.hostname = market.hostname;
    canonical.protocol = "https:";
    return NextResponse.redirect(canonical, 308);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  requestHeaders.set("x-market", hostMarketId);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  // Only paths that exist on both domains get US/AU alternates (see
  // src/lib/hreflang.ts). Shared journal posts set theirs in page metadata.
  if (onEvlvHost && isHreflangSharedPath(request.nextUrl.pathname)) {
    const pathname = request.nextUrl.pathname;
    response.headers.set(
      "Link",
      `<https://www.evlvpeptides.com${pathname}>; rel="alternate"; hreflang="en-US", <https://www.evlvpeptides.com.au${pathname}>; rel="alternate"; hreflang="en-AU", <https://www.evlvpeptides.com${pathname}>; rel="alternate"; hreflang="x-default"`,
    );
  }
  if (hostMarketId === "AU" && process.env.AU_INDEXING_ENABLED !== "true") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  // Cover pages *and* API responses. Static assets remain public so the
  // unavailable explanation can render without adding a separate asset host.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
