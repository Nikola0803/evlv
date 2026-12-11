import "server-only";
import { crmConfigured, crmGet } from "./crm-proxy";
import { getMarketId } from "./market";
import type { Product } from "./types";

/**
 * Christmas daily drops (US/CA/UK Dec 2-25 2026, AU Dec 11-25). Each drop is the CRM's Deal of
 * the Day, so checkout charges it; this file only reads the calendar from
 * the CRM (/api/store/christmas-drops) and shows the same price on the site.
 *
 * A day runs midnight to midnight US Eastern, the same for every visitor.
 * US future drops stay hidden (only "a drop is coming" + gift day); the AU
 * calendar names every day's compound up front (CRM sends drop for those).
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
  /** First and last calendar day (YYYY-MM-DD); older CRM builds omit them. */
  startDate?: string;
  endDate?: string;
  endsAt: string;
  days: DropDay[];
  gift: { live: boolean; slug: string; endsAt: string | null; nextDay: string | null };
}

function previewDrops(): ChristmasDrops {
  const au = getMarketId() === "AU";
  const [first, last] = au ? [11, 25] : [2, 25];
  const now = new Date();
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const firstDate = `2026-12-${String(first).padStart(2, "0")}`;
  const today = fmt(now) < firstDate ? firstDate : fmt(now);
  const end = new Date(now);
  end.setUTCHours(29, 0, 0, 0); // ~midnight ET, preview only
  const sample: DropProduct = au
    ? { slug: "ipamorelin-5mg", name: "IPAMORELIN 5MG", dealPriceCents: 8100, regularPriceCents: 10800, percentOff: 25 }
    : { slug: "bpc-157-10mg", name: "BPC-157 10MG", dealPriceCents: 2250, regularPriceCents: 3000, percentOff: 25 };
  const auNames = ["IPAMORELIN 5MG", "MOTS-C 10MG", "KLOW BLEND 80MG", "BPC-157 10MG", "TIRZEPATIDE 10MG", "KPV 10MG", "BPC-157 + TB-500 BLEND 10MG", "SS-31 10MG", "GLOW BLEND 70MG"];
  const days: DropDay[] = [];
  for (let d = first; d <= last; d++) {
    const date = `2026-12-${String(d).padStart(2, "0")}`;
    const state = date < today ? "past" : date === today ? "today" : "upcoming";
    const drop = au ? { ...sample, name: auNames[d - first] ?? sample.name } : state === "upcoming" ? null : sample;
    days.push({ date, state, hasDrop: true, giftDay: !au && [4, 10].includes(d), drop });
  }
  const todayDay = days.find((d) => d.state === "today");
  return {
    today: todayDay ? { ...sample, endsAt: end.toISOString() } : null,
    startDate: days[0].date,
    endDate: days[days.length - 1].date,
    endsAt: end.toISOString(),
    days,
    gift: { live: Boolean(todayDay?.giftDay), slug: "bacteriostatic-water-10ml", endsAt: todayDay?.giftDay ? end.toISOString() : null, nextDay: au ? null : "2026-12-04" },
  };
}

export async function getChristmasDrops(): Promise<ChristmasDrops | null> {
  // Canada, UK and Europe use the same centrally-priced calendar as the US;
  // the current storefront currency is applied after the deal price arrives.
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
  // The AU catalog comes straight from the CRM, which already prices today's
  // drop at the deal price. Put the regular price back first, or the drop is
  // never recognised (no badge, no struck price, no Today's drop card).
  const crmRegular = Math.round(today.regularPriceCents) / 100;
  if (product.slug === today.slug && !(product.price > dropPrice) && crmRegular > dropPrice && product.price >= dropPrice) {
    product = { ...product, price: crmRegular };
  }
  const variants = product.variants?.map((variant) =>
    variant.slug === today.slug && variant.price > dropPrice ? { ...variant, price: dropPrice, cadPrice: undefined } : variant,
  );
  if (product.slug !== today.slug || !(product.price > dropPrice)) {
    return variants && variants !== product.variants ? { ...product, variants } : product;
  }
  const tenPackUnit = Math.round(dropPrice * 90) / 100;
  const bulkOption = product.bulkOption?.qty === 10
    ? (() => {
        const price = Math.min(product.bulkOption.price, Number((tenPackUnit * 10).toFixed(2)));
        return { ...product.bulkOption, price, savePercent: Math.max(0, Math.round((1 - price / 10 / dropPrice) * 100)) };
      })()
    : product.bulkOption;
  return {
    ...product,
    saleRegularPrice: product.price,
    compareAtPrice: product.price,
    price: dropPrice,
    // A fixed CAD price is the normal price; let CAD follow the drop.
    cadPrice: undefined,
    dropPercent: Math.round((1 - dropPrice / product.price) * 100),
    bulkOption,
    variants,
  };
}
