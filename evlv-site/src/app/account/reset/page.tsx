"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { saveAuth } from "@/lib/auth";
import { getBrand } from "@/lib/brand";

type ResetPayload = { token?: string; email?: string; username?: string; name?: string; user_id?: string; id?: string; error?: string };

function ResetForm() {
  const brand = getBrand();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = (searchParams.get("email") ?? "").toLowerCase().trim();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const linkInvalid = !token || !email;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8) { setError("Use at least 8 characters for your password."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, newPassword: password }),
      });
      const data = (await response.json().catch(() => ({}))) as ResetPayload;
      if (!response.ok) throw new Error(data.error ?? "This reset link is invalid or has expired.");
      if (data.token && data.user_id) {
        saveAuth({ token: data.token, email: data.email ?? email, username: data.username ?? data.name ?? email.split("@")[0], user_id: data.user_id });
      }
      setDone(true);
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
          Set a new password
        </h1>
        {linkInvalid ? (
          <>
            <p className="mt-3 text-sm leading-6 text-[#667972]">This reset link is missing or incomplete. Request a new one below.</p>
            <Link href="/account/forgot-password" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0b3d37] px-5 text-xs font-bold uppercase tracking-[.13em] text-white transition hover:bg-[#15584e]">
              Request a new link
            </Link>
          </>
        ) : done ? (
          <>
            <p className="mt-3 text-sm leading-6 text-[#667972]">Your password has been updated.</p>
            <Link href="/account" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0b3d37] px-5 text-xs font-bold uppercase tracking-[.13em] text-white transition hover:bg-[#15584e]">
              Continue to your account
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-[#667972]">
              Choose a new password for your {brand.name} account ({email}).
            </p>
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#294c45]">New password <span aria-hidden="true">*</span></span>
                <input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" className="h-12 w-full rounded-xl border border-[#cfddd7] bg-[#fbfdfc] px-4 text-base text-[#152522] outline-none transition focus:border-[#347c6c] focus:ring-4 focus:ring-[#347c6c]/10" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#294c45]">Confirm new password <span aria-hidden="true">*</span></span>
                <input required type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" className="h-12 w-full rounded-xl border border-[#cfddd7] bg-[#fbfdfc] px-4 text-base text-[#152522] outline-none transition focus:border-[#347c6c] focus:ring-4 focus:ring-[#347c6c]/10" />
              </label>
              {error && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-xs font-medium leading-5 text-red-700">
                  <i className="ri-error-warning-line mt-0.5" />{error}
                </p>
              )}
              <button type="submit" disabled={submitting} className="flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#0b3d37] px-5 text-xs font-bold uppercase tracking-[.13em] text-white transition hover:bg-[#15584e] disabled:cursor-wait disabled:opacity-60">
                {submitting ? "Please wait..." : "Update password"} <i className="ri-arrow-right-line text-base" />
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
