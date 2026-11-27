"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AU_BF_ENDS_AT, AU_BF_SHOWN_PERCENT, isAuBlackFridayLive } from "@/lib/au-black-friday";

const SEEN_KEY = "evlv_au_bf_seen";

function remainingParts(now: number) {
  const remaining = Math.max(0, AU_BF_ENDS_AT - now);
  return {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining / 3600000) % 24),
    minutes: Math.floor((remaining / 60000) % 60),
    seconds: Math.floor((remaining / 1000) % 60),
  };
}

/** AU Black Friday popup: the AU version of the US BOGO popup, for the flat
 * 40% sale. Renders nothing outside the AU sale window. */
export function AuBlackFridayPopup() {
  const [now, setNow] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("au_bf_preview") === "1";
    if (!isAuBlackFridayLive()) return;
    let seen = false;
    try { seen = window.sessionStorage.getItem(SEEN_KEY) === "1"; } catch { /* storage blocked */ }
    if (seen && !preview) return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    const open = window.setTimeout(() => { setNow(Date.now()); setShow(true); }, preview ? 0 : 3000);
    return () => { window.clearInterval(tick); window.clearTimeout(open); };
  }, []);

  if (!show || !isAuBlackFridayLive(now || undefined)) return null;
  const dismiss = () => {
    setShow(false);
    try { window.sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* storage blocked */ }
  };
  const countdown = remainingParts(now);

  return (
    <div className="hw-popup-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <aside className="hw-popup" role="dialog" aria-modal="true" aria-label="Black Friday sale">
        <div className="hw-popup-accent-bar" />
        <div className="hw-popup-inner">
          <button className="hw-popup-close" aria-label="Close offer" onClick={dismiss}>×</button>
          <div className="hw-popup-eyebrow">Black Friday to Cyber Monday</div>
          <h3>{AU_BF_SHOWN_PERCENT}% off<br />everything.</h3>
          <p className="hw-popup-copy">Every research product is <b>{AU_BF_SHOWN_PERCENT}% off</b>, already in the price. No code needed. 3, 5 and 10-vial packs save even more.</p>
          <div className="hw-popup-timer-label">Sale ends in</div>
          <div className="hw-countdown" aria-label={`${countdown.days} days ${countdown.hours} hours ${countdown.minutes} minutes remaining`}>
            {Object.entries(countdown).map(([label, value]) => <span key={label}><b>{String(value).padStart(2, "0")}</b><small>{label}</small></span>)}
          </div>
          <Link href="/shop?utm_source=popup&utm_medium=site&utm_campaign=au_blackfriday_2026" className="hw-popup-cta" onClick={dismiss}>
            <span>Shop the Black Friday sale</span>
            <span aria-hidden="true">→</span>
          </Link>
          <p className="hw-popup-fine">No code · No stacking · Ends Tue 1 Dec, 6:59 PM AEDT</p>
        </div>
      </aside>
    </div>
  );
}
