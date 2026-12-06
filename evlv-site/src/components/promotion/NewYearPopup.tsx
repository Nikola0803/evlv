"use client";

/**
 * New Year welcome popup — one interruption, three jobs: push the live
 * multi-buy deal, capture an email for the 10% first-order code, and start
 * building the Research Handbook list before the PDF exists. Replaces
 * RebrandPopup (US-only, single BOGO offer) in DeferredWidgets — this one
 * runs on every market and only shows the tabs that are actually true for
 * that market, driven by the same functions checkout already uses.
 */
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getMarketId } from "@/lib/market";
import { currentDealKind, dealCopy, dealEndsAt, dealIsOpenEnded } from "@/lib/promo-offer";
import { setStoredCouponCode } from "@/lib/referral";
import { shortCountdown, useCountdown } from "./useCountdown";

const HIDDEN_ROUTES = ["/checkout", "/order-success", "/payment", "/login", "/register", "/account", "/card", "/wholesale"];
const SEEN_KEY = "evlv_ny_popup_seen_v1";

type Tab = "deal" | "welcome" | "handbook";

async function subscribe(email: string, source: string): Promise<{ couponCode?: string }> {
  const res = await fetch("/api/newsletter", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, source }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data;
}

function EmailForm({ source, cta, onDone }: { source: string; cta: string; onDone: (couponCode?: string) => void }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const data = await subscribe(email.trim(), source);
      onDone(data.couponCode);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="nyp-form" onSubmit={handleSubmit}>
      <input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        aria-label="Email address"
      />
      <button type="submit" disabled={submitting}>{submitting ? "Please wait…" : cta}</button>
      {error && <p className="nyp-error" role="alert">{error}</p>}
    </form>
  );
}

export function NewYearPopup() {
  const pathname = usePathname();
  const market = getMarketId();
  const dealKind = currentDealKind();
  const copy = dealKind ? dealCopy(dealKind) : null;
  const dealHasCountdown = Boolean(dealKind) && !dealIsOpenEnded();
  const countdown = useCountdown(dealEndsAt(dealKind));

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>(dealKind ? "deal" : "welcome");
  const [welcomeCode, setWelcomeCode] = useState("");
  const [handbookDone, setHandbookDone] = useState(false);

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("ny_popup") === "1";
    if (!preview && HIDDEN_ROUTES.some((route) => pathname.startsWith(route))) return;
    try { if (!preview && sessionStorage.getItem(SEEN_KEY) === "1") return; } catch { /* storage unavailable */ }

    let timer = 0;
    const showWhenGateCloses = () => {
      if (document.querySelector(".cp-rgate-backdrop, .cp-ruo-gate, .cp-ruo-gate-auth-overlay, .cp-access-shell")) {
        timer = window.setTimeout(showWhenGateCloses, 800);
        return;
      }
      setOpen(true);
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* storage unavailable */ }
    };
    timer = window.setTimeout(showWhenGateCloses, preview ? 0 : 3000);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  if (!open) return null;
  const close = () => setOpen(false);
  const market3 = market === "AU" ? "au" : market === "GB" ? "gb" : "us";

  return (
    <div className="nyp-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section className="nyp-modal" role="dialog" aria-modal="true" aria-labelledby="nyp-title">
        <button type="button" className="nyp-close" onClick={close} aria-label="Close">×</button>
        <p className="nyp-kicker">Welcome · New Year at EVLV</p>
        <h2 id="nyp-title" className="sr-only">New Year offers</h2>

        <div className="nyp-tabs" role="tablist" aria-label="Offers">
          {copy && (
            <button type="button" role="tab" aria-selected={tab === "deal"} className={tab === "deal" ? "is-active" : ""} onClick={() => setTab("deal")}>
              {copy.short}
            </button>
          )}
          <button type="button" role="tab" aria-selected={tab === "welcome"} className={tab === "welcome" ? "is-active" : ""} onClick={() => setTab("welcome")}>
            10% off
          </button>
          <button type="button" role="tab" aria-selected={tab === "handbook"} className={tab === "handbook" ? "is-active" : ""} onClick={() => setTab("handbook")}>
            Handbook
          </button>
        </div>

        {tab === "deal" && copy && (
          <div className="nyp-panel">
            <strong className="nyp-big">{copy.name}</strong>
            <p className="nyp-copy">{copy.ruleLong}</p>
            {dealHasCountdown && countdown && !countdown.done && (
              <p className="nyp-clock">Ends in {shortCountdown(countdown)} · {copy.endLabel}</p>
            )}
            <Link href={`/shop?utm_source=popup&utm_medium=site&utm_campaign=${copy.utm}`} className="nyp-cta" onClick={close}>
              Shop the sale <span>→</span>
            </Link>
            <p className="nyp-fine">Auto-applied at checkout, no code needed.</p>
          </div>
        )}

        {tab === "welcome" && (
          <div className="nyp-panel">
            <strong className="nyp-big">10% off</strong>
            <p className="nyp-copy">your first order. We&apos;ll email your single-use code instantly.</p>
            {welcomeCode ? (
              <>
                <span className="nyp-code">{welcomeCode}</span>
                <Link href="/shop" className="nyp-cta" onClick={close}>Shop the sale <span>→</span></Link>
                <p className="nyp-fine">Saved for checkout automatically.</p>
              </>
            ) : (
              <>
                <EmailForm source={`newyear_popup_welcome_${market3}`} cta="Get my code" onDone={(code) => {
                  if (code) { setStoredCouponCode(code); setWelcomeCode(code); }
                }} />
                <p className="nyp-fine">One welcome reward per account.</p>
              </>
            )}
          </div>
        )}

        {tab === "handbook" && (
          <div className="nyp-panel">
            <strong className="nyp-big">EVLV Research Handbook</strong>
            <p className="nyp-copy">Free for your email. We&apos;re finishing it now — leave your email and it lands in your inbox the moment it&apos;s ready.</p>
            {handbookDone ? (
              <p className="nyp-fine nyp-fine-big">You&apos;re on the list. Watch your inbox.</p>
            ) : (
              <EmailForm source={`newyear_popup_handbook_${market3}`} cta="Email me the handbook" onDone={() => setHandbookDone(true)} />
            )}
          </div>
        )}

        <button type="button" className="nyp-dismiss" onClick={close}>No thanks</button>
      </section>
    </div>
  );
}
