"use client";

import Link from "next/link";
import { freeBacEndsAt, isAuBfSaleLive, isFreeBacLive, isUsDealLive, isWelcomeKitLive, saleEndsAt } from "@/lib/bf-offer";
import { isAuStockupLive } from "@/lib/au-stockup-offer";
import { auWelcomeOfferLive, AU_WELCOME_PERCENT } from "@/lib/au-welcome-offer";
import { dealCopy, dealIsOpenEnded } from "@/lib/promo-offer";
import { shortCountdown, useCountdown } from "./useCountdown";

/** Live sale countdown for the announcement bar. Renders nothing when no sale is live. */
export function BfCountdownStrip({ fallback }: { fallback: React.ReactNode }) {
  // Re-read every tick: at the BOGO cutoff the bar moves on to Buy 2 Get 1.
  const sale = useCountdown(saleEndsAt());
  const gift = useCountdown(freeBacEndsAt());
  // AU standing offer: no clock, no "today only".
  if (isAuStockupLive()) {
    return (
      <Link href="/shop?utm_source=bar&utm_medium=site&utm_campaign=au_b2g1_welcome_kit" className="bf-strip">
        <b className="bf-strip-long">Buy 2, get 1 free</b>
        <b className="bf-strip-short">Buy 2 get 1 free</b>
        <span className="bf-strip-clock">applied at checkout</span>
        {isWelcomeKitLive() && <span className="bf-strip-gift">+ Free welcome kit</span>}
      </Link>
    );
  }
  // AU welcome offer (Dec 9 2026): prices already cut + extra 10% when you join.
  if (auWelcomeOfferLive()) {
    return (
      <Link href="/register?utm_source=bar&utm_medium=site&utm_campaign=au_welcome_10" className="bf-strip">
        <b className="bf-strip-long">New lower prices: up to 30% off</b>
        <b className="bf-strip-short">Up to 30% off</b>
        <span className="bf-strip-gift">+ extra {AU_WELCOME_PERCENT}% when you join</span>
      </Link>
    );
  }
  const us = isUsDealLive();
  const deal = dealCopy();
  const au = isAuBfSaleLive();
  const openEnded = us && dealIsOpenEnded();
  if (!us && !au) return <>{fallback}</>;
  if (!openEnded && (!sale || sale.done)) return <>{fallback}</>;
  const giftLive = isFreeBacLive() && gift && !gift.done;
  return (
    <Link href={`/shop?utm_source=bar&utm_medium=site&utm_campaign=${us ? deal.utm : "bf_2026"}`} className="bf-strip">
      <b className="bf-strip-long">{us ? `${deal.event}: ${deal.name}` : "Black Friday: 40% off sitewide"}</b>
      <b className="bf-strip-short">{us ? deal.short : "40% off sale"}</b>
      {openEnded ? <span className="bf-strip-clock">applied at checkout</span> : sale && <span className="bf-strip-clock">ends in {shortCountdown(sale)}</span>}
      {giftLive && <span className="bf-strip-gift">+ Free BAC water today only</span>}
    </Link>
  );
}
