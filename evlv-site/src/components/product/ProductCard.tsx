"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { usePackSelection } from "./PackSelector";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { getStoredUser } from "@/lib/auth";
import { dealCopy, isMultiBuyLive as multiBuyLive } from "@/lib/promo-offer";
import { auDropSkipsDeal } from "@/lib/au-stockup-offer";
import { bfWasPrice } from "@/lib/bf-was-prices";
import { US_LABEL_PERCENT, usLabelWasPrice } from "@/lib/us-price-label";
import { AU_BF_SHOWN_PERCENT } from "@/lib/au-black-friday";
import { getProductImage } from "@/lib/product-images";
import { getBrand } from "@/lib/brand";

export function ProductCard({ product, coaVerified = false, catalogue = false }: { product: Product; coaVerified?: boolean; catalogue?: boolean }) {
  const brand = getBrand();
  const { selected } = usePackSelection(product);
  const { addToCart } = useCart();
  const { formatPrice, currency } = useCurrency();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const user = getStoredUser();
    // Authorization is intentionally read after hydration because it lives in localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAuthorized(user?.membershipStatus === "APPROVED" || user?.researcherStatus === "APPROVED");
  }, []);

  const locked = (!!product.memberOnly || !!product.restricted) && !authorized;
  // For single-vial display use the hardcoded CAD price when available; multi-pack
  // falls back to the exchange-rate conversion (packs apply % discounts off USD).
  const cadOverride = selected.qty === 1 ? product.cadPrice : undefined;
  // Black Friday "was" price: only the documented prior USD price (see
  // bf-was-prices.ts), single vial, USD shoppers, while the sale runs.
  // AU Black Friday: the catalog already carries the sale price and its
  // 40%-off "was" price (au-black-friday.ts).
  // Christmas drop (christmas-drops.ts): price is today's drop price,
  // compareAtPrice the normal price. Charged by the CRM on that day only.
  const drop = product.dropPercent != null && product.compareAtPrice != null && (currency === "USD" || currency === "AUD");
  // AU: today's drop vial is its own deal, outside Buy 2 Get 1.
  const isMultiBuyLive = () => multiBuyLive() && !(drop && auDropSkipsDeal());
  const auSale = !drop && product.saleRegularPrice != null && product.compareAtPrice != null;
  const wasPrice = drop
    ? (selected.qty === 1 ? product.compareAtPrice : undefined)
    : auSale
    ? (selected.qty === 1 ? product.compareAtPrice : undefined)
    : !product.compareAtPrice && selected.qty === 1 && (currency === "USD" || currency === "AUD")
      ? bfWasPrice(product.slug, selected.unitPrice) ?? usLabelWasPrice(product.slug, selected.unitPrice)
      : undefined;
  // US / AU "30% off" label (us-price-label.ts): same charged price, single vial.
  const usLabel = !auSale && product.dropPercent == null && (currency === "USD" || currency === "AUD") && product.inStock && !locked ? usLabelWasPrice(product.slug, product.price) : undefined;

  // The shop is a catalogue, not the place to explain every promotion and
  // documentation detail. Keep that detail on the PDP and let the grid scan
  // like a clean product index: image, compound, available strengths, price.
  const strengths = Array.from(new Set(product.variants?.map((variant) => variant.label) ?? [])).sort(
    (a, b) => Number.parseFloat(a) - Number.parseFloat(b),
  );
  const catalogueName = strengths.length > 1
    ? product.name.replace(/\s+\d+(?:\.\d+)?\s*(?:mg|mcg|ml)$/i, "")
    : product.name;
  if (catalogue) {
    const bogoLive = isMultiBuyLive() && product.inStock && !locked;
    // Single-vial price range across strengths: smallest to largest price.
    const sizePrices = (product.variants ?? []).filter((variant) => Number.isFinite(variant.price)).sort((a, b) => a.price - b.price);
    const priceRange = sizePrices.length > 1 && sizePrices[0].price !== sizePrices[sizePrices.length - 1].price
      ? { low: sizePrices[0], high: sizePrices[sizePrices.length - 1] }
      : null;
    return (
      <article className="cp-product-card cp-product-card--catalogue">
        {bogoLive && <span className="cp-catalogue-deal">{dealCopy().kind === "b2g1" ? "BUY 2 GET 1" : "1+1 FREE"}</span>}
        {!bogoLive && drop && product.inStock && !locked && <span className="cp-catalogue-deal">TODAY&rsquo;S DROP &minus;{product.dropPercent}%</span>}
        {!bogoLive && usLabel && <span className="cp-catalogue-deal">{US_LABEL_PERCENT}% OFF</span>}
        <Link href={`/shop/${product.slug}`} className="cp-product-shot">
          <Image src={getProductImage(product).replace("/vials/", "/vials-cutout/")} alt={`${product.name} ${brand.name} research product`} width={640} height={640} sizes="(min-width: 1200px) 277px, (min-width: 621px) 42vw, 44vw" />
        </Link>
        <div className="cp-catalogue-copy">
          <span className="cp-catalogue-category">{product.categoryLabel}</span>
          <Link href={`/shop/${product.slug}`}><h3>{catalogueName}</h3></Link>
          <div className="cp-catalogue-price">
            {priceRange ? (
              <span>From <strong>{formatPrice(priceRange.low.price, priceRange.low.cadPrice)}</strong> to <strong>{formatPrice(priceRange.high.price, priceRange.high.cadPrice)}</strong></span>
            ) : (
              <span>{usLabel && <s className="cp-was-price">{formatPrice(usLabel)}</s>}{drop && wasPrice && <s className="cp-was-price">{formatPrice(wasPrice)}</s>} <strong>{formatPrice(selected.unitPrice, cadOverride)}</strong></span>
            )}
            <small>per vial</small>
          </div>
          <p className="cp-catalogue-trust"><span><b aria-hidden="true">✓</b> Lab tested</span><span aria-hidden="true">·</span><span>{bogoLive ? (dealCopy().kind === "b2g1" ? "third one free" : "second one free") : "research use only"}</span></p>
          {locked ? (
            <Link href="/account?tab=verification" className="cp-catalogue-add">Verify access</Link>
          ) : (
            <button type="button" className="cp-catalogue-add" disabled={!product.inStock} onClick={() => addToCart(product, selected.qty, selected.unitPrice, selected.label)}>
              {product.inStock ? "Add to cart" : "Sold out"}
            </button>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="cp-product-card">
      {coaVerified && <span className="cp-coa-badge">✓ COA Up-to-date</span>}
      {/* Black Friday BOGO: the price itself is unchanged; the second item in
          every pair is free at checkout, so the badge says BOGO, not a bare
          "-50%" off a list price. After Cyber Monday it turns into the
          Buy 2 Get 1 badge by itself (promo-offer.ts). */}
      {isMultiBuyLive() && product.inStock && !locked && (
        <span className="cp-bogo-badge" title={dealCopy().badgeTitle}>
          <b>{dealCopy().badgeBig}</b><i>{dealCopy().badgeSmall}</i>
        </span>
      )}
      {!isMultiBuyLive() && usLabel && (
        <span className="cp-bogo-badge" title="Shown against this product's earlier list price. No code needed.">
          <b>&minus;{US_LABEL_PERCENT}%</b><i>Off</i>
        </span>
      )}
      {drop && product.inStock && !locked && (
        <span className="cp-bogo-badge" title="Today's Christmas drop, already in the price until midnight Eastern. No code needed.">
          <b>&minus;{product.dropPercent}%</b><i>Today&rsquo;s drop</i>
        </span>
      )}
      {auSale && product.inStock && !locked && (
        <span className="cp-bogo-badge" title="Black Friday to Cyber Monday: 40% off, already in the price. No code needed.">
          <b>&minus;{AU_BF_SHOWN_PERCENT}%</b><i>Black Friday</i>
        </span>
      )}
      <Link href={`/shop/${product.slug}`} className="cp-product-shot">
        <Image src={getProductImage(product)} alt={`${product.name} ${brand.name} research product`} width={640} height={640} sizes="(min-width: 1200px) 277px, (min-width: 621px) 42vw, 44vw" />
      </Link>
      <div className="cp-purity">{coaVerified ? <>Reported purity <b>{product.purity || "See COA"}</b></> : <>Documentation <b>See product page</b></>}</div>
      <div className="cp-product-copy">
        <Link href={`/shop/${product.slug}`}><h3>{product.name}</h3></Link>
        <div className="cp-product-bottom">
          <span className="flex flex-col">
            {wasPrice && <s className="cp-was-price">{formatPrice(wasPrice)}</s>}
            <span className="flex items-baseline gap-1.5">
              <strong>{formatPrice(selected.unitPrice, cadOverride)}</strong>
              {product.compareAtPrice && !auSale && !drop && selected.qty === 1 && (
                <span className="text-xs line-through text-sage/60">{formatPrice(product.compareAtPrice)}</span>
              )}
            </span>
          </span>
          {locked ? <Link href="/account?tab=verification" className="cp-card-add">Verify</Link> : <button type="button" className="cp-card-add" disabled={!product.inStock} onClick={() => addToCart(product, selected.qty, selected.unitPrice, selected.label)}>{product.inStock ? <><span className="hidden md:inline">Add to Cart</span><span className="md:hidden">Buy</span></> : "Sold out"}</button>}
        </div>
      </div>
    </article>
  );
}
