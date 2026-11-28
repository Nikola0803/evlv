import { getMarketId } from "@/lib/market";

/**
 * Sitewide compliance banner shown only on the GB market.
 * Rendered server-side in layout.tsx — no client bundle cost.
 */
export function UkResearchBanner() {
  if (getMarketId() !== "GB") return null;

  return (
    <div className="bg-[#1C2224] border-b border-[#314743] text-center py-2 px-4">
      <p className="text-xs text-[#D8D3C7] tracking-wide uppercase font-medium">
        For Research Use Only &middot; Not For Human or Veterinary Use &middot; UK Research Compounds
      </p>
    </div>
  );
}
