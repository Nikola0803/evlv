"use client";

import { useEffect, useRef } from "react";

/**
 * Cloudflare Turnstile, rendered invisibly. Real visitors see nothing: the
 * check runs in the background and hands back a token we send with the form.
 * Only if Cloudflare is unsure about a visitor does it show a small checkbox
 * (appearance "interaction-only"). Renders nothing at all until
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is set.
 */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SCRIPT_SRC;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error("turnstile script failed to load"));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export const turnstileSiteKeySet = Boolean(SITE_KEY);

export function TurnstileWidget({
  onToken,
  resetSignal = 0,
  action,
}: {
  /** Called with a fresh token, or "" when it expires or fails. */
  onToken: (token: string) => void;
  /** Bump this number to get a fresh token (tokens are single use). */
  resetSignal?: number;
  action?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const idRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!SITE_KEY || !boxRef.current) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !boxRef.current || !window.turnstile) return;
        idRef.current = window.turnstile.render(boxRef.current, {
          sitekey: SITE_KEY,
          action,
          appearance: "interaction-only",
          size: "flexible",
          "refresh-expired": "auto",
          callback: (t: string) => onTokenRef.current(t),
          "expired-callback": () => onTokenRef.current(""),
          "error-callback": () => onTokenRef.current(""),
        });
      })
      .catch((err) => console.warn("[turnstile]", err));
    return () => {
      cancelled = true;
      if (idRef.current && window.turnstile) window.turnstile.remove(idRef.current);
      idRef.current = null;
    };
  }, [action]);

  useEffect(() => {
    if (resetSignal && idRef.current && window.turnstile) {
      onTokenRef.current("");
      window.turnstile.reset(idRef.current);
    }
  }, [resetSignal]);

  if (!SITE_KEY) return null;
  return <div ref={boxRef} className="empty:hidden" />;
}
