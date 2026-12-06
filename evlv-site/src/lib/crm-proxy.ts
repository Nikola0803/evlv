import "server-only";

/**
 * Shared config/helper for proxying to the custom CRM (peptides-crm-app).
 * CRM_API_URL / CRM_ORG_API_KEY / CRM_STORE_DOMAIN are server-only env vars
 * (no NEXT_PUBLIC_ prefix) so the API key never reaches the browser. The
 * CRM's getStoreContext() resolves this brand via the x-store-domain +
 * x-store-api-key header pair (see peptides-crm-app/src/lib/store-context.ts)
 * since a cross-origin call here won't carry evlvpeptides.com as its Host
 * header the way a same-domain request would.
 */
export function crmConfigured() {
  return Boolean(process.env.CRM_API_URL && process.env.CRM_ORG_API_KEY && process.env.CRM_STORE_DOMAIN);
}

// Node's fetch (undici) wraps the real network error (DNS failure, connection
// refused, TLS error, timeout) in error.cause and only ever gives
// error.message as the unhelpful literal "fetch failed" -- log the cause too
// or the real reason never shows up anywhere.
function describeFetchError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const cause = (error as { cause?: unknown }).cause;
  if (cause instanceof Error) return `${error.message} (cause: ${cause.message})`;
  if (cause) return `${error.message} (cause: ${JSON.stringify(cause)})`;
  return error.message;
}

export async function crmFetch(path: string, body: unknown) {
  try {
    const res = await fetch(`${process.env.CRM_API_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-store-domain": process.env.CRM_STORE_DOMAIN!,
        "x-store-api-key": process.env.CRM_ORG_API_KEY!,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch (error) {
    // Logged so the real cause (DNS/connect/timeout) is visible in Vercel's
    // runtime logs instead of only the generic 503 the client sees.
    console.error(`crmFetch(${path}) failed:`, describeFetchError(error));
    return { ok: false, status: 503, data: { error: "CRM service temporarily unavailable" } };
  }
}

/** GET variant, for read-only CRM endpoints like /api/store/products. */
export async function crmGet(path: string, opts?: { revalidate?: number }) {
  const controller = new AbortController();
  // A catalog read must never leave the storefront blank while an upstream
  // service stalls. The catalog layer has a local, server-cached fallback.
  const timeout = setTimeout(() => controller.abort(), 3_500);
  try {
    const res = await fetch(`${process.env.CRM_API_URL}${path}`, {
      headers: {
        "x-store-domain": process.env.CRM_STORE_DOMAIN!,
        "x-store-api-key": process.env.CRM_ORG_API_KEY!,
      },
      next: { revalidate: opts?.revalidate ?? 60 },
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (error) {
    console.error(`crmGet(${path}) failed:`, describeFetchError(error));
    return { ok: false, status: 503, data: null };
  } finally {
    clearTimeout(timeout);
  }
}
