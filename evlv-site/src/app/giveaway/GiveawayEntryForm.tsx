"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useBotCheck } from "@/components/ui/useBotCheck";

/**
 * The free, no-purchase-necessary entry path (AMOE). This has to stay --
 * most US states treat "pay to enter, chance, prize" as an unlicensed
 * lottery unless a genuine free alternate entry method exists alongside
 * the purchase-triggered one (see the legal note on GIVEAWAY_STATUS in
 * deal-and-giveaway.ts). It is shown open on the page: the emails link
 * here with "Free entry every day. Enter today", so the form has to be the
 * first thing a visitor can act on, not hidden behind a small link.
 *
 * Proxied through /api/giveaway/enter server-side so the CRM's store API
 * key never reaches the browser -- same pattern as checkout and the
 * affiliate form. One entry per email per day (enforced server-side by
 * the CRM, which counts days in UTC).
 */
export function GiveawayEntryForm({ bogoLive = false }: { bogoLive?: boolean }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<"idle" | "entered" | "already" | "error">("idle");
  const [error, setError] = useState("");
  const bot = useBotCheck("giveaway");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/giveaway/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), ...(await bot.fields()) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Something went wrong entering the giveaway. Please try again.");
      }
      setResult(data?.alreadyEntered ? "already" : "entered");
    } catch (err) {
      bot.reset();
      setResult("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result === "entered" || result === "already") {
    return (
      <div className="mt-5 rounded-lg border border-stone bg-white p-6 text-center" role="status">
        <i className="ri-checkbox-circle-fill text-2xl text-sage-deep" aria-hidden="true" />
        <p className="mt-3 font-display text-base font-semibold text-charcoal">
          {result === "already" ? "You're already entered for today" : "You're entered!"}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-charcoal/60">
          The winner is drawn once today&rsquo;s entries close. Come back tomorrow for
          another free entry.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-block rounded-md bg-copper px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-sage-deep"
        >
          {bogoLive ? "Shop Buy 1, Get 1 Free" : "Shop Now"}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} onFocus={bot.arm} className="mt-5 space-y-4 rounded-lg border border-stone bg-white p-6">
      <div>
        <label htmlFor="giveaway-email" className="mb-1.5 block text-sm font-semibold text-charcoal">
          Email <span className="text-copper">*</span>
        </label>
        <input
          id="giveaway-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-stone bg-ivory px-4 py-3 text-base outline-none focus:border-copper"
        />
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600" role="alert">
          <i className="ri-error-warning-line shrink-0 text-sm" aria-hidden="true" />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-copper py-3.5 text-[12px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-sage-deep disabled:cursor-wait disabled:opacity-60"
      >
        {submitting ? "Entering..." : "Enter Today's Drawing"}
      </button>
      {bot.element}
    </form>
  );
}
