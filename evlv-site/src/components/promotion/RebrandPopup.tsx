"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { currentDealKind, dealCopy, dealEndsAt, isMultiBuyLive } from "@/lib/promo-offer";
import { getMarketId } from "@/lib/market";
import { shortCountdown, useCountdown } from "./useCountdown";

const HIDDEN_ROUTES = ["/checkout", "/order-success", "/payment", "/login", "/register", "/account", "/card", "/wholesale"];
const SEEN_KEY = "evlv_rebrand_popup_seen_v2_b2g1";

export function RebrandPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Offer box follows the live deal: Buy 2 Get 1 from Dec 1 (promo-offer.ts).
  const kind = currentDealKind() ?? "b2g1";
  const deal = dealCopy(kind);
  const countdown = useCountdown(dealEndsAt(kind));
  const endDay = kind === "b2g1" ? "December 6" : "November 30";

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("rebrand_popup") === "1";
    if (!preview && (getMarketId() !== "US" || !isMultiBuyLive() || HIDDEN_ROUTES.some((route) => pathname.startsWith(route)))) return;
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
        <div className="evrb-packaging" aria-label="Previous EVLV vial packaging transitioning to new EVLV black-label vial packaging">
          <figure className="evrb-vial evrb-vial-before">
            <Image src="/images/products/bpc-157-10mg-v2.png" alt="Previous EVLV vial packaging" width={180} height={180} priority />
            <figcaption>Before</figcaption>
          </figure>
          <span className="evrb-transition" aria-hidden="true">→</span>
          <figure className="evrb-vial evrb-vial-now">
            <Image src="/images/certified/vials/bpc-157-10mg.webp" alt="New EVLV black-label vial packaging" width={180} height={180} priority />
            <figcaption>Now</figcaption>
          </figure>
        </div>
        <p className="evrb-kicker">The EVLV rebrand · now live</p>
        <h2 id="evrb-title">A new look.<br /><em>Same standard.</em></h2>
        <p className="evrb-copy">New black-label packaging. The same research-first standards, third-party testing, and lot-level documentation.</p>
        <div className="evrb-offer">
          <span>{deal.event} · through {endDay}</span>
          <strong>{kind === "b2g1" ? "Buy 2, get 1 free" : "Buy one, get one free"}</strong>
          <small>{countdown && !countdown.done ? `${deal.tag} ends in ${shortCountdown(countdown)} · ${endDay}` : `${deal.tag} ends ${endDay}`}</small>
        </div>
        <Link href={`/shop?utm_source=popup&utm_medium=site&utm_campaign=${deal.utm}`} className="evrb-cta" onClick={close}>Shop {deal.tag} · ends {deal.endShort} <span>→</span></Link>
        <button type="button" className="evrb-dismiss" onClick={close}>Continue to EVLV</button>
      </section>
    </div>
  );
}
