"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import type { Pack } from "@/components/product/PackSelector";
import { useCart } from "@/lib/cart-context";
import { dealCopy, dealFreeUnits, dealTotal, vialsToNextFree, type DealKind } from "@/lib/promo-offer";

type Mode = "single" | "deal" | "mix" | "kit";

/** Cheapest-free total for a mix of vials at different prices (what checkout charges). */
function mixDealTotal(prices: number[], kind: DealKind) {
  const sorted = [...prices].sort((a, b) => a - b);
  const free = dealFreeUnits(sorted.length, kind);
  const full = sorted.reduce((sum, p) => sum + p, 0);
  const freeValue = sorted.slice(0, free).reduce((sum, p) => sum + p, 0);
  return { full, total: full - freeValue, free };
}

/**
 * US product page buy box while a multi-buy deal (Buy 2 Get 1 / BOGO) is live.
 * One stacked list: single vial, deal packs (2+1, 4+2, 6+3, 10+5 for Buy 2 Get 1),
 * mix strengths (cheapest of every 3 free across the cart, same as checkout),
 * and the 10-vial kit (never part of the deal).
 */
export function UsDealOptions({
  product,
  siblings,
  kind,
  kitPack,
  startWithKit = false,
  formatPrice,
}: {
  product: Product;
  siblings: Product[];
  kind: DealKind;
  kitPack?: Pack;
  /** Opened from a ?kit=1 link: start on the 10-vial kit. */
  startWithKit?: boolean;
  formatPrice: (n: number) => string;
}) {
  const { addToCart } = useCart();
  const deal = dealCopy(kind);
  const unit = product.price;
  const tiers = [1, 2, 3, 5].map((m) => deal.minUnits * m);
  const mixable = siblings.filter((s) => s.inStock);
  const canMix = mixable.length > 1;

  const [mode, setMode] = useState<Mode>(startWithKit && kitPack ? "kit" : "deal");
  const [vials, setVials] = useState(deal.minUnits);
  // Starts as the smallest deal: one of the next strength in stock plus the rest
  // of this one (BOGO 1 + 1, Buy 2 Get 1 2 + 1).
  const [mix, setMix] = useState<Record<string, number>>(() => {
    const other = mixable.find((s) => s.slug !== product.slug);
    return { [product.slug]: other ? deal.minUnits - 1 : deal.minUnits, ...(other ? { [other.slug]: 1 } : {}) };
  });

  const label = (p: Product) => product.variants?.find((v) => v.slug === p.slug)?.label ?? p.name;
  const mixPrices = mixable.flatMap((s) => Array.from({ length: mix[s.slug] ?? 0 }, () => s.price));
  const mixSum = mixDealTotal(mixPrices, kind);
  const mixCount = mixPrices.length;
  const toNext = vialsToNextFree(mixCount, kind);
  const setMixQty = (slug: string, qty: number) => setMix((prev) => ({ ...prev, [slug]: Math.max(0, Math.min(60, qty)) }));
  const kitTotal = kitPack ? kitPack.totalPrice ?? kitPack.unitPrice * kitPack.qty : 0;

  const selection =
    mode === "deal"
      ? { total: dealTotal(unit, vials, kind), label: `Add ${vials} vials`, summary: `${vials - dealFreeUnits(vials, kind)} + ${dealFreeUnits(vials, kind)} free`, add: () => addToCart(product, vials, unit, "1 Vial") }
      : mode === "mix"
        ? {
            total: mixSum.total,
            label: `Add ${mixCount} ${mixCount === 1 ? "vial" : "vials"}`,
            summary: `${mixCount} vials mixed`,
            add: () => {
              const chosen = mixable.filter((s) => (mix[s.slug] ?? 0) > 0);
              // One cart drawer opening for the whole mix: all lines but the last are silent.
              chosen.forEach((s, i) => addToCart(s, mix[s.slug], s.price, "1 Vial", { silent: i < chosen.length - 1 }));
            },
          }
        : mode === "kit" && kitPack
          ? { total: kitTotal, label: "Add 10-vial kit", summary: "10-vial kit", add: () => addToCart(product, kitPack.qty, kitPack.unitPrice, kitPack.label) }
          : { total: unit, label: "Add 1 vial", summary: product.name, add: () => addToCart(product, 1, unit, "1 Vial") };

  const disabled = !product.inStock || (mode === "mix" && mixCount === 0);

  return (
    <section className="cp-buy" aria-label={`Purchase options with ${deal.tag}`}>
      <p className="cp-buy-title">How would you like to buy? <span className="cp-buy-deal-pill">{deal.tag} · ends {deal.endShort}</span></p>
      <div className="cp-buy-options" role="radiogroup" aria-label="Purchase option">
        <Option active={mode === "single"} onSelect={() => setMode("single")} title="Single vial" detail={`One ${label(product)} vial`}>
          <strong>{formatPrice(unit)}</strong>
        </Option>

        <Option active={mode === "deal"} onSelect={() => setMode("deal")} title={deal.name} detail={`Cheapest of every ${deal.minUnits} free · ${label(product)}`}>
          <strong>{formatPrice(dealTotal(unit, deal.minUnits, kind) / deal.minUnits)}<small>/vial</small></strong>
        </Option>
        {mode === "deal" && (
          <div className="cp-buy-panel">
            <ul className="cp-buy-tiers">
              {tiers.map((qty) => {
                const free = dealFreeUnits(qty, kind);
                const total = dealTotal(unit, qty, kind);
                const active = qty === vials;
                return (
                  <li key={qty}>
                    <button type="button" aria-pressed={active} className={active ? "active" : ""} onClick={() => setVials(qty)}>
                      <span className="cp-buy-tier-name"><b>{qty - free} + {free} free</b>{qty === deal.minUnits * 3 && <em>Popular</em>}</span>
                      <small>{qty} vials · {formatPrice(total / qty)} each</small>
                      <span className="cp-buy-tier-price"><strong>{formatPrice(total)}</strong><del>{formatPrice(unit * qty)}</del></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {canMix && (
          <Option active={mode === "mix"} onSelect={() => setMode("mix")} title="Mix strengths" detail={`${deal.tag} across ${mixable.map(label).join(", ")}`}>
            <span className="cp-buy-tag">Build your own</span>
          </Option>
        )}
        {mode === "mix" && canMix && (
          <div className="cp-buy-panel">
            <ul className="cp-buy-mix">
              {mixable.map((s) => {
                const qty = mix[s.slug] ?? 0;
                return (
                  <li key={s.slug}>
                    <span><b>{label(s)}</b><small>{formatPrice(s.price)}/vial</small></span>
                    <span className="cp-buy-stepper">
                      <button type="button" aria-label={`Remove one ${label(s)} vial`} disabled={qty === 0} onClick={() => setMixQty(s.slug, qty - 1)}>−</button>
                      <output aria-live="polite">{qty}</output>
                      <button type="button" aria-label={`Add one ${label(s)} vial`} onClick={() => setMixQty(s.slug, qty + 1)}>+</button>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="cp-buy-note">
              {mixSum.free > 0 ? <b>{mixSum.free} {mixSum.free === 1 ? "vial" : "vials"} free, you save {formatPrice(mixSum.full - mixSum.total)}. </b> : null}
              Add {toNext} more {toNext === 1 ? "vial" : "vials"} for {mixSum.free > 0 ? "another" : "one"} free. The cheapest vials are the free ones.
            </p>
          </div>
        )}

        {kitPack && (
          <Option active={mode === "kit"} onSelect={() => setMode("kit")} title="10-vial kit" detail={`Kit pricing, not combined with ${deal.tag}`}>
            <strong>{formatPrice(kitTotal)}</strong>
          </Option>
        )}
      </div>

      <button className="cp-pdp-add" type="button" disabled={disabled} onClick={selection.add}>
        {product.inStock ? `${selection.label} · ${formatPrice(selection.total)}` : "Out of stock"}
      </button>
      <p className="cp-buy-foot">{deal.ruleLong} Applied automatically at checkout. <a href="/wholesale">Wholesale accounts →</a></p>

      <div className="cp-mobile-buy">
        <span><small>{selection.summary}</small><b>{formatPrice(selection.total)}</b></span>
        <button type="button" disabled={disabled} onClick={selection.add}>Add to cart</button>
      </div>
    </section>
  );
}

function Option({ active, onSelect, title, detail, children }: { active: boolean; onSelect: () => void; title: string; detail: string; children: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={active} className={`cp-buy-option${active ? " active" : ""}`} onClick={onSelect}>
      <span aria-hidden="true" className="cp-buy-radio" />
      <span className="cp-buy-option-text"><b>{title}</b><small>{detail}</small></span>
      <span className="cp-buy-option-price">{children}</span>
    </button>
  );
}
