import Link from "next/link";
import { getMarket } from "@/lib/market";
import { BfCountdownStrip } from "@/components/promotion/BfCountdownStrip";
import { isHolidayThemeOn } from "@/lib/holiday";
import { dropsScheduled, getChristmasDrops } from "@/lib/christmas-drops";
import { usPercentLabelLive } from "@/lib/us-price-label";

const SALE_ENDS = new Date("2026-10-27T04:59:59Z");

export async function AnnouncementBar() {
  const market = getMarket();
  const isUS = market.id === "US";
  const saleActive = Date.now() < SALE_ENDS.getTime();

  const shippingText = market.id === "AU"
    ? "Free tracked shipping over $300 AUD | Customer support"
    : market.id === "GB"
    ? "Tracked UK delivery | Customer support"
    : market.id === "EU"
    ? "European delivery | Customer support"
    : "Free priority shipping over $300 | Same-day support";

  const dropsLive = isUS && isHolidayThemeOn() && dropsScheduled(await getChristmasDrops());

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
      <BfCountdownStrip fallback={isHolidayThemeOn()
        ? <span className="xmas-bar-greeting">{isUS && usPercentLabelLive()
            ? <><b>Christmas sale is on: up to 30% off</b>{dropsLive ? <> · <Link href="/#xmas-drop-title">A new daily drop until Dec 10</Link></> : " · Research use only"}</>
            : market.id === "AU"
              ? <><b>Happy holidays from EVLV</b> · {AU_DOMESTIC}</>
              : <><b>Happy holidays from EVLV</b> · Research use only</>}</span>
        : market.id === "AU"
          ? <span><b>{AU_DOMESTIC}</b> · Research use only</span>
          : <span><b>RESEARCH USE ONLY</b> · Not for human or veterinary use</span>} />
      <span>{shippingText}</span>
      {isUS && <span><Link href="/heroes-discount" className="cp-announcement-heroes">Military &amp; Veterans — 25% for life →</Link></span>}
      {market.id === "AU" && <span><b>Research use only</b> · <Link href="/shipping">Shipping policy →</Link></span>}
    </div>
  );
}

// Dec 3 2026 (Nikola): AU visitors should see orders ship domestically, not from overseas.
// First bar slot so it also shows on phones (only the first slot shows there).
const AU_DOMESTIC = "Ships domestically from within Australia";
