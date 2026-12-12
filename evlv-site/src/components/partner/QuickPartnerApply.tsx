"use client";

import { useState } from "react";
import Link from "next/link";
import { getStoredToken, getStoredUser } from "@/lib/auth";
import { trackEvent } from "@/lib/pixel";

/** True when the shopper has a real signed-in EVLV account (not the local-only bypass user). */
export function hasPartnerEligibleSession(): boolean {
  const user = getStoredUser();
  return Boolean(user && user.user_id !== "local" && getStoredToken());
}

/**
 * One-click partner application for a signed-in customer. Their name and
 * email come from the account, so the only input is an optional "where
 * will you share it" field. The CRM creates the partner as PENDING; approved
 * terms are 30% on a first eligible order and 15% on eligible repeats.
 * and pushes + emails the owner an Approve button, so access usually goes
 * live within minutes. Safe to press twice: the CRM returns the current
 * status instead of an error.
 */
export function QuickPartnerApply({
  onApplied,
  tone = "light",
}: {
  onApplied?: (status: string) => void;
  tone?: "light" | "dark";
}) {
  const [channel, setChannel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const user = getStoredUser();
  const dark = tone === "dark";

  async function apply() {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/affiliate/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: getStoredToken(),
          // Sent alongside the token so the CRM can still file the
          // application by email if the token is no longer accepted.
          email: user?.email || undefined,
          name: user?.username || undefined,
          socialLink: channel.trim() || undefined,
          country: "US",
        }),
      });
      const data = await res.json().catch(() => ({}));
      // 409 is what a CRM without the one-tap update answers for someone
      // who already applied: that is a success, not an error.
      if (res.status === 409) {
        setDone(true);
        onApplied?.("PENDING");
        return;
      }
      if (!res.ok) {
        throw new Error(
          res.status === 503 || res.status >= 500
            ? "We couldn't reach partner signup just now. Please try again in a minute."
            : res.status === 400 || res.status === 401
              ? "Please sign out and back in, then tap Apply now again."
              : "Something went wrong. Please try again."
        );
      }
      if (!data?.alreadyApplied) trackEvent("evlv_lead", { lead_type: "affiliate" });
      setDone(true);
      onApplied?.(data?.status || "PENDING");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done && !onApplied) {
    return (
      <div className={`rounded-2xl p-8 text-center ${dark ? "border border-white/15 bg-white text-[#102d28]" : "border border-[#d5dfda] bg-white text-[#102d28]"}`}>
        <i className="ri-checkbox-circle-fill text-3xl text-[#356f60]" />
        <p className="mt-4 font-display text-2xl font-semibold">You&apos;re in the approval queue</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#52645f]">Our team just got a notification to approve you. Your Partner Command opens as soon as they do.</p>
        <Link href="/partner" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#102d28] px-6 text-[11px] font-bold uppercase tracking-[.14em] text-white">Open Partner Command</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#d5dfda] bg-white p-6 text-left text-[#102d28] shadow-[0_24px_80px_rgba(16,45,40,.08)] md:p-8">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#64897f]">One-click partner signup</p>
        <p className="mt-2 font-display text-2xl font-semibold tracking-[-.025em]">Get your EVLV partner link</p>
        <p className="mt-2 text-sm leading-6 text-[#60706b]">
          Applying as <strong className="text-[#102d28]">{user?.email || "your account"}</strong>. We use your account details, so there is nothing else to fill in.
        </p>
      </div>
      <div>
        <label htmlFor="partner-channel" className="mb-2 block text-[11px] font-bold uppercase tracking-[.09em] text-[#355f55]">
          Where will you share it? <span className="font-medium normal-case tracking-normal text-[#8b9994]">(optional, speeds up approval)</span>
        </label>
        <input
          id="partner-channel"
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          placeholder="Instagram, TikTok, Telegram group, gym, website..."
          className="h-12 w-full rounded-lg border border-[#cedbd6] bg-[#f7f7f3] px-4 text-sm outline-none transition placeholder:text-[#8b9994] focus:border-[#356f60] focus:bg-white focus:ring-2 focus:ring-[#b9d9ce]/35"
        />
      </div>
      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <i className="ri-error-warning-line shrink-0 text-sm" />
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={apply}
        disabled={submitting}
        className="min-h-14 w-full rounded-lg bg-[#102d28] px-6 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#19483f] disabled:cursor-wait disabled:opacity-60"
      >
        {submitting ? "Sending..." : "Apply now"}
      </button>
      <p className="text-center text-[11px] leading-5 text-[#81908b]">
        By applying you accept the{" "}
        <Link href="/terms" className="font-semibold text-[#16483f] underline underline-offset-2">Terms &amp; Conditions</Link>. 30% first eligible order, then 15% on eligible repeats within 60 days once approved.
      </p>
    </div>
  );
}
