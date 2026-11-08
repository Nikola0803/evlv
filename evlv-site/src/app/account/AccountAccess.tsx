"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { saveAuth } from "@/lib/auth";
import { setStoredCouponCode } from "@/lib/referral";

type Mode = "signin" | "register";
type AuthPayload = { token?: string; accessToken?: string; access_token?: string; email?: string; username?: string; name?: string; user_id?: string; id?: string; user?: AuthPayload; customer?: AuthPayload; data?: AuthPayload; error?: string; message?: string; couponCode?: string };

function getSession(data: AuthPayload, fallbackEmail: string) {
  const root = data.data ?? data;
  const user = root.user ?? root.customer ?? root;
  const token = root.token ?? root.accessToken ?? root.access_token;
  const email = user.email ?? root.email ?? fallbackEmail;
  const username = user.username ?? user.name ?? root.username ?? root.name ?? email.split("@")[0];
  const userId = user.user_id ?? user.id ?? root.user_id ?? root.id;
  return token && userId ? { token, email, username, user_id: userId } : null;
}

function PortalBenefit({ icon, title, copy }: { icon: string; title: string; copy: string }) {
  return <article className="rounded-2xl border border-[#dbe7e1] bg-white/80 p-4 shadow-[0_12px_32px_rgba(11,47,44,.05)] backdrop-blur-sm"><span className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-[#e6f1ec] text-lg text-[#0b4b45]"><i className={icon} /></span><h3 className="text-sm font-bold text-[#103a35]">{title}</h3><p className="mt-1 text-xs leading-5 text-[#61746e]">{copy}</p></article>;
}

export function AccountAccess({ initialMode = "signin", redirectTo = "/account", partnerMode = false, offer, welcomePercent = 10, compact = false, onSuccess }: { initialMode?: Mode; redirectTo?: string; partnerMode?: boolean; offer?: "join25"; welcomePercent?: number; compact?: boolean; onSuccess?: () => void }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [company, setCompany] = useState("");
  const [businessType, setBusinessType] = useState("RESEARCHER");
  const [phone, setPhone] = useState("");
  const [ruoAttested, setRuoAttested] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const isJoinOffer = offer === "join25";
  const isRegistration = mode === "register";
  const portalLabel = partnerMode ? "EVLV partner portal" : isJoinOffer ? "EVLV member access" : "EVLV researcher account";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("google") !== "1") return;
    let active = true;
    async function completeGoogleSignIn() {
      setGoogleLoading(true);
      try {
        const response = await fetch("/api/auth/google/session", { method: "POST", cache: "no-store" });
        const data = (await response.json().catch(() => ({}))) as AuthPayload;
        const session = getSession(data, "");
        if (!response.ok || !session) throw new Error(data.error ?? "Google sign-in could not be completed. Please try again.");
        saveAuth(session);
        if (onSuccess) { onSuccess(); return; }
        const destination = params.get("returnTo");
        window.location.replace(destination?.startsWith("/") && !destination.startsWith("//") ? destination : redirectTo);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Google sign-in could not be completed. Please try again.");
      } finally {
        if (active) setGoogleLoading(false);
      }
    }
    completeGoogleSignIn();
    return () => { active = false; };
  }, [redirectTo]);

  function switchMode(next: Mode) { setMode(next); setError(""); }
  function startGoogleSignIn() {
    const destination = redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/account";
    window.location.assign(`/api/auth/google/start?returnTo=${encodeURIComponent(destination)}`);
  }
  async function request(path: string, body: Record<string, unknown>) {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await response.json().catch(() => ({}))) as AuthPayload;
    if (!response.ok) throw new Error(data.error ?? data.message ?? "We could not complete that request. Please try again.");
    return data;
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (password.length < 8) { setError("Use at least 8 characters for your password."); return; }
    if (mode === "register" && password !== confirmPassword) { setError("Passwords do not match."); return; }
    if (mode === "register" && !ruoAttested) { setError("Confirm the research-use acknowledgement to create an account."); return; }
    setSubmitting(true);
    try {
      let data = await request(mode === "signin" ? "/api/auth/login" : "/api/auth/register", mode === "signin" ? { email, password } : { email, password, name: fullName, dateOfBirth, company, businessType, phone, ruoAttested, marketingOptIn, ...(isJoinOffer ? { offer: "JOIN25" } : {}) });
      if ((data as { blocked?: boolean }).blocked) {
        window.location.replace((data as { redirectUrl?: string }).redirectUrl ?? "https://warriorpeptides.com/");
        return;
      }
      const registrationCouponCode = mode === "register" && typeof data.couponCode === "string" ? data.couponCode : undefined;
      let session = getSession(data, email);
      if (mode === "register" && !session) { data = await request("/api/auth/login", { email, password }); session = getSession(data, email); }
      if (!session) throw new Error("Your account response did not include a valid session. Please contact support.");
      saveAuth(session);
      if (registrationCouponCode) setStoredCouponCode(registrationCouponCode);
      if (onSuccess) { onSuccess(); return; }
      const destination = mode === "register" && !partnerMode
        ? isJoinOffer ? "/shop?join=25" : redirectTo === "/account" ? "/shop?welcome=10" : redirectTo
        : redirectTo;
      window.location.href = destination;
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again."); }
    finally { setSubmitting(false); }
  }
