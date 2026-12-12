"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStoredToken, getStoredUser, setMembershipStatus, type AuthUser, type MembershipStatus } from "@/lib/auth";

type TierKey = "access" | "momentum" | "prime" | "founder";

const TIERS: Array<{ key: TierKey; name: string; price: string; annual: string; description: string; benefits: string[]; featured?: boolean }> = [
  { key: "access", name: "EVLV Access", price: "Included", annual: "With every EVLV account", description: "Your earned starting status. There is no fee to join and it never needs renewing.", benefits: ["EVLV account and order history", "Early product and drop notice", "EVLV Credit on qualifying paid orders", "Research updates when you opt in"] },
  { key: "momentum", name: "Insider", price: "$9.99 / month", annual: "$99.90 annually · two months included", description: "A future option for researchers who order regularly and want more from each purchase.", benefits: ["1.4× EVLV Points at launch", "Member release notice", "Member drop access", "Priority fulfilment queue"] },
  { key: "prime", name: "VIP", price: "$19.99 / month", annual: "$199.90 annually · two months included", description: "More access for consistent EVLV researchers across the year.", benefits: ["Everything in Insider", "2× EVLV Points at launch", "Earlier member-drop access", "Priority fulfilment queue"], featured: true },
  { key: "founder", name: "Founder", price: "$99.99 / month", annual: "$999.90 annually · two months included", description: "A limited launch tier designed for frequent EVLV researchers.", benefits: ["Everything in VIP", "4× EVLV Points at launch", "Monthly launch-point allocation", "First access to limited releases"] },
];

