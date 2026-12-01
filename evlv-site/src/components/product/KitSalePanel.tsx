"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import { KIT_SALE_TIERS, kitSalePercent } from "@/lib/kit-sale";

const ACCENT = "#111";
const MAX_KITS = 20;

/** Kits already in the cart (whole 10-vial lines), counted the same way as /kits and checkout. */
export function useKitsInCart() {
  const { lines } = useCart();
  return lines.filter((l) => l.packLabel === "10 Pack" && l.qty % 10 === 0).reduce((sum, l) => sum + l.qty / 10, 0);
}

/**
 * Black Friday kit view on a product page: tier ladder, a kit stepper and an
 * add button that adds whole kits. Shown while the kit sale is live and the
 * 10 Pack is selected. Prices are an estimate; checkout charges the CRM total.
 */
export function KitSalePanel({
  product,
  kitPrice,
  kits,
  setKits,
  formatPrice,
}: {
  product: Product;
  kitPrice: number;
  kits: number;
  setKits: (n: number) => void;
  formatPrice: (n: number) => string;
}) {
  const { addToCart } = useCart();
  const kitsInCart = useKitsInCart();
  const totalKits = kitsInCart + kits;
  const percent = kitSalePercent(totalKits);
  const each = kitPrice * (1 - percent / 100);
  const nextTier = KIT_SALE_TIERS.find((tier) => tier.kits > totalKits);

  return (
    <div className="cp-kit-panel mt-4 rounded-lg border-2 border-black bg-white p-4 text-[#111]">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">
        10-vial kit · Black Friday pricing
      </p>
      <p className="mt-1 text-sm text-[#111]/65">Every kit in your cart is priced by the total number of kits. Mix any products.</p>

      <ol className="mt-3 grid grid-cols-5 gap-1" aria-label="Kit price tiers">
        {KIT_SALE_TIERS.map((tier) => {
          const active = totalKits > 0 && tier.percent === percent;
          return (
            <li
              key={tier.kits}
              className="rounded border px-1 py-2 text-center"
              style={{ borderColor: active ? ACCENT : "#dedede", background: active ? "#111" : "#fff" }}
            >
              <span className={`block text-[9px] font-semibold uppercase tracking-[0.08em] ${active ? "text-white/65" : "text-[#111]/55"}`}>{tier.label}</span>
              <span className={`block text-sm font-bold ${active ? "text-white" : "text-[#111]"}`}>
                {tier.percent ? `-${tier.percent}%` : "Full"}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center rounded-md border border-[#cfcfcf]">
          <button type="button" aria-label="One less kit" onClick={() => setKits(Math.max(1, kits - 1))} disabled={kits <= 1} className="h-10 w-10 text-lg disabled:opacity-30">−</button>
          <span className="w-12 text-center text-sm font-bold" aria-live="polite">{kits} {kits === 1 ? "kit" : "kits"}</span>
          <button type="button" aria-label="One more kit" onClick={() => setKits(Math.min(MAX_KITS, kits + 1))} disabled={kits >= MAX_KITS} className="h-10 w-10 text-lg disabled:opacity-30">+</button>
        </div>
        <div className="text-right">
          <span className="block text-lg font-bold">{formatPrice(each)} <small className="text-xs font-normal text-[#111]/55">per kit</small></span>
          {percent > 0 && <span className="block text-xs text-[#111]/45 line-through">{formatPrice(kitPrice)}</span>}
        </div>
      </div>

      <p className="mt-2 text-xs text-[#111]/60">
        {kitsInCart > 0 ? `${kitsInCart} kit${kitsInCart === 1 ? "" : "s"} already in your cart count too. ` : ""}
        {nextTier ? `Add ${nextTier.kits - totalKits} more for ${nextTier.percent}% off every kit.` : "Lowest kit price unlocked (wholesale price)."}
      </p>

      <button
        type="button"
        onClick={() => addToCart(product, kits * 10, kitPrice / 10, "10 Pack")}
        className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-lg bg-black text-sm font-bold text-white"
      >
        Add {kits} {kits === 1 ? "kit" : "kits"} to cart · {formatPrice(each * kits)}
      </button>
      <Link href="/peptide-kits" className="mt-3 block text-center text-xs font-semibold text-[#111]/65 underline underline-offset-4">
        Mix other kits on the kit sale page
      </Link>
    </div>
  );
}
