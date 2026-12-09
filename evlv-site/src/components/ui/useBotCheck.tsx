"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TurnstileWidget, turnstileSiteKeySet } from "@/components/ui/TurnstileWidget";

/**
 * Client half of the spam check (server half: src/lib/bot-guard.ts).
 *
 *   const bot = useBotCheck("newsletter");
 *   <form onFocus={bot.arm} ...>{...inputs}{bot.element}</form>
 *   body: JSON.stringify({ ...data, ...(await bot.fields()) })
 *   // after a failed submit: bot.reset()  (Turnstile tokens are single use)
 *
 * The Turnstile widget only loads once someone focuses the form, so pages
 * that just show a footer signup don't pull Cloudflare's script for every
 * visitor. fields() waits a few seconds for the token if it isn't ready yet.
 */
const TOKEN_WAIT_MS = 8_000;

export function useBotCheck(action: string) {
  const [armed, setArmed] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const tokenRef = useRef("");
  const shownAt = useRef(0);
  const hpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const arm = useCallback(() => setArmed(true), []);
  const onToken = useCallback((t: string) => {
    tokenRef.current = t;
  }, []);
  const reset = useCallback(() => {
    tokenRef.current = "";
    setResetSignal((n) => n + 1);
  }, []);

  const fields = useCallback(async () => {
    if (turnstileSiteKeySet && !tokenRef.current) {
      setArmed(true);
      const started = Date.now();
      while (!tokenRef.current && Date.now() - started < TOKEN_WAIT_MS) {
        await new Promise((r) => setTimeout(r, 150));
      }
    }
    return {
      hp: hpRef.current?.value || "",
      elapsedMs: shownAt.current ? Date.now() - shownAt.current : 0,
      turnstileToken: tokenRef.current || undefined,
    };
  }, []);

  const element = (
    <>
      <input
        ref={hpRef}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
        style={{ display: "none" }}
        type="text"
        name="fax_number"
        defaultValue=""
      />
      {armed && <TurnstileWidget action={action} onToken={onToken} resetSignal={resetSignal} />}
    </>
  );

  return { arm, fields, reset, element };
}
