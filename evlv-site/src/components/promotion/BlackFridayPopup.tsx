"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import {
  BF_POPUP_IMAGE, FREE_BAC_ENDS_AT, type BfPopupMode,
  freeBacEndLabel, isAuBfSaleLive, isUsDealLive, saleEndLabel, saleEndsAt,
} from "@/lib/bf-offer";
import { currentDealKind, dealCopy, dealIsOpenEnded } from "@/lib/promo-offer";
import { isKitSaleLive } from "@/lib/kit-sale";
import { getMarketId } from "@/lib/market";
import { pad, shortCountdown, useCountdown } from "./useCountdown";
import { useFreeBacGift } from "./FreeBacGift";

// Per deal, so a shopper who saw the BOGO popup still sees the Buy 2 Get 1 one.
const seenKey = () => `evlv_bf_popup_seen_v1${currentDealKind() === "b2g1" ? "_b2g1" : ""}`;
const SHOW_DELAY_MS = 3500;
const HIDDEN_ROUTES = ["/checkout", "/order-success", "/payment", "/login", "/register", "/account", "/card", "/wholesale"];

function pickMode(pathname: string, search: URLSearchParams, hasKitInCart: boolean): BfPopupMode | null {
  if (getMarketId() === "AU") return isAuBfSaleLive() ? "au40" : null;
  if (!isUsDealLive()) return null;
  // CRM switch deals (no end date) show in the bar, cards and product page only.
  if (dealIsOpenEnded()) return null;
  const kitVisit = pathname.startsWith("/peptide-kits") || pathname.startsWith("/kits") || search.get("kit") === "1"
    || (search.get("utm_campaign") ?? "").toLowerCase().includes("kit") || hasKitInCart;
  if (kitVisit && isKitSaleLive()) return "kits";
  // BOGO until Mon Nov 30 11:59 PM PT, then Buy 2 Get 1 by itself.
  return currentDealKind() ?? null;
}

/** "Ends tonight" / "Ends Monday" in the market's own time zone. */
function endsPill(endsAt: number): string {
  const tz = getMarketId() === "AU" ? "Australia/Sydney" : "America/Los_Angeles";
  const day = (t: number) => new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).format(t);
  if (day(Date.now()) === day(endsAt)) return "Ends tonight";
  if (day(Date.now() + 86_400_000) === day(endsAt)) return "Ends tomorrow";
  return `Ends ${new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "long" }).format(endsAt)}`;
}

// Phone card (Nikola's Nov 27 reference): image on top, short headline, checks.
const MOBILE: Record<BfPopupMode, { badge: string; head: string; accent: string; checks: string[] }> = {
  bogo: { badge: "+1 FREE", head: "Buy one, get one", accent: "free.", checks: ["On single vials, no code needed", "2 + 2 free, 3 + 3 free, no pair limit", "Free priority shipping over $300"] },
  b2g1: { badge: "3 FOR 2", head: "Buy 2, get 1", accent: "free.", checks: ["On single vials, mix and match", "The cheapest of every 3 is free, no limit", "Free priority shipping over $300"] },
  kits: { badge: "UP TO 40% OFF", head: "Kits down to", accent: "wholesale.", checks: ["2 kits 10% off, 3 kits 20% off", "5+ kits 40% off every kit", "Mix any products, no code needed"] },
  au40: { badge: "40% OFF", head: "40% off", accent: "sitewide.", checks: ["Every product, no code needed", "Quantity savings still apply", "Tracked Australian delivery"] },
};

