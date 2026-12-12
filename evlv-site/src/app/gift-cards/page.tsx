import type { Metadata } from "next";
import Link from "next/link";
import { GiftCardPurchase } from "./GiftCardPurchase";
import { GiftCardWallet } from "./GiftCardWallet";

export const metadata: Metadata = {
  title: "EVLV Digital Gift Cards | EVLV",
  description: "Digital EVLV gift cards become secure account credit after redemption.",
  alternates: { canonical: "/gift-cards" },
};

const steps = [["01", "Choose an amount and write a note", "Pick the value and words your recipient will see with their EVLV card."], ["02", "It arrives by email", "After payment, the card and its secure code are delivered to the chosen inbox."], ["03", "They redeem it into credit", "One redemption stores the full value as EVLV Credit for a future eligible checkout."]];
const answers = [["Does it expire?", "No. EVLV digital card value does not expire or lose value through account fees."], ["Can I use a promotion on it?", "Gift cards are paid at face value. Promotions and account credit do not apply when buying a card."], ["Can it be exchanged for cash?", "Gift cards are not exchangeable for cash except where required by law."], ["How is it redeemed?", "The recipient signs in, enters the unique code once, and the full value becomes EVLV Credit."]];

export default function GiftCardsPage() {
  return <main className="evlv-program-page bg-[#f5f5f5] pb-20 pt-28 text-[#111] md:pt-36">
    <section className="mx-auto max-w-[930px] px-5"><div className="mx-auto max-w-[620px] text-center"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#0a8e58]">EVLV gift cards</p><h1 className="mt-3 font-display text-5xl font-semibold tracking-[-.06em] md:text-6xl">Give a lab a gift.</h1><p className="mt-4 text-sm leading-7 text-[#666]">Choose an amount, add a note, and it arrives by email as a digital EVLV card. The recipient redeems it into account credit when they&apos;re ready.</p><div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[11px] font-semibold text-[#4f6e5d]"><span>✓ Never expires</span><span>✓ No account fees</span><span>✓ Delivered by email</span></div></div><GiftCardPurchase /></section>

    <section className="mx-auto mt-20 max-w-[930px] border-t border-[#dedede] px-5 pt-14"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0a8e58]">How it works</p><h2 className="mt-3 font-display text-4xl font-semibold tracking-[-.05em]">Three steps, one card.</h2><div className="mt-8 grid gap-3 md:grid-cols-3">{steps.map(([number, title, text]) => <article key={number} className="rounded-xl border border-[#dedede] bg-white p-5"><p className="text-xs font-bold text-[#0a8e58]">{number}</p><h3 className="mt-6 font-display text-xl font-semibold tracking-[-.035em]">{title}</h3><p className="mt-3 text-xs leading-5 text-[#666]">{text}</p></article>)}</div></section>

    <section className="mx-auto mt-16 grid max-w-[930px] gap-8 px-5 lg:grid-cols-[.85fr_1.15fr]"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0a8e58]">Plain answers</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-.05em]">Made to be spent, never to run out.</h2><p className="mt-4 text-sm leading-7 text-[#666]">Holding a card already? <Link href="/gift-cards/redeem" className="font-bold text-[#111] underline underline-offset-4">Redeem it</Link> or <Link href="/gift-cards/balance" className="font-bold text-[#111] underline underline-offset-4">check your balance</Link>.</p></div><div className="divide-y divide-[#dedede] rounded-xl border border-[#dedede] bg-white">{answers.map(([question, answer]) => <details key={question} className="group p-4"><summary className="cursor-pointer list-none text-sm font-bold"><span className="flex items-center justify-between gap-5">{question}<i className="not-italic text-lg font-normal text-[#777] group-open:rotate-45">+</i></span></summary><p className="pt-3 text-xs leading-5 text-[#666]">{answer}</p></details>)}</div></section>

    <section className="mx-auto mt-16 max-w-[930px] px-5"><div className="rounded-2xl border border-[#dedede] bg-white p-6 md:p-8"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0a8e58]">Already have a card?</p><div className="mt-4 grid gap-7 lg:grid-cols-[.8fr_1.2fr]"><div><h2 className="font-display text-3xl font-semibold tracking-[-.05em]">Redeem it into your account.</h2><p className="mt-3 text-sm leading-6 text-[#666]">A card is redeemed once, then its full value becomes EVLV Credit.</p></div><GiftCardWallet /></div></div></section>
  </main>;
}
