"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStoredToken } from "@/lib/auth";

type CreditEntry = {
  id: string;
  amountCents: number;
  kind: "CASHBACK" | "GIFT_CARD" | "REDEMPTION" | "REVERSAL" | "MANUAL";
  note: string | null;
  createdAt: string;
  orderNumber: string | null;
};

type CreditData = { availableCents: number; currency: string; entries: CreditEntry[] };

const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export function CreditPanel() {
  const [data, setData] = useState<CreditData | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const token = getStoredToken();
    if (!token) return;
    const res = await fetch("/api/account/credit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
    const body = await res.json().catch(() => ({}));
    if (res.ok) setData(body);
    else setMessage(body.error || "EVLV Credit is temporarily unavailable.");
  }

  useEffect(() => { load(); }, []);

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token || !code.trim()) return;
    setSubmitting(true);
    setMessage("");
    try {
      const res = await fetch("/api/gift-cards/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, code }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "We could not redeem that card.");
      setCode("");
      setMessage(`${dollars(body.amountCents)} added to your EVLV Credit.`);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not redeem that card.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl bg-[#123B35] p-7 text-white shadow-[0_20px_60px_rgba(18,59,53,0.16)] md:p-9">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#D3AD78]">EVLV Credit</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-[-0.04em]">{data ? dollars(data.availableCents) : "—"}</h2>
            <p className="mt-1 text-sm text-white/70">Ready to apply at a future EVLV checkout.</p>
          </div>
          <Link href="/shop" className="rounded-lg bg-[#D3AD78] px-5 py-3 text-xs font-extrabold uppercase tracking-wide text-[#123B35] transition hover:bg-[#E0C08F]">Shop EVLV</Link>
        </div>
        <p className="mt-6 max-w-xl text-xs leading-5 text-white/60">Earn $20 in EVLV Credit after a paid US EVLV order of $200 or more. Credit is added after payment clears; cancelled qualifying orders reverse the reward.</p>
      </section>

      <section className="rounded-xl border border-stone bg-ivory-soft p-5">
        <div className="flex items-center gap-2"><i className="ri-gift-2-line text-lg text-copper" /><h3 className="text-sm font-bold text-charcoal">Redeem a digital gift card</h3></div>
        <p className="mt-1 text-xs leading-5 text-charcoal/55">Gift-card value is added to your signed-in EVLV account once and stays in your credit balance.</p>
        <form onSubmit={redeem} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter gift-card code" autoCapitalize="characters" className="min-w-0 flex-1 rounded-lg border border-stone bg-white px-4 py-3 font-mono text-sm tracking-wide text-charcoal outline-none placeholder:font-sans placeholder:tracking-normal focus:border-copper" />
          <button disabled={submitting || !code.trim()} className="rounded-lg bg-charcoal px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-ivory disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Redeeming…" : "Redeem"}</button>
        </form>
        {message && <p className="mt-3 text-xs font-semibold text-charcoal/70">{message}</p>}
      </section>

      <section>
        <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-charcoal/50">Credit history</h3>
        {!data ? <div className="rounded-xl border border-stone bg-ivory-soft p-6 text-sm text-charcoal/50">Loading your EVLV Credit…</div> : data.entries.length === 0 ? <div className="rounded-xl border border-dashed border-stone bg-ivory-soft p-8 text-center text-sm text-charcoal/50">No credit activity yet.</div> : <div className="overflow-hidden rounded-xl border border-stone bg-white">{data.entries.map((entry) => <div key={entry.id} className="flex items-center justify-between gap-4 border-b border-stone px-5 py-4 last:border-0"><div><p className="text-sm font-semibold text-charcoal">{entry.note || entry.kind.replace(/_/g, " ")}</p><p className="mt-1 text-xs text-charcoal/45">{new Date(entry.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}{entry.orderNumber ? ` · Order ${entry.orderNumber}` : ""}</p></div><strong className={entry.amountCents >= 0 ? "text-sage-deep" : "text-red-700"}>{entry.amountCents >= 0 ? "+" : ""}{dollars(entry.amountCents)}</strong></div>)}</div>}
      </section>
    </div>
  );
}
