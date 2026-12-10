"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BOGO_ENDS_AT, dealIsOpenEnded, isBogoLive } from "@/lib/promo-offer";
import { getMarketId } from "@/lib/market";
import { shortCountdown, useCountdown } from "./useCountdown";

const HIDDEN_ROUTES = ["/checkout", "/order-success", "/payment", "/login", "/register", "/account", "/card", "/wholesale"];
const SEEN_KEY = "evlv_rebrand_popup_seen_v1";

export function RebrandPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const countdown = useCountdown(BOGO_ENDS_AT);

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("rebrand_popup") === "1";
    if (!preview && (getMarketId() !== "US" || !isBogoLive() || dealIsOpenEnded() || HIDDEN_ROUTES.some((route) => pathname.startsWith(route)))) return;
    try { if (!preview && sessionStorage.getItem(SEEN_KEY) === "1") return; } catch { /* storage unavailable */ }

    let timer = 0;
    const showWhenGateCloses = () => {
      if (document.querySelector(".cp-ruo-gate, .cp-ruo-gate-auth-overlay, .cp-access-shell")) {
        timer = window.setTimeout(showWhenGateCloses, 800);
        return;
      }
      setOpen(true);
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* storage unavailable */ }
    };
    timer = window.setTimeout(showWhenGateCloses, preview ? 0 : 2400);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  if (!open || (!countdown || countdown.done) && new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("rebrand_popup") !== "1") return null;
  const close = () => setOpen(false);

  return (
    <div className="evrb-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section className="evrb-modal" role="dialog" aria-modal="true" aria-labelledby="evrb-title">
        <button type="button" className="evrb-close" onClick={close} aria-label="Close announcement">×</button>
        <div className="evrb-packaging" aria-label="EVLV research vial">
          <figure className="evrb-vial evrb-vial-now">
            <Image src="/images/certified/vials/bpc-157-10mg.webp" alt="EVLV research vial" width={180} height={180} priority />
          </figure>
        </div>
        <p className="evrb-kicker">Welcome · the EVLV event</p>
        <h2 id="evrb-title">Research rewards.<br /><em>Built in.</em></h2>
        <p className="evrb-copy">Current event pricing is applied automatically. No code, no clutter — just more value as your order grows.</p>
        <div className="evrb-offer">
          <span>Reward ladder</span>
          <div className="evrb-rewards">
            <p><b>Free shipping</b><small>on orders of $300+</small></p>
            <p><b>Choose a free vial</b><small>on orders of $500+</small></p>
          </div>
          <small>{countdown && !countdown.done ? `Current event ends in ${shortCountdown(countdown)}` : "Applied automatically at checkout"}</small>
        </div>
        <Link href="/shop?utm_source=popup&utm_medium=site&utm_campaign=evlv_rewards_2026" className="evrb-cta" onClick={close}>Shop the event <span>→</span></Link>
        <p className="evrb-fine">Research use only. Reward eligibility is confirmed at checkout.</p>
        <button type="button" className="evrb-dismiss" onClick={close}>No thanks</button>
      </section>
    </div>
  );
}
