// First-party event endpoint for the CRM analytics script (see ../j). The
// browser posts here, on the store's own domain, and this forwards the hit to
// the CRM collector with the visitor's real IP, user agent and Vercel geo, so
// the CRM still sees who the visitor is rather than this server.
const CRM = process.env.NEXT_PUBLIC_CRM_URL || "https://crm.evlvpeptides.com";

export async function POST(req: Request) {
  const body = await req.text();
  if (!body || body.length > 20_000) return new Response(null, { status: 400 });
  const h = req.headers;
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  const forward: Record<string, string> = {
    "content-type": "application/json",
    "user-agent": h.get("user-agent") ?? "",
    "x-cc-proxied": "1",
  };
  if (ip) forward["x-cc-client-ip"] = ip;
  const country = h.get("x-vercel-ip-country");
  const region = h.get("x-vercel-ip-country-region");
  const city = h.get("x-vercel-ip-city");
  if (country) forward["x-cc-geo-country"] = country;
  if (region) forward["x-cc-geo-region"] = region;
  if (city) forward["x-cc-geo-city"] = city; // already URL-encoded by Vercel
  try {
    const res = await fetch(`${CRM}/api/t`, { method: "POST", body, headers: forward, cache: "no-store" });
    return new Response(await res.text(), { status: res.status, headers: { "content-type": "application/json" } });
  } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 502, headers: { "content-type": "application/json" } });
  }
}
