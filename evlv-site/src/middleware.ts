import { NextRequest, NextResponse } from "next/server";

const BLOCKED_IPS = new Set([
  "185.146.234.236",
  "3.229.72.123",
]);

const REDIRECT_URL = new URL("https://warriorpeptides.com/");

export function middleware(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "";

  if (ip && BLOCKED_IPS.has(ip)) {
    return NextResponse.redirect(REDIRECT_URL);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
