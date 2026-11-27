import Link from "next/link";
import { getMarket } from "@/lib/market";
import { AU_BF_SHOWN_PERCENT, isAuBlackFridayLive } from "@/lib/au-black-friday";

const SALE_ENDS = new Date("2026-10-27T04:59:59Z");

export function AnnouncementBar() {
  const market = getMarket();
  const isUS = market.id === "US";
  const saleActive = Date.now() < SALE_ENDS.getTime();

  const shippingText = market.id === "AU"
    ? "Tracked Australian delivery | Customer support"
    : market.id === "GB"
    ? "Tracked UK delivery | Customer support"
    : market.id === "EU"
    ? "European delivery | Customer support"
    : "Free priority shipping over $300 | Same-day support";

  // AU Black Friday to Cyber Monday (no BOGO on AU). Ends with the US sale:
  // Mon Nov 30 11:59 PM PT = Tue Dec 1 6:59 PM AEDT.
  if (isAuBlackFridayLive()) {
    return (
      <div className="cp-announcement">
        <span><b>Black Friday to Cyber Monday · {AU_BF_SHOWN_PERCENT}% off everything</b> · No code needed · Ends Tue 1 Dec, 6:59 PM AEDT</span>
        <span>{shippingText}</span>
      </div>
    );
  }

  if (saleActive) {
    return (
      <div className="cp-announcement">
        <span><b>25% off everything</b> · Code <b>EVLV25</b> · Ends Oct 26</span>
        <span>{shippingText}</span>
        {isUS && <span><Link href="/heroes-discount" className="cp-announcement-heroes">Military &amp; Veterans — 25% for life →</Link></span>}
      </div>
    );
  }

  return (
    <div className="cp-announcement">
      <span><b>RESEARCH USE ONLY</b> · Not for human or veterinary use</span>
      <span>{shippingText}</span>
      {isUS && <span><Link href="/heroes-discount" className="cp-announcement-heroes">Military &amp; Veterans — 25% for life →</Link></span>}
    </div>
  );
}
