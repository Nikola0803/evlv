"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getStoredToken } from "@/lib/auth";
import { WHOLESALE_APPLY_URL } from "@/lib/wholesale-portal";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/types";

type WholesaleStatus = "NONE" | "PENDING" | "APPROVED" | "REJECTED";

interface Invoice {
  id: string;
  label: string;
  amountCents: number;
  status: "UNPAID" | "PAID";
  issuedDate: string;
  paymentMethod?: string;
  paymentMemo?: string;
}

interface DashboardData {
  status: WholesaleStatus;
  businessName?: string;
  notificationEmail?: string;
  invoices?: Invoice[];
  products?: WholesaleProduct[];
}

interface WholesaleProduct {
  slug: string;
  sku: string;
  name: string;
  imageUrl?: string;
  caseSize: 10;
  casePriceCents: number;
  availableCases: number;
}

function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function WholesalePanel() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    setError("");
    fetch("/api/wholesale/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: getStoredToken() }),
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body?.error || "Couldn't load your wholesale account.");
        setData(body);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Couldn't load your wholesale account."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <p className="text-sm text-charcoal/50">Loading your wholesale account…</p>;

  if (error) {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-information-line text-2xl text-charcoal/30" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">Wholesale account not available yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">{error}</p>
      </div>
    );
  }

  if (!data || data.status === "NONE") {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-store-2-line text-2xl text-charcoal/30" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">No wholesale account yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">
          Apply for a wholesale account. Once we approve you, sign in here with the same email you applied with to
          see wholesale case pricing, order, and track your invoices.
        </p>
        <a
          href={WHOLESALE_APPLY_URL}
          className="mt-5 inline-block rounded-md bg-copper px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.15em] text-charcoal transition hover:bg-copper-light"
        >
          Apply for wholesale
        </a>
      </div>
    );
  }

  if (data.status === "PENDING") {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-time-line text-2xl text-copper" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">Inquiry under review</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">
          We review every wholesale inquiry by hand. You&apos;ll get an email once we&apos;re ready to move forward.
        </p>
      </div>
    );
  }

  if (data.status === "REJECTED") {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-information-line text-2xl text-copper" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">Wholesale access is not active</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">Contact the EVLV partnerships team if your business circumstances have changed.</p>
      </div>
    );
  }

  if (!Array.isArray(data.invoices) || typeof data.businessName !== "string" || typeof data.notificationEmail !== "string") {
    return (
      <div className="rounded-lg border border-stone bg-white p-8 text-center">
        <i className="ri-refresh-line text-2xl text-copper" />
        <p className="mt-3 font-display text-lg font-semibold text-charcoal">Wholesale data could not be verified</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">We received an incomplete response and will not display substitute account data.</p>
        <button type="button" onClick={load} className="mt-5 rounded-md bg-copper px-6 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal">Refresh live data</button>
      </div>
    );
  }

  // APPROVED
  return (
    <div className="space-y-8">
      <WholesaleSettings
        businessName={data.businessName ?? ""}
        notificationEmail={data.notificationEmail ?? ""}
        onSaved={load}
      />
      <WholesaleCatalog products={data.products ?? []} />
      <InvoiceList invoices={data.invoices ?? []} />
    </div>
  );
}

