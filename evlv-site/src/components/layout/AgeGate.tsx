"use client";

import type * as React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/pixel";
import { captureAttributionFromUrl, getStoredAttribution } from "@/lib/campaign-attribution";
import { getStoredUser } from "@/lib/auth";
import { AccountAccess } from "@/app/account/AccountAccess";
import { getMarket } from "@/lib/market";
import { currentDealKind, dealCopy, dealIsOpenEnded } from "@/lib/promo-offer";
import { getBrand } from "@/lib/brand";

const SESSION_KEY = "evlv_research_access_v7";
const ACCESS_KEY = "evlv_research_access_v7";
const ACCESS_TTL_DAYS = 30;
const CAMPAIGN_PARAM = "age_verified";
const CAMPAIGN_SESSION_KEY = "evlv_campaign_entry";

// Emergency kill switch: NEXT_PUBLIC_REQUIRE_ACCOUNT_GATE=0 drops the sign-in
// wall everywhere and falls back to the one-click consent gate for every
// visitor, the way the site ran before this account wall existed.
const ACCOUNT_WALL_DISABLED = process.env.NEXT_PUBLIC_REQUIRE_ACCOUNT_GATE === "0";

const GATE_BYPASS_PATHS = ["/login", "/register", "/account", "/join25"];

function isEmailCampaignVisit(url: URL) {
  const sources = url.searchParams.getAll("utm_source").map((v) => v.toLowerCase());
  const mediums = url.searchParams.getAll("utm_medium").map((v) => v.toLowerCase());
  const knownEmailSource = sources.some((s) => s === "email" || s.includes("omnisend"));
  const knownEmailMedium = mediums.some((m) => m === "email" || m.includes("newsletter"));
  const hasOmnisendAttribution = [
    "omnisendContactID", "omnisendAttributionID", "omnisendScopeID", "omnisendCampaignID",
  ].some((p) => url.searchParams.has(p));
  return url.searchParams.get(CAMPAIGN_PARAM) === "1" || knownEmailSource || knownEmailMedium || hasOmnisendAttribution;
}

function rememberAccess(source: "email" | "campaign") {
  localStorage.setItem(ACCESS_KEY, JSON.stringify({ ts: Date.now(), source }));
  sessionStorage.setItem(SESSION_KEY, "1");
  if (source === "campaign") sessionStorage.setItem(CAMPAIGN_SESSION_KEY, "1");
}

