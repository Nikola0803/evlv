import Link from "next/link";

/**
 * Pre-footer "Buy One, Get One Free" band. The vial photograph is painted as a
 * masked background layer so its rectangular edges dissolve into the white page
 * (feathered on the sides and bottom; the top meets the headline block), giving
 * a seamless, edgeless look on any viewport width.
 */
const FEATHER = [
  "linear-gradient(to bottom, #000 58%, transparent 100%)",
  "linear-gradient(to right, transparent 0%, #000 15%, #000 85%, transparent 100%)",
].join(", ");

export function PreFooterBogo() {
  return (
    <section
      aria-label="Buy one, get one free"
      className="relative overflow-hidden border-t border-stone/60 bg-white"
    >
      <div className="mx-auto max-w-[1040px] px-5 pt-16 text-center md:pt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-copper">
          Black Friday
        </p>
        <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.04] text-charcoal md:text-6xl">
          Buy One, Get One Free
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-soft-gray md:text-base">
          Add any two research vials and the lower-priced one is on us. Supplied strictly for
          laboratory research &mdash; not for human or veterinary use.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-flex items-center gap-2 rounded-md bg-sage-deep px-8 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-charcoal"
        >
          Shop the offer
          <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
        </Link>
      </div>

      <div
        role="img"
        aria-label="EVLV research vials — for research purposes only"
        className="mx-auto -mt-2 h-[300px] w-full max-w-[1400px] bg-center bg-no-repeat md:h-[460px]"
        style={{
          backgroundImage: "url(/images/promo/bogo-vials.webp)",
          backgroundSize: "cover",
          WebkitMaskImage: FEATHER,
          maskImage: FEATHER,
          WebkitMaskComposite: "source-in",
          maskComposite: "intersect",
        }}
      />
    </section>
  );
}
