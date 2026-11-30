import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Storefront availability | EVLV",
  description: "EVLV storefront availability by country.",
  robots: { index: false, follow: false },
};

export default async function UnavailablePage({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const { market } = await searchParams;
  const isCanada = market === "ca";
  return (
    <main className="min-h-screen bg-black px-6 py-10 text-white">
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-xl flex-col items-center justify-center text-center">
        <Image src="/logo/evlv-logo-light.webp" alt="EVLV" width={188} height={63} priority className="mb-12 h-auto w-36" />
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">Storefront availability</p>
        <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">{isCanada ? "EVLV Canada is coming soon." : "EVLV is not available in your country."}</h1>
        <p className="mt-6 max-w-md text-sm leading-7 text-white/70">
          {isCanada
            ? "We are preparing the Canadian storefront. Product availability, pricing and fulfillment details will be announced when it launches."
            : "We currently sell research products only through our United States, United Kingdom and Australian storefronts. We do not sell or ship to your location."}
        </p>
        <p className="mt-10 text-xs text-white/45">For research use only. Not for human or veterinary use.</p>
      </section>
    </main>
  );
}