const COPY: Record<BfPopupMode, {
  lead: string; big: string; title: string; cta: string; href: string;
  rows: [string, string][]; terms: string;
}> = {
  bogo: {
    lead: "Buy 1, get 1", big: "FREE", title: "Stock up before the sale ends.",
    cta: "Stock up now", href: "/shop?utm_source=popup&utm_medium=site&utm_campaign=bf_bogo_2026",
    rows: [["Stock up", "2 + 2 free, 3 + 3 free"], ["Over $300", "Free priority shipping"], ["No code", "Cheaper item free, automatically"]],
    terms: "Single vials. Applied automatically, no code. No stacking.",
  },
  b2g1: {
    lead: "Buy 2, get 1", big: "FREE", title: "Stock up once, from one batch.",
    cta: "Shop the bundle", href: "/shop?utm_source=popup&utm_medium=site&utm_campaign=b2g1_stockup_2026",
    rows: [["Buy 2", "Get the 3rd free, 33% off"], ["Over $300", "Free priority shipping"], ["No code", "Cheapest of every 3 free, automatically"]],
    terms: "Single vials. Mix any products. Applied automatically, no code. No stacking. Kits not included.",
  },
  kits: {
    lead: "Kits up to", big: "40% OFF", title: "The more kits, the lower every kit.",
    cta: "Shop kits", href: "/peptide-kits?utm_source=popup&utm_medium=site&utm_campaign=bf_kits_2026",
    rows: [["2 kits", "10% off every kit"], ["3 kits", "20% off every kit"], ["5+ kits", "40% off, wholesale price"]],
    terms: "Counted on all kits in your cart, mix any products. Kits don't take BOGO or codes.",
  },
  au40: {
    lead: "Sitewide", big: "40% OFF", title: "Stock up before the sale ends.",
    cta: "Stock up now", href: "/shop?utm_source=popup&utm_medium=site&utm_campaign=bf_au40_2026",
    rows: [["Sitewide", "40% off every product"], ["Buy 3+", "Quantity savings still apply"], ["No code", "Applied automatically"]],
    terms: "Applied automatically, no code. No other codes during the sale.",
  },
};

