import { crmConfigured, crmGet } from "./crm-proxy";
import { getMarketId } from "./market";
import { setLiveDealKind, type DealKind } from "./promo-offer";

/**
 * Reads the US deal switch from the CRM (/api/store/promotions/active ->
 * halloween.mode: "off" | "bogo" | "b2g1"), cached ~60s, and applies it to
 * currentDealKind() for this server render. Any failure means no deal shown.
 * Call at the top of server components that print deal copy.
 */
export async function loadLiveDealKind(): Promise<DealKind | null | undefined> {
  if (getMarketId() !== "US") return undefined;
  if (process.env.NEXT_PUBLIC_US_DEAL_SWITCH === "0") return undefined;
  let kind: DealKind | null = null;
  // Local previews without a CRM: US_DEAL_PREVIEW=bogo|b2g1.
  const preview = process.env.US_DEAL_PREVIEW;
  if (!crmConfigured() && (preview === "bogo" || preview === "b2g1")) kind = preview;
  else if (crmConfigured()) {
    const result = await crmGet("/api/store/promotions/active", { revalidate: 60 });
    const mode = (result.data as { halloween?: { mode?: unknown } } | null)?.halloween?.mode;
    kind = mode === "bogo" || mode === "b2g1" ? mode : null;
  }
  setLiveDealKind(kind);
  return kind;
}
