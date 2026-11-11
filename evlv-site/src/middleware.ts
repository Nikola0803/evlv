import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// In-memory sliding-window rate limiter for the login endpoint.
// 10 attempts per 15 minutes per IP. Per-instance (Vercel edge),
// which is sufficient for single-box traffic; swap to @upstash/ratelimit
// for distributed enforcement at high scale.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const store = new Map<string, { count: number; resetAt: number }>();

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = store.get(ip);
  if (!entry || now >= entry.resetAt) {
    store.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) return false;
  entry.count++;
  return true;
}

export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname === "/api/auth/login" && req.method === "POST") {
    const ip = getIp(req);
    if (!checkRateLimit(ip)) {
      return new NextResponse(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": "900",
        },
      });
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/api/auth/login",
};
