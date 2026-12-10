import { notFound } from "next/navigation";
import { crmGet } from "@/lib/crm-proxy";
import { getMarket } from "@/lib/market";
import { PAYMENT_GATEWAYS } from "@/lib/payment-config";
import { P2PIcons, CheckoutCardIcons } from "@/components/ui/PaymentIcons";
import { PayForm } from "./pay-form";

type PayOrder = {
  orderSeq: number;
  status: string;
  paymentConfirmedAt: string | null;
  grossCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
  brandName: string;
  instructions: string | null;
  items: { name: string; quantity: number; unitPriceCents: number }[];
  shipToName: string | null;
};

function money(cents: number, currency: string): string {
  const code = currency === "AUD" ? "AUD" : "USD";
  return new Intl.NumberFormat(code === "AUD" ? "en-AU" : "en-US", {
    style: "currency",
    currency: code,
  }).format(cents / 100);
}

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const res = await crmGet(`/api/store/pay-order/${token}`);
  const order = (res.ok && res.data ? res.data : null) as PayOrder | null;
  if (!order) notFound();

  const market = getMarket();
  const isP2P = market.paymentProvider === "manual"; // US/CA -> Cash App / Zelle / Venmo

  if (order.paymentConfirmedAt) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-checkbox-circle-fill text-emerald-500 text-3xl" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Payment Confirmed</h1>
          <p className="text-slate-500">Order #{order.orderSeq} is confirmed. Thank you!</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-slate-900 px-6 py-5 text-white">
          <p className="text-slate-400 text-sm">Order from</p>
          <h1 className="text-xl font-bold">{order.brandName}</h1>
          <p className="text-slate-400 text-sm mt-0.5">Order #{order.orderSeq}</p>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Your Order</h2>
            <div className="space-y-1.5">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-slate-700">{item.name} × {item.quantity}</span>
                  <span className="text-slate-600 font-medium">{money(item.unitPriceCents * item.quantity, order.currency)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-sm">
              {order.discountCents > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-{money(order.discountCents, order.currency)}</span>
                </div>
              )}
              {order.shippingCents > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Shipping</span>
                  <span>{money(order.shippingCents, order.currency)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-800 text-base pt-1">
                <span>Total</span>
                <span>{money(order.totalCents, order.currency)}</span>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">How to Pay</h2>
            {isP2P ? (
              <div className="space-y-3">
                <P2PIcons />
                {PAYMENT_GATEWAYS.map((g) => (
                  <div key={g.id} className="border border-slate-200 rounded-xl p-4">
                    <p className="font-semibold text-slate-800 flex items-center gap-2">
                      <i className={`${g.icon} text-lg`} /> {g.label}
                    </p>
                    <p className="text-sm font-medium text-slate-700 mt-1">{g.handle}</p>
                    <p className="text-xs text-slate-500 mt-1">{g.handleNote}</p>
                    <ol className="mt-2 space-y-1 text-sm text-slate-600 list-decimal list-inside">
                      {g.steps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl p-4">
                <CheckoutCardIcons />
                <p className="text-sm text-slate-700 mt-2">
                  Pay securely by card. Reference order <span className="font-semibold">#{order.orderSeq}</span>.
                </p>
              </div>
            )}
          </div>

          {order.instructions && (
            <div className="bg-slate-100 border border-slate-200 rounded-xl p-4">
              <h2 className="text-sm font-semibold text-slate-700 mb-1">Payment Instructions</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line">{order.instructions}</p>
            </div>
          )}

          <PayForm token={token} defaultName={order.shipToName ?? ""} />
        </div>
      </div>
    </main>
  );
}
