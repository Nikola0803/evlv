import type { Product } from "./types";

type AuPrice = { name: string; vial?: number; case10?: number };

// EVLV Australia prices in AUD. Dec 9 2026 (Nikola): matched to Peptides
// Express (peptidesexpress.com.au) to build market share, except TB-500 10mg
// (A$120) and Tirzepatide 10mg (A$149), kept above PE because PE's price is
// close to our cost; sizes PE doesn't sell are priced in proportion.
// Earlier list: Peptide Centre combined price list (26 Nov 2026). Must match peptide-saas prisma/evlv-au-pricing.json,
// whose evlv-au CRM mappings are what checkout actually charges. No fixed
// 10-pack price: 3/5/10 vials get the standard quantity discount.
export const AU_PRICE_SCHEDULE: Record<string, AuPrice> = {
  "aod-9604-5mg": { name: "AOD-9604 5MG", vial: 49.99 },
  "bacteriostatic-water-10ml": { name: "BACTERIOSTATIC WATER 10ML", vial: 24.99 },
  "wolverine-10mg": { name: "BPC-157 + TB-500 BLEND 10MG", vial: 139.99 },
  "bpc-157-10mg": { name: "BPC-157 10MG", vial: 99.99 },
  "bpc-157-5mg": { name: "BPC-157 5MG", vial: 59.99 },
  "cjc-ipa-blend-10mg": { name: "CJC-1295 + IPAMORELIN 10MG", vial: 139.99 },
  "cjc-1295-no-dac-5mg": { name: "CJC-1295 NO DAC 5MG", vial: 69.99 },
  "dsip-10mg": { name: "DSIP 10MG", vial: 89.99 },
  "epitalon-10mg": { name: "EPITHALON 10MG", vial: 69.99 },
  "ghk-cu-50mg": { name: "GHK-CU 50MG", vial: 79.99 },
  "glow-70mg": { name: "GLOW BLEND 70MG", vial: 159.99 },
  "glutathione-1500mg": { name: "GLUTATHIONE 1500MG", vial: 99.99 },
  "igf-1-lr3-1mg": { name: "IGF-1 LR3 1MG", vial: 139.99 },
  "ipamorelin-5mg": { name: "IPAMORELIN 5MG", vial: 49.99 },
  "kisspeptin-10mg": { name: "KISSPEPTIN 10MG", vial: 99.99 },
  "klow-80mg": { name: "KLOW BLEND 80MG", vial: 179.99 },
  "kpv-10mg": { name: "KPV 10MG", vial: 69.99 },
  "mots-c-10mg": { name: "MOTS-C 10MG", vial: 79.99 },
  "melanotan-ii-10mg": { name: "MT-2 10MG", vial: 79.99 },
  "nad-500mg": { name: "NAD+ 500MG", vial: 119.99 },
  "oxytocin-2mg": { name: "OXYTOCIN 2MG", vial: 79 },
  "pinealon-2mg": { name: "PINEALON 2MG", vial: 59.99 },
  "pt-141-10mg": { name: "PT-141 10MG", vial: 59.99 },
  "evlv-3-10mg": { name: "RETATRUTIDE 10MG", vial: 149.99 },
  "selank-10mg": { name: "SELANK 10MG", vial: 79.99 },
  "evlv-1-10mg": { name: "SEMAGLUTIDE 10MG", vial: 149.99 },
  "evlv-1-5mg": { name: "SEMAGLUTIDE 5MG", vial: 99.99 },
  "semax-10mg": { name: "SEMAX 10MG", vial: 79.99 },
  "sermorelin-10mg": { name: "SERMORELIN 10MG", vial: 109.99 },
  "sermorelin-5mg": { name: "SERMORELIN 5MG", vial: 69.99 },
  "ss-31-10mg": { name: "SS-31 10MG", vial: 59.99 },
  "tb-500-10mg": { name: "TB-500 10MG", vial: 120 },
  "tb-500-5mg": { name: "TB-500 5MG", vial: 49.99 },
  "tesamorelin-ipamorelin-15mg": { name: "TESAMORELIN + IPAMORELIN 15MG", vial: 159.99 },
  "tesamorelin-10mg": { name: "TESAMORELIN 10MG", vial: 119.99 },
  "thymosin-alpha-1-10mg": { name: "THYMOSIN ALPHA-1 10MG", vial: 99.99 },
  "evlv-2-10mg": { name: "TIRZEPATIDE 10MG", vial: 149 },
  // Dec 9 2026: the 14 AU-list products that had no CRM product yet. PE price
  // where Peptides Express sells the size (5-Amino 50mg, CJC-1295 DAC, HCG
  // 5000IU, TA1 5mg); otherwise priced like the other non-PE sizes: the old
  // Peptide Centre price cut by the same ratio as its sibling (or ~50%).
  // Products with no US catalog entry live in au-products.ts.
  "5-amino-1mq-50mg": { name: "5-AMINO-1MQ 50MG", vial: 99.99 },
  "cerebrolysin-60mg": { name: "CEREBROLYSIN 60MG", vial: 79.99 },
  "cjc-1295-dac-5mg": { name: "CJC-1295 DAC 5MG", vial: 99.99 },
  "epitalon-5mg": { name: "EPITHALON 5MG", vial: 39.99 },
  "hcg-5000iu": { name: "HCG 5000IU", vial: 89.99 },
  "humanin-10mg": { name: "HUMANIN 10MG", vial: 109.99 },
  "ll-37-5mg": { name: "LL-37 5MG", vial: 44.99 },
  "nad-100mg": { name: "NAD+ 100MG", vial: 49.99 },
  "selank-semax-blend-10mg": { name: "SELANK + SEMAX BLEND 10MG", vial: 129.99 },
  "selank-5mg": { name: "SELANK 5MG", vial: 49.99 },
  "semax-5mg": { name: "SEMAX 5MG", vial: 49.99 },
  "tesamorelin-5mg": { name: "TESAMORELIN 5MG", vial: 74.99 },
  "thymosin-alpha-1-5mg": { name: "THYMOSIN ALPHA-1 5MG", vial: 79.99 },
  "evlv-2-5mg": { name: "TIRZEPATIDE 5MG", vial: 89.99 },
};

