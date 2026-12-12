"use client";

import { useState } from "react";

const QUESTIONS = [
  ["How much can I earn?", "Approved EVLV partners earn 30% on a referred researcher's first eligible paid order and 15% on eligible returning paid orders. Partner Command shows the commission recorded for each order."],
  ["When is commission recorded?", "A conversion appears after an eligible order is paid. The dashboard separates pending, available, and paid commission so you can see the status at a glance."],
  ["How long is a referral tracked?", "A visit through your approved link or code is retained for 60 days. Attribution and eligibility are resolved by the order system, then shown in Partner Command."],
  ["Do I need a large following?", "No. We review relevance, trust, content quality, and audience fit—not only raw follower count."],
  ["What can partners publish?", "Partners may discuss product identity, quality documentation, and lawful research procurement. Human-use, dosing, administration, therapeutic, or outcome claims are not permitted."],
  ["How do payouts work?", "When your commission becomes available, request payout from Partner Command using the payout method saved in your account. The dashboard keeps the history visible."],
] as const;

export function AffiliateFaq() {
  const [open, setOpen] = useState(0);
  return <div className="overflow-hidden rounded-2xl border border-[#cedbd6] bg-white">{QUESTIONS.map(([question, answer], index) => <div key={question} className="border-b border-[#e4ebe8] last:border-0"><button type="button" onClick={() => setOpen(open === index ? -1 : index)} className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-7"><span className="text-sm font-bold text-[#102d28]">{question}</span><i className={`${open === index ? "ri-subtract-line" : "ri-add-line"} text-lg text-[#356f60]`} /></button>{open === index && <p className="px-5 pb-5 text-sm leading-6 text-[#60706b] sm:px-7 sm:pb-6">{answer}</p>}</div>)}</div>;
}
