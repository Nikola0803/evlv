import type { Product } from "./types";

export function getProductImage(product: Pick<Product, "slug" | "name" | "image">) {
  return product.image || "/images/certified/evlv-glp3r.png";
}
