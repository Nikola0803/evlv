import { parsePassRequest } from "@/lib/wallet/pass-content";
import { getBrand } from "@/lib/brand";

export const runtime = "nodejs";

/**
 * Per-code web app manifest for /card/CODE, so a shopper or partner can
 * install just their code card ("Add to desktop" / "Add to Home Screen").
 * It opens straight to the card, nothing else.
 */
export async function GET(request: Request) {
  const parsed = parsePassRequest(new URL(request.url));
  if (!parsed) return new Response("Invalid code", { status: 400 });
  const path = `/card/${encodeURIComponent(parsed.code)}`;
  const brand = getBrand().name;
  const manifest = {
    id: path,
    name: `${brand} code ${parsed.code}`,
    short_name: `${brand} ${parsed.code}`,
    description: `Your ${brand} code and QR. Scan to shop.`,
    start_url: path,
    scope: path,
    display: "standalone",
    orientation: "portrait",
    background_color: "#07090F",
    theme_color: "#07090F",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" },
  });
}
