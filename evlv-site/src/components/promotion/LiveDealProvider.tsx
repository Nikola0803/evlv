"use client";

import type { ReactNode } from "react";
import { setLiveDealKind, type DealKind } from "@/lib/promo-offer";

/** Applies the CRM deal switch before any child renders (see promo-offer.ts). */
export function LiveDealProvider({ kind, children }: { kind: DealKind | null | undefined; children: ReactNode }) {
  setLiveDealKind(kind);
  return <>{children}</>;
}
