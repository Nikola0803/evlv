"use client";

import { useState } from "react";

const FIRST_ORDER_RATE = 0.30;
const RECURRING_RATE = 0.15;
const AVERAGE_ORDER_VALUE = 250;

export function AffiliateCalculator() {
  const [orders, setOrders] = useState(12);
  const firstOrder = Math.round(orders * AVERAGE_ORDER_VALUE * FIRST_ORDER_RATE);
  const recurring = Math.round(orders * AVERAGE_ORDER_VALUE * RECURRING_RATE);
  const monthly = firstOrder + recurring;
  const annual = monthly * 12;

  return (
    <section id="calculator" className="evlv-program-calculator rounded-2xl border bg-white p-6 md:p-8">
      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#64897f]">Partner calculator</p>
      <div className="mt-4 flex items-end justify-between gap-4"><h3 className="font-display text-3xl font-semibold tracking-[-.035em]">See what you could make.</h3><span className="rounded-full bg-[#dcece6] px-3 py-1 text-[10px] font-bold uppercase tracking-[.1em] text-[#16483f]">30% first · 15% repeat</span></div>
      <div className="evlv-program-calculator-input mt-8 rounded-xl p-5">
        <div className="flex items-center justify-between"><label htmlFor="referrals-per-month" className="text-sm font-semibold text-[#102d28]">Referred paid orders per month</label><strong className="text-2xl text-[#16483f]">{orders}</strong></div>
        <input id="referrals-per-month" type="range" min="1" max="100" value={orders} onChange={(event) => setOrders(Number(event.target.value))} className="mt-5 h-2 w-full cursor-pointer accent-[#16483f]" />
        <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wide text-[#81908b]"><span>1</span><span>50</span><span>100</span></div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Metric label="Average order" value={`$${AVERAGE_ORDER_VALUE}`} />
        <Metric label="First + repeat estimate" value={`$${monthly.toLocaleString()}`} accent />
        <Metric label="Yearly estimate" value={`$${annual.toLocaleString()}`} />
      </div>
  <p className="mt-5 text-xs leading-5 text-[#60706b]">Estimate uses a $250 average paid order, one first-time order at 30% and one returning order at 15% per referred researcher. Attribution is retained for 60 days. Actual earnings depend on paid, eligible orders.</p>
    </section>
  );
}

function Metric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return <div className={`evlv-program-calculator-output rounded-xl border p-4 ${accent ? "evlv-program-calculator-output-featured" : ""}`}><p className="text-[10px] font-bold uppercase tracking-[.1em] text-[#64897f]">{label}</p><p className="mt-2 text-2xl font-bold tracking-[-.03em] text-[#102d28]">{value}</p></div>;
}
