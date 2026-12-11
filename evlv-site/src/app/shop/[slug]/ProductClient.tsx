"use client";

import { AU_SAME_DAY_DETAIL, AU_SAME_DAY_RULE } from "@/lib/au-dispatch";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import type { CoaEntry } from "@/lib/coa-data";
import { PackSelector, usePackSelection } from "@/components/product/PackSelector";
import { VialNudge, VialQtyControl, singleVialUnitPrice } from "@/components/product/VialStepper";
import { getQuantityDiscountPercent } from "@/lib/quantity-pricing";
import { FREE_SHIPPING_THRESHOLD } from "@/components/layout/CartUpsellOffers";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { getStoredUser } from "@/lib/auth";
import { trackEvent } from "@/lib/pixel";
import { trackOmnisendViewedProduct } from "@/lib/omnisend";
import { getProductImage } from "@/lib/product-images";
import { KitSalePanel, useKitsInCart } from "@/components/product/KitSalePanel";
import { BogoPanel, bogoTotal } from "@/components/product/BogoPanel";
import { isKitSaleLive, kitSalePercent } from "@/lib/kit-sale";
import { currentDealKind, dealCopy, isMultiBuyLive } from "@/lib/promo-offer";
import { auDropSkipsDeal } from "@/lib/au-stockup-offer";
import { CardOrCryptoIcons, P2PIcons } from "@/components/ui/PaymentIcons";
import { AU_BF_SHOWN_PERCENT } from "@/lib/au-black-friday";
import { US_LABEL_PERCENT, usLabelWasPrice } from "@/lib/us-price-label";
import { getBrand } from "@/lib/brand";

