"use client";

import Image from "next/image";
import { useState } from "react";

const quickAmounts = [25, 50, 100, 200] as const;
const field = "mt-1.5 w-full rounded-lg border border-[#dedede] bg-white px-3 py-2.5 text-sm text-[#111] outline-none transition placeholder:text-[#a0a0a0] focus:border-[#0a8e58] focus:ring-2 focus:ring-[#0a8e58]/10";

export function GiftCardPurchase() {
  const [amount, setAmount] = useState(50);
  const [recipient, setRecipient] = useState("gift");
  const [arrival, setArrival] = useState("now");
  const [note, setNote] = useState("");

  const chooseAmount = (value: number) => setAmount(Math.max(10, Math.min(500, value)));
  return <section aria-label="Purchase an EVLV gift card" className="mx-auto mt-10 max-w-[930px]">
    <div className="grid items-start gap-7 lg:grid-cols-[420px_1fr]">
      <div className="space-y-4">
        <div className="rounded-[15px] border border-[#dedede] bg-white p-3 shadow-[0_12px_32px_rgba(0,0,0,.06)]">
          <div className="relative overflow-hidden rounded-[11px] bg-[#050505]"><Image src="/images/gift-cards/evlv-gift-card-front.png" alt={`EVLV $${amount} digital gift card`} width={1536} height={1024} className="h-auto w-full" /><span className="absolute bottom-[11%] left-[9%] h-[29%] w-[38%] bg-[#060807]" /><strong className="absolute bottom-[12%] left-[10%] font-display text-4xl tracking-[-.07em] text-white">${amount}</strong></div>
          <p className="px-1 pb-1 pt-3 text-[11px] leading-5 text-[#777]">Your note will appear with this card. It arrives as an EVLV digital delivery.</p>
        </div>

        <fieldset className="rounded-[15px] border border-[#dedede] bg-white p-5"><legend className="px-1 text-sm font-bold">Who it&apos;s for</legend><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => setRecipient("gift")} className={`rounded-lg border p-3 text-left text-xs transition ${recipient === "gift" ? "border-[#0a8e58] bg-[#edf9f2]" : "border-[#dedede]"}`}><b className="block text-[#111]">Send as a gift</b><span className="mt-1 block text-[#777]">Email a card to them</span></button><button type="button" onClick={() => setRecipient("self")} className={`rounded-lg border p-3 text-left text-xs transition ${recipient === "self" ? "border-[#0a8e58] bg-[#edf9f2]" : "border-[#dedede]"}`}><b className="block text-[#111]">For my balance</b><span className="mt-1 block text-[#777]">Deliver it to me</span></button></div>
          {recipient === "gift" && <div className="mt-5 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-[#555]">Their name<input className={field} placeholder="Recipient name" /></label><label className="text-xs font-semibold text-[#555]">From<input className={field} placeholder="Your name" /></label><label className="col-span-2 text-xs font-semibold text-[#555]">Their email<input type="email" className={field} placeholder="recipient@email.com" /></label><label className="col-span-2 text-xs font-semibold text-[#555]">Their email, again<input type="email" className={field} placeholder="Confirm recipient email" /></label></div>}
          <label className="mt-5 block text-xs font-semibold text-[#555]">Note <span className="font-normal text-[#999]">{note.length}/250</span><textarea value={note} onChange={(event) => setNote(event.target.value.slice(0, 250))} rows={4} maxLength={250} className={field} placeholder="A note for your recipient" /></label><p className="mt-2 text-[10px] leading-4 text-[#888]">Keep the note to the gift itself. No payment information or external links.</p>
        </fieldset>

        <fieldset className="rounded-[15px] border border-[#dedede] bg-white p-5"><legend className="px-1 text-sm font-bold">When it arrives</legend><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => setArrival("now")} className={`rounded-lg border p-3 text-left text-xs transition ${arrival === "now" ? "border-[#0a8e58] bg-[#edf9f2]" : "border-[#dedede]"}`}><b className="block text-[#111]">Right after I pay</b><span className="mt-1 block text-[#777]">In a few minutes</span></button><button type="button" onClick={() => setArrival("later")} className={`rounded-lg border p-3 text-left text-xs transition ${arrival === "later" ? "border-[#0a8e58] bg-[#edf9f2]" : "border-[#dedede]"}`}><b className="block text-[#111]">On a date I choose</b><span className="mt-1 block text-[#777]">Scheduled delivery</span></button></div>{arrival === "later" && <label className="mt-4 block text-xs font-semibold text-[#555]">Delivery date<input type="date" className={field} /></label>}</fieldset>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-28">
        <section className="rounded-[15px] border border-[#dedede] bg-white p-5"><label className="text-sm font-bold">Amount</label><div className="mt-3 flex items-end justify-between"><strong className="font-display text-4xl tracking-[-.06em]">${amount.toFixed(2)}</strong><span className="text-[10px] text-[#888]">$10 to $500 · USD</span></div><input aria-label="Gift card amount" type="range" min="10" max="500" step="5" value={amount} onChange={(event) => chooseAmount(Number(event.target.value))} className="mt-5 w-full accent-[#0a8e58]" /><div className="mt-4 grid grid-cols-4 gap-2">{quickAmounts.map((value) => <button key={value} type="button" onClick={() => chooseAmount(value)} className={`rounded-lg border py-2 text-xs font-bold transition ${amount === value ? "border-[#0a8e58] bg-[#edf9f2] text-[#075d3b]" : "border-[#dedede] text-[#333]"}`}>${value}</button>)}</div><label className="mt-3 flex items-center rounded-lg border border-[#dedede] px-3 text-sm"><span className="text-[#777]">$</span><input aria-label="Exact gift card amount" inputMode="numeric" value={amount} onChange={(event) => chooseAmount(Number(event.target.value) || 0)} className="w-full bg-transparent px-2 py-2.5 outline-none" /></label></section>

        <section className="rounded-[15px] border border-[#dedede] bg-white p-5"><h2 className="text-sm font-bold">Your details</h2><p className="mt-1 text-[11px] text-[#777]">For the receipt and payment confirmation.</p><label className="mt-4 block text-xs font-semibold text-[#555]">Your email<input type="email" className={field} placeholder="you@email.com" /></label><div className="mt-3 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-[#555]">First name<input className={field} /></label><label className="text-xs font-semibold text-[#555]">Last name<input className={field} /></label></div><div className="mt-3 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-[#555]">Billing country<select defaultValue="US" className={field}><option value="US">United States</option><option value="CA">Canada</option><option value="GB">United Kingdom</option><option value="AU">Australia</option></select></label><label className="text-xs font-semibold text-[#555]">Billing ZIP<input className={field} /></label></div></section>

        <section className="rounded-[15px] border border-[#dedede] bg-white p-5"><h2 className="text-sm font-bold">Summary</h2><dl className="mt-4 space-y-3 text-xs"><div className="flex justify-between"><dt className="text-[#777]">EVLV digital gift card</dt><dd className="font-bold">${amount.toFixed(2)}</dd></div><div className="flex justify-between"><dt className="text-[#777]">Delivery</dt><dd>By email</dd></div><div className="flex justify-between"><dt className="text-[#777]">Shipping</dt><dd>None needed</dd></div><div className="flex justify-between border-t border-[#e8e8e8] pt-3 text-sm font-bold"><dt>Total</dt><dd>${amount.toFixed(2)}</dd></div></dl><button type="button" disabled className="mt-5 w-full rounded-full bg-[#111] px-4 py-3.5 text-sm font-bold text-white opacity-55">Continue to secure payment</button><ul className="mt-4 space-y-2 border-t border-[#e8e8e8] pt-4 text-[10px] leading-4 text-[#777]"><li>✓ No expiry or account fees.</li><li>✓ Redeemed value becomes EVLV Credit.</li><li>✓ Credit is available at a future eligible checkout.</li></ul></section>
      </aside>
    </div>
  </section>;
}
