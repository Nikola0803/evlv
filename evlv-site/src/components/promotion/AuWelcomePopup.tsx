"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getStoredToken } from "@/lib/auth";
import { getStoredCouponCode, setStoredCouponCode } from "@/lib/referral";
import { auWelcomeOfferLive, AU_WELCOME_PERCENT } from "@/lib/au-welcome-offer";

const HIDDEN_ROUTES = ["/checkout", "/order-success", "/payment", "/login", "/register", "/account", "/card", "/wholesale", "/unsubscribe"];
// Closed once: stay away for 3 days. Joined: never again on this browser.
const DISMISSED_KEY = "evlv_au_welcome_dismissed_at";
const JOINED_KEY = "evlv_au_welcome_joined";
const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;
const SHOW_AFTER_MS = 9000;

function readNumber(key: string) {
  try { return Number(localStorage.getItem(key) ?? 0) || 0; } catch { return 0; }
}

/**
 * EVLV Australia welcome offer (Dec 9 2026, Nikola): prices are already cut,
 * and joining takes an extra 10% off the first order. The code is the
 * personal WELCOME10 reward the CRM issues on newsletter sign-up or
 * registration (peptide-saas welcome-coupon.ts); checkout applies it.
 */
export function AuWelcomePopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("au_welcome") === "1";
    if (!preview) {
      if (!auWelcomeOfferLive() || HIDDEN_ROUTES.some((route) => pathname.startsWith(route))) return;
      // Signed in, already has a code, already joined, or closed it recently.
      if (getStoredToken() || getStoredCouponCode() || readNumber(JOINED_KEY)) return;
      if (Date.now() - readNumber(DISMISSED_KEY) < SNOOZE_MS) return;
    }

    let timer = 0;
    const showWhenGateCloses = () => {
      if (document.querySelector(".cp-ruo-gate, .cp-ruo-gate-auth-overlay, .cp-access-shell, .evrb-backdrop")) {
        timer = window.setTimeout(showWhenGateCloses, 1000);
        return;
      }
      setOpen(true);
    };
    timer = window.setTimeout(showWhenGateCloses, preview ? 0 : SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  });

  function close() {
    setOpen(false);
    if (!code) {
      try { localStorage.setItem(DISMISSED_KEY, String(Date.now())); } catch { /* storage unavailable */ }
    }
  }

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "au-welcome-popup" }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error ?? "We could not create your code. Please try again.");
      const couponCode = typeof data?.couponCode === "string" ? data.couponCode : "";
      if (!couponCode) throw new Error("Your email was saved, but no code came back. Please contact support.");
      setStoredCouponCode(couponCode);
      setCode(couponCode);
      try { localStorage.setItem(JOINED_KEY, "1"); } catch { /* storage unavailable */ }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not create your code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="evrb-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section className="evrb-modal auw-modal" role="dialog" aria-modal="true" aria-labelledby="auw-title">
        <button type="button" className="evrb-close" onClick={close} aria-label="Close offer">×</button>
        <p className="evrb-kicker">New Australian pricing</p>
        <h2 id="auw-title">Up to 30% off.<br /><em>Plus {AU_WELCOME_PERCENT}% more.</em></h2>
        <p className="evrb-copy">Our Australian prices are already lower across the range. Join the EVLV research list and take an extra {AU_WELCOME_PERCENT}% off your first order, on top of the new prices.</p>

        {code ? (
          <div className="auw-done">
            <span>Your personal code</span>
            <strong aria-label={`Your code is ${code}`}>{code}</strong>
            <small>Saved to this browser and applied at checkout. We&apos;ve emailed it to you too.</small>
            <Link href="/shop?utm_source=popup&utm_medium=site&utm_campaign=au_welcome_10" className="evrb-cta" onClick={() => setOpen(false)}>Shop the new prices <span>→</span></Link>
          </div>
        ) : (
          <>
            <form className="auw-form" onSubmit={join}>
              <label htmlFor="auw-email" className="sr-only">Email address</label>
              <input id="auw-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
              <button type="submit" className="evrb-cta" disabled={submitting}>{submitting ? "Creating your code..." : <>Get my extra {AU_WELCOME_PERCENT}% <span>→</span></>}</button>
              {error && <p className="auw-error" role="alert">{error}</p>}
            </form>
            <p className="auw-or">or <Link href="/register" onClick={() => setOpen(false)}>create a free account</Link> for the same {AU_WELCOME_PERCENT}% plus order tracking</p>
          </>
        )}

        <p className="auw-fine">First order only, one per customer. For laboratory research use only. Not for human or veterinary use. Unsubscribe anytime.</p>
        {!code && <button type="button" className="evrb-dismiss" onClick={close}>No thanks</button>}
      </section>
    </div>
  );
}