function WholesaleCatalog({ products }: { products: WholesaleProduct[] }) {
  const { addToCart } = useCart();

  function addCase(item: WholesaleProduct) {
    const unitPrice = item.casePriceCents / item.caseSize / 100;
    const product: Product = {
      id: `wholesale-${item.sku}`,
      slug: item.slug,
      sku: item.sku,
      name: item.name,
      category: "peptides",
      categoryLabel: "Wholesale Research",
      image: item.imageUrl,
      price: unitPrice,
      rating: 0,
      reviewCount: 0,
      inStock: item.availableCases > 0,
      shortDescription: "Approved wholesale 10-vial case.",
      description: "Approved wholesale 10-vial case.",
      storage: "See product documentation.",
    };
    addToCart(product, item.caseSize, unitPrice, "Wholesale · 10-vial case");
  }

  return (
    <div className="rounded-lg border border-stone bg-white p-6">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal/50">Approved wholesale catalog</p>
      <h3 className="mt-1 font-display text-xl font-semibold text-charcoal">10-vial cases</h3>
      <p className="mt-1 text-xs text-charcoal/50">Prices are per case. Orders must contain 10, 20, 30, or more vials of each product.</p>
      {products.length === 0 ? (
        <p className="mt-5 rounded-md border border-dashed border-stone bg-ivory-soft p-5 text-sm text-charcoal/50">No wholesale case prices are currently published.</p>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {products.map((item) => (
            <div key={item.slug} className="flex items-center gap-3 rounded-md border border-stone p-3">
              {item.imageUrl ? <Image src={item.imageUrl} alt="" width={64} height={64} sizes="64px" className="h-16 w-16 shrink-0 object-contain" /> : null}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-charcoal">{item.name}</p>
                <p className="text-xs text-charcoal/50">10 vials · {money(item.casePriceCents)}</p>
                <p className="text-[11px] text-charcoal/40">{item.availableCases} cases available</p>
              </div>
              <button
                type="button"
                disabled={item.availableCases < 1}
                onClick={() => addCase(item)}
                className="rounded-md bg-copper px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-charcoal disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add case
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function WholesaleSettings({
  businessName,
  notificationEmail,
  onSaved,
}: {
  businessName: string;
  notificationEmail: string;
  onSaved: () => void;
}) {
  const [business, setBusiness] = useState(businessName);
  const [email, setEmail] = useState(notificationEmail);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");
    setSaved(false);
    if (!email.trim()) {
      setError("Enter a notification email.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/wholesale/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: getStoredToken(), notificationEmail: email.trim(), businessName: business.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Couldn't save your settings.");
      setSaved(true);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-stone bg-white p-6">
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal/50">Wholesale Settings</p>
      <p className="mb-4 text-xs text-charcoal/50">
        Where should order confirmations and invoices go? This can be a different inbox than your login email.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-charcoal">Business Name</label>
          <input
            type="text"
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            className="w-full rounded-md border border-stone bg-ivory px-4 py-2.5 text-sm outline-none focus:border-copper"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-charcoal">Notification Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-stone bg-ivory px-4 py-2.5 text-sm outline-none focus:border-copper"
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-red-600">
          <i className="ri-error-warning-line text-sm shrink-0" />
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-5 rounded-md bg-copper px-6 py-2.5 text-xs font-semibold uppercase tracking-wide text-charcoal transition hover:bg-copper-light disabled:cursor-wait disabled:opacity-60"
      >
        {saving ? "Saving..." : saved ? "Saved" : "Save Settings"}
      </button>
    </div>
  );
}

function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  return (
    <div className="rounded-lg border border-stone bg-white p-6">
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-charcoal/50">Invoices</p>

      {invoices.length === 0 ? (
        <div className="rounded-lg border border-dashed border-stone bg-ivory-soft p-8 text-center">
          <i className="ri-file-list-3-line text-xl text-charcoal/30" />
          <p className="mt-2 text-sm text-charcoal/50">No invoices yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <div key={inv.id} className="flex flex-col gap-2 rounded-md border border-stone p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-charcoal">{inv.label}</p>
                <p className="text-xs text-charcoal/50">
                  {new Date(inv.issuedDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
                  {inv.status === "UNPAID" && inv.paymentMethod && ` · Pay via ${inv.paymentMethod}${inv.paymentMemo ? ` (memo: ${inv.paymentMemo})` : ""}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-lg font-semibold text-charcoal">{money(inv.amountCents)}</span>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                    inv.status === "PAID" ? "bg-sage-mist text-sage-deep" : "bg-copper/15 text-copper"
                  }`}
                >
                  {inv.status === "PAID" ? "Paid" : "Unpaid"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
