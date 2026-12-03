"use client";

import Image from "next/image";
import { useCart } from "@/lib/cart-context";
import { getProductBySlug } from "@/lib/products";
import { getProductImage } from "@/lib/product-images";
import { freeBacEndsAt, FREE_BAC_PACK_LABEL, FREE_BAC_SLUG, freeBacEndLabel, isFreeBacLive, isWelcomeKitLive } from "@/lib/bf-offer";
import { shortCountdown, useCountdown } from "./useCountdown";

/** Today-only free BAC water: one $0 line, priced at $0 by the CRM too. */
export function useFreeBacGift() {
  const { lines, addToCart, removeLine } = useCart();
  const product = getProductBySlug(FREE_BAC_SLUG);
  const live = Boolean(product) && isFreeBacLive();
  const claimed = lines.some((l) => l.product.slug === FREE_BAC_SLUG && l.packLabel === FREE_BAC_PACK_LABEL);
  const hasPaidItem = lines.some((l) => l.product.slug !== FREE_BAC_SLUG && l.unitPrice > 0);
  function claim(openCart = true) {
    if (!product || !live || claimed) return;
    addToCart(product, 1, 0, FREE_BAC_PACK_LABEL, { silent: !openCart });
  }
  function unclaim() {
    if (product) removeLine(product.id, FREE_BAC_PACK_LABEL);
  }
  return { product, live, claimed, hasPaidItem, claim, unclaim };
}

/** Card for the cart drawer / checkout summary. */
export function FreeBacGiftCard() {
  const gift = useFreeBacGift();
  const countdown = useCountdown(freeBacEndsAt());
  if (!gift.live || !gift.product || countdown?.done) return null;
  // AU welcome kit: every order, no clock.
  const kit = isWelcomeKitLive();

  return (
    <div className="mb-4 flex items-center gap-3 rounded-lg border border-[#C6FF3D]/50 bg-[#07090F] p-3 text-white">
      <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md bg-white">
        <Image src={getProductImage(gift.product)} alt="BAC water 10ml" width={90} height={112} sizes="90px" className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C6FF3D]">
          {kit ? "Free welcome kit · every order" : <>Today only{countdown ? ` · ${shortCountdown(countdown)} left` : ""}</>}
        </p>
        <p className="text-sm font-semibold">{gift.claimed ? "Free BAC water added" : "Free BAC water 10ml"}</p>
        <p className="text-[11px] leading-snug text-white/65">
          {gift.claimed
            ? gift.hasPaidItem ? (kit ? "$0 at checkout." : "$0 at checkout. Ends " + freeBacEndLabel() + ".") : "Add any product to keep it free."
            : kit ? "Free with any order, on us." : "Free with any order. Ends " + freeBacEndLabel() + "."}
        </p>
      </div>
      {gift.claimed ? (
        <span className="shrink-0 rounded-md bg-[#C6FF3D] px-3 py-1.5 text-[11px] font-bold text-[#07090F]">FREE</span>
      ) : (
        <button type="button" onClick={() => gift.claim(false)} className="shrink-0 rounded-md bg-[#C6FF3D] px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-[#07090F]">
          Add free
        </button>
      )}
    </div>
  );
}
