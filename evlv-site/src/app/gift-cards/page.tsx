import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GiftCardPurchase } from "./GiftCardPurchase";
import { GiftCardWallet } from "./GiftCardWallet";

export const metadata: Metadata = {
  title: "EVLV Digital Gift Cards | EVLV",
  description: "Digital EVLV gift cards become secure account credit after redemption.",
  alternates: { canonical: "/gift-cards" },
};

const steps = [["01", "Choose the amount", "Pick a value, add a recipient and leave a note."], ["02", "We deliver it securely", "The recipient receives a code tied to their email."], ["03", "They redeem when ready", "One redemption turns the full value into EVLV Credit."]];

export default function GiftCardsPage() {
  return <main className="evlv-program-page overflow-hidden bg-[#f4f4f4] text-[#111]">
    <section className="relative -mt-[90px] overflow-hidden bg-[#050505] pb-16 pt-[148px] text-white md:-mt-[100px] md:pb-24 md:pt-[174px]">
      <div className="absolute inset-0 opacity-70 [background:radial-gradient(circle_at_6%_8%,rgba(10,179,107,.38),transparent_28%),radial-gradient(circle_at_92%_64%,rgba(10,179,107,.2),transparent_30%)]" />
      <div className="relative mx-auto max-w-[1200px] px-5 md:px-10"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-white/55">EVLV digital gift cards</p><h1 className="mt-5 max-w-3xl font-display text-5xl font-semibold leading-[.94] tracking-[-.05em] md:text-7xl">Give a research gift.</h1><p className="mt-6 max-w-xl text-sm leading-7 text-white/68 md:text-base">Choose an amount, add a note, and let a recipient turn it into EVLV Credit whenever they are ready.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="#send-a-gift" className="rounded-full bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-[#111] transition hover:bg-[#dedede]">Send a gift</Link><Link href="/gift-cards/balance" className="rounded-full border border-white/25 px-6 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-white transition hover:bg-white/10">Check balance</Link></div><div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold text-white/60"><span>✓ Digital delivery</span><span>✓ One secure redemption</span><span>✓ Stored as account credit</span></div></div>
    </section>

    <section id="send-a-gift" className="py-14 md:py-24"><div className="mx-auto grid max-w-[1200px] gap-8 px-5 md:px-10 lg:grid-cols-[.88fr_1.12fr] lg:items-start"><div className="lg:sticky lg:top-28"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#666]">EVLV gift card</p><h2 className="mt-4 max-w-md font-display text-4xl font-semibold leading-[.98] tracking-[-.05em] md:text-6xl">Choose it. Send it. They choose.</h2><p className="mt-5 max-w-md text-sm leading-7 text-[#666]">No physical shipping and no guessing at a product. The recipient claims their value into one EVLV account, then uses it at a future eligible checkout.</p><div className="relative mt-8 overflow-hidden rounded-[22px] bg-[#0a0a0a] p-5"><div className="absolute -right-12 -top-8 h-48 w-48 rounded-full bg-[#0ab36b]/30 blur-3xl" /><Image src="/images/gift-cards/evlv-gift-card-angle.png" alt="Angled EVLV digital gift card" width={1536} height={1024} className="relative h-auto w-full" /></div></div><GiftCardPurchase /></div></section>

    <section className="border-y border-[#dedede] bg-white py-16 md:py-24"><div className="mx-auto max-w-[1200px] px-5 md:px-10"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#666]">How it works</p><h2 className="mt-4 font-display text-4xl font-semibold tracking-[-.04em] md:text-5xl">Three steps. One account.</h2><div className="mt-10 grid gap-4 md:grid-cols-3">{steps.map(([number, title, text]) => <article key={number} className="rounded-2xl border border-[#dedede] p-7"><p className="text-xs font-bold text-[#0a8e58]">{number}</p><h3 className="mt-8 font-display text-2xl font-semibold tracking-[-.03em]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#666]">{text}</p></article>)}</div></div></section>

    <section className="py-16 md:py-24"><div className="mx-auto grid max-w-[1200px] gap-8 px-5 md:px-10 lg:grid-cols-[.85fr_1.15fr]"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#666]">Already have a card?</p><h2 className="mt-4 font-display text-4xl font-semibold leading-[1] tracking-[-.04em] md:text-5xl">Redeem it in one account.</h2><p className="mt-5 max-w-md text-sm leading-7 text-[#666]">Sign in, enter the code, and the full value is stored as EVLV Credit. It is then ready when you are.</p><Link href="/gift-cards/redeem" className="mt-6 inline-flex rounded-full bg-[#111] px-6 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-white">Redeem a card</Link></div><GiftCardWallet /></div></section>
  </main>;
}
