"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import type { CoaEntry } from "@/lib/coa-data";
import { PackSelector, usePackSelection } from "@/components/product/PackSelector";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { getStoredUser } from "@/lib/auth";
import { trackEvent } from "@/lib/pixel";
import { trackOmnisendViewedProduct } from "@/lib/omnisend";
import { getProductImage } from "@/lib/product-images";

const IS_AU = process.env.NEXT_PUBLIC_SITE_MARKET === "AU";
const FULFILLMENT_TRUST = IS_AU ? ["Australian Dispatch","Order Processing","Tracked Delivery","Expert Support"] : ["U.S. Dispatch","Same-Day Processing","Tracked Delivery","Expert Support"];

export function ProductClient({ product: initialProduct, coa, coaPath, hasEndotoxinReport = false, priceHidden = false }: { product: Product; coa?: CoaEntry; coaPath?: string; hasEndotoxinReport?: boolean; priceHidden?: boolean }) {
  const [product, setProduct] = useState(initialProduct);
  const { packIndex, setPackIndex, packs, selected } = usePackSelection(product);
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const [pricesReady, setPricesReady] = useState(!priceHidden);
  const [authorized, setAuthorized] = useState(false);
  useEffect(() => {
    if (!priceHidden) return;
    async function loadPrice() {
      try {
        const res = await fetch("/api/prices");
        if (!res.ok) return;
        const data = (await res.json()) as { prices?: Record<string, number> };
        const price = data.prices?.[initialProduct.slug];
        if (price !== undefined) {
          setProduct((prev) => ({ ...prev, price }));
          setPricesReady(true);
        }
      } catch { /* stay hidden */ }
    }
    const alreadyAccepted = document.cookie.split(";").some((c) => c.trim() === "evlv_research_access=1");
    if (alreadyAccepted) { void loadPrice(); return; }
    const handler = () => { void loadPrice(); };
    window.addEventListener("evlv:gate-accepted", handler);
    return () => window.removeEventListener("evlv:gate-accepted", handler);
  }, [priceHidden, initialProduct.slug]);
  useEffect(() => { const user = getStoredUser();
    // Authorization is intentionally read after hydration because it lives in localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAuthorized(user?.membershipStatus === "APPROVED" || user?.researcherStatus === "APPROVED");
    trackEvent("view_content", {
      currency: "USD",
      valueCents: Math.round(product.price * 100),
      properties: { name: product.name, slug: product.slug, sku: product.sku },
    });
    trackOmnisendViewedProduct(product);
  }, [product]);
  const locked = (!!product.memberOnly || !!product.restricted) && !authorized;
  const total = selected.unitPrice * selected.qty;
  const add = () => addToCart(product, selected.qty, selected.unitPrice, selected.label);

  return <>
    <section className="cp-pdp">
      <div className="cp-pdp-gallery"><Image src={getProductImage(product)} alt={`${product.name} EVLV research product`} width={1600} height={1600} sizes="(max-width: 1024px) 100vw, 52vw" priority /></div>
      <div className="cp-pdp-summary">
        <small className="cp-pdp-kicker">Premium Research Peptide</small>
        <h1>{product.name}</h1>
        <div className="cp-pdp-price"><div>{pricesReady ? <strong>{formatPrice(selected.unitPrice)}</strong> : <span className="cp-price-locked">Sign in to view pricing</span>}</div><span>● In stock · Ready to dispatch</span></div>
        <p className="cp-pdp-description">{product.shortDescription}</p>
        {product.variants && product.variants.length > 1 && <div className="cp-size-row">{product.variants.map(v => <Link key={v.slug} href={`/shop/${v.slug}`} className={v.slug === product.slug ? "active" : ""}>{v.label}</Link>)}</div>}
        <PackSelector packs={packs} packIndex={packIndex} onSelect={setPackIndex} formatPrice={formatPrice} />
        {!pricesReady ? <span className="cp-pdp-add cp-pdp-add--locked" aria-disabled="true">Sign in to add to cart</span> : locked ? <Link className="cp-pdp-add" href="/account?tab=verification">Apply for verification</Link> : <button className="cp-pdp-add" type="button" disabled={!product.inStock} onClick={add}>{product.inStock ? `Add to cart · ${formatPrice(total)}` : "Out of stock"}</button>}
        <div className="cp-urgency"><i className="ri-time-line" /><span>{IS_AU ? <><b>Orders dispatch after payment confirmation.</b> Tracked Australian delivery on eligible catalogue items.</> : <><b>Order before 2 PM ET for same-day processing.</b> Tracked U.S. delivery and free priority shipping over $300.</>}</span></div>
        {coa ? <><Link className="cp-coa-cta" href={coaPath ?? "/coas"}>✓ View exact product COA</Link><Link href="/verify-your-vial" className="mt-3 inline-flex text-xs font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4">How to verify the vial and lot <i className="ri-arrow-right-line ml-1" /></Link></> : <Link className="cp-coa-cta" href="/coas">Search the COA library</Link>}
        <p className="cp-pdp-mobile-description">{product.shortDescription}</p>
        <div className="cp-pdp-trust">
          {coa && <><div><i className="ri-checkbox-circle-line" />Third-Party Report</div><div><i className="ri-file-shield-2-line" />Exact Product COA</div>{hasEndotoxinReport && <div><i className="ri-test-tube-line" />Endotoxin Report</div>}</>}
          {FULFILLMENT_TRUST.map((item, i) => <div key={item}><i className={i === 0 ? "ri-map-pin-line" : i === 1 ? "ri-time-line" : i === 2 ? "ri-send-plane-line" : "ri-customer-service-2-line"} />{item}</div>)}
        </div>
        <div className="cp-wholesale"><span><b>Need wholesale research pricing?</b><small>Volume options for qualified laboratories and research organizations.</small></span><Link href="/wholesale">View wholesale options ↗</Link></div>
        <div className="cp-ruo"><b>Research use only.</b> Not for human or veterinary use. Purchasers must be qualified to handle research materials.</div>
        <Link className="cp-lab-support" href="/contact">Ask a Lab Specialist →</Link>
      </div>
    </section>
    {pricesReady && !locked && <div className="cp-mobile-buy"><span><small>{product.name}</small><b>{formatPrice(total)}</b></span><button type="button" onClick={add}>Add to cart</button></div>}
  </>;
}
