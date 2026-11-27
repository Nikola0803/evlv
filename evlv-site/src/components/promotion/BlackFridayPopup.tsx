"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import {
  BF_POPUP_IMAGE, BF_SALE_ENDS_AT, FREE_BAC_ENDS_AT, type BfPopupMode,
  freeBacEndLabel, isAuBfSaleLive, isUsBfSaleLive, saleEndLabel,
} from "@/lib/bf-offer";
import { isKitSaleLive } from "@/lib/kit-sale";
import { getMarket, getMarketId } from "@/lib/market";
import { pad, shortCountdown, useCountdown } from "./useCountdown";
import { useFreeBacGift } from "./FreeBacGift";

const SEEN_KEY = "evlv_bf_popup_seen_v1";
const SHOW_DELAY_MS = 3500;
const HIDDEN_ROUTES = ["/checkout", "/order-success", "/payment", "/login", "/register", "/account", "/card", "/wholesale"];

function pickMode(pathname: string, search: URLSearchParams, hasKitInCart: boolean): BfPopupMode | null {
  if (getMarketId() === "AU") return isAuBfSaleLive() ? "au40" : null;
  if (!isUsBfSaleLive()) return null;
  const kitVisit = pathname.startsWith("/kits") || search.get("kit") === "1"
    || (search.get("utm_campaign") ?? "").toLowerCase().includes("kit") || hasKitInCart;
  return kitVisit && isKitSaleLive() ? "kits" : "bogo";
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
  kits: {
    lead: "Kits up to", big: "40% OFF", title: "The more kits, the lower every kit.",
    cta: "Shop kits", href: "/kits?utm_source=popup&utm_medium=site&utm_campaign=bf_kits_2026",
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
  const sale = useCountdown(BF_SALE_ENDS_AT);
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
    try { if (sessionStorage.getItem(SEEN_KEY) === "1") return; } catch { /* storage blocked */ }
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
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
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
  const support = getMarket().supportEmail;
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
        <p className="bfm-eyebrow">Black Friday · {endsPill(BF_SALE_ENDS_AT)}</p>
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
        <p className="bfm-fine">Ends {saleEndLabel()}. Questions? <a href={`mailto:${support}`}>{support}</a></p>
        <button type="button" className="bfp-dismiss bfm-dismiss" onClick={close}>No thanks</button>
      </section>
      <section className="bfp" role="dialog" aria-modal="true" aria-labelledby="bfp-title">
        <button type="button" className="bfp-close" onClick={close} aria-label="Close offer"><span aria-hidden="true">×</span></button>

        <div className="bfp-hero" style={{ backgroundImage: `url('${BF_POPUP_IMAGE}')` }}>
          <div className="bfp-hero-top">
            <span className="bfp-pill"><i />{endsPill(BF_SALE_ENDS_AT)}</span>
            <p className="bfp-eyebrow">Black Friday · Our biggest sale of the year</p>
            <h2 id="bfp-title"><span>{copy.lead}</span><b>{copy.big}</b></h2>
          </div>
          <div className="bfp-clock">
            <span className="bfp-clock-label">Until Black Friday ends</span>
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
            <b>{mode === "kits" ? "Kit pricing" : mode === "au40" ? "40% off" : "Buy one, get one free"} ends {saleEndLabel()}</b>
            {copy.terms}
            {giftLive && <> Free BAC water: one per order with any product, ends {freeBacEndLabel()}.</>}
          </p>
          {mode === "bogo" && isKitSaleLive() && <Link href="/kits?utm_source=popup&utm_medium=site&utm_campaign=bf_kits_2026" className="bfp-alt" onClick={close}>Buying in bulk? Kits go down to wholesale price →</Link>}
          <button type="button" className="bfp-dismiss" onClick={close}>No thanks</button>
        </div>
      </section>
    </div>
  );
}
