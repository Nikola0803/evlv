import "server-only";
import { createHash, createHmac, randomUUID } from "node:crypto";

/**
 * AllScale Open API client — stablecoin checkout (USDT/USDC settlement).
 * Docs: https://developer.allscale.io (fetched 2026-12-05).
 *
 * Every request is authenticated with HMAC-SHA256 over a canonical string:
 *   METHOD \n PATH \n QUERY_STRING \n TIMESTAMP \n NONCE \n BODY_SHA256
 * signed with the store's api_secret, base64-encoded, sent as
 * `X-Signature: v1=<sig>` alongside X-API-Key / X-Timestamp / X-Nonce.
 *
 * Store name ("EVLV-1") is not an API field — AllScale resolves the store
 * from the api_key itself. We still pass it through in `extra` for
 * reconciliation/logging on AllScale's side.
 */

const DEFAULT_BASE_URL = "https://openapi.allscale.io";
const CREATE_INTENT_PATH = "/v1/checkout_intents/";

// Appendix A (Currency IntEnum) — only the values EVLV's markets use.
// Extend this map, not the call sites, if another market currency is added.
const ALLSCALE_CURRENCY_ENUM: Record<string, number> = {
  USD: 1,
  AUD: 9,
  CAD: 27,
  EUR: 44,
  GBP: 48,
};

export function allscaleConfigured() {
  return Boolean(process.env.ALLSCALE_API_KEY && process.env.ALLSCALE_API_SECRET);
}

export function allscaleCurrencyEnum(currency: string): number {
  const value = ALLSCALE_CURRENCY_ENUM[currency.toUpperCase()];
  if (!value) throw new Error(`No AllScale currency mapping for "${currency}". Add it to ALLSCALE_CURRENCY_ENUM.`);
  return value;
}

function signAllscaleRequest(method: string, path: string, query: string, bodyRaw: string) {
  const apiSecret = process.env.ALLSCALE_API_SECRET;
  if (!apiSecret) throw new Error("AllScale is not configured for this deployment.");
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = randomUUID();
  const bodySha256 = createHash("sha256").update(bodyRaw, "utf8").digest("hex");
  const canonical = [method.toUpperCase(), path, query, timestamp, nonce, bodySha256].join("\n");
  const signature = createHmac("sha256", apiSecret).update(canonical, "utf8").digest("base64");
  return { timestamp, nonce, signature };
}

export interface AllscaleCheckoutIntentResult {
  checkoutUrl: string;
  intentId: string;
  amountCoins: string;
  stableCoinType: number;
  rate: string | null;
}

export async function createAllscaleCheckoutIntent(input: {
  amountCents: number;
  currency: string; // market currency, e.g. "AUD" — mapped via ALLSCALE_CURRENCY_ENUM
  orderId: string;
  orderDescription?: string;
  userId?: string;
  userName?: string;
  redirectUrl: string;
  storeName?: string;
}): Promise<AllscaleCheckoutIntentResult> {
  const apiKey = process.env.ALLSCALE_API_KEY;
  if (!apiKey || !process.env.ALLSCALE_API_SECRET) throw new Error("AllScale is not configured for this deployment.");
  if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) throw new Error("Invalid AllScale order total.");

  const body = JSON.stringify({
    currency: allscaleCurrencyEnum(input.currency),
    amount_cents: input.amountCents,
    order_id: input.orderId,
    order_description: input.orderDescription,
    user_id: input.userId,
    user_name: input.userName,
    redirect_url: input.redirectUrl,
    extra: { store: input.storeName || process.env.ALLSCALE_STORE_NAME || undefined, source: "evlv-site" },
  });

  const baseUrl = process.env.ALLSCALE_BASE_URL || DEFAULT_BASE_URL;
  const { timestamp, nonce, signature } = signAllscaleRequest("POST", CREATE_INTENT_PATH, "", body);

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${CREATE_INTENT_PATH}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
        "X-Timestamp": timestamp,
        "X-Nonce": nonce,
        "X-Signature": `v1=${signature}`,
      },
      body,
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError")) {
      throw new Error("AllScale did not respond within 8 seconds. Please try again shortly.");
    }
    throw error;
  }

  const responseText = await response.text();
  const data = (() => {
    try {
      return JSON.parse(responseText) as Record<string, unknown>;
    } catch {
      return {} as Record<string, unknown>;
    }
  })();

  if (!response.ok || typeof data.code !== "number" || data.code !== 0) {
    const errorObj = data.error && typeof data.error === "object" ? data.error as Record<string, unknown> : undefined;
    const message = (errorObj && typeof errorObj.message === "string" ? errorObj.message : undefined)
      || `AllScale returned HTTP ${response.status}.`;
    throw new Error(message);
  }

  const payload = data.payload && typeof data.payload === "object" ? data.payload as Record<string, unknown> : undefined;
  const checkoutUrl = payload && typeof payload.checkout_url === "string" ? payload.checkout_url : undefined;
  const intentId = payload && typeof payload.allscale_checkout_intent_id === "string" ? payload.allscale_checkout_intent_id : undefined;
  if (!checkoutUrl || !intentId) throw new Error("AllScale returned an incomplete checkout intent.");

  return {
    checkoutUrl,
    intentId,
    amountCoins: String(payload?.amount_coins ?? ""),
    stableCoinType: typeof payload?.stable_coin_type === "number" ? payload.stable_coin_type : 1,
    rate: typeof payload?.rate === "string" ? payload.rate : null,
  };
}