export function BlackFridayPopup() {
  const pathname = usePathname();
  const router = useRouter();
  const { lines } = useCart();
  const gift = useFreeBacGift();
  const [mode, setMode] = useState<BfPopupMode | null>(null);
  const [open, setOpen] = useState(false);
  const [takeGift, setTakeGift] = useState(true);
  const sale = useCountdown(saleEndsAt());
  const giftClock = useCountdown(FREE_BAC_ENDS_AT);
  const hasKitInCart = lines.some((l) => l.packLabel === "10 Pack");

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const preview = search.get("bf_popup") as BfPopupMode | null;
    if (preview && preview in COPY) {
      const t = window.setTimeout(() => { setMode(preview); setOpen(true); }, 0);
      return () => window.clearTimeout(t);
    }
    if (HIDDEN_ROUTES.some((r) => pathname.startsWith(r))) return;
    try { if (sessionStorage.getItem(seenKey()) === "1") return; } catch { /* storage blocked */ }
    const next = pickMode(pathname, search, hasKitInCart);
    if (!next) return;
    // Wait for the research-use gate to be accepted before showing.
    let timer = 0;
    const tryShow = () => {
      if (document.querySelector(".cp-ruo-gate, .cp-ruo-gate-auth-overlay, .cp-access-shell")) {
        timer = window.setTimeout(tryShow, 1500);
        return;
      }
      setMode(next);
      setOpen(true);
      try { sessionStorage.setItem(seenKey(), "1"); } catch { /* ignore */ }
    };
    timer = window.setTimeout(tryShow, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, hasKitInCart]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || !mode || !sale || sale.done) return null;
  const copy = COPY[mode];
  const event = mode === "b2g1" ? dealCopy("b2g1").event : "Black Friday";
  const giftLive = gift.live && giftClock !== null && !giftClock.done;
  const close = () => setOpen(false);
  const go = () => {
    if (giftLive && takeGift) gift.claim(false);
    close();
    router.push(copy.href);
  };
  const units: [string, number][] = sale.days > 0
    ? [["Days", sale.days], ["Hours", sale.hours], ["Mins", sale.minutes], ["Secs", sale.seconds]]
    : [["Hours", sale.hours], ["Mins", sale.minutes], ["Secs", sale.seconds]];

  const m = MOBILE[mode];
  const giftCheck = giftLive && (
    gift.claimed
      ? <li className="bfm-gift">Free BAC water added to your cart</li>
      : <li className="bfm-gift"><label><input type="checkbox" checked={takeGift} onChange={(e) => setTakeGift(e.target.checked)} /> Free BAC water today only, ends in {shortCountdown(giftClock)}</label></li>
  );

  return (
    <div className="bfp-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <section className="bfm" role="dialog" aria-modal="true" aria-labelledby="bfm-title">
        <div className="bfm-img" style={{ backgroundImage: `url('${BF_POPUP_IMAGE}')` }}>
          <span className="bfm-badge">{m.badge}</span>
          <button type="button" className="bfm-close" onClick={close} aria-label="Close offer"><span aria-hidden="true">×</span></button>
        </div>
        <p className="bfm-eyebrow">{event} · {endsPill(saleEndsAt())}</p>
        <h2 id="bfm-title">{m.head} <em>{m.accent}</em></h2>
        <ul className="bfm-checks">
          <li>{m.checks[0]}</li>
          {giftCheck}
          {m.checks.slice(1).map((c) => <li key={c}>{c}</li>)}
        </ul>
        <div className="bfm-clock" aria-label={`Sale ends in ${shortCountdown(sale)}`}>
          <span>Sale ends in</span>
          <span>{sale.days > 0 && <><b>{sale.days}</b><small>d</small></>}<b>{pad(sale.hours)}</b><small>hrs</small><b>{pad(sale.minutes)}</b><small>min</small><b>{pad(sale.seconds)}</b><small>sec</small></span>
        </div>
        <button type="button" className="bfm-cta" onClick={go}>{mode === "kits" ? "Shop the kit deal" : "Shop the deal"}</button>
        <p className="bfm-fine">Ends {saleEndLabel()}. Questions? <Link href="/contact">Contact support</Link></p>
        <button type="button" className="bfp-dismiss bfm-dismiss" onClick={close}>No thanks</button>
      </section>
      <section className="bfp" role="dialog" aria-modal="true" aria-labelledby="bfp-title">
        <button type="button" className="bfp-close" onClick={close} aria-label="Close offer"><span aria-hidden="true">×</span></button>

        <div className="bfp-hero" style={{ backgroundImage: `url('${BF_POPUP_IMAGE}')` }}>
          <div className="bfp-hero-top">
            <span className="bfp-pill"><i />{endsPill(saleEndsAt())}</span>
            <p className="bfp-eyebrow">{mode === "b2g1" ? "Stock-Up Week · Mix and match single vials" : "Black Friday · Our biggest sale of the year"}</p>
            <h2 id="bfp-title"><span>{copy.lead}</span><b>{copy.big}</b></h2>
          </div>
          <div className="bfp-clock">
            <span className="bfp-clock-label">Until {event} ends</span>
            <div className="bfp-clock-boxes" aria-label={`Sale ends in ${shortCountdown(sale)}`}>
              {units.map(([label, value]) => <span key={label}><b>{pad(value)}</b><small>{label}</small></span>)}
            </div>
          </div>
        </div>

        <div className="bfp-body">
          <h3>{copy.title}</h3>
          <ul className="bfp-list">
            {copy.rows.slice(0, 1).map(([k, v]) => <li key={k}><small>{k}</small><b>{v}</b></li>)}
            {giftLive && <li className="bfp-gift"><small>Today only</small><b>Free BAC water</b></li>}
            {copy.rows.slice(1).map(([k, v]) => <li key={k}><small>{k}</small><b>{v}</b></li>)}
          </ul>

          {giftLive && (
            gift.claimed ? (
              <p className="bfp-gift-note"><i className="ri-gift-line" /> Free BAC water is in your cart. Ends in {shortCountdown(giftClock)}.</p>
            ) : (
              <label className="bfp-gift-toggle">
                <input type="checkbox" checked={takeGift} onChange={(e) => setTakeGift(e.target.checked)} />
                <span>Add my free BAC water 10ml <em>ends in {shortCountdown(giftClock)}</em></span>
              </label>
            )
          )}

          <button type="button" className="bfp-cta" onClick={go}>{copy.cta}</button>
          <p className="bfp-terms">
            <b>{mode === "kits" ? "Kit pricing" : mode === "au40" ? "40% off" : mode === "b2g1" ? "Buy 2, get 1 free" : "Buy one, get one free"} ends {saleEndLabel()}</b>
            {copy.terms}
            {giftLive && <> Free BAC water: one per order with any product, ends {freeBacEndLabel()}.</>}
          </p>
          {mode === "bogo" && isKitSaleLive() && <Link href="/peptide-kits?utm_source=popup&utm_medium=site&utm_campaign=bf_kits_2026" className="bfp-alt" onClick={close}>Buying in bulk? Kits go down to wholesale price →</Link>}
          <button type="button" className="bfp-dismiss" onClick={close}>No thanks</button>
        </div>
      </section>
    </div>
  );
}
