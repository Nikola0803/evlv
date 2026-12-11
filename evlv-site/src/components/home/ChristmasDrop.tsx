"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import type { ChristmasDrops } from "@/lib/christmas-drops";
import { useCart } from "@/lib/cart-context";
import { useCurrency } from "@/lib/currency-context";
import { getProductImage } from "@/lib/product-images";
import { pad, useCountdown } from "@/components/promotion/useCountdown";
import { useFreeBacGift } from "@/components/promotion/FreeBacGift";
import { getMarketId } from "@/lib/market";

const MONTH_DAY = (date: string) => Number(date.slice(8, 10));
/** "TB-500 10MG" -> "TB-500", "KLOW BLEND 80MG" -> "KLOW BLEND". */
const dropLabel = (name: string) => name.replace(/\s+\d.*$/, "");
const WEEKDAY = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

function DropClock({ endsAt }: { endsAt: string }) {
  const c = useCountdown(Date.parse(endsAt));
  if (!c || c.done) return null;
  const parts = [[c.hours + c.days * 24, "h"], [c.minutes, "m"], [c.seconds, "s"]] as const;
  return (
    <span className="xmas-drop-clock" aria-label="Time left on today's drop">
      <small>Ends in</small>
      {parts.map(([v, u]) => <b key={u}>{pad(v)}<i>{u}</i></b>)}
    </span>
  );
}

function GiftNote() {
  const gift = useFreeBacGift();
  if (!gift.live || !gift.product) return null;
  return (
    <div className="xmas-drop-gift">
      <span aria-hidden="true">🎁</span>
      <p><b>Free gift day:</b> one BAC water 10ml free with any order, today until midnight ET.</p>
      {gift.claimed
        ? <span className="xmas-drop-gift-on">Added</span>
        : <button type="button" onClick={() => gift.claim(true)}>Add free</button>}
    </div>
  );
}

/**
 * Home "Today's Drop" (Christmas, US). The price shown is the CRM's Deal of
 * the Day for today, the same price checkout charges until midnight ET.
 */
export function ChristmasDrop({ drops, product, compact = false }: { drops: ChristmasDrops; product?: Product; compact?: boolean }) {
  const { addToCart } = useCart();
  // AU: its cost-safe drops flip at midnight US Eastern = 4 PM AEDT, no gift days
  // (the free welcome kit already comes with every order). The AU calendar
  // names every day's compound; the US keeps future days a surprise.
  const au = getMarketId() === "AU";
  const firstDay = drops.startDate ?? drops.days[0]?.date ?? (au ? "2026-12-11" : "2026-12-02");
  const lastDay = drops.endDate ?? drops.days[drops.days.length - 1]?.date ?? "2026-12-25";
  const range = `Dec ${MONTH_DAY(firstDay)} to ${MONTH_DAY(lastDay)}`;
  const until = `Dec ${MONTH_DAY(lastDay)}`;
  const flip = au ? "4 PM AEDT" : "midnight Eastern";
  const { formatPrice } = useCurrency();
  const today = drops.today;
  const nextGift = drops.gift.nextDay;
  // Keep the home-page calendar useful rather than turning it into a long
  // campaign archive: show today and the next nine drops (or the next ten
  // when today's drop has not opened yet).
  const calendarDays = drops.days.filter((d) => d.state === "today" || d.state === "upcoming").slice(0, 10);

  return (
    <section className={`xmas-drop${compact ? " xmas-drop--compact" : ""}`} aria-labelledby="xmas-drop-title">
      <div className="xmas-drop-inner">
        <header className="xmas-drop-head">
          <small>Christmas drops · {range}</small>
          <h2 id="xmas-drop-title">{compact ? "Today\u2019s drop" : `A new drop every day until ${until}`}</h2>
          {!compact && <p>One compound a day at a lower price, already in the price at checkout. No code needed. It changes daily at {flip}{au ? ". See every day\u2019s compound below." : ", and the next one stays a surprise."}</p>}
        </header>

        {today && product ? (
          <article className="xmas-drop-card">
            <Link href={`/shop/${product.slug}`} className="xmas-drop-shot">
              <Image src={getProductImage(product)} alt={`${product.name} EVLV research product`} width={420} height={420} sizes="(max-width: 700px) 60vw, 300px" />
              <span className="xmas-drop-tag">&minus;{product.dropPercent ?? today.percentOff}%</span>
            </Link>
            <div className="xmas-drop-copy">
              <small>Today&rsquo;s drop</small>
              <h3><Link href={`/shop/${product.slug}`}>{product.name}</Link></h3>
              <p className="xmas-drop-price">
                <strong>{formatPrice(product.price)}</strong>
                {product.compareAtPrice && <del>{formatPrice(product.compareAtPrice)}</del>}
                <span>per vial</span>
              </p>
              <DropClock endsAt={today.endsAt} />
              <div className="xmas-drop-actions">
                <button type="button" disabled={!product.inStock} onClick={() => addToCart(product, 1, product.price, "1 Vial")}>
                  {product.inStock ? "Add to cart" : "Sold out"}
                </button>
                <Link href={`/shop/${product.slug}`}>View product</Link>
              </div>
              <p className="xmas-drop-fine">{au ? <>Quantity savings apply on top. The drop vial doesn&rsquo;t count toward Buy 2 Get 1. Research use only.</> : <>Packs of 3, 5 and 10 get their usual savings on top. Research use only.</>}</p>
            </div>
          </article>
        ) : (
          <div className="xmas-drop-card xmas-drop-card--wait">
            <p><b>The next drop opens at {flip}.</b> Check back each day for a new compound.</p>
          </div>
        )}

        {!au && <GiftNote />}

        {!compact && <ol className="xmas-drop-cal" aria-label="Upcoming drop calendar" style={{ ["--xd-days" as string]: calendarDays.length } as React.CSSProperties}>
          {calendarDays.map((d) => (
            <li key={d.date} className={`is-${d.state}${d.giftDay ? " is-gift" : ""}`}>
              <span className="xmas-drop-cal-day"><i>{WEEKDAY(d.date)}</i>{MONTH_DAY(d.date)}</span>
              {d.drop
                ? <>
                    <span className="xmas-drop-cal-what" title={d.drop.name}>{dropLabel(d.drop.name)}</span>
                    {d.state === "today" && <span className="xmas-drop-cal-off">&minus;{product?.dropPercent ?? d.drop.percentOff}% today</span>}
                  </>
                : d.state === "upcoming"
                  ? <span className="xmas-drop-cal-what">{d.giftDay ? "Drop + gift" : "Surprise"}</span>
                  : <span className="xmas-drop-cal-what">{d.state === "today" ? "Today" : "Ended"}</span>}
            </li>
          ))}
        </ol>}
        {!compact && !au && <p className="xmas-drop-legend">
          <span className="xmas-drop-key is-gift" aria-hidden="true" /> Free gift days: one BAC water 10ml free with any order.
          {nextGift && !drops.gift.live && <> Next one: {new Date(`${nextGift}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" })}.</>}
        </p>}
      </div>
    </section>
  );
}
