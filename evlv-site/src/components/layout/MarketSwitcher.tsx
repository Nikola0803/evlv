"use client";

import { useEffect, useId, useRef, useState } from "react";
import { getBrand } from "@/lib/brand";
import { getMarketId, type MarketId } from "@/lib/market";
import { useCurrency } from "@/lib/currency-context";

/**
 * Navbar market switcher: shows which EVLV store the visitor is on and lets
 * them jump to another market. EVLV only — Warrior never renders it.
 * Flags are inline SVG (Windows has no flag emoji).
 */

type SwitchMarket = { id: MarketId; code: string; name: string; currency: string; note: string; url: string };

const SWITCH_MARKETS: SwitchMarket[] = [
  { id: "US", code: "US", name: "United States", currency: "USD", note: "U.S. shipping",        url: "https://www.evlvpeptides.com"    },
  { id: "AU", code: "AU", name: "Australia",     currency: "AUD", note: "Sydney dispatch",       url: "https://www.evlvpeptides.com.au" },
  { id: "GB", code: "UK", name: "United Kingdom",currency: "GBP", note: "UK shipping",            url: "https://www.evlvpeptides.co.uk"  },
  { id: "CA", code: "CA", name: "Canada",         currency: "CAD", note: "Canadian shipping",     url: "https://www.evlvpeptides.ca"     },
  { id: "EU", code: "EU", name: "Europe",         currency: "EUR", note: "European fulfillment",  url: "https://www.evlvpeptides.eu"     },
];

