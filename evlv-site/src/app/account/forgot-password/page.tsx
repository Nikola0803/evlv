"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { getBrand } from "@/lib/brand";

export default function ForgotPasswordPage() {
  const brand = getBrand();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "We could not send that reset link. Please try again.");
      }
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-100px)] bg-[#f7fbf9] px-4 py-16">
      <div className="mx-auto w-full max-w-md rounded-[24px] border border-[#d7e5df] bg-white p-6 shadow-[0_22px_70px_rgba(8,57,50,.10)] sm:p-8">
        <h1 className="font-display text-[28px] font-semibold leading-[1.04] tracking-[-.035em] text-[#103a35] sm:text-[32px]">
          Reset your password
        </h1>
        {sent ? (
          <>
            <p className="mt-3 text-sm leading-6 text-[#667972]">
              If an account exists for <strong>{email}</strong>, a password reset link is on its way. Check your inbox (and spam folder) for an email from {brand.name}.
            </p>
            <Link href="/account" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0b3d37] px-5 text-xs font-bold uppercase tracking-[.13em] text-white transition hover:bg-[#15584e]">
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-[#667972]">
              Enter the email address on your {brand.name} account and we&rsquo;ll send you a link to reset your password.
            </p>
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#294c45]">Email address <span aria-hidden="true">*</span></span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  className="h-12 w-full rounded-xl border border-[#cfddd7] bg-[#fbfdfc] px-4 text-base text-[#152522] outline-none transition placeholder:text-[#9caaa5] focus:border-[#347c6c] focus:ring-4 focus:ring-[#347c6c]/10"
                />
              </label>
              {error && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-xs font-medium leading-5 text-red-700">
                  <i className="ri-error-warning-line mt-0.5" />{error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#0b3d37] px-5 text-xs font-bold uppercase tracking-[.13em] text-white transition hover:bg-[#15584e] disabled:cursor-wait disabled:opacity-60"
              >
                {submitting ? "Please wait..." : "Send reset link"} <i className="ri-arrow-right-line text-base" />
              </button>
            </form>
            <p className="mt-5 text-center text-xs text-[#83928d]">
              <Link href="/account" className="font-bold text-[#15584e] underline underline-offset-2">Back to sign in</Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
