"use client";

import { useEffect, useState } from "react";
import { clearAuth, getStoredToken } from "@/lib/auth";
import { AffiliateForm } from "@/app/ambassadors/AffiliateForm";
import { PayoutSettings, type PayoutInfo } from "./PayoutSettings";
import { ReferralFlyer } from "@/components/referral/ReferralFlyer";

type AffiliateStatus = "NONE" | "PENDING" | "APPROVED" | "REJECTED";

interface DashboardData extends PayoutInfo {
  status: AffiliateStatus;
  referralCode?: string;
  clicks30d?: number;
  clicksTotal?: number;
  salesConfirmed?: number;
  salesPending?: number;
  commissionAvailableCents?: number;
  commissionPendingCents?: number;
  minPayoutCents?: number;
}

function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

const PAYOUT_LABELS: Record<NonNullable<PayoutInfo["payoutMethod"]>, string> = {
  venmo: "Venmo",
  zelle: "Zelle",
  cashapp: "Cash App",
  bank_ach: "Bank Transfer (ACH)",
};

export function AffiliatePanel() {
  const [data, setData] = useState<DashboardData | null>(null);
  // "signin": the stored token was rejected. "unavailable": the CRM didn't
  // answer with a status. Neither shows a raw error; see the render below.
  const [problem, setProblem] = useState<"" | "signin" | "unavailable">("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [requestMsg, setRequestMsg] = useState<{ text: string; ok: boolean } | null>(null);

  function load() {
    setLoading(true);
    setProblem("");
    fetch("/api/affiliate/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: getStoredToken() }),
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setProblem("signin");
          return;
        }
        if (!res.ok || typeof body?.status !== "string") throw new Error("status unavailable");
        setData(body);
      })
      .catch(() => {
        setData(null);
        setProblem("unavailable");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const referralLink = data?.referralCode ? `https://www.evlvpeptides.com/?ref=${data.referralCode}` : "";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable, link is still visible to copy manually */
    }
  }

  async function requestPayout() {
    setRequestMsg(null);
    setRequesting(true);
    try {
      const res = await fetch("/api/affiliate/payout-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: getStoredToken() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.error || "Couldn't request a payout.");
      setRequestMsg({ text: `Payout of ${money(body.amountCents ?? data?.commissionAvailableCents ?? 0)} requested.`, ok: true });
      load();
    } catch (err) {
      setRequestMsg({ text: err instanceof Error ? err.message : "Couldn't request a payout.", ok: false });
    } finally {
      setRequesting(false);
    }
  }

  if (loading) return <p className="text-sm text-charcoal/50">Loading your affiliate status…</p>;

  if (problem === "signin") {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-lock-line text-2xl text-charcoal/40" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">Please sign in again</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">
          Your sign-in has expired. Sign in once more and you can claim your 15% partner link in one tap.
        </p>
        <button
          type="button"
          onClick={() => { clearAuth(); window.location.href = "/partner"; }}
          className="mt-5 inline-block rounded-md bg-charcoal px-6 py-3 text-xs font-semibold uppercase tracking-wide text-ivory"
        >
          Sign in
        </button>
      </div>
    );
  }

  if (problem === "unavailable" || !data || data.status === "NONE") {
    return (
      <div>
        <div className="mb-6 rounded-lg border border-stone bg-ivory-soft p-6">
          <p className="font-display text-lg font-semibold text-charcoal">Claim your 15% partner link</p>
          <p className="mt-2 text-sm text-charcoal/60">
            Earn 15% on every order placed through your link or code. Apply in one tap below; our team is notified
            right away and most partners are approved the same day.
          </p>
        </div>
        <AffiliateForm onApplied={load} />
        {problem === "unavailable" && (
          <p className="mt-4 text-center text-xs text-charcoal/50">
            Already applied?{" "}
            <button type="button" onClick={load} className="font-semibold text-charcoal underline underline-offset-2">Check my status</button>
          </p>
        )}
      </div>
    );
  }

  if (data.status === "PENDING") {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-time-line text-2xl text-copper" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">You&apos;re in the approval queue</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">
          Our team was notified the moment you applied, and most partners are approved the same day. We&apos;ll email
          you as soon as your link is live.
        </p>
        <a href="/partner" className="mt-5 inline-block rounded-md bg-charcoal px-6 py-3 text-xs font-semibold uppercase tracking-wide text-ivory">Open Partner Command</a>
      </div>
    );
  }

  if (data.status === "REJECTED") {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-information-line text-2xl text-copper" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">Partner access is not active</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">Contact the EVLV partnerships team if your audience or circumstances have changed.</p>
      </div>
    );
  }

  const requiredMetrics: (keyof DashboardData)[] = ["clicks30d", "clicksTotal", "salesConfirmed", "salesPending", "commissionAvailableCents", "commissionPendingCents", "minPayoutCents"];
  if (!data.referralCode || !requiredMetrics.every((field) => typeof data[field] === "number")) {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-refresh-line text-2xl text-copper" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">Partner data could not be verified</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">We received an incomplete response and will not display substitute figures.</p>
        <button type="button" onClick={load} className="mt-5 rounded-md bg-copper px-6 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal">Refresh live data</button>
      </div>
    );
  }

  // APPROVED
  return (
    <div>
      <div className="mb-8 overflow-hidden rounded-xl bg-[#07383a] p-6 text-white">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b9d9ce]">Dedicated partner workspace</p>
        <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-display text-2xl font-semibold">Your full Partner Command Center is ready.</p>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">Open performance analytics, conversion activity, commission ledgers, payout history, and campaign-link tools.</p>
          </div>
          <a href="/partner" className="shrink-0 rounded-lg bg-white px-5 py-3 text-[10px] font-bold uppercase tracking-[.12em] text-[#07383a]">Open Partner Command</a>
        </div>
      </div>
      <div className="mb-8 rounded-lg border border-stone bg-white p-6">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-charcoal/50">Your Referral Link</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="flex-1 truncate rounded-md bg-ivory px-4 py-2.5 text-sm text-charcoal">{referralLink}</code>
          <button
            type="button"
            onClick={copyLink}
            className="shrink-0 rounded-md bg-copper px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-charcoal transition hover:bg-copper-light"
          >
            {copied ? "Copied" : "Copy Link"}
          </button>
        </div>
      </div>

      <div className="mb-8"><ReferralFlyer link={referralLink} code={data.referralCode} label="partner" /></div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatCard label="Clicks (30d)" value={String(data.clicks30d ?? 0)} />
        <StatCard label="Total Clicks" value={String(data.clicksTotal ?? 0)} />
        <StatCard label="Confirmed Sales" value={String(data.salesConfirmed ?? 0)} />
        <StatCard label="Pending Sales" value={String(data.salesPending ?? 0)} />
        <StatCard label="Available Commission" value={money(data.commissionAvailableCents ?? 0)} accent />
        <StatCard label="Pending Commission" value={money(data.commissionPendingCents ?? 0)} />
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-lg border border-stone bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-base font-semibold text-charcoal">Withdraw Your Earnings</p>
          <p className="mt-1 text-xs text-charcoal/50">
            Minimum payout: {money(data.minPayoutCents ?? 0)} · Sent via {data.payoutMethod ? PAYOUT_LABELS[data.payoutMethod] : "N/A"}
          </p>
          {requestMsg && <p className={`mt-2 text-xs font-medium ${requestMsg.ok ? "text-sage-deep" : "text-red-600"}`}>{requestMsg.text}</p>}
        </div>
        <button
          type="button"
          onClick={requestPayout}
          disabled={requesting || !data.payoutMethod || (data.commissionAvailableCents ?? 0) < (data.minPayoutCents ?? 0)}
          className="shrink-0 rounded-md bg-copper px-6 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal transition hover:bg-copper-light disabled:cursor-not-allowed disabled:opacity-40"
        >
          {requesting ? "Requesting..." : "Request Payout"}
        </button>
      </div>

      <div className="mt-8">
        <PayoutSettings
          initial={{
            payoutMethod: data.payoutMethod,
            payoutDestination: data.payoutDestination,
            bankAccountHolder: data.bankAccountHolder,
            bankRoutingNumber: data.bankRoutingNumber,
            bankAccountNumber: data.bankAccountNumber,
            bankAccountType: data.bankAccountType,
          }}
          onSaved={(info) => setData((d) => (d ? { ...d, ...info } : d))}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-stone bg-white p-6">
      <p className={`font-display text-2xl font-semibold ${accent ? "text-copper" : "text-charcoal"}`}>{value}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-charcoal/50">{label}</p>
    </div>
  );
}