export default function PlansPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<MembershipStatus>("NONE");
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [monthlySpend, setMonthlySpend] = useState(2000);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    if (!stored || stored.user_id === "local") return;
    fetch("/api/membership/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: getStoredToken() }) })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.status) { setStatus(data.status); setMembershipStatus(data.status); } })
      .catch(() => undefined);
  }, []);

  async function joinLaunchList(tier: TierKey) {
    if (!user || user.user_id === "local") { setMessage("Sign in or create an EVLV account first, then we’ll save your launch place."); return; }
    if (tier === "access") { setMessage("EVLV Access is already included with your account."); return; }
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/membership/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: getStoredToken() }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "We could not save your launch request.");
      const next = data.status ?? "PENDING";
      setStatus(next); setMembershipStatus(next);
      setMessage(next === "APPROVED" ? "Your EVLV membership access is active." : `You’re on the ${tier} launch list. We’ll email your EVLV account when it opens.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "We could not save your launch request."); }
    finally { setSaving(false); }
  }

  const buttonLabel = status === "APPROVED" ? "Membership access active" : status === "PENDING" ? "You’re on the launch list" : saving ? "Saving…" : "Notify me about membership";

  return <main className="evlv-program-page bg-white text-charcoal">
    <section className="-mt-[90px] bg-[#0b2f2c] pb-20 pt-[150px] text-center text-white md:-mt-[100px] md:pb-28 md:pt-[174px]">
      <div className="mx-auto max-w-3xl px-5 md:px-8">
        <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#b8d9ce]">EVLV Membership</p>
        <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-.05em] md:text-6xl">Research more. Get more back.</h1>
        <p className="mt-6 text-sm leading-7 text-white/70 md:text-base">EVLV Credit, early release notice, and future membership access built for repeat researchers. Choose a path now and we’ll contact you when paid tiers open.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3 text-[10px] font-bold uppercase tracking-[.1em] text-white/75">{["EVLV Access is free", "Cancel paid tiers anytime", "Research use only"].map((item) => <span key={item} className="rounded-full border border-white/15 bg-white/5 px-4 py-2">{item}</span>)}</div>
      </div>
    </section>

    <section className="mx-auto max-w-[1220px] px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-3xl text-center"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#4c766b]">Find your EVLV tier</p><h2 className="mt-4 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">Start free. Build from there.</h2><p className="mt-5 text-sm leading-7 text-[#52645f]">Paid tiers are not collecting payment yet. These are their launch terms, so you can decide what fits before enrolment opens.</p></div>
      <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{TIERS.map((tier) => <article key={tier.key} className={`flex min-h-[440px] flex-col rounded-2xl border p-6 shadow-[0_18px_45px_rgba(16,45,40,.06)] ${tier.featured ? "border-[#78ab9d] bg-[#eaf4f0]" : "border-[#dce5e1] bg-white"}`}>
        <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#568175]">{tier.key === "access" ? "Live now · included" : "Opening soon"}</p><h3 className="mt-5 font-display text-2xl font-semibold tracking-[-.03em]">{tier.name}</h3><p className="mt-3 text-lg font-bold text-[#16483f]">{billing === "annual" && tier.key !== "access" ? tier.annual : tier.price}</p><p className="mt-5 min-h-[66px] text-sm leading-6 text-[#60706b]">{tier.description}</p>
        <ul className="mt-6 flex-1 space-y-3 border-t border-[#dce5e1] pt-6">{tier.benefits.map((benefit) => <li key={benefit} className="flex gap-2 text-xs leading-5 text-[#405751]"><i className="ri-checkbox-circle-line mt-0.5 text-base text-[#356f60]" />{benefit}</li>)}</ul>
        {tier.key === "access" ? <Link href="/shop" className="mt-7 rounded-xl border border-[#173f38] px-4 py-3 text-center text-[11px] font-bold uppercase tracking-[.12em] transition hover:bg-[#173f38] hover:text-white">Shop EVLV</Link> : <button type="button" disabled={saving || status === "PENDING" || status === "APPROVED"} onClick={() => joinLaunchList(tier.key)} className="mt-7 rounded-xl bg-[#0b2f2c] px-4 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-white transition hover:bg-[#16483f] disabled:cursor-not-allowed disabled:opacity-50">{status === "PENDING" ? "Launch list saved" : status === "APPROVED" ? "Access active" : saving ? "Saving…" : `Choose ${tier.name}`}</button>}
      </article>)}</div>
      <section className="mx-auto mt-12 max-w-3xl rounded-2xl border border-[#d8e4df] bg-white p-6 shadow-[0_18px_45px_rgba(16,45,40,.05)] md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#4c766b]">Paid tiers: launch terms</p><h2 className="mt-2 font-display text-2xl font-semibold tracking-[-.03em]">What would your EVLV Points look like?</h2></div><strong className="text-2xl text-[#16483f]">${monthlySpend.toLocaleString()} / mo</strong></div>
        <p className="mt-3 text-xs leading-5 text-[#60706b]">Paid tiers are not open for signup yet. Move the monthly-order estimate to compare their launch terms.</p>
        <input aria-label="Monthly order estimate" type="range" min="100" max="10000" step="100" value={monthlySpend} onChange={(event) => setMonthlySpend(Number(event.target.value))} className="mt-7 h-2 w-full cursor-pointer accent-[#16483f]" />
        <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wide text-[#81908b]"><span>$100</span><span>$5,000</span><span>$10,000</span></div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">{[["Insider", "$9.99 / mo", 14, 1.4], ["VIP", "$19.99 / mo", 20, 2], ["Founder", "$99.99 / mo", 40, 4]].map(([name, price, pointsPerDollar, multiplier]) => { const points = monthlySpend * Number(pointsPerDollar); const value = points / 500; return <article key={String(name)} className="rounded-xl border border-[#dce5e1] bg-[#f9faf8] p-5"><p className="text-sm font-bold text-[#153c35]">{name}</p><p className="mt-1 text-xs text-[#60706b]">{price}</p><p className="mt-5 font-display text-2xl font-semibold tracking-[-.03em] text-[#16483f]">{points.toLocaleString()} Points</p><p className="mt-1 text-xs font-semibold text-[#356f60]">Worth ${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p><p className="mt-4 text-xs leading-5 text-[#52645f]">{multiplier}× base Points ({pointsPerDollar} per $1) at launch</p></article>; })}</div>
        <p className="mt-5 text-xs leading-5 text-[#60706b]">Launch calculator only: 500 EVLV Points = $1 of future eligible EVLV Credit. Paid-tier points and billing are not active until membership launches.</p>
      </section>
    </section>

    <section className="border-y border-[#dce5e1] bg-[#eaf4f0] py-20 md:py-24"><div className="mx-auto max-w-[1100px] px-5 md:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#4c766b]">How it works today</p><h2 className="mt-4 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">EVLV Credit is cash back.</h2><p className="mt-5 text-sm leading-7 text-[#52645f]">A paid US EVLV order of $200 or more earns $20 in EVLV Credit after payment clears. It remains in your account and can be applied to a future eligible checkout.</p></div><div className="mt-12 grid gap-4 md:grid-cols-3">{[["ri-hand-coin-line", "Earn", "A qualifying paid order", "$20 in EVLV Credit is issued once a paid US order of $200 or more clears."], ["ri-wallet-3-line", "Keep", "Your account balance", "Credit remains in your signed-in account until you decide to use it."], ["ri-shopping-bag-3-line", "Apply", "Use it at checkout", "Choose EVLV Credit at an eligible US checkout and it reduces the balance due."]].map(([icon, title, kicker, body]) => <article key={title} className="rounded-2xl border border-[#d8e4df] bg-white p-6"><i className={`${icon} text-2xl text-[#356f60]`} /><p className="mt-7 text-[10px] font-bold uppercase tracking-[.14em] text-[#638379]">{kicker}</p><h3 className="mt-2 text-lg font-bold text-[#153c35]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#60706b]">{body}</p></article>)}</div></div></section>

    <section className="bg-white py-20 md:py-28"><div className="mx-auto max-w-3xl px-5 text-center md:px-8"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#4c766b]">First access</p><h2 className="mt-4 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">Get launch priority.</h2><p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#52645f]">Choose a future paid tier above. We’ll save your interest, then contact the email attached to your EVLV account before paid membership opens.</p><div className="mx-auto mt-9 max-w-xl rounded-2xl border border-[#dce5e1] bg-[#f8faf8] p-6 text-left"><div className="flex rounded-xl bg-white p-1"><button type="button" onClick={() => setBilling("monthly")} className={`flex-1 rounded-lg px-4 py-3 text-xs font-bold ${billing === "monthly" ? "bg-[#0b2f2c] text-white" : "text-[#60706b]"}`}>Monthly</button><button type="button" onClick={() => setBilling("annual")} className={`flex-1 rounded-lg px-4 py-3 text-xs font-bold ${billing === "annual" ? "bg-[#0b2f2c] text-white" : "text-[#60706b]"}`}>Annual · two months included</button></div><p className="mt-5 text-sm font-semibold text-[#153c35]">{user && user.user_id !== "local" ? `Signed in as ${user.email}` : "Sign in to save your launch place"}</p><button type="button" onClick={() => joinLaunchList("prime")} disabled={saving || status === "PENDING" || status === "APPROVED"} className="mt-5 w-full rounded-xl bg-[#0b2f2c] px-5 py-4 text-[11px] font-bold uppercase tracking-[.14em] text-white transition hover:bg-[#16483f] disabled:cursor-not-allowed disabled:opacity-50">{buttonLabel}</button>{message && <p role="status" className="mt-4 text-center text-xs leading-5 text-[#52645f]">{message}</p>}</div><p className="mt-5 text-xs text-[#7b8b86]">Paid tiers are launch terms only. No payment is taken from this page.</p></div></section>
  </main>;
}
