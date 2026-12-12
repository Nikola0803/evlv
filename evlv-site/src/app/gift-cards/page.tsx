import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GiftCardWallet } from "./GiftCardWallet";

export const metadata: Metadata = {
  title: "EVLV Digital Gift Cards | EVLV",
  description: "Redeem an EVLV digital gift card into your account credit and use it at an eligible checkout.",
  alternates: { canonical: "/gift-cards" },
};

export default function GiftCardsPage() {
  return <main className="evlv-program-page overflow-hidden bg-white text-[#111]">
    <section className="relative -mt-[90px] overflow-hidden bg-[#050505] pb-16 pt-[148px] text-white md:-mt-[100px] md:pb-24 md:pt-[174px]">
      <div className="absolute inset-0 opacity-60 [background:radial-gradient(circle_at_14%_28%,rgba(255,255,255,.15),transparent_25%),radial-gradient(circle_at_84%_64%,rgba(255,255,255,.09),transparent_30%)]" />
      <div className="relative mx-auto grid max-w-[1200px] gap-12 px-5 md:px-10 lg:grid-cols-[1fr_.8fr] lg:items-end">
        <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-white/55">EVLV Digital Gift Cards</p><h1 className="mt-5 max-w-3xl font-display text-5xl font-semibold leading-[.94] tracking-[-.05em] md:text-7xl">Give research access, on your terms.</h1><p className="mt-6 max-w-xl text-sm leading-7 text-white/68 md:text-base">A digital card becomes EVLV Credit in the recipient’s account: simple to redeem, ready for a future eligible checkout, and always tied to one secure sign-in.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/gift-cards/redeem" className="rounded-full bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-[#111] transition hover:bg-[#dedede]">Redeem a card</Link><Link href="/gift-cards/balance" className="rounded-full border border-white/25 px-6 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-white transition hover:bg-white/10">Check account credit</Link></div></div>
        <div className="relative mx-auto w-full max-w-[560px] lg:mr-0"><div className="absolute -inset-8 rounded-full bg-[#0ab36b]/20 blur-3xl" /><Image src="/images/gift-cards/evlv-gift-card-front.png" alt="EVLV $25 digital gift card" width={1536} height={1024} priority className="relative h-auto w-full rounded-[28px] shadow-[0_32px_90px_rgba(0,0,0,.52)]" /><p className="relative mt-5 text-center text-[10px] font-bold uppercase tracking-[.18em] text-white/45">Digital delivery · Redeem into EVLV Credit</p></div>
      </div>
    </section>
    <section className="bg-[#f4f4f4] py-16 md:py-24"><div className="mx-auto grid max-w-[1200px] gap-8 px-5 md:px-10 lg:grid-cols-[.85fr_1.15fr]"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#666]">Already have a card?</p><h2 className="mt-4 font-display text-4xl font-semibold leading-[1] tracking-[-.04em] md:text-5xl">Redeem it in one account.</h2><p className="mt-5 max-w-md text-sm leading-7 text-[#666]">Sign in, enter the code, and the full value is stored as EVLV Credit. It is then ready when you are.</p></div><GiftCardWallet /></div></section>
    <section className="py-16 md:py-24"><div className="mx-auto max-w-[1200px] px-5 md:px-10"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#666]">How it works</p><h2 className="mt-4 font-display text-4xl font-semibold tracking-[-.04em] md:text-5xl">Three simple steps. One account.</h2><div className="mt-10 grid gap-4 md:grid-cols-3">{[["01", "Receive your code", "Your EVLV digital card arrives with a unique redemption code."], ["02", "Redeem securely", "Sign in or create an account, then enter the code once."], ["03", "Use EVLV Credit", "The card value stays in your account for a future eligible checkout."]].map(([number, title, text]) => <article key={number} className="rounded-2xl border border-[#dedede] bg-white p-7"><p className="text-xs font-bold text-[#666]">{number}</p><h3 className="mt-8 font-display text-2xl font-semibold tracking-[-.03em]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#666]">{text}</p></article>)}</div></div></section>
    <section className="border-t border-[#dedede] bg-[#f4f4f4] py-16"><div className="mx-auto max-w-[820px] px-5 text-center"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#666]">Digital card delivery</p><h2 className="mt-4 font-display text-3xl font-semibold tracking-[-.04em] md:text-4xl">A gift that stays ready.</h2><p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#666]">Every EVLV digital card is designed for one recipient and one secure sign-in. The full amount becomes account credit after redemption—simple, trackable, and available for a future eligible checkout.</p></div></section>
  </main>;
}
