"use client";

import { useEffect, useState } from "react";

// Slugs the live catalog (/api/catalog, CRM stock) currently sells. Client
// widgets that pick products from the static catalog (cart upsells, quiz)
// use it so they never suggest a sold-out product. null while loading or
// if the catalog can't be reached: callers then keep their old behaviour,
// and checkout still refuses a sold-out product.
let cached: Promise<Set<string> | null> | undefined;

function loadInStockSlugs() {
  cached ??= fetch("/api/catalog", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { products?: { slug: string; inStock?: boolean }[] } | null) =>
      Array.isArray(data?.products)
        ? new Set(data.products.filter((product) => product.inStock !== false).map((product) => product.slug))
        : null,
    )
    .catch(() => {
      cached = undefined;
      return null;
    });
  return cached;
}

export function useInStockSlugs(): Set<string> | null {
  const [slugs, setSlugs] = useState<Set<string> | null>(null);
  useEffect(() => {
    let active = true;
    void loadInStockSlugs().then((value) => {
      if (active) setSlugs(value);
    });
    return () => {
      active = false;
    };
  }, []);
  return slugs;
}

export const isSellable = (slugs: Set<string> | null, slug: string) => slugs === null || slugs.has(slug);
