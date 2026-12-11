"use client";

import { useState, type ReactNode } from "react";
import { Product } from "@/lib/types";
import { getQuantityUnitPrice, QUANTITY_DISCOUNT_TIERS } from "@/lib/quantity-pricing";

export interface Pack {
  label: string;
  qty: number;
  unitPrice: number;
  totalPrice?: number;
  savePercent?: number;
}

/** EVLV's store-wide quantity ladder. Keep this aligned with the normalized
 * bulk option returned by the catalog so product pages and checkout agree. */
function buildPacks(product: Product): Pack[] {
  if (product.availablePackQuantities?.length) {
    return product.availablePackQuantities.map((qty) => {
      if (qty === 1) return { label: "1 Vial", qty: 1, unitPrice: product.price };
      if (qty === 10 && product.bulkOption) {
        return {
          label: "10 Pack",
          qty: 10,
          unitPrice: product.bulkOption.price / 10,
          totalPrice: product.bulkOption.price,
          savePercent: product.bulkOption.savePercent,
        };
      }
      // A source that supplied only a 10-pack total has no separate retail
      // discount to infer. Keep 1/3/5/10 at the same per-vial amount so a
      // smaller pack can never appear cheaper per vial than the verified kit.
      const derivedFromKitOnly = product.fixedBulkPricing && product.bulkOption?.savePercent === 0;
      const savePercent = derivedFromKitOnly
        ? 0
        : QUANTITY_DISCOUNT_TIERS.find((tier) => tier.qty === qty)?.savePercent;
      const unitPrice = derivedFromKitOnly ? product.price : getQuantityUnitPrice(product.price, qty);
      return {
        label: `${qty} Pack`,
        qty,
        unitPrice,
        totalPrice: unitPrice * qty,
        savePercent,
      };
    });
  }
  if (!product.bulkOption) return [{ label: "1 Vial", qty: 1, unitPrice: product.price }];

  if (product.fixedBulkPricing) {
    return [
      { label: "1 Vial", qty: 1, unitPrice: product.price },
      {
        label: "10 Pack",
        qty: product.bulkOption.qty,
        unitPrice: product.bulkOption.price / product.bulkOption.qty,
        totalPrice: product.bulkOption.price,
        savePercent: product.bulkOption.savePercent,
      },
    ];
  }

  return QUANTITY_DISCOUNT_TIERS.map(({ qty, savePercent }) => {
    if (qty === 1) return { label: "1 Vial", qty: 1, unitPrice: product.price };
    const unitPrice = getQuantityUnitPrice(product.price, qty);
    return { label: `${qty} Pack`, qty, unitPrice, totalPrice: unitPrice * qty, savePercent };
  });
}

/**
 * stepperLadder: the 1 Vial tile has the − / + stepper (US, and AU since Dec 3
 * 2026), which already reaches the 3 and 5 vial savings, so the 3 / 5 Pack
 * tiles are left out and the box shows 1 Vial | 10 Pack like the US site.
 * Prices are unchanged: the CRM prices each line by its quantity either way.
 */
export function usePackSelection(product: Product, stepperLadder = false, allowTenPack = true) {
  const all = buildPacks(product);
  const eligible = allowTenPack ? all : all.filter((p) => p.qty < 10);
  const packs = stepperLadder && eligible.some((p) => p.qty === 1) && eligible.some((p) => p.qty >= 10) ? eligible.filter((p) => p.qty === 1 || p.qty >= 10) : eligible;
  const [packIndex, setPackIndex] = useState(0);
  return { packIndex, setPackIndex, packs, selected: packs[packIndex] };
}

