import "server-only";
import { unstable_cache } from "next/cache";
import { crmConfigured } from "./crm-proxy";
import { getLiveProducts, mergeProducts } from "./product-feed";
import { getRegularProducts, withQuantityPricing } from "./products";
import { applyAuBlackFridaySale } from "./au-black-friday";
import { applyChristmasDrop, getChristmasDrops } from "./christmas-drops";
import { WARRIOR_RETAIL_PRICES } from "./warrior-pricing";
import { getMarketId, isAustralianMarket } from "./market";
import { applyAuDisplayName, applyAuFallbackPrice, AU_PRICE_SCHEDULE } from "./au-pricing";
import { applyGbPricing, GB_PRICE_SCHEDULE } from "./gb-pricing";

// Authoritative storefront range from "Inventory Sheet Nikola.xlsx".
// The CRM is allowed to update matching products, but stale CRM-only rows must
// never create cards for products that are not present in this sheet.
const INVENTORY_SHEET_SLUGS = new Set([
  "5-amino-1mq-50mg",
  "aod-9604-5mg",
  "aod-9604-10mg",
  "bacteriostatic-water-10ml",
  "bpc-157-5mg",
  "bpc-157-10mg",
  "cagrilintide-10mg",
  "cjc-ipa-blend-10mg",
  "dsip-10mg",
  "dsip-15mg",
  "epitalon-10mg",
  "epitalon-50mg",
  "ghk-cu-50mg",
  "ghk-cu-100mg",
  "ghrp-6-5mg",
  "glow-70mg",
  "glutathione-1200mg",
  "glutathione-1500mg",
  "hexarelin-10mg",
  "igf-1-lr3-1mg",
  "ipamorelin-10mg",
  "kisspeptin-10mg",
  "klow-80mg",
  "kpv-10mg",
  "ll-37-10mg",
  "melanotan-i-10mg",
  "melanotan-ii-10mg",
  "mots-c-10mg",
  "mots-c-40mg",
  "nad-500mg",
  "nad-1000mg",
  "oxytocin-5mg",
  "pinealon-10mg",
  "pinealon-20mg",
  "pt-141-10mg",
  "evlv-2-10mg",
  "evlv-2-15mg",
  "evlv-2-20mg",
  "evlv-2-30mg",
  "evlv-2-40mg",
  "evlv-3-10mg",
  "evlv-3-20mg",
  "evlv-3-30mg",
  "evlv-3-60mg",
  "tesamorelin-20mg",
  "tesamorelin-ipamorelin-15mg",
  "selank-10mg",
  "evlv-1-5mg",
  "evlv-1-10mg",
  "evlv-1-30mg",
  "semax-10mg",
  "sermorelin-5mg",
  "sermorelin-10mg",
  "slu-pp-332-10mg",
  "snap-8-10mg",
  "ss-31-50mg",
  "tb-500-10mg",
  "tesamorelin-10mg",
  "thymosin-alpha-1-10mg",
  "vip-10mg",
  "wolverine-20mg",
]);

// These spreadsheet rows have inventory but neither an exact Valkyrie price
// nor a Retail Vial value. Keep their pages/catalog records, but do not accept
// orders until the owner supplies a verified price.
const MISSING_VERIFIED_PRICE = new Set<string>([]);

const applyStorefrontRules = <T extends { slug: string; price: number; image?: string }>(
  product: T,
  approvedPriceBySlug: Map<string, number>,
  approvedImageBySlug: Map<string, string>,
): T => ({
  ...product,
  // The maintained storefront prices are 5% below the matching comparison
  // catalog supplied by the owner. CRM remains stock/SKU authority, but must
  // not overwrite this pricing schedule.
  price: approvedPriceBySlug.get(product.slug) ?? product.price,
  // The static products.ts image is the approved storefront photo. The CRM must
  // not overwrite it — CRM image URLs may point to old or off-brand renders.
  image: approvedImageBySlug.get(product.slug) ?? product.image,
});

const preventUnpricedOrders = <T extends { slug: string; inStock: boolean }>(product: T): T => ({
  ...product,
  inStock: !MISSING_VERIFIED_PRICE.has(product.slug) && product.inStock,
});

// The CRM can return every strength inside a supplier product group. A live
// group may include strengths that are deliberately absent from the approved
// storefront inventory. Keep those rows out of variant navigation as well as
// the shop grid, otherwise an active product page links visitors and crawlers
// to a strength that cannot resolve in this storefront catalogue.
const restrictVariantsToStorefront = <T extends { variants?: Array<{ slug: string }> }>(product: T): T => ({
  ...product,
  variants: product.variants?.filter((variant) => INVENTORY_SHEET_SLUGS.has(variant.slug)),
});

// Withdrawn from every market. The CRM feed may still carry these rows, so
// drop them here rather than relying on each market's own allowlist.
const WITHDRAWN_SLUGS = new Set(["kpv-oral-500mcg"]);

