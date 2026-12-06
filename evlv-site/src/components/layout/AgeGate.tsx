"use client";

import type * as React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/pixel";
import { captureAttributionFromUrl, getStoredAttribution } from "@/lib/campaign-attribution";
import { getStoredUser } from "@/lib/auth";
import { getMarket } from "@/lib/market";
import { currentDealKind, dealCopy, dealIsOpenEnded } from "@/lib/promo-offer";

const SESSION_KEY = "evlv_research_access_v7";
const ACCESS_KEY = "evlv_research_access_v7";
const ACCESS_TTL_DAYS = 30;
const CAMPAIGN_PARAM = "age_verified";
const CAMPAIGN_SESSION_KEY = "evlv_campaign_entry";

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
  const [checks, setChecks] = useState({ ruo: true, age: true, terms: true });

  const market = getMarket();
  const dealKind = currentDealKind();
  const copy = dealKind ? dealCopy(dealKind) : null;
  const openEnded = dealIsOpenEnded();

  useEffect(() => {
    const url = new URL(window.location.href);
    const attribution = captureAttributionFromUrl(url);
    const isLocalPreview = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    const forcePreview = url.searchParams.get("gate_preview") === "1";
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
      : hasStoredAccess();

    if (!allowed) {
      trackEvent("research_gate_view", {
        gate_type: campaign ? "campaign" : "organic",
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

  function completeAccess() {
    const source = campaignMode ? "campaign" : "email";
    rememberAccess(source);
    document.cookie = `evlv_research_access=1; Max-Age=${ACCESS_TTL_DAYS * 86_400}; Path=/; SameSite=Lax; Secure`;
    const attribution = getStoredAttribution();
    trackEvent("research_gate_accept", { gate_type: source, campaign: attribution?.campaign, source: attribution?.source });
    stripCampaignParam();
    setAccepted(true);
  }

  const allChecked = checks.ruo && checks.age && checks.terms;
  const dealHref = copy ? `/shop?utm_source=gate&utm_medium=site&utm_campaign=${copy.utm}` : "/shop";
  const notEvaluatedLine = market.id === "US"
    ? "Not evaluated by the FDA."
    : market.id === "AU"
    ? "Not evaluated by the TGA."
    : market.id === "GB"
    ? "Not evaluated by the MHRA."
    : "Not evaluated by any regulatory body.";

  return <>
    {children}
    {!accepted && (
      <div className="cp-rgate-backdrop" role="dialog" aria-modal="true" aria-labelledby="cp-rgate-title">
        <section className="cp-rgate-card">
          <div className="cp-rgate-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/products/bpc-157-10mg-v2.png" alt="" />
            <div className="cp-rgate-media-overlay" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/evlv-logo-dark.webp" alt="EVLV" className="cp-rgate-logo" />
            <p className="cp-rgate-caption">For research purposes only</p>
          </div>

          <div className="cp-rgate-body">
            <p className="cp-rgate-kicker">Research use only &middot; 21+</p>

            {copy ? (
              <>
                <h2 id="cp-rgate-title" className="cp-rgate-headline">{copy.name}</h2>
                <p className="cp-rgate-sub">{openEnded ? "Live now." : `Ends ${copy.endLabel}.`} Auto-applied, no code needed.</p>
                <Link href={dealHref} className="cp-rgate-deal-pill">
                  <span>{copy.ruleLong}</span>
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <h2 id="cp-rgate-title" className="cp-rgate-headline">Confirm &amp; enter</h2>
            )}

            <div className="cp-rgate-divider" />
            <h3 className="cp-rgate-confirm-heading">Confirm your access</h3>
            <p className="cp-rgate-confirm-copy">EVLV supplies research compounds to qualified adults for laboratory research use only. Not for human or animal consumption.</p>
            <ul className="cp-rgate-trust">
              <li><i className="ri-flask-line" aria-hidden="true" />Lab tested</li>
              <li><i className="ri-file-shield-2-line" aria-hidden="true" />COAs published</li>
              <li><i className="ri-truck-line" aria-hidden="true" />{market.fulfillmentLabel}</li>
            </ul>

            <p className="cp-rgate-tap-label">By continuing, you confirm</p>
            <div className="cp-rgate-checks">
              <label>
                <input type="checkbox" checked={checks.ruo} onChange={(e) => setChecks((c) => ({ ...c, ruo: e.target.checked }))} />
                <span><strong>All products are for research use only</strong>, not for human or animal consumption.</span>
              </label>
              <label>
                <input type="checkbox" checked={checks.age} onChange={(e) => setChecks((c) => ({ ...c, age: e.target.checked }))} />
                <span>I am at least <strong>21 years old</strong>.</span>
              </label>
              <label>
                <input type="checkbox" checked={checks.terms} onChange={(e) => setChecks((c) => ({ ...c, terms: e.target.checked }))} />
                <span>I am a <strong>qualified researcher</strong> and agree to the <Link href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</Link> and <Link href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</Link>.</span>
              </label>
            </div>

            <button type="button" className="cp-rgate-cta" disabled={!allChecked} onClick={completeAccess}>
              I agree &amp; enter <i className="ri-arrow-right-line" aria-hidden="true" />
            </button>
            <p className="cp-rgate-footnote">
              {campaignMode ? "Verified via your campaign link. " : ""}{notEvaluatedLine}
            </p>
          </div>
        </section>
      </div>
    )}
  </>;
}
