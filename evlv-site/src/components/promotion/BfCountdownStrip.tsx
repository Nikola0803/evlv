"use client";

import Link from "next/link";
import { BF_SALE_ENDS_AT, FREE_BAC_ENDS_AT, isAuBfSaleLive, isFreeBacLive, isUsBfSaleLive } from "@/lib/bf-offer";
import { shortCountdown, useCountdown } from "./useCountdown";

/** Live sale countdown for the announcement bar. Renders nothing when no sale is live. */
export function BfCountdownStrip({ fallback }: { fallback: React.ReactNode }) {
  const sale = useCountdown(BF_SALE_ENDS_AT);
  const gift = useCountdown(FREE_BAC_ENDS_AT);
  const us = isUsBfSaleLive();
  const au = isAuBfSaleLive();
  if ((!us && !au) || !sale || sale.done) return <>{fallback}</>;
  const giftLive = isFreeBacLive() && gift && !gift.done;
  return (
    <Link href="/shop?utm_source=bar&utm_medium=site&utm_campaign=bf_2026" className="bf-strip">
      <b className="bf-strip-long">{us ? "Black Friday: Buy 1, Get 1 Free" : "Black Friday: 40% off sitewide"}</b>
      <b className="bf-strip-short">{us ? "BOGO sale" : "40% off sale"}</b>
      <span className="bf-strip-clock">ends in {shortCountdown(sale)}</span>
      {giftLive && <span className="bf-strip-gift">+ Free BAC water today only</span>}
    </Link>
  );
}
