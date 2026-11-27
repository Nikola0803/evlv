"use client";

import { useEffect, useState } from "react";

export interface Countdown {
  done: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Ticks once a second. Returns null until mounted so SSR markup stays stable. */
export function useCountdown(endsAt: number): Countdown | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, []);
  if (now === null) return null;
  const remaining = Math.max(0, endsAt - now);
  return {
    done: remaining === 0,
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining / 3_600_000) % 24),
    minutes: Math.floor((remaining / 60_000) % 60),
    seconds: Math.floor((remaining / 1000) % 60),
  };
}

export const pad = (n: number) => String(n).padStart(2, "0");

export function shortCountdown(c: Countdown): string {
  const hms = `${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`;
  return c.days > 0 ? `${c.days}d ${hms}` : hms;
}
