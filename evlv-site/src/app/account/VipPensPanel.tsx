"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStoredToken } from "@/lib/auth";
import type { Pen } from "@/lib/pens-catalog";
import { useCurrency } from "@/lib/currency-context";

export function VipPensPanel() {
  const { formatPrice } = useCurrency();
  // Served by /api/pens after a server-side membership check; see PensPageClient.
  const [pens, setPens] = useState<Pen[]>([]);

  useEffect(() => {
    fetch("/api/pens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: getStoredToken() }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (Array.isArray(data?.pens)) setPens(data.pens); })
      .catch(() => { /* leave the list empty */ });
  }, []);

  return (
    <div>
      <div className="mb-6 overflow-hidden rounded-xl bg-charcoal p-6 md:p-8">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-copper">VIP Access</p>
        <h2 className="font-display text-2xl font-semibold text-ivory md:text-3xl">EVLV Pens</h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-ivory/60">
          Available exclusively to manually verified EVLV accounts. For laboratory research use only.
        </p>
        <Link
          href="/pens"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-copper px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal transition hover:bg-copper-light"
        >
          Shop All Pens <i className="ri-arrow-right-line" />
        </Link>
      </div>

      <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-charcoal/50">Available Now ({pens.length})</h3>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {pens.map((pen) => (
          <Link
            key={pen.slug}
            href={`/pens#${pen.slug}`}
            className="group flex items-start gap-4 rounded-lg border border-stone bg-ivory-soft p-4 transition hover:border-charcoal/30 hover:shadow-sm"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-charcoal/8 text-charcoal/50 group-hover:bg-copper/15 group-hover:text-copper">
              <i className="ri-medicine-bottle-line text-base" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-charcoal">{pen.name} Pen</p>
                <span className="shrink-0 text-sm font-semibold text-charcoal">{formatPrice(pen.usdPrice)}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-charcoal/50">{pen.dose} · 1 pen</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal/60 line-clamp-2">{pen.description}</p>
            </div>
          </Link>
        ))}
      </div>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-charcoal/40">
        Pens are for laboratory research use only. Not for human consumption.
      </p>
    </div>
  );
}
