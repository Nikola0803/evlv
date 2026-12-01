// First-party copy of the CRM analytics script. Served from the store's own
// domain under a neutral path so ad/tracker blockers that match third-party
// hosts or "pixel"/"analytics" URLs don't drop the visit. Cached for an hour.
const CRM = process.env.NEXT_PUBLIC_CRM_URL || "https://crm.evlvpeptides.com";
const TTL = 60 * 60 * 1000;

let cache: { body: string; at: number } | null = null;

export async function GET() {
  if (!cache || Date.now() - cache.at > TTL) {
    try {
      const res = await fetch(`${CRM}/pixel.js`, { cache: "no-store" });
      if (res.ok) cache = { body: await res.text(), at: Date.now() };
    } catch {
      /* keep the last good copy */
    }
  }
  if (!cache) return new Response("/* unavailable */", { status: 503, headers: { "content-type": "application/javascript" } });
  return new Response(cache.body, {
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}

// If the CRM is still on a pixel.js without data-api support, it posts to its
// own src (this URL): accept and forward that too, so deploy order doesn't matter.
export { POST } from "../e/route";
