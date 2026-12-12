"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getStoredToken } from "@/lib/auth";

type CreditData = { availableCents: number; currency: string };

const money = (cents: number, currency = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);

export function GiftCardWallet({ balanceOnly = false }: { balanceOnly?: boolean }) {
  const [code, setCode] = useState("");
  const [credit, setCredit] = useState<CreditData | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadBalance() {
    const token = getStoredToken();
    if (!token) return;
    const response = await fetch("/api/account/credit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
    const data = await response.json().catch(() => null);
    if (response.ok && data) setCredit(data);
  }

  useEffect(() => { void loadBalance(); }, []);

  async function redeem(event: React.FormEvent) {
    event.preventDefault();
    const token = getStoredToken();
    if (!token) { setMessage("Sign in or create an EVLV account first, then enter your card code."); return; }
    if (!code.trim()) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/gift-cards/redeem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, code }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "We could not redeem that card.");
      setCode("");
      setMessage(`${money(data.amountCents, data.currency || "USD")} added to your EVLV Credit.`);
      await loadBalance();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not redeem that card.");
    } finally { setSaving(false); }
  }

  return <section className="evlv-gift-wallet rounded-2xl border border-[#dedede] bg-white p-6 shadow-[0_18px_45px_rgba(0,0,0,.06)] md:p-8">
    <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#666]">Your EVLV Credit</p>
    <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
      <div><p className="font-display text-4xl font-semibold tracking-[-.04em] text-[#111]">{credit ? money(credit.availableCents, credit.currency) : "—"}</p><p className="mt-1 text-sm text-[#666]">Available at a future eligible checkout.</p></div>
      <Link href="/account" className="rounded-full bg-[#111] px-5 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-white transition hover:bg-[#242424]">Open account</Link>
    </div>
    {!balanceOnly && <form onSubmit={redeem} className="mt-8 border-t border-[#dedede] pt-6">
      <label htmlFor="gift-card-code" className="text-sm font-bold text-[#111]">Redeem a digital gift card</label>
      <p className="mt-1 text-xs leading-5 text-[#666]">Card value is added once to the signed-in account and stays available as EVLV Credit.</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row"><input id="gift-card-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Enter gift-card code" autoCapitalize="characters" className="min-w-0 flex-1 rounded-xl border border-[#dedede] bg-[#f4f4f4] px-4 py-3 font-mono text-sm tracking-wide text-[#111] outline-none placeholder:font-sans placeholder:tracking-normal focus:border-[#111]" /><button disabled={saving || !code.trim()} className="rounded-xl bg-[#111] px-5 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-white transition hover:bg-[#242424] disabled:cursor-not-allowed disabled:opacity-50">{saving ? "Redeeming…" : "Redeem"}</button></div>
      {message && <p role="status" className="mt-3 text-xs font-semibold text-[#666]">{message}</p>}
    </form>}
  </section>;
}
