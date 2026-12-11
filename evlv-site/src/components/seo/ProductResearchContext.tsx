import Link from "next/link";
import type { ProductSeoContent } from "@/lib/product-seo-content";

export function ProductResearchContext({ content, related }: { content: ProductSeoContent; related: ProductSeoContent["related"] }) {
  return (
    <section className="border-t border-stone bg-white py-14 md:py-20" aria-labelledby="product-research-context-heading">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-copper">Mechanism and research overview</p>
          <h2 id="product-research-context-heading" className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">{content.heading}</h2>
          <p className="mt-5 text-base leading-8 text-soft-gray">{content.body}</p>
          {related.length > 0 && (
            <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-soft-gray">
              <span>Related listings:</span>
              {related.map((item) => (
                <Link key={item.slug} href={`/shop/${item.slug}`} className="rounded-full border border-stone bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal transition hover:border-sage-deep/40">{item.label}</Link>
              ))}
            </p>
          )}
          <p className="mt-6 text-xs leading-6 text-soft-gray">Summary of published research literature, provided for context only. For laboratory research use only. Not for human or veterinary use. EVLV does not provide dosing, administration, or therapeutic guidance.</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">Research questions</p>
          <div className="mt-5 space-y-3">
            {content.faq.map((item) => (
              <details key={item.question} className="rounded-lg border border-stone bg-ivory-soft p-5" open>
                <summary className="cursor-pointer list-none pr-6 font-semibold">{item.question}</summary>
                <p className="mt-3 text-sm leading-7 text-soft-gray">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