function star(cx: number, cy: number, r: number, points = 7): string {
  const inner = r * 0.45;
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

function star5(cx: number, cy: number, r = 1.2): string {
  const inner = r * 0.4;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : inner;
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

function UnionJack({ id }: { id: string }) {
  return (
    <>
      <clipPath id={`${id}-t`}><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z" /></clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0L60,30M60,0L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0L60,30M60,0L0,30" clipPath={`url(#${id}-t)`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0v30M0,15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0v30M0,15h60" stroke="#C8102E" strokeWidth="6" />
    </>
  );
}

export function MarketFlag({ id, size = 20 }: { id: MarketId; size?: number }) {
  const uid = useId().replace(/:/g, "");
  const clip = `mf${uid}`;
  return (
    <svg className="mkt-flag" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs><clipPath id={clip}><circle cx="12" cy="12" r="12" /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        {id === "AU" && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <svg x="0" y="0" width="12" height="12" viewBox="15 0 30 30" preserveAspectRatio="xMidYMid slice">
              <UnionJack id={`${clip}a`} />
            </svg>
            <path d={star(6, 18, 2.7)} fill="#fff" />
            <path d={star(17.5, 6.2, 1.25)} fill="#fff" />
            <path d={star(14.2, 11.6, 1.25)} fill="#fff" />
            <path d={star(20.6, 10.6, 1.25)} fill="#fff" />
            <path d={star(17.5, 19.4, 1.45)} fill="#fff" />
            <path d={star(18.6, 14.2, 0.7, 5)} fill="#fff" />
          </>
        )}
        {id === "US" && (
          <>
            <rect width="24" height="24" fill="#fff" />
            {[0, 2, 4, 6, 8, 10, 12].map((i) => <rect key={i} y={(i * 24) / 13} width="24" height={24 / 13} fill="#B22234" />)}
            <rect width="12" height={(24 / 13) * 7} fill="#3C3B6E" />
            {[[3, 3], [6, 3], [9, 3], [4.5, 6], [7.5, 6], [3, 9], [6, 9], [9, 9], [4.5, 11.5], [7.5, 11.5]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.75" fill="#fff" />)}
          </>
        )}
        {id === "GB" && (
          <svg x="0" y="0" width="24" height="24" viewBox="15 0 30 30" preserveAspectRatio="xMidYMid slice">
            <UnionJack id={`${clip}g`} />
          </svg>
        )}
        {id === "CA" && (
          <>
            <rect width="24" height="24" fill="#D80621" />
            <rect x="6" y="0" width="12" height="24" fill="#fff" />
            {/* Simplified maple leaf */}
            <path d="M12,6 L11.2,9.2 L8,8.8 L10.3,11.4 L9,15.2 L12,13.5 L15,15.2 L13.7,11.4 L16,8.8 L12.8,9.2Z" fill="#D80621" />
          </>
        )}
        {id === "EU" && (
          <>
            <rect width="24" height="24" fill="#003399" />
            {/* 12 gold stars in a circle at radius 8 */}
            {Array.from({ length: 12 }, (_, i) => {
              const a = (Math.PI * i) / 6 - Math.PI / 2;
              const cx = 12 + 8 * Math.cos(a);
              const cy = 12 + 8 * Math.sin(a);
              return <path key={i} d={star5(cx, cy, 1.1)} fill="#FFCC00" />;
            })}
          </>
        )}
      </g>
      <circle cx="12" cy="12" r="11.5" fill="none" stroke="rgba(0,0,0,.12)" />
    </svg>
  );
}

function hostLabel(siteUrl: string): string {
  return siteUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function MarketSwitcher() {
  const brand = getBrand();
  const currentId = getMarketId();
  const current = SWITCH_MARKETS.find((m) => m.id === currentId);
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // On the US .com site, Canada is a currency-only switch (same domain, CAD prices).
  const cadActive = currentId === "US" && currency === "CAD";
  const displayMarket = cadActive ? SWITCH_MARKETS.find((m) => m.id === "CA")! : current;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector<HTMLButtonElement>(".mkt-trigger")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (brand.id !== "EVLV" || !current || !displayMarket) return null;

  return (
    <div className={`mkt${open ? " mkt-open" : ""}`} ref={root}>
      <button
        type="button"
        className="mkt-trigger"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Store: ${displayMarket.name} (${displayMarket.currency}). Change region`}
        onClick={() => setOpen((v) => !v)}
      >
        <MarketFlag id={displayMarket.id} />
        <span className="mkt-code">{displayMarket.code}</span>
        <i className="ri-arrow-down-s-line mkt-chevron" aria-hidden="true" />
      </button>
      <div className="mkt-panel" id={menuId} role="dialog" aria-label="Choose your region">
        <div className="mkt-panel-head">
          <small>Shopping from</small>
          <p>Each region has its own prices, currency and local shipping.</p>
        </div>
        <ul>
          {SWITCH_MARKETS.map((m) => {
            // CA on .com = currency-only switch (same domain, CAD prices)
            const isCaOnUs = currentId === "US" && m.id === "CA";
            const active = isCaOnUs ? cadActive : (m.id === currentId && !cadActive);
            const note = isCaOnUs ? "evlvpeptides.com · CAD prices" : `${hostLabel(m.url)} · ${m.note}`;
            return (
              <li key={m.id}>
                <a
                  href={active ? "/" : (isCaOnUs ? "#" : `${m.url}/`)}
                  className={active ? "mkt-option mkt-option-active" : "mkt-option"}
                  aria-current={active ? "true" : undefined}
                  hrefLang={m.id === "AU" ? "en-AU" : m.id === "GB" ? "en-GB" : m.id === "CA" ? "en-CA" : m.id === "EU" ? "en-EU" : "en-US"}
                  onClick={(e) => {
                    if (active) {
                      e.preventDefault();
                      setOpen(false);
                      return;
                    }
                    if (isCaOnUs) {
                      e.preventDefault();
                      setCurrency("CAD");
                      setOpen(false);
                      return;
                    }
                    // Switching back to US from CAD mode
                    if (currentId === "US" && m.id === "US" && cadActive) {
                      e.preventDefault();
                      setCurrency("USD");
                      setOpen(false);
                    }
                  }}
                >
                  <MarketFlag id={m.id} size={30} />
                  <span className="mkt-option-text">
                    <b>{m.name}</b>
                    <small>{note}</small>
                  </span>
                  <span className="mkt-option-end">
                    <em>{m.currency}</em>
                    {active ? <i className="ri-check-line" aria-hidden="true" /> : (isCaOnUs ? <i className="ri-exchange-line" aria-hidden="true" /> : <i className="ri-arrow-right-up-line" aria-hidden="true" />)}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