const SITE_MARKET = process.env.NEXT_PUBLIC_SITE_MARKET ?? "US";
// AU matches the US buy box (Dec 3 2026): − / + on 1 Vial, nudge line, savings
// and free-shipping tags on the tiles. CRM free shipping is over $300 in every
// store's currency (order-engine FREE_SHIPPING_THRESHOLD_CENTS), so A$300 on AU.
const STEPPER_MARKET = SITE_MARKET === "US" || SITE_MARKET === "AU";
export function ProductClient({ product, coa, coaPath, productForm, researchContext, identityContext, analyticalReview }: { product: Product; coa?: CoaEntry; coaPath?: string; productForm: string; researchContext: string; identityContext: string; analyticalReview: string }) {
  const brand = getBrand();
  // Australia sells individual-vial quantities only. 10-vial kits are a US-only offer.
  const { packIndex, setPackIndex, packs, selected } = usePackSelection(product, SITE_MARKET === "AU" && product.inStock, SITE_MARKET !== "AU");
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const [authorized, setAuthorized] = useState(false);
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
  // Black Friday kit view: /kits links here with ?kit=1, which preselects the
  // 10 Pack; while the sale is live (US store) a 10 Pack shows kit tiers and a kit stepper.
  const kitIndex = packs.findIndex((pack) => pack.label === "10 Pack" && pack.qty === 10);
  const [kits, setKits] = useState(1);
  useEffect(() => {
    if (kitIndex >= 0 && new URLSearchParams(window.location.search).get("kit") === "1") {
      // The query string is only readable after hydration on this statically rendered page.
      setPackIndex(kitIndex);
    }
  }, [kitIndex, setPackIndex]);
  const saleSwitch = SITE_MARKET === "US" && isKitSaleLive() && kitIndex >= 0;
  const kitMode = saleSwitch && packIndex === kitIndex;
  const vialIndex = packs.findIndex((pack) => pack.qty === 1);
  // Deal view on single vials: BOGO during Black Friday (with the kit switch),
  // then Buy 2 Get 1 on every US product page after Mon Nov 30 11:59 PM PT.
  const dealKind = currentDealKind();
  const deal = dealCopy(dealKind);
  // Nikola (Dec 1 2026): keep the square pack tiles even when a deal is on;
  // the deal shows as a note under them, not the stacked BOGO list.
  const bogoMode = false;
  // AU: today's drop vial is its own deal, outside Buy 2 Get 1.
  const dropOwnDeal = product.dropPercent != null && product.compareAtPrice != null && auDropSkipsDeal();
  const dealNote = (SITE_MARKET === "US" || SITE_MARKET === "AU") && isMultiBuyLive() && !kitMode && !dropOwnDeal ? deal : null;
  const [vials, setVials] = useState(deal.minUnits);
  const kitPrice = kitMode ? (packs[kitIndex].totalPrice ?? packs[kitIndex].unitPrice * 10) : 0;
  const kitsInCart = useKitsInCart();
  const kitPercent = kitMode ? kitSalePercent(kitsInCart + kits) : 0;
  // AU Black Friday: price is already the sale price, compareAtPrice the 40%-off "was".
  const drop = product.dropPercent != null && product.compareAtPrice != null;
  const auSale = !drop && product.saleRegularPrice != null && product.compareAtPrice != null;
  // US "30% off" label: same charged price, struck-through price only where a
  // real higher former price exists (us-price-label.ts). Single vial only.
  const usWas = (SITE_MARKET === "US" || SITE_MARKET === "AU") && selected.qty === 1 && !product.compareAtPrice ? usLabelWasPrice(product.slug, selected.unitPrice) : undefined;
  const locked = (!!product.memberOnly || !!product.restricted) && !authorized;
  // US "1 Vial": − / + quantity (Dec 2 2026). The CRM prices each line by its
  // quantity (3+ = 3%, 5+ = 7%), so the shown total uses the same ladder.
  const [vialQty, setVialQty] = useState(1);
  useEffect(() => {
    // A strength switch reuses this component, so start each product at 1 vial.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVialQty(1);
  }, [product.slug]);
  // Struck-through single-vial price on the 1 Vial tile (shows on phones, where
  // the headline price row is hidden). Same rule as the headline label.
  const singleWas = (SITE_MARKET === "US" || SITE_MARKET === "AU") && !product.compareAtPrice ? usLabelWasPrice(product.slug, product.price) : undefined;
  const stepperOn = STEPPER_MARKET && selected.qty === 1 && !kitMode && !bogoMode && !locked && product.inStock;
  const lineQty = stepperOn ? vialQty : selected.qty;
  const lineUnit = stepperOn ? singleVialUnitPrice(selected.unitPrice, vialQty) : selected.unitPrice;
  const total = kitMode ? kitPrice * kits : lineUnit * lineQty;
  const add = () => kitMode
    ? addToCart(product, kits * 10, kitPrice / 10, "10 Pack")
    : addToCart(product, lineQty, lineUnit, selected.label);
  // Headline price follows the sale view: per-kit price at the current tier,
  // or the BOGO price per vial for the selected number of vials.
  const headline = kitMode
    ? { price: kitPrice * (1 - kitPercent / 100), was: kitPercent > 0 ? kitPrice : undefined, note: "per kit" }
    : bogoMode && vials >= deal.minUnits
      ? { price: bogoTotal(selected.unitPrice, vials) / vials, was: selected.unitPrice, note: `per vial with ${deal.tag}` }
      : null;

  return <>
    <section className="cp-pdp">
      <div className="cp-pdp-gallery"><Image src={getProductImage(product)} alt={`${product.name} ${brand.name} research product`} width={1600} height={1600} sizes="(max-width: 1024px) 100vw, 52vw" priority /></div>
      <div className="cp-pdp-summary">
        <h1>{product.name}</h1>
        <div className="cp-pdp-price"><div>{headline ? <><div className="cp-pdp-price-main"><strong>{formatPrice(headline.price)}</strong>{headline.was !== undefined && <del>{formatPrice(headline.was)}</del>}</div><span className="cp-pdp-price-note">{headline.note}</span></> : usWas !== undefined ? <div className="cp-pdp-price-main"><strong>{formatPrice(selected.unitPrice)}</strong><del>{formatPrice(usWas)}</del><span className="cp-pdp-sale-chip">{US_LABEL_PERCENT}% OFF</span></div> : <><strong>{formatPrice(selected.unitPrice)}</strong>{product.compareAtPrice && selected.qty === 1 && <span className="ml-2 text-sm line-through text-sage/60">{formatPrice(product.compareAtPrice)}</span>}{auSale && selected.qty === 1 && <span className="cp-pdp-sale-chip">&minus;{AU_BF_SHOWN_PERCENT}% Black Friday</span>}{drop && selected.qty === 1 && <span className="cp-pdp-sale-chip">&minus;{product.dropPercent}% Today&rsquo;s drop</span>}</>}</div><span>● In stock · Ready to dispatch</span></div>
        <p className="cp-pdp-description">{product.shortDescription}</p>
        {product.variants && product.variants.length > 1 && (
          <section className="cp-strength-picker" aria-label="Available strengths">
            <span>Choose strength</span>
            <div className="cp-size-row">
              {product.variants.map((v) => (
                <Link key={v.slug} href={`/shop/${v.slug}`} prefetch scroll={false} className={v.slug === product.slug ? "active" : ""} aria-current={v.slug === product.slug ? "page" : undefined}>
                  {v.label}
                </Link>
              ))}
            </div>
          </section>
        )}
        {!saleSwitch && <PackSelector packs={packs} packIndex={packIndex} onSelect={setPackIndex} formatPrice={formatPrice} wholesaleHref={SITE_MARKET === "US" ? "/wholesale" : undefined} retailPrice={STEPPER_MARKET ? product.price : undefined} freeShippingFrom={STEPPER_MARKET ? FREE_SHIPPING_THRESHOLD : undefined} vialQty={stepperOn ? { control: <VialQtyControl qty={vialQty} setQty={setVialQty} />, qty: vialQty, unitPrice: lineUnit, percent: getQuantityDiscountPercent(vialQty) } : undefined} singleWas={singleWas} />}
        {stepperOn && <VialNudge qty={vialQty} setQty={setVialQty} retailPrice={selected.unitPrice} formatPrice={formatPrice} hasTenPack={kitIndex >= 0} tenPackTotal={kitIndex >= 0 ? (packs[kitIndex].totalPrice ?? packs[kitIndex].unitPrice * 10) : undefined} onTenPack={kitIndex >= 0 ? () => setPackIndex(kitIndex) : undefined} shippingWord={SITE_MARKET === "US" ? "priority shipping" : "shipping"} hasWholesale={SITE_MARKET === "US"} />}
        {locked ? <Link className="cp-pdp-add" href="/account?tab=verification">Apply for verification</Link> : kitMode ? <><KitSalePanel product={product} kitPrice={kitPrice} kits={kits} setKits={setKits} formatPrice={formatPrice} /><button type="button" className="cp-kit-back" onClick={() => { setPackIndex(vialIndex >= 0 ? vialIndex : 0); window.history.replaceState(null, "", `/shop/${product.slug}`); }}>Buying individual vials? See {deal.tag} →</button></> : bogoMode ? <BogoPanel product={product} unitPrice={selected.unitPrice} vials={vials} setVials={setVials} formatPrice={formatPrice} kitHref={kitIndex >= 0 ? `/shop/${product.slug}?kit=1` : undefined} /> : <button className="cp-pdp-add" type="button" disabled={!product.inStock} onClick={add}>{product.inStock ? `Add to cart · ${formatPrice(total)}` : "Out of stock"}</button>}
        {!locked && (
          <div className="cp-pdp-payment-row">
            <i className="ri-lock-line" /><span>Safe checkout</span>
            <CardOrCryptoIcons />
            {SITE_MARKET === "US" && <P2PIcons />}
          </div>
        )}
        {dropOwnDeal && !locked && <p className="cp-pdp-deal-note" role="note"><b>Today&rsquo;s drop</b> · {product.dropPercent}% off until 4 PM AEDT. This drop price is its own deal and doesn&rsquo;t count toward Buy 2 Get 1.</p>}
        {dealNote && !locked && <p className="cp-pdp-deal-note" role="note"><b>{dealNote.name}</b> · {dealNote.ruleLong} Applied automatically at checkout{SITE_MARKET === "AU" ? "." : ", kits excluded."}</p>}
        <ul className="cp-pdp-order-notes" aria-label="Order information">
          <li><i className="ri-time-line" />{SITE_MARKET === "US" ? "Order before 2 PM ET, ships same day (Mon–Fri)" : SITE_MARKET === "AU" ? AU_SAME_DAY_RULE : "Tracked dispatch on eligible orders"}</li>
          <li><i className="ri-truck-line" />{SITE_MARKET === "US" ? (total >= FREE_SHIPPING_THRESHOLD && !locked ? "Free priority shipping on this order" : "Free priority shipping over $300") : SITE_MARKET === "AU" ? (total >= FREE_SHIPPING_THRESHOLD && !locked ? "Free tracked shipping on this order" : "Free tracked shipping over $300 AUD") : "Shipping options shown at checkout"}</li>
          <li><i className="ri-wallet-3-line" />{SITE_MARKET === "US" ? "Pay by card, Apple Pay, Google Pay, Venmo, Zelle, Cash App or crypto" : "Pay by credit or debit card"}</li>
          <li><i className="ri-file-shield-2-line" />{coa?.purity ?? "Lot-specific"} reported purity · <Link href={coaPath ?? "/coas"}>View lab report</Link></li>
        </ul>
        <div className="cp-pdp-inline-accordions" aria-label="Product information">
          <details>
            <summary>Description <span aria-hidden="true">+</span></summary>
            <div className="cp-pdp-long-description">
              <h3>About {product.name}</h3>
              <p>{product.description}</p>
              <p>This EVLV listing identifies a {productForm.toLowerCase()} supplied as {product.name}. The displayed product name, labeled strength, SKU, current inventory status, and documentation path apply to this specific research listing rather than to a broader product family or a different strength.</p>
              <h3>Scientific and research context</h3>
              <p>{researchContext}</p>
              <h3>Identity, strength, and traceability</h3>
              <p>{identityContext}</p>
              <p>{analyticalReview}</p>
              <h3>Laboratory handling and research-use scope</h3>
              <p>For unopened material, follow the product label and your institution&apos;s written material-handling procedures. Listed storage guidance for this product: {product.storage}</p>
              <p><strong>{product.name} is supplied exclusively for in vitro laboratory and analytical research. It is not intended for human or veterinary use, consumption, food use, diagnostic use, or therapeutic use. EVLV does not provide dosing, administration, or personal-use guidance.</strong></p>
            </div>
          </details>
          <details>
            <summary>Research specifications <span aria-hidden="true">+</span></summary>
            <div>
              <dl>
                <div><dt>Product</dt><dd>{product.name}</dd></div>
                <div><dt>SKU</dt><dd>{product.sku}</dd></div>
                <div><dt>Purity</dt><dd>{product.purity || "See current COA"}</dd></div>
                <div><dt>Form</dt><dd>{productForm}</dd></div>
                {product.casNumber && <div><dt>CAS number</dt><dd>{product.casNumber}</dd></div>}
                {product.avgMass && <div><dt>Verified content</dt><dd>{product.avgMass}</dd></div>}
              </dl>
            </div>
          </details>
          <details>
            <summary>Lab testing &amp; documentation <span aria-hidden="true">+</span></summary>
            <div>
              <p>{analyticalReview}</p>
              <p>EVLV publishes product-specific batch documentation when a matching laboratory report is available. Analytical results apply only to the product and identified lot or sample shown on that report.</p>
              <Link href={coaPath ?? "/coas"}>{coa ? `View the exact ${product.name} COA` : "Browse the COA library"} →</Link>
            </div>
          </details>
          <details>
            <summary>Shipping &amp; research-use information <span aria-hidden="true">+</span></summary>
            <div>
              <p>{SITE_MARKET === "AU" ? `${AU_SAME_DAY_DETAIL} Delivery options and charges are confirmed at checkout.` : "Eligible U.S. orders placed before 2 PM ET are processed the same day. Available delivery methods, shipping costs, and eligibility are confirmed at checkout."}</p>
              <p>For unopened material, follow the product label and your institution&apos;s material-handling procedures. Listed storage guidance: {product.storage}</p>
              <p><strong>For in vitro laboratory research use only. Not for human or veterinary use, food use, or any diagnostic or therapeutic application.</strong></p>
              <Link href="/shipping">Read shipping information →</Link><Link href="/contact">Questions about this listing? Contact our team →</Link>
            </div>
          </details>
        </div>
      </div>
    </section>
    {!locked && !kitMode && !bogoMode && <div className="cp-mobile-buy"><span><small>{product.name}</small><b>{formatPrice(total)}</b></span><button type="button" onClick={add}>Add to cart</button></div>}
  </>;
}
