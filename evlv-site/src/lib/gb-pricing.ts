import type { Product } from "./types";

export type GbPriceEntry = {
  name: string;
  price: number;
  compareAtPrice?: number;
};

/**
 * Authoritative UK (evlvpeptides.co.uk) price schedule in GBP.
 * Keys are product slugs. Products NOT in this schedule are excluded
 * from the UK storefront catalog.
 *
 * Source: Research_Peptide_Price_List_UK.csv (2026-11-12).
 */
export const GB_PRICE_SCHEDULE: Record<string, GbPriceEntry> = {
  // --- Existing catalog slugs with UK GBP prices ---
  "aod-9604-5mg":       { name: "AOD-9604 5MG",         price: 24.99 },
  "bpc-157-5mg":        { name: "BPC-157 5MG",           price: 13.99 },
  "dsip-10mg":          { name: "DSIP 10MG",             price: 17.99 },
  "epitalon-10mg":      { name: "EPITALON 10MG",         price: 14.99 },
  "ghk-cu-50mg":        { name: "GHK-CU 50MG",           price: 17.99 },
  "glutathione-1500mg": { name: "GLUTATHIONE 1500MG",    price: 19.99, compareAtPrice: 26.99 },
  "igf-1-lr3-1mg":      { name: "IGF-1 LR3 1MG",         price: 34.99 },
  "kpv-10mg":           { name: "KPV 10MG",              price: 23.99 },
  "mots-c-10mg":        { name: "MOTS-C 10MG",           price: 23.99 },
  "nad-500mg":          { name: "NAD+ 500MG",            price: 44.95 },
  "pt-141-10mg":        { name: "PT-141 10MG",           price: 16.99 },

  // --- UK-specific sizes/products (defined in products.ts with gb- prefix ids) ---
  "5-amino-1mq-10mg":        { name: "5-AMINO-1MQ 10MG",         price: 19.99 },
  "cjc-1295-no-dac-5mg":     { name: "CJC-1295 NO DAC 5MG",      price: 18.99 },
  "foxo4-dri-10mg":          { name: "FOXO4-DRI 10MG",           price: 45.00, compareAtPrice: 69.99 },
  "ghrp-6-10mg":             { name: "GHRP-6 10MG",              price: 12.99 },
  "hgh-frag-176-191-5mg":    { name: "HGH FRAGMENT 176-191 5MG", price: 19.99 },
  "ipamorelin-5mg":          { name: "IPAMORELIN 5MG",           price: 15.99 },
  "kisspeptin-5mg":          { name: "KISSPEPTIN-10 5MG",        price: 19.99 },
  "oxytocin-2mg":            { name: "OXYTOCIN 2MG",             price: 10.99 },
  "slu-pp-332-5mg":          { name: "SLU-PP-332 5MG",           price: 24.99 },
  "ss-31-10mg":              { name: "SS-31 10MG",               price: 26.99 },
  "tb-500-5mg":              { name: "TB-500 5MG",               price: 18.99 },
};

export function applyGbPricing(product: Product): Product | null {
  const entry = GB_PRICE_SCHEDULE[product.slug];
  if (!entry) return null;
  return {
    ...product,
    name: entry.name,
    price: entry.price,
    compareAtPrice: entry.compareAtPrice,
    // UK sells single vials or 3/5/10 packs at the store-wide quantity
    // discount (3% / 7% / 10%), the same per-line discount the CRM charges.
    bulkOption: undefined,
    fixedBulkPricing: undefined,
    availablePackQuantities: [1, 3, 5, 10],
    // Variants come from the US catalog with USD prices: keep only sizes the
    // UK list sells, at their GBP price.
    variants: product.variants
      ?.filter((variant) => variant.slug in GB_PRICE_SCHEDULE)
      .map((variant) => ({ ...variant, price: GB_PRICE_SCHEDULE[variant.slug].price })),
  };
}