function hasStoredAccess() {
  if (sessionStorage.getItem(SESSION_KEY) === "1") return true;
  try {
    const raw = localStorage.getItem(ACCESS_KEY);
    if (!raw) return false;
    const { ts } = JSON.parse(raw) as { ts?: number };
    return typeof ts === "number" && Date.now() - ts < ACCESS_TTL_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

export function AgeGate({ children, initialAccepted = false }: { children: React.ReactNode; initialAccepted?: boolean }) {
  const pathname = usePathname();
  const [accepted, setAccepted] = useState(initialAccepted);
  const [campaignMode, setCampaignMode] = useState(false);
  const [forceAuthGate, setForceAuthGate] = useState(false);
  const [forceSimpleGate, setForceSimpleGate] = useState(false);
  const [checks, setChecks] = useState({ ruo: true, age: true, terms: true });

  const market = getMarket();
  const brand = getBrand();
  const dealKind = currentDealKind();
  const copy = dealKind ? dealCopy(dealKind) : null;
  const openEnded = dealIsOpenEnded();

  useEffect(() => {
    const url = new URL(window.location.href);
    const attribution = captureAttributionFromUrl(url);
    const isLocalPreview = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    const forcePreview = url.searchParams.get("gate_preview") === "1";
    setForceAuthGate(url.searchParams.get("auth_gate") === "1");
    setForceSimpleGate(url.searchParams.get("simple_gate") === "1");
    const campaign = isEmailCampaignVisit(url);
    if (campaign) sessionStorage.setItem(CAMPAIGN_SESSION_KEY, "1");

    const isAuthPage = GATE_BYPASS_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
    const isLoggedIn = !!getStoredUser();
    if (isLoggedIn && !hasStoredAccess()) rememberAccess("email");

    const allowed = forcePreview ? false
      : isAuthPage ? true
      : isLoggedIn ? true
      : initialAccepted ? true
      : isLocalPreview && !campaign ? true
      // AU has no gate at all for now -- not even the lightweight consent
      // gate. ?gate_preview=1 still forces it for internal QA screenshots.
      : market.id === "AU" ? true
      : hasStoredAccess();

    if (!allowed) {
      trackEvent("research_gate_view", {
        gate_type: campaign ? "campaign" : ACCOUNT_WALL_DISABLED ? "open" : "auth",
        campaign: attribution?.campaign,
        source: attribution?.source,
      });
    }
    queueMicrotask(() => {
      setCampaignMode(campaign);
      setAccepted(allowed);
    });
  }, [initialAccepted, pathname]);

  function stripCampaignParam() {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(CAMPAIGN_PARAM)) return;
    url.searchParams.delete(CAMPAIGN_PARAM);
    const query = url.searchParams.toString();
    window.history.replaceState({}, "", `${url.pathname}${query ? `?${query}` : ""}${url.hash}`);
  }

  function completeAccess(source: "email" | "campaign") {
    rememberAccess(source);
    document.cookie = `evlv_research_access=1; Max-Age=${ACCESS_TTL_DAYS * 86_400}; Path=/; SameSite=Lax; Secure`;
    const attribution = getStoredAttribution();
    trackEvent("research_gate_accept", { gate_type: source, campaign: attribution?.campaign, source: attribution?.source });
    stripCampaignParam();
    setAccepted(true);
  }

  const allChecked = checks.ruo && checks.age && checks.terms;
  const dealHref = copy ? `/shop?utm_source=gate&utm_medium=site&utm_campaign=${copy.utm}` : "/shop";
  const notEvaluatedLine = market.id === "US" ? "Not evaluated by the FDA."
    : market.id === "AU" ? "Not evaluated by the TGA."
    : market.id === "GB" ? "Not evaluated by the MHRA."
    : "Not evaluated by any regulatory body.";

  // Campaign/email visitors and AU/GB always get the lightweight one-click
  // consent gate. Direct US visitors get the full account wall -- that is
  // the default now, not an opt-in: see the "Gate behavior" decision
  // (2026-12-06) to require login for direct visits.
  const useAccountWall =
    !ACCOUNT_WALL_DISABLED && !campaignMode && !forceSimpleGate && (market.id === "US" || forceAuthGate);

  return <>
    {children}
    {!accepted && (
      !useAccountWall ? (
        <div className="cp-ruo-gate" role="dialog" aria-modal="true" aria-labelledby="cp-ruo-title">
          <section className="cp-ruo-gate-card">
            <div className="cp-ruo-gate-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.id === "WARRIOR" ? "/images/warrior/warrior-vial-studio.png" : "/images/gate/age-gate-vial.webp"} alt="" />
              <div className="cp-ruo-gate-media-overlay" />
              <div className="cp-ruo-gate-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brand.id === "WARRIOR" ? "/images/warrior/warrior-peptides-wordmark.png" : "/logo/evlv-logo-light.webp"} alt={brand.id === "WARRIOR" ? "Warrior Peptides" : brand.name} />
              </div>
              <p className="cp-ruo-gate-restriction">For research purposes only</p>
            </div>
            <div className="cp-ruo-gate-content">
              <div className="cp-ruo-gate-body">
                <p className="cp-ruo-gate-kicker">Research use only &middot; 21+</p>
                {copy ? (
                  <>
                    <h2 id="cp-ruo-title" className="cp-ruo-gate-headline"><em>{copy.badgeBig}</em> {copy.short}</h2>
                    <p className="cp-ruo-gate-subline">{openEnded ? "Applied automatically." : `Ends ${copy.endLabel}.`} No code needed.</p>
                    <Link href={dealHref} className="cp-ruo-gate-deal">
                      <span>{copy.ruleLong}</span>
                      <i className="ri-arrow-right-line" aria-hidden="true" />
                    </Link>
                    <p className="cp-ruo-gate-shipline"><i className="ri-circle-fill" aria-hidden="true" />Free shipping on orders over {market.currency === "USD" ? "$300" : `300 ${market.currency}`}</p>
                  </>
                ) : (
                  <h2 id="cp-ruo-title" className="cp-ruo-gate-headline">Confirm &amp; enter</h2>
                )}
                <hr className="cp-ruo-gate-divider" />
                <div className="cp-ruo-gate-compliance">
                  <strong>Confirm your access</strong>
                  <p>{brand.name} supplies research compounds to qualified adults 21+ for laboratory research use only. Not for human or animal consumption.</p>
                </div>
                <div className="cp-ruo-gate-trustline">
                  <span>Lab tested</span>
                  <span>COA in every order</span>
                  <span>{market.fulfillmentLabel}</span>
                </div>
                <p className="cp-ruo-gate-agree-label">By tapping I agree, you confirm</p>
                <label className="cp-ruo-gate-check">
                  <input type="checkbox" checked={checks.ruo} onChange={(e) => setChecks((c) => ({ ...c, ruo: e.target.checked }))} />
                  <span><strong>All products are for research use only</strong>, not for human or animal consumption.</span>
                </label>
                <label className="cp-ruo-gate-check">
                  <input type="checkbox" checked={checks.age} onChange={(e) => setChecks((c) => ({ ...c, age: e.target.checked }))} />
                  <span>I am at least <strong>21 years old</strong>.</span>
                </label>
                <label className="cp-ruo-gate-check">
                  <input type="checkbox" checked={checks.terms} onChange={(e) => setChecks((c) => ({ ...c, terms: e.target.checked }))} />
                  <span>I am a <strong>qualified researcher</strong> and agree to the <Link href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</Link> and <Link href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</Link>.</span>
                </label>
                <button className="cp-ruo-gate-submit" type="button" disabled={!allChecked} onClick={() => completeAccess(campaignMode ? "campaign" : "email")}>
                  I agree &amp; {copy ? "shop the sale" : "enter"} <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
                <label className="cp-ruo-gate-remember">
                  <input type="checkbox" defaultChecked />
                  <span>Remember me on this device</span>
                </label>
                <p className="cp-ruo-gate-footnote">
                  {campaignMode ? "Verified via your campaign link. " : ""}{notEvaluatedLine}
                </p>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="cp-ruo-gate-auth-overlay" role="dialog" aria-modal="true">
          <AccountAccess
            initialMode="signin"
            gateMode={true}
            onSuccess={() => completeAccess("email")}
          />
        </div>
      )
    )}
  </>;
}
