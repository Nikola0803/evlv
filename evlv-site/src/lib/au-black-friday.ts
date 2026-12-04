/**
 * EVLV Australia Black Friday to Cyber Monday sale (Nov 2026). No BOGO on AU.
 *
 * Shown as "40% off": the struck-through "was" price is the sale price / 0.6.
 * Charged: the regular AU price minus 20%. That charge is set by the CRM
 * (peptide-saas src/lib/au-black-friday-sale.ts), which rounds the same way
 * as auSalePrice() below, so the site and checkout always show one number.
 * The 3/5/10-vial quantity discount applies to the sale price as usual.
 *
 * Ends with the US sale (Mon Nov 30, 11:59:59 PM PT = Tue Dec 1, 6:59 PM
 * AEDT) and reverts by itself; nothing to undo afterwards.
 */
import type { Product } from "./types";
import { isAustralianMarket } from "./market";
import { getQuantityUnitPrice } from "./quantity-pricing";

export const AU_BF_STARTS_AT = new Date("2026-11-27T00:00:00.000Z").getTime();
// Fixed instant, the same as the CRM's AU_BF_SALE_ENDS_AT (peptide-saas
// src/lib/au-black-friday-sale.ts). Never tie this to BOGO_ENDS_AT: the US
// BOGO was extended to Dec 10, and that kept AU sale prices on the site
// while checkout charged the regular price.
export const AU_BF_ENDS_AT = new Date("2026-12-01T07:59:59.000Z").getTime();
export const AU_BF_CHARGED_PERCENT = 20;
export const AU_BF_SHOWN_PERCENT = 40;

export function isAuBlackFridayLive(now = Date.now()): boolean {
  if (!isAustralianMarket()) return false;
  if (process.env.NEXT_PUBLIC_AU_BF_SALE_DISABLED === "1") return false;
  return now >= AU_BF_STARTS_AT && now < AU_BF_ENDS_AT;
}

/** Regular AU price -> charged sale price. Same integer-cent rounding as the CRM. */
export function auSalePrice(regular: number): number {
  const cents = Math.round(regular * 100);
  return Math.round((cents * (100 - AU_BF_CHARGED_PERCENT)) / 100) / 100;
}

/** Struck-through price that makes the sale price read as 40% off. */
export function auWasPrice(sale: number): number {
  return Math.round((sale * 100) / (1 - AU_BF_SHOWN_PERCENT / 100)) / 100;
}

/**
 * Put a product on sale for display. Idempotent (saleRegularPrice marks a
 * product already on sale), and a no-op outside the AU sale window.
 */
export function applyAuBlackFridaySale(product: Product, now = Date.now()): Product {
  if (!isAuBlackFridayLive(now) || product.saleRegularPrice != null) return product;
  const price = auSalePrice(product.price);
  return {
    ...product,
    saleRegularPrice: product.price,
    price,
    compareAtPrice: auWasPrice(price),
    // AU has no fixed 10-pack: the 10-pack is the 10% ladder on the sale price.
    bulkOption: product.bulkOption && !product.fixedBulkPricing
      ? { ...product.bulkOption, price: Number((getQuantityUnitPrice(price, product.bulkOption.qty) * product.bulkOption.qty).toFixed(2)) }
      : product.bulkOption,
    variants: product.variants?.map((variant) => ({ ...variant, price: auSalePrice(variant.price) })),
  };
}
