"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStoredToken } from "@/lib/auth";
import type { Pen } from "@/lib/pens-catalog";
import { useCurrency } from "@/lib/currency-context";

function PenCard({
  pen,
  formatPrice,
  isCanada,
}: {
  pen: Pen;
  formatPrice: (n: number) => string;
  isCanada: boolean;
}) {
  const displayPrice = isCanada ? pen.cadPrice : pen.usdPrice;

  return (
    <article
      id={pen.slug}
      className="group flex flex-col overflow-hidden rounded-xl border border-stone bg-white transition hover:border-charcoal/20 hover:shadow-md"
    >
      <div className="flex aspect-[4/3] items-center justify-center bg-charcoal/5">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-charcoal/10">
          <i className="ri-medicine-bottle-line text-3xl text-charcoal/40" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {pen.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-copper/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-copper">
              {tag}
            </span>
          ))}
        </div>

        <h3 className="font-display text-lg font-semibold text-charcoal">{pen.name}</h3>
        <p className="text-xs font-medium text-charcoal/50">{pen.subtitle}</p>

        <p className="mt-2 flex-1 text-xs leading-relaxed text-charcoal/60">{pen.description}</p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone pt-4">
          <div>
            <p className="font-display text-lg font-semibold text-charcoal">
              ${displayPrice.toFixed(2)} {isCanada ? "CAD" : "USD"}
            </p>
            <p className="text-[10px] text-charcoal/40">
              {pen.dose} · {pen.doses} doses
            </p>
          </div>
          <button
            type="button"
            className="rounded-md bg-charcoal px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-ivory transition hover:bg-charcoal/80"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}

function VipGate() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <div className="mb-5 flex justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-copper/15">
          <i className="ri-vip-crown-line text-2xl text-copper" />
        </div>
      </div>
      <h2 className="font-display text-2xl font-semibold text-charcoal">Verified accounts only</h2>
      <p className="mt-3 text-sm leading-relaxed text-charcoal/60">
        This section of the catalogue is available to accounts EVLV has manually verified. Sign in to check your access, or contact us to request verification.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/account?tab=vip-pens"
          className="rounded-md bg-copper px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal transition hover:bg-copper-light"
        >
          Go to My Account
        </Link>
        <Link
          href="/shop"
          className="rounded-md border border-charcoal px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal transition hover:bg-charcoal hover:text-ivory"
        >
          Shop Vials
        </Link>
      </div>
    </div>
  );
}

export function PensPageClient() {
  // The catalogue is fetched from /api/pens, which checks membership with the
  // CRM on the server. Nothing about the products ships in this bundle.
  const [pens, setPens] = useState<Pen[] | null>(null);
  const [isCanada, setIsCanada] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    fetch("/api/pens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: getStoredToken() }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.pens) && data.pens.length > 0) {
          setPens(data.pens);
          setIsCanada(Boolean(data.isCanada));
        }
      })
      .catch(() => { /* stay gated */ })
      .finally(() => setMounted(true));
  }, []);

  const canSee = pens !== null;
  const isVip = canSee && !isCanada;

  return (
    <>
      <section className="cp-info-hero -mt-[90px] bg-charcoal pb-20 pt-[150px] text-center text-white md:-mt-[100px] md:pb-32 md:pt-[170px]">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[3px] text-white/50">Restricted catalogue</p>
          <h1 className="mb-4 font-display text-4xl font-semibold md:text-5xl lg:text-6xl">Member Catalogue.</h1>
          <p className="mx-auto max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
            A restricted section of the EVLV catalogue for manually verified accounts. For laboratory research use only.
          </p>
          {canSee && (
            <div className="mt-6 flex flex-wrap justify-center gap-6 text-[11px] font-semibold uppercase tracking-[0.15em] text-white/50">
              <span className="flex items-center gap-1.5"><i className="ri-check-line text-copper" /> Sterile &amp; lyophilised</span>
              <span className="flex items-center gap-1.5"><i className="ri-check-line text-copper" /> &gt;99% purity</span>
              <span className="flex items-center gap-1.5"><i className="ri-check-line text-copper" /> Certificate of analysis</span>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          {!mounted ? null : !canSee ? (
            <VipGate />
          ) : (
            <>
              {!isCanada && isVip && (
                <div className="mb-10 flex items-center gap-3 rounded-lg border border-copper/30 bg-copper/8 px-5 py-3.5 text-sm text-charcoal">
                  <i className="ri-vip-crown-line text-copper" />
                  <span>You&rsquo;re viewing pens as a VIP member. Pens ship to the US and Canada.</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {pens.map((pen) => (
                  <PenCard key={pen.slug} pen={pen} formatPrice={formatPrice} isCanada={isCanada} />
                ))}
              </div>

              <div className="mt-16 rounded-xl border border-stone bg-ivory-soft p-8 text-center">
                <i className="ri-flask-line text-2xl text-charcoal/30" />
                <p className="mt-3 text-sm font-semibold text-charcoal">Research Use Only</p>
                <p className="mt-1 max-w-lg mx-auto text-xs leading-relaxed text-charcoal/50">
                  EVLV pens are intended for in-vitro laboratory research purposes only. Not intended for human consumption, therapeutic use, or veterinary use. Sold to qualified researchers only.
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