export function PackSelector({
  packs,
  packIndex,
  onSelect,
  formatPrice,
  wholesaleHref,
  retailPrice,
  freeShippingFrom,
  vialQty,
  singleWas,
}: {
  packs: Pack[];
  packIndex: number;
  onSelect: (i: number) => void;
  formatPrice: (n: number) => string;
  /** When set, a third "Buying wholesale?" tile is shown next to the packs. */
  wholesaleHref?: string;
  /** Single-vial price: when set, multi-vial tiles also show the dollar saving. */
  retailPrice?: number;
  /** Free shipping threshold: when set, tiles at or above it say so. */
  freeShippingFrom?: number;
  /** US + AU: − / + shown inside the "1 Vial" tile while it is selected. */
  vialQty?: { control: ReactNode; qty: number; unitPrice: number; percent: number };
  /** Real former single-vial price (us-price-label.ts): struck through on the 1 Vial tile. */
  singleWas?: number;
}) {
  if (packs.length < 2 && !wholesaleHref) return null;

  const tileCount = packs.length + (wholesaleHref ? 1 : 0);
  // Up to three tiles share one row at equal width (1 Vial | 10 Pack | Wholesale).
  // Longer ladders keep four columns and the wholesale tile spans its own row.
  const columns = tileCount <= 3 ? tileCount : 4;
  const wholesaleFullRow = wholesaleHref && tileCount > 3;

  return (
    <div className="cp-pack-selector">
      <label>Purchase option <span>{wholesaleHref ? "Single vial, 10-pack, or wholesale" : packs.some((p) => p.qty === 10) ? "Single vial or 10-pack" : "Single vial or pack"}</span></label>
      <div
        className={`cp-pack-grid${tileCount <= 3 ? " cp-pack-grid-large" : ""}`}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {packs.map((pack, i) => {
          const active = packIndex === i;
          const multi = pack.qty > 1;
          const total = pack.totalPrice ?? pack.unitPrice * pack.qty;
          const saveAmount = retailPrice && multi ? Math.round((retailPrice * pack.qty - total) * 100) / 100 : 0;
          const shipsFree = freeShippingFrom !== undefined && multi && total >= freeShippingFrom;
          if (active && !multi && vialQty) {
            // Already selected, so it is a plain box (a button can't hold the − / + buttons).
            return (
              <div key={pack.label} className="cp-pack-option active cp-pack-vial-qty">
                <div className="cp-pack-heading">
                  <span>1 Vial</span>
                  <i aria-hidden="true" className="ri-checkbox-circle-fill" />
                </div>
                {vialQty.control}
                <span className="cp-pack-price">
                  {singleWas !== undefined && <s className="cp-pack-was">{formatPrice(singleWas)}</s>}
                  {formatPrice(vialQty.unitPrice)}
                  <small>/vial</small>
                  <em className="cp-pack-unit">
                    {vialQty.qty > 1 ? `${vialQty.qty} vials${vialQty.percent ? ` · ${vialQty.percent}% off` : ""}` : "Single vial"}
                  </em>
                </span>
              </div>
            );
          }
          return (
            <button
              key={pack.label}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(i)}
              className={`cp-pack-option${active ? " active" : ""}`}
            >
              <div className="cp-pack-heading">
                <span>{pack.label}</span>
                <i aria-hidden="true" className={active ? "ri-checkbox-circle-fill" : "ri-checkbox-blank-circle-line"} />
              </div>
              {pack.savePercent ? (
                <span className="cp-pack-saving">Save {pack.savePercent}%{saveAmount >= 1 ? ` · ${formatPrice(saveAmount)}` : ""}</span>
              ) : (
                <span className="cp-pack-saving">{multi ? `${pack.qty} vials` : "Single vial"}</span>
              )}
              {multi ? (
                <span className="cp-pack-price">
                  {formatPrice(total)}
                  <small>total</small>
                  <em className="cp-pack-unit">{formatPrice(pack.unitPrice)}/vial</em>
                  {shipsFree && <em className="cp-pack-ship"><i aria-hidden="true" className="ri-truck-line" /> Free shipping</em>}
                </span>
              ) : (
                <span className="cp-pack-price">
                  {singleWas !== undefined && <s className="cp-pack-was">{formatPrice(singleWas)}</s>}
                  {formatPrice(pack.unitPrice)}
                  <small>/vial</small>
                </span>
              )}
            </button>
          );
        })}
        {wholesaleHref && (
          <a
            href={wholesaleHref}
            className="cp-pack-option cp-pack-wholesale"
            style={wholesaleFullRow ? { gridColumn: "1 / -1" } : undefined}
          >
            <div className="cp-pack-heading">
              <span>Wholesale</span>
              <i aria-hidden="true" className="ri-store-2-line" />
            </div>
            <span className="cp-pack-saving">10+ vials or approved accounts</span>
            <span className="cp-pack-price">
              Click here <i aria-hidden="true" className="ri-arrow-right-line" />
              <em className="cp-pack-unit">Approved accounts only</em>
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
