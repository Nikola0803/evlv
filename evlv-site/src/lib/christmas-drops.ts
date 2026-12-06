import "server-only";
import { crmConfigured, crmGet } from "./crm-proxy";
import { getMarketId } from "./market";
import type { Product } from "./types";

/**
 * Christmas daily drops (US Dec 2-10 2026, AU Dec 4-10). Each drop is the CRM's Deal of
 * the Day, so checkout charges it; this file only reads the calendar from
 * the CRM (/api/store/christmas-drops) and shows the same price on the site.
 *
 * A day runs midnight to midnight US Eastern, the same for every visitor.
 * Future drops stay hidden (only "a drop is coming" + gift day).
 * Nothing shows when the CRM has no calendar, so the site can never promise
 * a drop or gift that checkout won't honor.
 *
 * Local preview without a CRM: CHRISTMAS_DROPS_PREVIEW=1.
 */

export interface DropProduct {
  slug: string;
  name: string;
  imageUrl?: string;
  dealPriceCents: number;
  regularPriceCents: number;
  percentOff: number;
}

export interface DropDay {
  date: string; // YYYY-MM-DD, US Eastern
  state: "past" | "today" | "upcoming";
  hasDrop: boolean;
  giftDay: boolean;
  drop: DropProduct | null;
}

export interface ChristmasDrops {
  today: (DropProduct & { endsAt: string }) | null;
  endsAt: string;
  days: DropDay[];
  gift: { live: boolean; slug: string; endsAt: string | null; nextDay: string | null };
}

function previewDrops(): ChristmasDrops {
  const now = new Date();
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const today = fmt(now) < "2026-12-02" ? "2026-12-02" : fmt(now);
  const end = new Date(now);
  end.setUTCHours(29, 0, 0, 0); // ~midnight ET, preview only
  const sample: DropProduct = {
    slug: "bpc-157-10mg",
    name: "BPC-157 10MG",
    dealPriceCents: 2250,
    regularPriceCents: 3000,
    percentOff: 25,
  };
  const days: DropDay[] = [];
  for (let d = 2; d <= 10; d++) {
    const date = `2026-12-${String(d).padStart(2, "0")}`;
    const state = date < today ? "past" : date === today ? "today" : "upcoming";
    days.push({ date, state, hasDrop: true, giftDay: [4, 10].includes(d), drop: state === "upcoming" ? null : sample });
  }
  const todayDay = days.find((d) => d.state === "today");
  return {
    today: todayDay ? { ...sample, endsAt: end.toISOString() } : null,
    endsAt: end.toISOString(),
    days,
    gift: { live: Boolean(todayDay?.giftDay), slug: "bacteriostatic-water-10ml", endsAt: todayDay?.giftDay ? end.toISOString() : null, nextDay: "2026-12-04" },
  };
}

export async function getChristmasDrops(): Promise<ChristmasDrops | null> {
  if (getMarketId() !== "US" && getMarketId() !== "AU") return null;
  if (process.env.NEXT_PUBLIC_HOLIDAY_DROPS === "0") return null;
  if (!crmConfigured()) return process.env.CHRISTMAS_DROPS_PREVIEW === "1" ? previewDrops() : null;
  const { ok, data } = await crmGet("/api/store/christmas-drops", { revalidate: 30 });
  if (!ok || !data || data.live !== true || !Array.isArray(data.days)) return null;
  const result = data as ChristmasDrops;
  // A stale cached answer must never show yesterday's drop after midnight.
  if (result.today && Date.parse(result.today.endsAt) <= Date.now()) result.today = null;
  if (result.gift?.live && result.gift.endsAt && Date.parse(result.gift.endsAt) <= Date.now()) result.gift.live = false;
  return result;
}

/** True when the drop calendar is live and has at least one scheduled drop. */
export function dropsScheduled(drops: ChristmasDrops | null): drops is ChristmasDrops {
  return !!drops && drops.days.some((d) => d.hasDrop);
}

/**
 * Shows today's drop price on the catalog, matching what the CRM charges:
 * single vial = drop price, 3/5 packs = the usual ladder on it, 10-pack =
 * the cheaper of the fixed kit price and the ladder (CRM
 * getDealRetailUnitPriceCents). Marks the product so the 30% label and
 * other "was" prices stay off it.
 */
export function applyChristmasDrop(product: Product, drops: ChristmasDrops | null): Product {
  const today = drops?.today;
  if (!today || product.saleRegularPrice != null) return product;
  const dropPrice = Math.round(today.dealPriceCents) / 100;
  // Use the CRM's own regularPriceCents/percentOff rather than comparing
  // against product.price: the CRM's /api/store/products route already
  // serves the discounted price as the product's price once dealDate is
  // today (that's what makes checkout charge it correctly without this
  // function's help), so product.price > dropPrice can already be false by
  // the time it gets here. Relying on that comparison silently skipped
  // setting dropPercent, which is what the homepage's "Today's Drop" card
  // keys off of to find its product -- without it the card always fell
  // back to the "check back later" placeholder even on a live drop day.
  const variants = product.variants?.map((variant) =>
    variant.slug === today.slug && variant.price > dropPrice ? { ...variant, price: dropPrice, cadPrice: undefined } : variant,
  );
  if (product.slug !== today.slug) {
    return variants && variants !== product.variants ? { ...product, variants } : product;
  }
  const regularPrice = Math.round(today.regularPriceCents) / 100;
  const tenPackUnit = Math.round(dropPrice * 90) / 100;
  const bulkOption = product.bulkOption?.qty === 10
    ? (() => {
        const price = Math.min(product.bulkOption.price, Number((tenPackUnit * 10).toFixed(2)));
        return { ...product.bulkOption, price, savePercent: Math.max(0, Math.round((1 - price / 10 / dropPrice) * 100)) };
      })()
    : product.bulkOption;
  return {
    ...product,
    saleRegularPrice: regularPrice,
    compareAtPrice: regularPrice,
    price: dropPrice,
    // A fixed CAD price is the normal price; let CAD follow the drop.
    cadPrice: undefined,
    dropPercent: today.percentOff,
    bulkOption,
    variants,
  };
}
