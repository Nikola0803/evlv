import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GiftCardWallet } from "../GiftCardWallet";

export const metadata: Metadata = { title: "EVLV Credit Balance | EVLV", robots: { index: false, follow: true } };

export default function GiftCardBalancePage() {
  return <main className="evlv-program-page relative min-h-[70vh] overflow-hidden bg-[#f4f4f4] px-5 pb-20 pt-28 md:px-10 md:pt-36"><div className="pointer-events-none absolute -right-40 top-20 hidden w-[720px] opacity-45 lg:block"><Image src="/images/gift-cards/evlv-gift-card-angle.png" alt="" width={1536} height={1024} className="h-auto w-full" /></div><div className="relative mx-auto max-w-2xl"><Link href="/gift-cards" className="text-[11px] font-bold uppercase tracking-[.12em] text-[#666]">← EVLV Gift Cards</Link><h1 className="mt-8 font-display text-5xl font-semibold tracking-[-.05em] md:text-6xl">Your account credit.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-[#666]">Sign in to see the EVLV Credit available in your account. Redeemed digital cards appear in the same secure balance.</p><div className="mt-10"><GiftCardWallet balanceOnly /></div></div></main>;
}
