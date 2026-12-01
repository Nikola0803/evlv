"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import type { Pack } from "@/components/product/PackSelector";
import { useCart } from "@/lib/cart-context";
import { MIX_SHARED_TIER, mixTotals, mixUnitPrice, nextTier, type MixLine } from "@/lib/mix-pricing";

type Mode = "single" | "pack" | "mix";

/**
 * UK/AU product page buy box. Three plain choices:
 *  - Single vial of this strength
 *  - Pack of this strength (3 / 5 / 10, the store's quantity discount)
 *  - Mix & match strengths (only when the product has more than one strength in stock)
 * Prices are the same ones checkout charges (per-line quantity discount, see mix-pricing.ts).
 */
export function PurchaseOptions({
  product,
  siblings,
  packs,
  formatPrice,
}: {
  product: Product;
  /** Every strength of this product sold in this store, this one included, in display order. */
  siblings: Product[];
  packs: Pack[];
  formatPrice: (n: number) => string;
}) {
  const { addToCart } = useCart();
  const multiPacks = packs.filter((pack) => pack.qty > 1);
  const mixable = siblings.filter((sibling) => sibling.inStock);
  const canMix = mixable.length > 1;
  const [mode, setMode] = useState<Mode>("single");
  const [packQty, setPackQty] = useState(multiPacks[0]?.qty ?? 3);
  const [mix, setMix] = useState<Record<string, number>>({ [product.slug]: 1 });

  const pack = multiPacks.find((p) => p.qty === packQty) ?? multiPacks[0];
  const packTotal = pack ? pack.totalPrice ?? pack.unitPrice * pack.qty : 0;

  const mixLines: MixLine[] = mixable.map((s) => ({ slug: s.slug, price: s.price, qty: mix[s.slug] ?? 0 }));
  const mixSummary = mixTotals(mixLines);
  const hint = MIX_SHARED_TIER ? nextTier(mixSummary.vials) : null;
  const setMixQty = (slug: string, qty: number) => setMix((prev) => ({ ...prev, [slug]: Math.max(0, Math.min(50, qty)) }));

  const selection =
    mode === "pack" && pack
      ? { total: packTotal, label: `Add ${pack.qty} vials`, add: () => addToCart(product, pack.qty, pack.unitPrice, pack.label) }
      : mode === "mix"
        ? {
            total: mixSummary.total,
            label: `Add ${mixSummary.vials} ${mixSummary.vials === 1 ? "vial" : "vials"}`,
            add: () => {
              const chosen = mixable.map((sibling, i) => ({ sibling, line: mixLines[i] })).filter(({ line }) => line.qty > 0);
              // One cart drawer opening for the whole mix: every line but the last is added silently.
              chosen.forEach(({ sibling, line }, i) =>
                addToCart(sibling, line.qty, mixUnitPrice(line, mixSummary.vials), "1 Vial", { silent: i < chosen.length - 1 }),
              );
            },
          }
        : { total: product.price, label: "Add 1 vial", add: () => addToCart(product, 1, product.price, "1 Vial") };

  const disabled = !product.inStock || (mode === "mix" && mixSummary.vials === 0);
  const strengthLabel = (p: Product) => product.variants?.find((v) => v.slug === p.slug)?.label ?? p.name;

  return (
    <section className="cp-buy" aria-label="Purchase options">
      <p className="cp-buy-title">How would you like to buy?</p>
      <div className="cp-buy-options" role="radiogroup" aria-label="Purchase option">
        <Option active={mode === "single"} onSelect={() => setMode("single")} title="Single vial" detail={`One ${strengthLabel(product)} vial`}>
          <strong>{formatPrice(product.price)}</strong>
        </Option>

        {pack && (
          <Option active={mode === "pack"} onSelect={() => setMode("pack")} title="Pack" detail={`Save up to ${Math.max(...multiPacks.map((p) => p.savePercent ?? 0))}% on ${strengthLabel(product)}`}>
            <strong>{formatPrice(multiPacks[multiPacks.length - 1].unitPrice)}<small>/vial</small></strong>
          </Option>
        )}
        {mode === "pack" && pack && (
          <div className="cp-buy-panel">
            <div className="cp-buy-packs">
              {multiPacks.map((p) => {
                const total = p.totalPrice ?? p.unitPrice * p.qty;
                const active = p.qty === packQty;
                return (
                  <button key={p.qty} type="button" aria-pressed={active} className={active ? "active" : ""} onClick={() => setPackQty(p.qty)}>
                    <b>{p.qty} vials</b>
                    {p.savePercent ? <em>Save {p.savePercent}%</em> : <em>&nbsp;</em>}
                    <strong>{formatPrice(total)}</strong>
                    <small>{formatPrice(p.unitPrice)}/vial</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {canMix && (
          <Option active={mode === "mix"} onSelect={() => setMode("mix")} title="Mix strengths" detail={`Choose vials across ${mixable.map(strengthLabel).join(", ")}`}>
            <span className="cp-buy-tag">Build your own</span>
          </Option>
        )}
        {mode === "mix" && canMix && (
          <div className="cp-buy-panel">
            <ul className="cp-buy-mix">
              {mixable.map((sibling, i) => {
                const line = mixLines[i];
                return (
                  <li key={sibling.slug}>
                    <span><b>{strengthLabel(sibling)}</b><small>{formatPrice(mixUnitPrice({ ...line, qty: Math.max(1, line.qty) }, Math.max(1, mixSummary.vials)))}/vial</small></span>
                    <span className="cp-buy-stepper">
                      <button type="button" aria-label={`Remove one ${strengthLabel(sibling)} vial`} disabled={line.qty === 0} onClick={() => setMixQty(sibling.slug, line.qty - 1)}>−</button>
                      <output aria-live="polite">{line.qty}</output>
                      <button type="button" aria-label={`Add one ${strengthLabel(sibling)} vial`} onClick={() => setMixQty(sibling.slug, line.qty + 1)}>+</button>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="cp-buy-note">
              {MIX_SHARED_TIER
                ? hint
                  ? <>Add {hint.missing} more {hint.missing === 1 ? "vial" : "vials"} of any strength to save {hint.percent}%.</>
                  : <>You get our best pack price: {mixSummary.percent}% off every vial.</>
                : <>Pack savings apply per strength: 3+ of one strength save 3%, 5+ save 7%, 10+ save 10%.</>}
              {mixSummary.saved > 0 && <b> You save {formatPrice(mixSummary.saved)}.</b>}
            </p>
          </div>
        )}
      </div>

      <button className="cp-pdp-add" type="button" disabled={disabled} onClick={selection.add}>
        {product.inStock ? `${selection.label} · ${formatPrice(selection.total)}` : "Out of stock"}
      </button>

      {MIX_SHARED_TIER && mode !== "mix" && (
        <p className="cp-buy-foot">Mix any strengths or products in your cart: 3+ vials save 3%, 5+ save 7%, 10+ save 10%.</p>
      )}

      <div className="cp-mobile-buy">
        <span><small>{mode === "mix" ? `${mixSummary.vials} vials mixed` : mode === "pack" && pack ? `${pack.qty} × ${product.name}` : product.name}</small><b>{formatPrice(selection.total)}</b></span>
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