function isGbMarket() {
  return getMarketId() === "GB";
}

async function resolveCatalogProducts() {
  const liveProducts = (await getLiveProducts()).filter((product) => !WITHDRAWN_SLUGS.has(product.slug));
  if (isGbMarket()) {
    // GB catalog is defined entirely by GB_PRICE_SCHEDULE — no US slugs bleed through.
    // Single-vial only for launch; bulk pricing stripped by applyGbPricing().
    const fallbackProducts = getRegularProducts()
      .map(applyGbPricing)
      .filter((product): product is NonNullable<typeof product> => product !== null);
    if (!crmConfigured() || liveProducts.length === 0) return fallbackProducts;
    const liveGbSlugs = new Set(liveProducts.map((product) => product.slug));
    const liveGbProducts = liveProducts
      .filter((product) => product.slug in GB_PRICE_SCHEDULE)
      .map((product) => ({
        ...product,
        variants: product.variants?.filter((variant) => liveGbSlugs.has(variant.slug)),
      }));
    return mergeProducts(fallbackProducts, liveGbProducts).map((p) => applyGbPricing(p) ?? p);
  }
  if (isAustralianMarket()) {
    // The AU CRM brand is the catalog boundary. crmGet sends the AU project's
    // CRM_STORE_DOMAIN, and the CRM returns only active StoreMappings for that
    // brand. No second env-maintained slug list is needed or allowed to drift.
    const fallbackProducts = getRegularProducts()
      .filter((product) => product.slug in AU_PRICE_SCHEDULE)
      .map(applyAuFallbackPrice)
      .filter((product): product is NonNullable<typeof product> => product !== null);
    if (!crmConfigured() || liveProducts.length === 0) return fallbackProducts;
    const liveAuSlugs = new Set(liveProducts.map((product) => product.slug));
    // Guard: even if the CRM still has an extra active AU mapping, only
    // products on the AU price list can appear on the AU site.
    const liveAuProducts = liveProducts
      .filter((product) => product.slug in AU_PRICE_SCHEDULE)
      .map((product) => ({
        ...product,
        variants: product.variants?.filter((variant) => liveAuSlugs.has(variant.slug) && variant.slug in AU_PRICE_SCHEDULE),
      }));
    return mergeProducts(fallbackProducts, liveAuProducts).map(applyAuDisplayName).map(withQuantityPricing);
  }
  const sheetProducts = getRegularProducts().filter((product) => INVENTORY_SHEET_SLUGS.has(product.slug));
  const approvedPriceBySlug = new Map(sheetProducts.map((product) => [product.slug, product.price]));
  const approvedImageBySlug = new Map(
    sheetProducts.filter((p) => p.image).map((product) => [product.slug, product.image as string]),
  );

  if (crmConfigured()) {
    const approvedLiveProducts = liveProducts.filter((product) => INVENTORY_SHEET_SLUGS.has(product.slug));
    const sheetBySlug = new Map(sheetProducts.map((product) => [product.slug, product]));
    return mergeProducts(sheetProducts, approvedLiveProducts, true)
      // The reviewed Warrior list owns the 10-pack and the size switcher:
      // CRM rows can carry old variant prices, a discounted case, or miss a
      // newly added size until the CRM is redeployed.
      .map((product) => {
        const reviewed = sheetBySlug.get(product.slug);
        if (!reviewed || !WARRIOR_RETAIL_PRICES[product.slug]) return product;
        return {
          ...product,
          bulkOption: reviewed.bulkOption,
          fixedBulkPricing: reviewed.fixedBulkPricing,
          variants: reviewed.variants,
        };
      })
      .map((product) => applyStorefrontRules(product, approvedPriceBySlug, approvedImageBySlug))
      .map(preventUnpricedOrders)
      .map(restrictVariantsToStorefront)
      .map(withQuantityPricing);
  }

  return sheetProducts
    .map((product) => applyStorefrontRules(product, approvedPriceBySlug, approvedImageBySlug))
    .map(preventUnpricedOrders)
    .map(restrictVariantsToStorefront)
    .map(withQuantityPricing);
}

// The catalog is used by the global header, cart drawer, shop routes, and
// homepage. Keep one shared, short-lived server result so an intermittent CRM
// request cannot make every visitors wait for the same inventory response.
// Live inventory still refreshes frequently enough for the storefront, while
// the static catalog remains the safe fallback if the CRM is slow or down.
const getCachedCatalogProducts = unstable_cache(
  resolveCatalogProducts,
  [`evlv-storefront-catalog-v3-${getMarketId().toLowerCase()}`],
  { revalidate: 120, tags: [`storefront-catalog-${getMarketId().toLowerCase()}`] },
);

export async function getCatalogProducts() {
  // Sales are applied outside the 120s cache so they start and end on time.
  const [products, drops] = await Promise.all([getCachedCatalogProducts(), getChristmasDrops()]);
  return products.map((product) => applyChristmasDrop(applyAuBlackFridaySale(product), drops));
}
