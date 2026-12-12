"use client";

import Image from "next/image";
import { useState } from "react";

const amounts = [25, 50, 100, 200] as const;

export function GiftCardPurchase() {
  const [amount, setAmount] = useState<number>(50);
  const [delivery, setDelivery] = useState<"now" | "later">("now");

  return <section className="rounded-[24px] border border-[#dedede] bg-white p-5 shadow-[0_18px_50px_rgba(0,0,0,.08)] md:p-7">
    <div className="relative overflow-hidden rounded-[18px] bg-[#050505] p-4 sm:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_20%,rgba(10,179,107,.42),transparent_36%)]" />
      <Image src="/images/gift-cards/evlv-gift-card-front.png" alt={`EVLV $${amount} digital gift card`} width={1536} height={1024} className="relative h-auto w-full rounded-[16px]" />
      <div className="pointer-events-none absolute bottom-[18%] left-[13%] font-display text-3xl font-semibold tracking-[-.06em] text-white sm:text-5xl">${amount}</div>
    </div>

    <div className="mt-6 flex rounded-xl bg-[#f2f2f2] p-1 text-xs font-bold">
      <button type="button" onClick={() => setDelivery("now")} className={`flex-1 rounded-lg px-3 py-2.5 transition ${delivery === "now" ? "bg-white text-[#111] shadow-sm" : "text-[#777]"}`}>Send as a gift</button>
      <button type="button" onClick={() => setDelivery("later")} className={`flex-1 rounded-lg px-3 py-2.5 transition ${delivery === "later" ? "bg-white text-[#111] shadow-sm" : "text-[#777]"}`}>For my balance</button>
    </div>

    <div className="mt-6">
      <div className="flex items-baseline justify-between"><label className="text-sm font-bold">Choose an amount</label><span className="text-xs text-[#777]">USD</span></div>
      <div className="mt-3 grid grid-cols-4 gap-2">{amounts.map((value) => <button key={value} type="button" onClick={() => setAmount(value)} className={`rounded-xl border px-2 py-3 text-sm font-bold transition ${amount === value ? "border-[#0a8e58] bg-[#e9f8f0] text-[#075d3b]" : "border-[#dedede] text-[#222] hover:border-[#999]"}`}>${value}</button>)}</div>
      <label className="mt-3 block text-[11px] font-bold uppercase tracking-[.12em] text-[#666]">Custom amount</label>
      <div className="mt-2 flex items-center rounded-xl border border-[#dedede] px-4"><span className="text-sm text-[#777]">$</span><input inputMode="numeric" value={amount} min={10} max={500} onChange={(event) => setAmount(Math.max(10, Math.min(500, Number(event.target.value) || 0)))} className="w-full bg-transparent px-2 py-3 text-sm font-semibold outline-none" /></div>
    </div>

    {delivery === "now" ? <div className="mt-6 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-[#555]">Their name<input placeholder="Recipient name" className="mt-2 w-full rounded-xl border border-[#dedede] px-3 py-3 text-sm text-[#111] outline-none focus:border-[#0a8e58]" /></label><label className="text-xs font-semibold text-[#555]">Their email<input type="email" placeholder="recipient@email.com" className="mt-2 w-full rounded-xl border border-[#dedede] px-3 py-3 text-sm text-[#111] outline-none focus:border-[#0a8e58]" /></label><label className="sm:col-span-2 text-xs font-semibold text-[#555]">A note <span className="font-normal text-[#888]">(optional)</span><textarea rows={3} placeholder="A note for your recipient" className="mt-2 w-full resize-none rounded-xl border border-[#dedede] px-3 py-3 text-sm text-[#111] outline-none focus:border-[#0a8e58]" /></label></div> : <p className="mt-6 rounded-xl bg-[#f3f8f5] px-4 py-3 text-sm leading-6 text-[#276447]">The card will be delivered to your EVLV account after payment, ready to redeem into your balance.</p>}

    <div className="mt-6 border-t border-[#e7e7e7] pt-5"><div className="flex items-center justify-between text-sm"><span className="text-[#666]">Digital gift card</span><strong>${amount.toFixed(2)}</strong></div><button type="button" disabled className="mt-5 w-full rounded-full bg-[#111] px-5 py-4 text-sm font-bold text-white opacity-55">Secure checkout opening shortly</button><p className="mt-3 text-center text-[11px] leading-5 text-[#777]">Digital delivery, recipient scheduling, and secure payment are being connected before cards are opened for purchase.</p></div>
  </section>;
}
