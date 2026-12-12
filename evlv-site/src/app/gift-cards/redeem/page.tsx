import type { Metadata } from "next";
import Link from "next/link";
import { GiftCardWallet } from "../GiftCardWallet";

export const metadata: Metadata = { title: "Redeem an EVLV Gift Card | EVLV", robots: { index: false, follow: true } };

export default function RedeemGiftCardPage() {
  return <main className="evlv-program-page min-h-[70vh] bg-[#f4f4f4] px-5 pb-20 pt-28 md:px-10 md:pt-36"><div className="mx-auto max-w-2xl"><Link href="/gift-cards" className="text-[11px] font-bold uppercase tracking-[.12em] text-[#666]">← EVLV Gift Cards</Link><h1 className="mt-8 font-display text-5xl font-semibold tracking-[-.05em] md:text-6xl">Redeem your card.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-[#666]">Sign in with the account that should hold the credit, then enter the code exactly as it appears on your card.</p><div className="mt-10"><GiftCardWallet /></div></div></main>;
}
