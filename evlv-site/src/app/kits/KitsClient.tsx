"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { getProductImage } from "@/lib/product-images";
import { KIT_SALE_TIERS, isKitSaleLive, kitSalePercent } from "@/lib/kit-sale";
import { KITS_FAQ } from "./kits-content";

export interface KitProduct {
  id: string;
  slug: string;
  name: string;
  image?: string;
  kitPrice: number;
  maxKits: number;
}

const LIME = "#C6FF3D";

export function KitsClient({ kits, products, isUS }: { kits: KitProduct[]; products: Record<string, Product>; isUS: boolean }) {
  const { lines, addToCart } = useCart();
  const { formatPrice: fullPrice } = useCurrency();
  // Short form on this page: the currency code makes card prices wrap on phones.
  const formatPrice = (usd: number) => fullPrice(usd).replace(/\s[A-Z]{3}$/, "").replace(/\.00$/, "");
  const [picked, setPicked] = useState<Record<string, number>>({});
  const live = isKitSaleLive();

  // Kits already in the cart count toward the tier too.
  const kitsInCart = useMemo(
    () => lines.filter((l) => l.packLabel === "10 Pack" && l.qty % 10 === 0).reduce((sum, l) => sum + l.qty / 10, 0),
    [lines],
  );
  const pickedKits = Object.values(picked).reduce((sum, n) => sum + n, 0);
  const totalKits = kitsInCart + pickedKits;
  const percent = live ? kitSalePercent(totalKits) : 0;
  const nextTier = KIT_SALE_TIERS.find((tier) => tier.kits > totalKits);
  const pickedFull = kits.reduce((sum, k) => sum + k.kitPrice * (picked[k.id] ?? 0), 0);
  const pickedSale = pickedFull * (1 - percent / 100);

  function setKits(id: string, n: number, max: number) {
    setPicked((prev) => ({ ...prev, [id]: Math.max(0, Math.min(max, n)) }));
  }

  function addAll() {
    for (const kit of kits) {
      const n = picked[kit.id] ?? 0;
      const product = products[kit.id];
      if (n > 0 && product) addToCart(product, n * 10, kit.kitPrice / 10, "10 Pack");
    }
    setPicked({});
  }

  return (
    <div className="bg-charcoal text-ivory">
      {/* Hero + tier ladder */}
      <section className="mx-auto max-w-[1180px] px-4 pb-10 pt-12 md:px-8 md:pt-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: LIME }}>
          {live ? "Christmas volume pricing · Research peptide kits" : "Research peptide kits · 10 vials each"}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-tight md:text-6xl">
          <span className="block text-2xl text-ivory/80 md:text-3xl">Research peptide kits.</span>
          {live ? (
            <>The more kits, the lower <span style={{ color: LIME }}>every</span> kit.</>
          ) : (
            <>One compound. <span style={{ color: LIME }}>10 vials</span> per kit.</>
          )}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/70 md:text-base">
          Each EVLV peptide kit contains 10 vials of one research compound. Mix compounds across your order: every kit
          is priced from your total number of kits. At 5 kits, you unlock wholesale-level volume pricing without an application.
        </p>

        <ol className="mt-8 grid grid-cols-5 gap-1.5 md:gap-3" aria-label="Kit price tiers">
          {KIT_SALE_TIERS.map((tier) => {
            const active = live && totalKits > 0 && tier.percent === percent;
            return (
              <li
                key={tier.kits}
                className="rounded-md border px-2 py-3 text-center md:px-4 md:py-5"
                style={{
                  borderColor: active ? LIME : "rgba(231,227,218,0.15)",
                  background: active ? "rgba(198,255,61,0.08)" : "rgba(231,227,218,0.03)",
                }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory/60 md:text-xs">{tier.label}</p>
                <p className="mt-1 font-display text-xl font-semibold md:text-4xl" style={{ color: tier.percent ? LIME : undefined }}>
                  {tier.percent ? `-${tier.percent}%` : "Kit price"}
                </p>
                <p className="mt-1 hidden text-[11px] text-ivory/50 md:block">
                  {tier.kits === 5 ? "Wholesale price" : tier.percent ? "off every kit" : "10 vials"}
                </p>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-xs text-ivory/50">
          Volume kit pricing is active through Dec 25. It does not combine with BOGO, codes or member discounts. Larger kit
          orders can take a little longer to ship.
          {isUS ? " Free priority shipping over $300." : ""}
        </p>
        {!live && <p className="mt-3 text-sm font-semibold" style={{ color: LIME }}>Volume kit pricing is not active right now. Kits are at their regular price.</p>}
      </section>

      {/* Product grid */}
      <section className="bg-ivory pb-36 pt-10 text-charcoal md:pt-14">
        <div className="mx-auto max-w-[1180px] px-4 md:px-8">
          <h2 className="font-display text-2xl font-semibold md:text-3xl">Choose your kits</h2>
          <p className="mt-1 text-sm text-soft-gray">Prices update as you add kits. Kits already in your cart count too.</p>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 md:gap-4">
            {kits.map((kit) => {
              const n = picked[kit.id] ?? 0;
              const salePrice = kit.kitPrice * (1 - percent / 100);
              return (
                <article key={kit.id} className="group flex flex-col overflow-hidden rounded-md border-2 border-stone bg-white transition hover:border-charcoal">
                  <Link href={`/shop/${kit.slug}?kit=1`} className="relative block aspect-[1.08/1] border-b border-stone bg-white">
                    <Image
                      src={getProductImage(kit)}
                      alt={kit.name}
                      fill
                      sizes="(max-width: 768px) 45vw, 260px"
                      className="object-contain p-1 transition duration-300 group-hover:scale-[1.02]"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-3 md:p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-soft-gray">10-vial kit</p>
                    <h3 className="mt-1 text-sm font-semibold leading-snug md:text-base"><Link href={`/shop/${kit.slug}?kit=1`}>{kit.name}</Link></h3>
                    <div className="mt-3 flex items-end justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-display text-lg font-semibold md:text-xl">{formatPrice(salePrice)}</span>
                          {percent > 0 && <span className="text-xs text-soft-gray line-through">{formatPrice(kit.kitPrice)}</span>}
                        </div>
                        <p className="mt-0.5 text-[11px] text-soft-gray">{formatPrice(salePrice / 10)} per vial</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-stone pt-3">
                      <span className="text-[11px] font-semibold text-charcoal/70">Quantity</span>
                      <div className="flex items-center border-2 border-charcoal">
                        <button type="button" aria-label={`One less ${kit.name} kit`} onClick={() => setKits(kit.id, n - 1, kit.maxKits)} className="grid h-8 w-8 place-items-center text-lg text-charcoal/70 disabled:opacity-30" disabled={n === 0}>−</button>
                        <span className="grid h-8 w-8 place-items-center border-x border-stone text-sm font-semibold" aria-live="polite">{n}</span>
                        <button type="button" aria-label={`One more ${kit.name} kit`} onClick={() => setKits(kit.id, n + 1, kit.maxKits)} className="grid h-8 w-8 place-items-center bg-charcoal text-lg text-white disabled:opacity-30" disabled={n >= kit.maxKits}>+</button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {/* SEO copy: what a kit is, why it is cheaper, internal links. */}
          <div className="mt-14 grid gap-10 border-t border-stone pt-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
            <div>
              <h2 className="font-display text-2xl font-semibold md:text-3xl">Research peptide kits for labs that order in volume</h2>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/75 md:text-base">
                EVLV research peptide kits contain 10 vials of one research compound, so your lab can stock the compounds it runs
                most in a single order. Every card above shows the kit price and price per vial
                {live ? ", and right now every kit you add lowers the price of all your kits, down to our wholesale price at 5 kits" : ""}.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/75 md:text-base">
                Volume pricing should not mean unverified material. Each peptide kit batch is linked to its certificate of analysis in the{" "}
                <Link href="/coas" className="underline underline-offset-2">COA library</Link>, and you can check the lot
                on any vial with <Link href="/verify-your-vial" className="underline underline-offset-2">Verify Your Vial</Link>.
                Kits ship from the United States with tracking{isUS ? ", with free priority shipping on orders over $300" : ""}.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-charcoal/75">
                <li>· 10 vials of the same compound and labeled amount in every kit</li>
                <li>· Lot-specific COAs and batch codes on every vial</li>
                <li>· Tracked U.S. shipping, see our <Link href="/shipping" className="underline underline-offset-2">shipping policy</Link></li>
                <li>
                  · Want single vials instead? <Link href="/shop" className="underline underline-offset-2">Shop all research peptides</Link>
                  {isUS && (
                    <>
                      {" "}or read about <Link href="/research-peptides-usa" className="underline underline-offset-2">research peptides in the USA</Link>
                    </>
                  )}
                </li>
                {isUS && (
                  <li>
                    · Ordering kits every month for a business? <Link href="/wholesale" className="underline underline-offset-2">Apply for wholesale pricing</Link>
                  </li>
                )}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold md:text-2xl">Peptide kit questions</h2>
              <dl className="mt-4 divide-y divide-stone border-y border-stone">
                {KITS_FAQ.map((item) => (
                  <div key={item.question} className="py-4">
                    <dt className="text-sm font-semibold">{item.question}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-charcoal/70">{item.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-soft-gray">
            All products are strictly for laboratory research use only. Not for human or veterinary use.
          </p>
        </div>
      </section>

      {/* Sticky summary */}
      <div className="fixed inset-x-0 bottom-0 z-[90] border-t border-white/10 bg-charcoal/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 pl-[84px] pr-4 md:px-8">
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {totalKits === 0 ? "No kits yet" : `${totalKits} kit${totalKits === 1 ? "" : "s"}`}
              {percent > 0 && <span style={{ color: LIME }}> · {percent}% off every kit</span>}
            </p>
            <p className="text-xs text-ivory/60">
              {live && nextTier
                ? `Add ${nextTier.kits - totalKits} more for ${nextTier.percent}% off every kit`
                : live && totalKits >= 5
                  ? "Lowest kit price unlocked"
                  : ""}
              {pickedKits > 0 && (
                <> · Selected: {percent > 0 && <span className="line-through">{formatPrice(pickedFull)}</span>} {formatPrice(pickedSale)}</>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={addAll}
            disabled={pickedKits === 0}
            className="w-full rounded-md px-5 py-3 text-sm font-semibold text-charcoal transition disabled:opacity-40 md:w-auto"
            style={{ background: LIME }}
          >
            {pickedKits === 0 ? "Pick kits above" : `Add ${pickedKits} kit${pickedKits === 1 ? "" : "s"} to cart`}
          </button>
        </div>
      </div>
    </div>
  );
}
