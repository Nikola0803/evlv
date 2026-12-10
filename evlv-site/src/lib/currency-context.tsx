"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";

export type Currency = "USD" | "CAD" | "AUD" | "GBP" | "EUR";

const STORAGE_KEY = "evlv_currency";

/**
 * Static approximate USD->CAD rate used as a fallback for products that
 * don't have an explicit entry in CAD_PRICE_OVERRIDES (cad-pricing.ts).
 * Products with a known CAD price pass it as `cadOverride` to convert()/
 * formatPrice() and bypass this rate entirely.
 */
const USD_TO_CAD_RATE = 1.38;

/**
 * Launching US-only for the first few days -- the CurrencySwitcher is
 * hidden from the header, so CAD auto-detection/stored-preference is
 * disabled here too (a Canadian visitor would otherwise get stuck in CAD
 * with no UI to switch back). Flip this back to false once CAD is ready
 * to show again; nothing else needs to change.
 */
const US_ONLY_LAUNCH = false;

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  convert: (usdAmount: number, cadOverride?: number) => number;
  formatPrice: (usdAmount: number, cadOverride?: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children, marketCurrency = "USD" }: { children: ReactNode; marketCurrency?: Currency }) {
  // US is the default/main store -- USD unless we detect Canada or the visitor already chose CAD.
  const [currency, setCurrencyState] = useState<Currency>(marketCurrency);

  useEffect(() => {
    if (marketCurrency === "AUD" || marketCurrency === "GBP" || marketCurrency === "EUR" || US_ONLY_LAUNCH) return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (stored === "USD" || stored === "CAD") {
      setCurrencyState(stored);
      return;
    }

    // No saved preference yet -- auto-detect by IP country on first visit. Any failure,
    // block (ad-blockers etc.), or non-Canada result all fall through to the USD default.
    fetch("https://get.geojs.io/v1/ip/country.json")
      .then((r) => r.json())
      .then((d) => {
        if (d?.country === "CA") setCurrencyState("CAD");
      })
      .catch(() => {
        /* stay on USD default */
      });
  }, [marketCurrency]);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  const convert = useCallback(
    (usdAmount: number, cadOverride?: number) => {
      if (currency === "CAD") return cadOverride ?? usdAmount * USD_TO_CAD_RATE;
      return usdAmount;
    },
    [currency]
  );

  const CURRENCY_SYMBOL: Record<Currency, string> = { USD: "$", CAD: "$", AUD: "$", GBP: "£", EUR: "€" };

  const formatPrice = useCallback(
    (usdAmount: number, cadOverride?: number) =>
      `${CURRENCY_SYMBOL[currency]}${convert(usdAmount, cadOverride).toFixed(2)} ${currency}`,
    [convert, currency]
  );

  const value = useMemo(() => ({ currency, setCurrency, convert, formatPrice }), [currency, setCurrency, convert, formatPrice]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}
