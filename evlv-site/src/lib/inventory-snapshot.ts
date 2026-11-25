import type { Product } from "./types";

export interface InventoryRow {
  slug: string;
  sku?: string;
  productName?: string;
  status: string;
  stockStatus: string;
  stockQty: number;
  retailPrice?: number;
}

/** Last verified fallback from the Warrior inventory sheet (2026-11-21). */
const WARRIOR_STOCK_BY_SLUG: Record<string, number> = {
  "5-amino-1mq-30mg": 11, "aod-9604-5mg": 0, "aod-9604-10mg": 10, "bacteriostatic-water-10ml": 441,
  "bpc-157-5mg": 0, "bpc-157-10mg": 119, "cagrilintide-10mg": 29, "cjc-ipa-blend-10mg": 102, "cjc-ipa-blend-20mg": 0,
  "dsip-10mg": 21, "dsip-15mg": 0, "epitalon-10mg": 0, "epitalon-50mg": 10, "ghk-cu-50mg": 0, "ghk-cu-100mg": 18,
  "ghrp-6-5mg": 0, "glow-70mg": 20, "glutathione-1500mg": 0, "hexarelin-2mg": 9, "hexarelin-10mg": 100,
  "igf-1-lr3-1mg": 4, "ipamorelin-10mg": 114, "kisspeptin-10mg": 10, "klow-80mg": 14, "kpv-10mg": 6, "ll-37-10mg": 8,
  "melanotan-i-10mg": 27, "melanotan-ii-10mg": 0, "mots-c-10mg": 134, "nad-500mg": 9, "nad-1000mg": 217,
  "oxytocin-1mg": 10, "oxytocin-5mg": 19, "pinealon-2mg": 10, "pt-141-10mg": 19,
  "evlv-1-5mg": 0, "evlv-1-10mg": 10, "evlv-1-20mg": 0, "evlv-1-30mg": 10,
  "evlv-2-10mg": 0, "evlv-2-15mg": 0, "evlv-2-20mg": 10, "evlv-2-30mg": 19, "evlv-2-40mg": 0, "evlv-2-60mg": 0,
  "evlv-3-5mg": 0, "evlv-3-10mg": 30, "evlv-3-15mg": 4, "evlv-3-20mg": 0, "evlv-3-30mg": 55,
  "selank-10mg": 118, "semax-10mg": 113, "sermorelin-5mg": 20, "sermorelin-10mg": 9, "slu-pp-332-10mg": 19,
  "ss-31-50mg": 10, "tb-500-10mg": 10, "tesamorelin-10mg": 22, "thymosin-alpha-1-10mg": 10, "vip-10mg": 10, "wolverine-20mg": 117,
};

export const INVENTORY_SNAPSHOT: InventoryRow[] = Object.entries(WARRIOR_STOCK_BY_SLUG).map(([slug, stockQty]) => ({
  slug, status: "publish", stockStatus: stockQty > 0 ? "instock" : "outofstock", stockQty,
}));

export const SLUG_BY_INVENTORY_SKU: Record<string, string> = {
  "10AD": "aod-9604-10mg", AR90: "ara-290-50mg", BB10: "bpc-tb-500-blend-10mg", BB20: "bpc-tb-500-blend-20mg", BB30: "bpc-tb-500-blend-30mg",
  BPC10: "bpc-157-10mg", BPC20: "bpc-157-20mg", BPC5: "bpc-157-5mg", CART20: "cartalax-20mg", CBL60: "cerebrolysin-60mg",
  CGL10: "cagrilintide-10mg", CGL20: "cagrilintide-20mg", CGL5: "cagrilintide-5mg", CP10: "cjc-ipa-blend-10mg", CP20: "cjc-ipa-blend-20mg",
  GHK50: "ghk-cu-50mg", GW70: "glow-70mg", HU10: "humanin-10mg", IGF1: "igf-1-lr3-1mg", KPV10: "kpv-10mg", KPVO500: "kpv-oral-500mcg",
  KW80: "klow-80mg", MOT10: "mots-c-10mg", MOT20: "mots-c-20mg", MOT40: "mots-c-40mg", "MT-2": "melanotan-ii-10mg",
  NAD1000: "nad-1000mg", NAD500: "nad-500mg", OXY10: "oxytocin-10mg", PG1200: "korean-pink-glutathione-1200mg", PT10: "pt-141-10mg",
  RET5: "evlv-3-5mg", RET10: "evlv-3-10mg", RET15: "evlv-3-15mg", RET30: "evlv-3-30mg", RET60: "evlv-3-60mg", SEM5: "evlv-1-5mg", SEM10: "evlv-1-10mg", SEM20: "evlv-1-20mg", SEM30: "evlv-1-30mg",
  SLK10: "selank-10mg", SMX10: "semax-10mg", SS3110: "ss-31-10mg", SS3150: "ss-31-50mg", TA15: "thymosin-alpha-1-5mg",
  TB10: "tb-500-10mg", TB20: "tb-500-20mg", TB5: "tb-500-5mg", TES10: "tesamorelin-10mg", TES20: "tesamorelin-20mg",
  TIR10: "evlv-2-10mg", TIR15: "evlv-2-15mg", TIR20: "evlv-2-20mg", TIR30: "evlv-2-30mg", TIR40: "evlv-2-40mg", TIR60: "evlv-2-60mg", BAC10: "bacteriostatic-water-10ml",
  "5AM": "5-amino-1mq-5mg", "10AM": "5-amino-1mq-10mg", "50AM": "5-amino-1mq-50mg",
};

