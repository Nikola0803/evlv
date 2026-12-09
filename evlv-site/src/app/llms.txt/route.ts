import { getMarket } from "@/lib/market";
import { LLMS_US } from "@/lib/llms/us";
import { llmsAu } from "@/lib/llms/au";

// One file per market: the AU site must not tell AI agents it is a U.S. supplier.
export function GET() {
  const market = getMarket();
  const body = market.id === "AU" ? llmsAu(market.siteUrl) : LLMS_US;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