export function applyAuFallbackPrice(product: Product): Product | null {
  const price = AU_PRICE_SCHEDULE[product.slug];
  if (!price || (price.vial == null && price.case10 == null)) return null;
  const unitPrice = price.vial ?? price.case10! / 10;
  // AU customers can order singles or build a 3/5/10-vial pack. Where the
  // source supplied only a 10-pack total, its per-vial equivalent is the
  // public single price; the exact supplied total is retained for quantity 10.
  const availablePackQuantities: Array<1 | 3 | 5 | 10> = [1, 3, 5, 10];
  const savePercent = price.vial && price.case10 ? Math.max(0, Math.round((1 - price.case10 / (price.vial * 10)) * 100)) : 0;
  return { ...product, name: price.name, price: unitPrice,
    bulkOption: price.case10 == null ? undefined : { qty: 10, price: price.case10, savePercent },
    fixedBulkPricing: price.case10 != null, availablePackQuantities,
    // Variants come from the US catalog with USD prices: show each size at
    // its AU price, and only sizes the AU list sells.
    variants: product.variants
      ?.filter((variant) => variant.slug in AU_PRICE_SCHEDULE)
      .map((variant) => {
        const au = AU_PRICE_SCHEDULE[variant.slug];
        return { ...variant, price: au.vial ?? au.case10! / 10 };
      }) };
}

export function applyAuDisplayName(product: Product): Product {
  const price = AU_PRICE_SCHEDULE[product.slug];
  return price ? { ...product, name: price.name } : product;
}
