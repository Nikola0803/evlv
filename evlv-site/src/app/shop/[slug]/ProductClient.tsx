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
import { KitSalePanel, useKitsInCart } from "@/components/product/KitSalePanel";
import { BogoPanel, bogoTotal } from "@/components/product/BogoPanel";
import { isKitSaleLive, kitSalePercent } from "@/lib/kit-sale";
import { currentDealKind, dealCopy, isMultiBuyLive } from "@/lib/promo-offer";
import { AU_BF_SHOWN_PERCENT } from "@/lib/au-black-friday";

const SITE_MARKET = process.env.NEXT_PUBLIC_SITE_MARKET ?? "US";
const FULFILLMENT_TRUST = SITE_MARKET === "AU"
  ? ["Australian Dispatch", "Order Processing", "Tracked Delivery", "Expert Support"]
  : SITE_MARKET === "GB"
  ? ["UK Dispatch", "Order Processing", "Tracked Delivery", "Expert Support"]
  : SITE_MARKET === "EU"
  ? ["EU Dispatch", "Order Processing", "Tracked Delivery", "Expert Support"]
  : ["U.S. Dispatch", "Same-Day Processing", "Tracked Delivery", "Expert Support"];

export function ProductClient({ product, coa, coaPath, hasEndotoxinReport = false }: { product: Product; coa?: CoaEntry; coaPath?: string; hasEndotoxinReport?: boolean }) {
  const { packIndex, setPackIndex, packs, selected } = usePackSelection(product);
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
  // then Buy 2 Get 1 if that tier is ever switched back on (promo-offer.ts).
  const dealKind = currentDealKind();
  const deal = dealCopy(dealKind);
  const bogoMode = SITE_MARKET === "US" && isMultiBuyLive() && (saleSwitch || dealKind === "b2g1") && vialIndex >= 0 && packIndex === vialIndex;
  const [vials, setVials] = useState(deal.minUnits);
  const kitPrice = kitMode ? (packs[kitIndex].totalPrice ?? packs[kitIndex].unitPrice * 10) : 0;
  const kitsInCart = useKitsInCart();
  const kitPercent = kitMode ? kitSalePercent(kitsInCart + kits) : 0;
  // AU Black Friday: price is already the sale price, compareAtPrice the 40%-off "was".
  const auSale = product.saleRegularPrice != null && product.compareAtPrice != null;
  const locked = (!!product.memberOnly || !!product.restricted) && !authorized;
  const total = kitMode ? kitPrice * kits : selected.unitPrice * selected.qty;
  const add = () => kitMode
    ? addToCart(product, kits * 10, kitPrice / 10, "10 Pack")
    : addToCart(product, selected.qty, selected.unitPrice, selected.label);
  // Headline price follows the sale view: per-kit price at the current tier,
  // or the BOGO price per vial for the selected number of vials.
  const headline = kitMode
    ? { price: kitPrice * (1 - kitPercent / 100), was: kitPercent > 0 ? kitPrice : undefined, note: "per kit" }
    : bogoMode && vials >= deal.minUnits
      ? { price: bogoTotal(selected.unitPrice, vials) / vials, was: selected.unitPrice, note: `per vial with ${deal.tag}` }
      : null;

  return <>
    <section className="cp-pdp">
      <div className="cp-pdp-gallery"><Image src={getProductImage(product)} alt={`${product.name} EVLV research product`} width={1600} height={1600} sizes="(max-width: 1024px) 100vw, 52vw" priority /></div>
      <div className="cp-pdp-summary">
        <small className="cp-pdp-kicker">Premium Research Peptide</small>
        <h1>{product.name}</h1>
        <div className="cp-pdp-price"><div>{headline ? <><strong className="whitespace-nowrap">{formatPrice(headline.price)}</strong><span className="whitespace-nowrap text-sm text-sage">{headline.was !== undefined && <span className="mr-2 line-through text-sage/60">{formatPrice(headline.was)}</span>}{headline.note}</span></> : <><strong>{formatPrice(selected.unitPrice)}</strong>{product.compareAtPrice && selected.qty === 1 && <span className="ml-2 text-sm line-through text-sage/60">{formatPrice(product.compareAtPrice)}</span>}{auSale && selected.qty === 1 && <span className="cp-pdp-sale-chip">&minus;{AU_BF_SHOWN_PERCENT}% Black Friday</span>}</>}</div><span>● In stock · Ready to dispatch</span></div>
        <p className="cp-pdp-description">{product.shortDescription}</p>
        {product.variants && product.variants.length > 1 && <div className="cp-size-row">{product.variants.map(v => <Link key={v.slug} href={`/shop/${v.slug}`} className={v.slug === product.slug ? "active" : ""}>{v.label}</Link>)}</div>}
        {saleSwitch && !locked && (
          <button
            type="button"
            role="switch"
            aria-checked={kitMode}
            aria-label={`Buy as kits instead of ${deal.tag} vials`}
            className="cp-kit-promo mt-4 flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left"
            style={{ background: "#07090F", color: "#fff" }}
            onClick={() => setPackIndex(kitMode ? (vialIndex >= 0 ? vialIndex : 0) : kitIndex)}
          >
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: "#C6FF3D" }}>Black Friday sale</span>
              <span className="block text-sm font-semibold">{kitMode ? "Buying as kits: up to 40% off, 5 kits = wholesale price" : `Buying ${deal.tag}: ${deal.rule.toLowerCase()}`}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-xs font-bold">
              <span style={{ color: kitMode ? "rgba(255,255,255,0.7)" : "#C6FF3D" }}>{deal.kind === "bogo" ? "BOGO" : "3 for 2"}</span>
              <span aria-hidden="true" className="relative inline-block h-6 w-11 rounded-full transition" style={{ background: kitMode ? "#C6FF3D" : "rgba(255,255,255,0.25)" }}>
                <span className="absolute top-0.5 h-5 w-5 rounded-full transition-all" style={{ left: kitMode ? 22 : 2, background: kitMode ? "#07090F" : "#fff" }} />
              </span>
              <span style={{ color: kitMode ? "#C6FF3D" : "rgba(255,255,255,0.7)" }}>Kits</span>
            </span>
          </button>
        )}
        <PackSelector packs={packs} packIndex={packIndex} onSelect={setPackIndex} formatPrice={formatPrice} wholesaleHref={SITE_MARKET === "US" ? "/wholesale" : undefined} />
        {locked ? <Link className="cp-pdp-add" href="/account?tab=verification">Apply for verification</Link> : kitMode ? <KitSalePanel product={product} kitPrice={kitPrice} kits={kits} setKits={setKits} formatPrice={formatPrice} /> : bogoMode ? <BogoPanel product={product} unitPrice={selected.unitPrice} vials={vials} setVials={setVials} formatPrice={formatPrice} /> : <button className="cp-pdp-add" type="button" disabled={!product.inStock} onClick={add}>{product.inStock ? `Add to cart · ${formatPrice(total)}` : "Out of stock"}</button>}
        {!locked && (
          <ul className="cp-buy-trust" aria-label="Why order from EVLV">
            <li><i className="ri-file-shield-2-line" />{coa ? "Exact batch COA" : "Third-party COAs"}</li>
            <li><i className="ri-map-pin-line" />{SITE_MARKET === "AU" ? "Ships within Australia" : SITE_MARKET === "GB" ? "Ships within the UK" : SITE_MARKET === "EU" ? "Ships within Europe" : "Ships from the U.S."}</li>
            <li><i className="ri-send-plane-line" />Tracked delivery</li>
          </ul>
        )}
        <div className="cp-urgency"><i className="ri-time-line" /><span>{SITE_MARKET === "AU" ? <><b>Orders dispatch after payment confirmation.</b> Tracked Australian delivery on eligible catalogue items.</> : SITE_MARKET === "GB" ? <><b>Orders dispatch after payment confirmation.</b> Tracked UK delivery on eligible catalogue items.</> : SITE_MARKET === "EU" ? <><b>Orders dispatch after payment confirmation.</b> Tracked European delivery on eligible catalogue items.</> : <><b>Order before 2 PM ET for same-day processing.</b> Tracked U.S. delivery and free priority shipping over $300.</>}</span></div>
        {coa ? <><Link className="cp-coa-cta" href={coaPath ?? "/coas"}>✓ View exact product COA</Link><Link href="/verify-your-vial" className="mt-3 inline-flex text-xs font-semibold text-sage-deep underline decoration-sage-deep/30 underline-offset-4">How to verify the vial and lot <i className="ri-arrow-right-line ml-1" /></Link></> : <Link className="cp-coa-cta" href="/coas">Search the COA library</Link>}
        <p className="cp-pdp-mobile-description">{product.shortDescription}</p>
        <div className="cp-pdp-trust">
          {coa && <><div><i className="ri-checkbox-circle-line" />Third-Party Report</div><div><i className="ri-file-shield-2-line" />Exact Product COA</div>{hasEndotoxinReport && <div><i className="ri-test-tube-line" />Endotoxin Report</div>}</>}
          {FULFILLMENT_TRUST.map((item, i) => <div key={item}><i className={i === 0 ? "ri-map-pin-line" : i === 1 ? "ri-time-line" : i === 2 ? "ri-send-plane-line" : "ri-customer-service-2-line"} />{item}</div>)}
        </div>
        {SITE_MARKET === "GB" ? (
          <div className="cp-ruo">
            <b>For Research Use Only (RUO).</b> This product is supplied exclusively for in vitro laboratory research. It is not licensed for human or veterinary use, is not a medicine or medicinal product, and must not be administered to humans or animals. By purchasing, you confirm that you are a qualified researcher and will handle the material in accordance with applicable UK legislation and your institution&rsquo;s health and safety requirements. EVLV UK accepts no liability for misuse.
          </div>
        ) : (
          <div className="cp-ruo"><b>Research use only.</b> Not for human or veterinary use. Purchasers must be qualified to handle research materials.</div>
        )}
        <Link className="cp-lab-support" href="/contact">Ask a Lab Specialist →</Link>
      </div>
    </section>
    {!locked && !kitMode && !bogoMode && <div className="cp-mobile-buy"><span><small>{product.name}</small><b>{formatPrice(total)}</b></span><button type="button" onClick={add}>Add to cart</button></div>}
  </>;
}
