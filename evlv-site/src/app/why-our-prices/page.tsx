import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { blockOnNonEvlvBrand } from "@/lib/brand";
import { getCatalogProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Why EVLV Prices Are Different | EVLV Peptides",
  description: "See how EVLV keeps research peptide pricing clear while retaining lot-level documentation and quality controls.",
  alternates: { canonical: "/why-our-prices" },
};

const FEATURED = ["evlv-3-10mg", "bpc-157-10mg", "tb-500-10mg", "ghk-cu-100mg", "cjc-ipa-blend-10mg"];
const dollar = (value: number) => `$${value.toFixed(2)}`;

function IconCard({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return <article className="rounded-2xl border border-[#dedede] bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,.03)]"><span className="text-[10px] font-bold tracking-[.15em] text-neutral-400">{number}</span><h3 className="mt-5 font-display text-xl font-semibold tracking-[-.025em]">{title}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{children}</p></article>;
}

export default async function WhyOurPricesPage() {
  blockOnNonEvlvBrand();
  const catalog = await getCatalogProducts();
  const featured = FEATURED.map((slug) => catalog.find((product) => product.slug === slug)).filter(Boolean);
  const lead = featured[0] ?? catalog.find((product) => product.inStock) ?? catalog[0];
  const regular = lead?.compareAtPrice && lead.compareAtPrice > lead.price ? lead.compareAtPrice : lead?.price ?? 0;
  const saving = regular > (lead?.price ?? 0) ? Math.round((1 - (lead?.price ?? 0) / regular) * 100) : null;

  return (
    <main className="min-h-screen bg-[#f5f5f5] pb-24 text-[#111] md:pb-32">
      <section className="px-5 pt-16 text-center md:pt-24">
        <p className="text-[10px] font-bold uppercase tracking-[.22em] text-neutral-500">Why our prices</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-semibold leading-[.98] tracking-[-.055em] md:text-6xl">Fair prices. No shortcuts on <span className="underline decoration-2 underline-offset-4">testing.</span></h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-neutral-600 md:text-base">A clear look at how EVLV prices research products, what stays protected, and what to compare before you place an order.</p>
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 overflow-hidden rounded-2xl border border-[#dedede] bg-white sm:grid-cols-4">
          {["Lot-level records", "Clear pricing", "Secure checkout", "Research-only"].map((item, index) => <div key={item} className={`px-3 py-4 text-[10px] font-bold uppercase tracking-[.09em] text-neutral-600 ${index ? "border-l border-[#e6e6e6]" : ""}`}>{item}</div>)}
        </div>
      </section>

      {lead && <section className="mx-auto mt-12 max-w-3xl px-5 md:mt-16">
        <div className="relative grid overflow-hidden rounded-[24px] border border-[#dedede] bg-white shadow-[0_18px_50px_rgba(0,0,0,.08)] md:grid-cols-2">
          <div className="flex min-h-[320px] flex-col justify-between p-7 md:p-9">
            <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-neutral-400">Compare like-for-like</p><h2 className="mt-5 font-display text-3xl font-semibold tracking-[-.04em]">The real comparison is not the sticker price.</h2><p className="mt-4 text-sm leading-6 text-neutral-600">Match strength, vial count, documentation, shipping, and the final checkout total—not just a product title.</p></div>
            <div className="mt-8"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-neutral-400">Before you compare</p><div className="mt-3 space-y-2 text-sm font-medium text-neutral-700"><p>Same compound and strength</p><p>Same quantity and current price</p><p>Current lot documentation</p></div></div>
          </div>
          <div className="relative overflow-hidden bg-[#111] p-7 text-white md:p-9">
            <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_75%_10%,#777,transparent_35%)]" />
            <div className="relative flex h-full flex-col justify-between"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-white/50">EVLV live price</p><h2 className="mt-3 font-display text-2xl font-semibold">{lead.name}</h2></div><div className="relative h-20 w-20 shrink-0"><Image src={lead.image ?? "/images/certified/evlv-hero-lineup-official-mark-v2.png"} alt="" fill sizes="80px" className="object-contain" /></div></div><div className="mt-8"><div className="flex items-end gap-3"><span className="font-display text-4xl font-semibold tracking-[-.05em]">{dollar(lead.price)}</span>{regular > lead.price && <span className="pb-1 text-sm text-white/45 line-through">{dollar(regular)}</span>}</div><p className="mt-1 text-xs text-white/55">Current listed price • shown before checkout</p><div className="mt-6 grid gap-2 text-xs text-white/75"><span>✓ Product and pack pricing visible</span><span>✓ Research-use positioning throughout</span><span>✓ Lot documentation available where listed</span></div></div></div>
          </div>
          {saving && <div className="absolute left-1/2 top-1/2 hidden h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-[#f5f5f5] bg-[#111] text-center text-[10px] font-bold leading-3 text-white md:flex">{saving}%<br />OFF</div>}
        </div>
        <div className="mt-5 text-center"><Link href={`/shop/${lead.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-[#111] px-5 text-[10px] font-bold uppercase tracking-[.12em] text-white transition hover:bg-neutral-700">Shop {lead.name} <i className="ri-arrow-right-line ml-2 text-base" /></Link></div>
      </section>}

      <section className="mx-auto mt-20 max-w-5xl px-5 md:mt-28">
        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-neutral-500">Live EVLV catalogue</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">Same product details. Clearer price.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">These are live catalogue prices—not a comparison snapshot. Every listed item should be judged on the exact strength, pack, documentation, and final total.</p>
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#dedede] bg-white"><div className="grid grid-cols-[1.4fr_.8fr_.8fr] bg-[#111] px-4 py-3 text-[9px] font-bold uppercase tracking-[.13em] text-white/65 sm:grid-cols-[1.4fr_.8fr_.8fr_.8fr]"><span>Compound</span><span>Regular</span><span>Today</span><span className="hidden sm:block">Price view</span></div>{featured.slice(0, 5).map((product) => { const was = product!.compareAtPrice && product!.compareAtPrice > product!.price ? product!.compareAtPrice : product!.price; return <Link href={`/shop/${product!.slug}`} key={product!.slug} className="grid grid-cols-[1.4fr_.8fr_.8fr] items-center border-t border-[#ededed] px-4 py-4 transition hover:bg-neutral-50 sm:grid-cols-[1.4fr_.8fr_.8fr_.8fr]"><span><strong className="block text-sm">{product!.name}</strong><small className="mt-1 block text-[10px] text-neutral-500">View product details</small></span><span className="text-sm text-neutral-500">{dollar(was)}</span><span className="text-sm font-bold">{dollar(product!.price)}</span><span className="hidden text-[10px] font-bold uppercase tracking-[.1em] text-neutral-500 sm:block">Open product →</span></Link>; })}</div>
        <div className="mt-5 rounded-xl border border-[#dedede] bg-white px-5 py-4 text-sm text-neutral-600"><strong className="mr-2 text-[#111]">The checkout check:</strong> Your final total, selected packs, shipping options, and any active promotion are shown before you submit payment.</div>
      </section>

      <section className="mx-auto mt-20 max-w-5xl px-5 md:mt-28"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-neutral-500">How we keep prices down</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">A fair price comes from the model, not from cutting corners.</h2><div className="mt-8 grid gap-4 md:grid-cols-3"><IconCard number="01" title="We sell direct">EVLV sells directly to researchers. Keeping the path shorter gives us more control over presentation, support, and catalogue pricing.</IconCard><IconCard number="02" title="The price is visible">Product, pack, and active promotional pricing are displayed before checkout. You should not need to guess what an order costs.</IconCard><IconCard number="03" title="We build repeat business">A better experience and clear value matter more than inflating a product price to manufacture a discount.</IconCard></div></section>

      <section className="mx-auto mt-20 max-w-5xl px-5 md:mt-28"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-neutral-500">The receipt</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">Where the savings can come from.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">This is the operating principle, not a claim about another seller’s exact costs: shorter paths and less noise leave more room for a straightforward price.</p><div className="mt-8 grid gap-4 md:grid-cols-2"><article className="rounded-2xl border border-[#dedede] bg-white p-6"><p className="text-[10px] font-bold uppercase tracking-[.15em] text-neutral-400">Layers that can add cost</p><h3 className="mt-3 font-display text-2xl font-semibold">More hands in the path</h3><div className="mt-6 space-y-4">{[["Product", "65%"], ["Marketing overhead", "88%"], ["Distribution layers", "76%"]].map(([label, width]) => <div key={label}><div className="mb-2 flex justify-between text-xs"><span>{label}</span><span className="text-neutral-400">variable</span></div><div className="h-2 rounded-full bg-neutral-100"><div className="h-2 rounded-full bg-neutral-300" style={{ width }} /></div></div>)}</div></article><article className="rounded-2xl border border-[#dedede] bg-[#111] p-6 text-white"><p className="text-[10px] font-bold uppercase tracking-[.15em] text-white/45">EVLV approach</p><h3 className="mt-3 font-display text-2xl font-semibold">Keep the path focused</h3><div className="mt-6 space-y-4">{[["Product and quality controls", "65%"], ["Direct store operations", "36%"], ["Partner and researcher support", "28%"]].map(([label, width]) => <div key={label}><div className="mb-2 flex justify-between text-xs"><span>{label}</span><span className="text-white/40">focused</span></div><div className="h-2 rounded-full bg-white/12"><div className="h-2 rounded-full bg-white" style={{ width }} /></div></div>)}</div></article></div></section>

      <section className="mx-auto mt-20 max-w-5xl px-5 md:mt-28"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-neutral-500">Lower price. Same standard.</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">The standard is part of the product.</h2><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[["99%+ purity", "Product documentation should be read before you buy."], ["Lot-level context", "Look for current documentation connected to the item."], ["Research-only", "Clear positioning and a responsible customer experience."], ["Careful dispatch", "Packing and fulfilment are part of the order, too."], ["Order visibility", "Customers should see the status of a submitted order."], ["Real support", "Questions should reach a real team, not a dead end."]].map(([title, body], index) => <IconCard key={title} number={`0${index + 1}`} title={title}>{body}</IconCard>)}</div></section>

      <section className="mx-auto mt-20 max-w-5xl px-5 md:mt-28"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-neutral-500">How to compare anyone</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-.04em] md:text-5xl">Four things to check on every page.</h2><div className="mt-8 grid gap-4 md:grid-cols-2">{[["Price per vial, at the same strength", "Compare the same compound, strength, and number of vials before deciding who is lower."], ["Documentation you can read", "Review the certificate or lot information attached to the exact product when it is offered."], ["The price you actually pay", "Look at the cart and checkout—not only a headline price or an expired strike-through."], ["What shipping adds", "Check delivery availability and total charges before you make the comparison."]].map(([title, body]) => <article key={title} className="rounded-2xl border border-[#dedede] bg-white p-6"><h3 className="font-display text-xl font-semibold tracking-[-.025em]">{title}</h3><p className="mt-3 text-sm leading-6 text-neutral-600">{body}</p></article>)}</div></section>

      <section className="mx-auto mt-20 max-w-3xl px-5 text-center md:mt-28"><div className="rounded-[24px] border border-[#dedede] bg-white px-6 py-12 shadow-[0_16px_40px_rgba(0,0,0,.05)] md:px-12"><h2 className="font-display text-3xl font-semibold leading-tight tracking-[-.04em] md:text-5xl">Same detail. Clear price. Every vial.</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-neutral-600">See live product information, current prices, and the exact order total before you complete checkout.</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/shop" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#111] px-6 text-[10px] font-bold uppercase tracking-[.12em] text-white transition hover:bg-neutral-700">Shop the catalogue <i className="ri-arrow-right-line ml-2 text-base" /></Link><Link href="/certificates" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#d7d7d7] px-6 text-[10px] font-bold uppercase tracking-[.12em] text-[#111] transition hover:bg-neutral-50">See documentation</Link></div></div></section>
    </main>
  );
}
