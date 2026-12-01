import { Metadata } from "next";
import { getGiveawayStatus } from "@/lib/deal-and-giveaway";
import Link from "next/link";
import { isBogoLive } from "@/lib/promo-offer";
import { loadLiveDealKind } from "@/lib/live-deal";
import { GiveawayEntryForm } from "./GiveawayEntryForm";

export const metadata: Metadata = {
  title: "Daily Giveaway",
  description: "Enter EVLV's daily giveaway for free. One free entry every day, no purchase necessary.",
};

// Re-render at most once a minute so the prize, the on/off switch and the
// entry count follow the CRM's Promotions page.
export const revalidate = 60;

const DEFAULT_RULES =
  "No purchase necessary to enter or win. One free entry per person per day via the entry form on this page. Placing a qualifying order today also earns one automatic entry. Purchasing does not increase your odds of winning beyond that one entry, and is not required to enter or win. Winner is selected at random from that day's entries. Void where prohibited.";

/** Strips a leading "a "/"an " for standalone display (e.g. in the prize
 * box) -- prizeLabel is written to read naturally mid-sentence ("win a $25
 * EVLV Store Credit"), which looks odd as a floating label on its own. */
function prizeHeadline(label: string): string {
  return label.replace(/^(a|an)\s+/i, "");
}

export default async function GiveawayPage() {
  const [giveaway] = await Promise.all([getGiveawayStatus(), loadLiveDealKind()]);
  const isLive = Boolean(giveaway && giveaway.enabled);
  const minOrder = typeof giveaway?.minOrderCents === "number" ? (giveaway.minOrderCents / 100).toFixed(0) : null;
  const bogoLive = isBogoLive();
  const entryCount = typeof giveaway?.entryCount === "number" && giveaway.entryCount > 0 ? giveaway.entryCount : null;

  return (
    <>
      <section className="-mt-[90px] bg-charcoal pb-12 pt-[130px] text-white md:-mt-[100px] md:pb-20 md:pt-[170px]">
        <div className="mx-auto max-w-[1000px] px-4 md:px-8">
          {isLive ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-[1fr_300px] md:items-center md:gap-12">
              <div>
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper-light">Daily Giveaway</p>
                <h1 className="font-display text-[2rem] font-semibold leading-tight md:text-5xl">Enter today&rsquo;s free drawing</h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
                  Free to enter, every day. Add your email below
                  {minOrder ? (
                    <>, or place an order of ${minOrder}+ (after discounts) and you&rsquo;re entered automatically.</>
                  ) : (
                    "."
                  )}
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="#enter"
                    className="inline-block rounded-md bg-white px-7 py-3.5 text-center text-[12px] font-semibold uppercase tracking-[0.15em] text-charcoal transition hover:bg-ivory-soft"
                  >
                    Enter Free
                  </a>
                  <Link
                    href="/shop"
                    className="inline-block rounded-md border border-white/40 px-7 py-3.5 text-center text-[12px] font-semibold uppercase tracking-[0.15em] text-white transition hover:border-white hover:bg-white/10"
                  >
                    {bogoLive ? "Shop Buy 1, Get 1 Free" : "Shop Now"}
                  </Link>
                </div>
              </div>

              {giveaway?.prizeLabel && (
                <div className="order-first flex items-center gap-4 rounded-lg bg-white p-5 text-charcoal shadow-sm md:order-none md:flex-col md:p-7 md:text-center">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage-mist text-copper md:h-14 md:w-14">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg>
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-sage">Today&rsquo;s Prize</p>
                    <p className="mt-1 font-display text-xl font-semibold leading-snug md:text-2xl">{prizeHeadline(giveaway.prizeLabel)}</p>
                    {entryCount && <p className="mt-1.5 text-xs text-sage">{entryCount} entered today</p>}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper-light">Giveaway</p>
              <h1 className="font-display text-[2rem] font-semibold md:text-5xl">No Giveaway Running Right Now</h1>
              <p className="mx-auto mt-4 max-w-md text-sm text-white/70">
                Check back soon. We run these regularly and announce them on the homepage and by email.
              </p>
              <Link
                href="/shop"
                className="mt-7 inline-block rounded-md bg-white px-7 py-3.5 text-[12px] font-semibold uppercase tracking-[0.15em] text-charcoal transition hover:bg-ivory-soft"
              >
                {bogoLive ? "Shop Buy 1, Get 1 Free" : "Shop Now"}
              </Link>
            </div>
          )}
        </div>
      </section>

      {isLive && (
        <section className="bg-ivory py-12 md:py-20">
          <div className="mx-auto max-w-[560px] px-4 md:px-8">
            <div id="enter" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-charcoal">Enter free</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                One free entry per person per day. No purchase necessary.
              </p>
              <GiveawayEntryForm bogoLive={bogoLive} />
            </div>

            <div className="mt-10 grid grid-cols-1 gap-3">
              <HowItWorksStep n={1} title="Enter free" body="Add your email once a day. That's your entry for today's drawing." />
              <HowItWorksStep
                n={2}
                title="Or order"
                body={
                  minOrder
                    ? `Orders of $${minOrder} or more (after discounts) are entered automatically. No forms, no codes.`
                    : "Qualifying orders are entered automatically. No forms, no codes."
                }
              />
              <HowItWorksStep n={3} title="Winner" body="One winner is picked at random from each day's entries." />
            </div>

            <div className="mt-8 rounded-lg border border-stone bg-ivory-soft p-6">
              <h3 className="mb-2 font-display text-base font-semibold text-charcoal">Official Rules</h3>
              <p className="whitespace-pre-line text-xs leading-relaxed text-charcoal/60">
                {giveaway?.rulesText?.trim() || DEFAULT_RULES}
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function HowItWorksStep({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="rounded-lg border border-stone bg-white p-5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-copper">{n}. {title}</p>
      <p className="text-sm leading-relaxed text-charcoal/60">{body}</p>
    </div>
  );
}
