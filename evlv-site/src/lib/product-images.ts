import type { Product } from "./types";

export function getProductImage(product: Pick<Product, "slug" | "name" | "image">) {
  // Every catalog entry has an official EVLV vial render. Keeping this as the
  // single resolver makes the product cards, PDP, cart, search and related
  // product surfaces use the same approved black-label presentation.
  return `/images/certified/vials/${product.slug}.webp`;
}
