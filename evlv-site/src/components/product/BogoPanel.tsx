"use client";

import type { Product } from "@/lib/types";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { currentDealKind, dealCopy, dealFreeUnits, dealTotal, type DealKind } from "@/lib/promo-offer";

/** Price of N vials of this product under the live deal (BOGO: 1 of 2 free; Buy 2 Get 1: 1 of 3 free). */
export function bogoTotal(unitPrice: number, vials: number, kind: DealKind = currentDealKind() ?? "bogo") {
  return dealTotal(unitPrice, vials, kind);
}

/**
 * Black Friday BOGO view on a product page (single vials): a vial stepper
 * that starts at 2 and shows the pair price. Checkout pairs vials across the
 * whole cart (cheapest half free), so this is the price for this product alone.
 */
export function BogoPanel({
  product,
  unitPrice,
  vials,
  setVials,
  formatPrice,
  kitHref,
}: {
  product: Product;
  unitPrice: number;
  vials: number;
  setVials: (n: number) => void;
  formatPrice: (n: number) => string;
  kitHref?: string;
}) {
  const { addToCart } = useCart();
  const kind = currentDealKind() ?? "bogo";
  const deal = dealCopy(kind);
  const free = dealFreeUnits(vials, kind);
  const total = bogoTotal(unitPrice, vials, kind);
  const offerQuantities = [1, 2, 3, 5].map((multiple) => deal.minUnits * multiple);

  return (
    <section className="cp-bogo-offers" aria-label={`${deal.tag} offer choices`}>
      <div className="cp-bogo-offer-grid">
        {offerQuantities.map((quantity) => {
          const optionFree = dealFreeUnits(quantity, kind);
          const optionTotal = bogoTotal(unitPrice, quantity, kind);
          const active = quantity === vials;
          const popular = quantity === deal.minUnits * 3;
          return (
            <button type="button" key={quantity} className={active ? "active" : ""} aria-pressed={active} onClick={() => setVials(quantity)}>
              <span className="cp-bogo-offer-title"><span>{quantity - optionFree} + {optionFree} free</span>{popular && <em>Popular</em>}</span>
              <span className="cp-bogo-offer-detail">{quantity} vials · {formatPrice(optionTotal / quantity)} each</span>
              <strong>{formatPrice(optionTotal)}</strong>
              <del>{formatPrice(unitPrice * quantity)}</del>
            </button>
          );
        })}
      </div>

      <p className="cp-bogo-savings"><b>You save {formatPrice(unitPrice * vials - total)}</b>{free > 0 ? ` · ${free} of your ${vials} vials ${free === 1 ? "is" : "are"} free` : ""}</p>

      <button
        type="button"
        disabled={!product.inStock}
        onClick={() => addToCart(product, vials, unitPrice, "1 Vial")}
        className="cp-bogo-add"
      >
        {product.inStock ? `Add ${vials} ${vials === 1 ? "vial" : "vials"} to cart · ${formatPrice(total)}` : "Out of stock"}
      </button>
      <footer className="cp-bogo-secondary">
        {kitHref && <Link href={kitHref}><span>10-vial kits</span><strong>Volume pricing <i>→</i></strong></Link>}
        <Link href="/wholesale"><span>Wholesale</span><strong>For qualified labs <i>→</i></strong></Link>
      </footer>
    </section>
  );
}
