"use server";

import { crmFetch } from "@/lib/crm-proxy";

export async function markPaid(
  token: string,
  memo: string,
  shipTo: { name: string; address1: string; address2?: string; city: string; state: string; postalCode: string; country: string }
) {
  return await crmFetch(`/api/store/pay-order/${token}/mark-paid`, { memo, shipTo });
}
