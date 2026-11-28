import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getMarket } from "@/lib/market";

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

const BLOCKED_COUNTRIES = new Set(["RU", "UA"]);

export function proxy(request: NextRequest) {
  const country = request.headers.get("x-vercel-ip-country") ?? "";
  if (BLOCKED_COUNTRIES.has(country)) {
    return new NextResponse("Access restricted.", { status: 403 });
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
  const isUsMarket = hostMarketId === "US";
  if (isUsMarket && request.nextUrl.pathname.startsWith("/coas/") && request.nextUrl.pathname.toLowerCase().endsWith(".pdf")) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow, noarchive" },
    });
  }
  const auBlockedRoutes = ["/research-peptides-usa", "/american-made-peptides", "/heroes-discount", "/compare", "/wholesale"];
  if (hostMarketId === "AU" && auBlockedRoutes.some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`))) {
    return NextResponse.redirect(new URL("/", request.url), 307);
  }
  const bareHostname = market.hostname.replace(/^www\./, "");
  if (request.nextUrl.hostname === bareHostname) {
    const canonical = request.nextUrl.clone();
    canonical.hostname = market.hostname;
    canonical.protocol = "https:";
    return NextResponse.redirect(canonical, 308);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  requestHeaders.set("x-market", hostMarketId);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (!auBlockedRoutes.some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`))) {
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
  matcher: ["/api/auth/login", "/coas/:path*", "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)" ],
};
