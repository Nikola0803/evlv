import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { crmConfigured, crmFetch } from "@/lib/crm-proxy";

export const runtime = "nodejs";

// AllScale's webhook canonical string (v1) differs from the request-signing
// one: it includes a dedicated namespace prefix and the webhook id, and the
// signature is base64 (not hex, unlike the old Niftipay webhook).
// https://developer.allscale.io/webhooks/checkout-webhook
function canonicalString(opts: {
  method: string;
  path: string;
  query: string;
  webhookId: string;
  timestamp: string;
  nonce: string;
  bodySha256Hex: string;
}) {
  return [
    "allscale:webhook:v1",
    opts.method.toUpperCase(),
    opts.path,
    opts.query,
    opts.webhookId,
    opts.timestamp,
    opts.nonce,
    opts.bodySha256Hex,
  ].join("\n");
}

function validSignature(
  canonical: string,
  signatureHeader: string,
  secret: string,
) {
  if (!signatureHeader.startsWith("v1=")) return false;
  const provided = signatureHeader.slice(3);
  const expected = createHmac("sha256", secret).update(canonical, "utf8").digest("base64");
  // Both are base64; compare as buffers so lengths differing is a clean
  // mismatch rather than a thrown RangeError from timingSafeEqual.
  const providedBuf = Buffer.from(provided, "base64");
  const expectedBuf = Buffer.from(expected, "base64");
  if (providedBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(providedBuf, expectedBuf);
}

export async function POST(request: Request) {
  const secret = process.env.ALLSCALE_API_SECRET;
  const apiKey = request.headers.get("x-api-key") || "";
  const webhookId = request.headers.get("x-webhook-id") || "";
  const timestamp = request.headers.get("x-webhook-timestamp") || "";
  const nonce = request.headers.get("x-webhook-nonce") || "";
  const signature = request.headers.get("x-webhook-signature") || "";
  if (!secret) return NextResponse.json({ error: "AllScale webhook is not configured" }, { status: 401 });
  if (!webhookId || !timestamp || !nonce || !signature) {
    return NextResponse.json({ error: "Missing webhook signature headers" }, { status: 401 });
  }
  if (apiKey && process.env.ALLSCALE_API_KEY && apiKey !== process.env.ALLSCALE_API_KEY) {
    return NextResponse.json({ error: "Unknown API key" }, { status: 401 });
  }
  const numericTimestamp = Number(timestamp);
  if (!Number.isFinite(numericTimestamp) || Math.abs(Math.floor(Date.now() / 1000) - numericTimestamp) > 300) {
    return NextResponse.json({ error: "Webhook timestamp outside replay window" }, { status: 401 });
  }

  const rawBody = await request.text();
  const bodySha256Hex = createHash("sha256").update(rawBody, "utf8").digest("hex");
  const url = new URL(request.url);
  const canonical = canonicalString({
    method: "POST",
    path: url.pathname,
    query: url.search.replace(/^\?/, ""),
    webhookId,
    timestamp,
    nonce,
    bodySha256Hex,
  });
  if (!validSignature(canonical, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody) as Record<string, unknown>;
  if (!crmConfigured()) return NextResponse.json({ error: "CRM is not configured" }, { status: 503 });

  // The market-specific CRM brand owns deduplication and order-state
  // transitions. It must only fulfil on status === 20 (CONFIRMED); the
  // browser return URL is never payment authority.
  const result = await crmFetch("/api/store/payments/allscale/webhook", {
    ...payload,
    webhookId,
    receivedAt: new Date().toISOString(),
  });
  if (!result.ok) return NextResponse.json({ error: "CRM rejected AllScale event" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