const normalizedSku = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");
const usablePrice = (value: number | undefined) => typeof value === "number" && Number.isFinite(value) && value > 0;
const displayName = (value: string) => value.replace(/\s+[—-]\s+(?=\d)/, " ").toUpperCase();
const publicDisplayName = (row: InventoryRow) => normalizedSku(row.sku ?? "") === "BAC10" ? "BW - 10ML" : displayName(row.productName ?? "");
const isAvailable = (row: InventoryRow) => row.status.toLowerCase() === "publish" && row.stockStatus.toLowerCase() === "instock" && row.stockQty > 0;

export function applyInventoryRows(source: Product[], rows: InventoryRow[], addMissing = false, preserveUnlisted = false): Product[] {
  const resolvedRows = rows.map((row) => ({ ...row, slug: row.slug || SLUG_BY_INVENTORY_SKU[(row.sku ?? "").toUpperCase()] || "" }));
  const bySlug = new Map(resolvedRows.filter((row) => row.slug).map((row) => [row.slug, row]));
  const bySku = new Map(resolvedRows.filter((row) => row.sku).map((row) => [normalizedSku(row.sku ?? ""), row]));
  const products: Product[] = source.map((product) => {
    const row = bySlug.get(product.slug) ?? bySku.get(normalizedSku(product.sku));
    return {
      ...product,
      sku: row?.sku || product.sku,
      name: row?.productName ? publicDisplayName(row) : product.name,
      stockQty: row?.stockQty ?? (preserveUnlisted ? product.stockQty : 0),
      price: usablePrice(product.price) ? product.price : row?.retailPrice ?? product.price,
      inStock: row ? isAvailable(row) : preserveUnlisted ? product.inStock : false,
      variants: product.variants?.map((variant) => {
        const variantRow = bySlug.get(variant.slug);
        return {
          ...variant,
          price: usablePrice(variant.price) ? variant.price : variantRow?.retailPrice ?? variant.price,
          inStock: variantRow ? isAvailable(variantRow) : preserveUnlisted ? variant.inStock : false,
        };
      }),
    };
  });

  if (!addMissing) return products;
  const existingSlugs = new Set(products.map((product) => product.slug));
  for (const row of resolvedRows) {
    if (!row.slug || !row.sku || !row.productName || existingSlugs.has(row.slug) || !isAvailable(row) || !usablePrice(row.retailPrice)) continue;
    const name = publicDisplayName(row);
    products.push({
      id: `sheet-${row.sku}`, slug: row.slug, sku: row.sku, name,
      category: row.slug.includes("water") ? "ancillaries" : "peptides",
      categoryLabel: row.slug.includes("water") ? "Research Supplies" : "Peptide Research",
      format: row.slug.includes("water") ? "supplies" : undefined,
      price: row.retailPrice!, rating: 0, reviewCount: 0, inStock: true, stockQty: row.stockQty,
      shortDescription: `${name} supplied as a laboratory analytical research material.`, description: `${name}, supplied for laboratory research use only.`,
      storage: "Store the sealed research material according to its product label and the laboratory's material-handling procedures.",
    });
    existingSlugs.add(row.slug);
  }
  return products;
}

export function applyInventorySnapshot(source: Product[]): Product[] {
  // This is a complete verified availability snapshot for the public US
  // catalogue. If the CRM cannot be reached, never fall back to stale stock.
  return applyInventoryRows(source, INVENTORY_SNAPSHOT, false, false);
}
