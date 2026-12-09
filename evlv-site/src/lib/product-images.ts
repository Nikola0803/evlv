import type { Product } from "./types";
import { getBrand } from "./brand";

// Supplied Warrior product cards are the approved presentation for the
// Warrior storefront. Keep this lookup here so every surface (catalogue,
// PDP, cart, search, and related products) resolves to the same asset.
const WARRIOR_PRODUCT_IMAGES: Record<string, string> = {
  "5-amino-1mq-10mg": "5-amino-1mq-10mg.png",
  "5-amino-1mq-30mg": "5-amino-1mq-30mg.jpeg", "5-amino-1mq-50mg": "5-amino-1mq-30mg.jpeg",
  "aod-9604-5mg": "aod-9604-5mg.jpeg", "aod-9604-10mg": "aod-9604-5mg.jpeg",
  "bacteriostatic-water-10ml": "bacteriostatic-water-10ml.jpeg",
  "bpc-157-5mg": "bpc-157-10mg.jpeg", "bpc-157-10mg": "bpc-157-10mg.jpeg",
  "cagrilintide-10mg": "cagrilintide-10mg.jpeg",
  "cjc-1295-no-dac-5mg": "cjc-1295-no-dac-5mg.png",
  "cjc-ipa-blend-10mg": "cjc-ipa-blend-10mg.jpeg", "cjc-ipa-blend-20mg": "cjc-ipa-blend-20mg.jpeg",
  "dsip-5mg": "dsip-10mg.jpeg", "dsip-10mg": "dsip-10mg.jpeg", "dsip-15mg": "dsip-10mg.jpeg",
  "epitalon-10mg": "epitalon-50mg.jpeg", "epitalon-50mg": "epitalon-50mg.jpeg",
  "evlv-1-5mg": "evlv-1-10mg.jpeg", "evlv-1-10mg": "evlv-1-10mg.jpeg", "evlv-1-20mg": "evlv-1-10mg.jpeg", "evlv-1-30mg": "evlv-1-10mg.jpeg",
  "evlv-2-10mg": "evlv-2-10mg.jpeg", "evlv-2-15mg": "evlv-2-10mg.jpeg", "evlv-2-20mg": "evlv-2-10mg.jpeg", "evlv-2-30mg": "evlv-2-30mg.jpeg", "evlv-2-40mg": "evlv-2-30mg.jpeg", "evlv-2-60mg": "evlv-2-30mg.jpeg",
  "evlv-3-5mg": "evlv-3-10mg.jpeg", "evlv-3-10mg": "evlv-3-10mg.jpeg", "evlv-3-15mg": "evlv-3-10mg.jpeg", "evlv-3-20mg": "evlv-3-10mg.jpeg", "evlv-3-30mg": "evlv-3-30mg.jpeg", "evlv-3-60mg": "evlv-3-30mg.jpeg",
  "foxo4-dri-10mg": "foxo4-dri-10mg.png", "gac-water-10ml": "gac-water-10ml.png",
  "ghk-cu-50mg": "ghk-cu-100mg.jpeg", "ghk-cu-100mg": "ghk-cu-100mg.jpeg",
  "ghrp-6-5mg": "ghrp-6-5mg.jpeg", "ghrp-6-10mg": "ghrp-6-5mg.jpeg",
  "glow-70mg": "glow-70mg.jpeg", "glutathione-1200mg": "glutathione-1500mg.jpeg", "glutathione-1500mg": "glutathione-1500mg.jpeg",
  "hgh-frag-176-191-5mg": "hgh-frag-176-191-5mg.png",
  "hexarelin-2mg": "hexarelin-10mg.jpeg", "hexarelin-10mg": "hexarelin-10mg.jpeg",
  "igf-1-lr3-1mg": "igf-1-lr3-1mg.jpeg", "ipamorelin-5mg": "ipamorelin-5mg.png", "ipamorelin-10mg": "ipamorelin-10mg.png",
  "kisspeptin-5mg": "kisspeptin-5mg.png", "kisspeptin-10mg": "kisspeptin-10mg.jpeg", "klow-80mg": "klow-80mg.jpeg", "kpv-10mg": "kpv-10mg.jpeg", "ll-37-10mg": "ll-37-10mg.png",
  "melanotan-i-10mg": "melanotan-i-10mg.png", "melanotan-ii-10mg": "melanotan-ii-10mg.jpeg", "mots-c-10mg": "mots-c-10mg.jpeg", "mots-c-40mg": "mots-c-10mg.jpeg",
  "nad-500mg": "nad-500mg.jpeg", "nad-1000mg": "nad-1000mg.jpeg",
  "oxytocin-1mg": "oxytocin-5mg.jpeg", "oxytocin-2mg": "oxytocin-2mg.png", "oxytocin-5mg": "oxytocin-5mg.jpeg",
  "pinealon-2mg": "pinealon-2mg.png", "pinealon-10mg": "pinealon-10mg.png", "pinealon-20mg": "pinealon-20mg.png", "pt-141-10mg": "pt-141-10mg.png",
  "selank-10mg": "selank-10mg.jpeg", "semax-10mg": "semax-10mg.jpeg", "sermorelin-5mg": "sermorelin-10mg.jpeg", "sermorelin-10mg": "sermorelin-10mg.jpeg",
  "slu-pp-332-5mg": "slu-pp-332-5mg.png", "slu-pp-332-10mg": "slu-pp-332-10mg.jpeg", "snap-8-10mg": "snap-8-10mg.png", "ss-31-10mg": "ss-31-50mg.jpeg", "ss-31-50mg": "ss-31-50mg.jpeg",
  "tb-500-5mg": "tb-500-10mg.jpeg", "tb-500-10mg": "tb-500-10mg.jpeg",
  "tesamorelin-10mg": "tesamorelin-10mg.jpeg", "tesamorelin-20mg": "tesamorelin-10mg.jpeg", "tesamorelin-ipamorelin-15mg": "tesamorelin-ipamorelin-15mg.jpeg",
  "thymosin-alpha-1-10mg": "thymosin-alpha-1-10mg.jpeg", "vip-10mg": "vip-10mg.png", "wolverine-10mg": "wolverine-20mg.jpeg", "wolverine-20mg": "wolverine-20mg.jpeg",
};

export function getProductImage(product: Pick<Product, "slug" | "name" | "image">) {
  // Every catalog entry has an official EVLV vial render. Keeping this as the
  // single resolver makes the product cards, PDP, cart, search and related
  // product surfaces use the same approved black-label presentation.
  const warriorImage = WARRIOR_PRODUCT_IMAGES[product.slug];
  if (getBrand().id === "WARRIOR" && warriorImage) return `/images/warrior/${warriorImage}`;
  return `/images/certified/vials/${product.slug}.webp`;
}
