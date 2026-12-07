import { notFound } from "next/navigation";

export type BrandId = "EVLV" | "WARRIOR";

export interface BrandConfig {
  id: BrandId;
  /** data-brand attribute value on <html>; drives the CSS accent override in globals.css. */
  attr: string;
  name: string;
  siteName: string;
  /** Used only where a real wordmark image isn't available yet; Logo.tsx falls back to this. */
  wordmarkText: string;
  instagramUrl?: string;
  /** Brand accent hex, for contexts that can't use the --color-copper CSS variable (HTML email, wallet passes). */
  accent: string;
  accentDark: string;
}

const BRANDS: Record<BrandId, BrandConfig> = {
  EVLV: {
    id: "EVLV",
    attr: "evlv",
    name: "EVLV",
    siteName: "EVLV",
    wordmarkText: "EVLV",
    instagramUrl: "https://www.instagram.com/evlvtoday/",
    accent: "#327657",
    accentDark: "#255c43",
  },
  WARRIOR: {
    id: "WARRIOR",
    attr: "warrior",
    name: "Warrior Distributions",
    siteName: "Warrior Distributions",
    wordmarkText: "WARRIOR DISTRIBUTIONS",
    accent: "#00c8f5",
    accentDark: "#087d9b",
  },
};

const VALID_BRAND_IDS: ReadonlySet<string> = new Set(["EVLV", "WARRIOR"]);

export function getBrandId(): BrandId {
  const env = process.env.NEXT_PUBLIC_SITE_BRAND?.toUpperCase();
  return (env && VALID_BRAND_IDS.has(env) ? env : "EVLV") as BrandId;
}

export function getBrand(): BrandConfig {
  return BRANDS[getBrandId()];
}

/**
 * Long-form/blog-style content (journal, EVLV-vs-competitor comparisons,
 * long-form research articles) is EVLV's own marketing copy and narrative.
 * A second brand reusing this codebase must not serve it verbatim -- that's
 * duplicate content against EVLV, and would literally say "EVLV" on another
 * brand's domain. Call this at the top of any such page.
 */
export function blockOnNonEvlvBrand(): void {
  if (getBrandId() !== "EVLV") notFound();
}
