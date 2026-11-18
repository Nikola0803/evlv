"use client";

import { useState } from "react";

// Shown in place of "Add to cart" when a product is sold out. Saves a
// back-in-stock request in the CRM (see /api/stock-alerts).
export function NotifyMeForm({ productSlug, productName }: { productSlug: string; productName: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/stock-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, productSlug }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 409) {
        setState("error");
        setMessage("Good news, this is back in stock. Refresh the page to add it to your cart.");
        return;
      }
      if (!res.ok) throw new Error(data.error || "We couldn't save that. Please try again.");
      setState("done");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "We couldn't save that. Please try again.");
    }
  }

  if (state === "done") {
    return (
      <div id="notify" className="cp-notify-me" role="status">
        <p className="font-semibold"><i className="ri-notification-3-line mr-1.5" />You&rsquo;re on the list</p>
        <p className="text-sm text-sage">We&rsquo;ll email you once {productName} is back in stock.</p>
      </div>
    );
  }

  return (
    <form id="notify" className="cp-notify-me" onSubmit={submit}>
      <p className="font-semibold"><i className="ri-notification-3-line mr-1.5" />Sold out. Get notified when it&rsquo;s back</p>
      <div className="cp-notify-me-row">
        <label className="sr-only" htmlFor={`notify-${productSlug}`}>Email address</label>
        <input
          id={`notify-${productSlug}`}
          type="email"
          required
          autoComplete="email"
          placeholder="Your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" className="cp-pdp-add" disabled={state === "sending"}>
          {state === "sending" ? "Saving..." : "Notify me"}
        </button>
      </div>
      {state === "error" && <p className="text-sm text-red-700" role="alert">{message}</p>}
    </form>
  );
}
