"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { currentDealKind } from "@/lib/promo-offer";
import { auDropSkipsDeal } from "@/lib/au-stockup-offer";
import { auPercentLabelLive, usLabelWasPrice } from "@/lib/us-price-label";
import { freeBacEndsAt, isFreeBacLive, isWelcomeKitLive, saleEndsAt } from "@/lib/bf-offer";
import { pad, useCountdown } from "@/components/promotion/useCountdown";
import { getProductImage } from "@/lib/product-images";

/** Big "00d 00h 00m 00s" clock for the hero strip and the final CTA. */
export function CroCountdown({ label = "Ends in" }: { label?: string }) {
  const sale = useCountdown(saleEndsAt());
  if (!sale || sale.done) return null;
  const parts = [[sale.days, "d"], [sale.hours, "h"], [sale.minutes, "m"], [sale.seconds, "s"]] as const;
  return (
    <span className="cro-clock" aria-label="Sale countdown">
      <small>{label}</small>
      {parts.map(([value, unit]) => <b key={unit}>{pad(value)}<i>{unit}</i></b>)}
    </span>
  );
}

/** "Free BAC water today only" note. Hides itself at the gift cutoff. */
export function CroGiftNote() {
  const gift = useCountdown(freeBacEndsAt());
  if (!gift || gift.done || !isFreeBacLive()) return null;
  if (isWelcomeKitLive()) return <span className="cro-gift-note">+ Free welcome kit (BAC water 10ml) with every order</span>;
  return <span className="cro-gift-note">+ Free BAC water with any order, today only</span>;
}

export interface CroSeller {
  product: Product;
  /** Latest reported purity from a published COA, e.g. "99.63%". */
  purity?: string;
  /** AU Black Friday is live: the catalog price is already the sale price and
   * compareAtPrice is its 40%-off "was" price (au-black-friday.ts). */
  au40?: boolean;
}

/**
 * Best-seller style card from the Align layout, priced the EVLV way: while
 * the BOGO sale runs a pair of the same vial costs one vial price ("2 for $X"),
 * which is exactly what checkout charges. After the sale it falls back to the
 * normal single-vial price and a single add.
 */
export function CroSellerCard({ product, au40 = false }: CroSeller) {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  // BOGO: 2 for the price of 1. Buy 2 Get 1 (after Cyber Monday): 3 for the price of 2.
  // AU: today's drop vial is its own deal, outside Buy 2 Get 1.
  const kind = product.inStock && !(product.dropPercent != null && auDropSkipsDeal()) ? currentDealKind() : null;
  const bogo = kind !== null;
  const qty = kind === "b2g1" ? 3 : kind === "bogo" ? 2 : 1;
  const paid = kind === "b2g1" ? 2 : 1;
  const was = au40 && product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : undefined;
  // AU "30% off" label (Dec 9 2026): struck-through price only where the
  // pre-cut AU price was at least that high (us-price-label.ts).
  const auWas = !was && !bogo && product.dropPercent == null && product.inStock && auPercentLabelLive() ? usLabelWasPrice(product.slug, product.price) : undefined;
  return (
    <article className="cro-seller">
      {bogo && <span className="cro-badge">{kind === "b2g1" ? "BUY 2 GET 1" : "BOGO FREE"}</span>}
      {was && product.inStock && <span className="cro-badge">40% OFF</span>}
      {auWas && <span className="cro-badge">30% OFF</span>}
      <Link href={`/shop/${product.slug}`} className="cro-seller-shot">
        <Image src={getProductImage(product)} alt={`${product.name} EVLV research vial`} width={420} height={420} sizes="(min-width: 1100px) 190px, 46vw" />
      </Link>
      <Link href={`/shop/${product.slug}`}><h3>{product.name}</h3></Link>
      {bogo ? (
        <>
          <strong className="cro-price">{qty} for {formatPrice(product.price * paid)}</strong>
          <small className="cro-each">{formatPrice((product.price * paid) / qty)} each</small>
        </>
      ) : (
        <strong className="cro-price">{(was ?? auWas) && <s className="cro-was">{formatPrice((was ?? auWas)!)}</s>}{formatPrice(product.price)}</strong>
      )}
      <button
        type="button"
        className="cro-add"
        disabled={!product.inStock}
        onClick={() => addToCart(product, qty, product.price, "1 Vial")}
      >
        {product.inStock ? "Add to cart" : "Sold out"}
      </button>
    </article>
  );
}
