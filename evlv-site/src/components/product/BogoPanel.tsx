"use client";

import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import { currentDealKind, dealCopy, dealFreeUnits, dealTotal, vialsToNextFree, type DealKind } from "@/lib/promo-offer";

const LIME = "#C6FF3D";
const MAX_VIALS = 20;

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
}: {
  product: Product;
  unitPrice: number;
  vials: number;
  setVials: (n: number) => void;
  formatPrice: (n: number) => string;
}) {
  const { addToCart } = useCart();
  const kind = currentDealKind() ?? "bogo";
  const deal = dealCopy(kind);
  const free = dealFreeUnits(vials, kind);
  const total = bogoTotal(unitPrice, vials, kind);
  const toNext = vialsToNextFree(vials, kind);

  return (
    <div className="cp-kit-panel mt-4 rounded-lg border p-4" style={{ borderColor: "#0b2f2c", background: "#07090F", color: "#fff" }}>
      <p className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: LIME }}>
        {deal.event} {deal.tag} · ends {deal.endShort}
      </p>
      <p className="mt-1 text-sm text-white/75">{deal.rule} {deal.ruleLong} No code needed.</p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center rounded-md border border-white/25">
          <button type="button" aria-label="One less vial" onClick={() => setVials(Math.max(1, vials - 1))} disabled={vials <= 1} className="h-10 w-10 text-lg disabled:opacity-30">−</button>
          <span className="w-14 text-center text-sm font-bold" aria-live="polite">{vials} {vials === 1 ? "vial" : "vials"}</span>
          <button type="button" aria-label="One more vial" onClick={() => setVials(Math.min(MAX_VIALS, vials + 1))} disabled={vials >= MAX_VIALS} className="h-10 w-10 text-lg disabled:opacity-30">+</button>
        </div>
        <div className="text-right">
          <span className="block text-lg font-bold">{formatPrice(total)}</span>
          {free > 0 && <span className="block text-xs text-white/50"><span className="line-through">{formatPrice(unitPrice * vials)}</span> · {free} free</span>}
        </div>
      </div>

      <p className="mt-2 text-xs text-white/60">
        {kind === "bogo"
          ? (vials % 2 === 1 ? "Add 1 more vial (any product) and the cheaper one is free." : `${free} ${free === 1 ? "vial" : "vials"} free with BOGO.`)
          : (free === 0
            ? `Add ${toNext} more ${toNext === 1 ? "vial" : "vials"} (any product) and the cheapest one is free.`
            : `${free} ${free === 1 ? "vial" : "vials"} free. Add ${toNext} more for another free vial.`)}
      </p>

      <button
        type="button"
        disabled={!product.inStock}
        onClick={() => addToCart(product, vials, unitPrice, "1 Vial")}
        className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-lg text-sm font-bold text-[#07090F] disabled:opacity-40"
        style={{ background: LIME }}
      >
        {product.inStock ? `Add ${vials} ${vials === 1 ? "vial" : "vials"} to cart · ${formatPrice(total)}` : "Out of stock"}
      </button>
    </div>
  );
}
