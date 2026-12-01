"use client";

import Link from "next/link";
import { FREE_BAC_ENDS_AT, isAuBfSaleLive, isFreeBacLive, isUsDealLive, saleEndsAt } from "@/lib/bf-offer";
import { dealCopy, dealIsOpenEnded } from "@/lib/promo-offer";
import { shortCountdown, useCountdown } from "./useCountdown";

/** Live sale countdown for the announcement bar. Renders nothing when no sale is live. */
export function BfCountdownStrip({ fallback }: { fallback: React.ReactNode }) {
  // Re-read every tick: at the BOGO cutoff the bar moves on to Buy 2 Get 1.
  const sale = useCountdown(saleEndsAt());
  const gift = useCountdown(FREE_BAC_ENDS_AT);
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
