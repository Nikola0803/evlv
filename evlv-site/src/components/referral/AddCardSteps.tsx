"use client";

import { useSyncExternalStore } from "react";

export type Device = "ios" | "android" | "desktop" | "mac-safari";

const noop = () => () => {};

function detectDevice(): Device {
  const ua = navigator.userAgent;
  // iPadOS reports as a Mac, but a Mac has no touch screen.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua)) return "mac-safari";
  return "desktop";
}

export function useDevice(): Device {
  return useSyncExternalStore(noop, detectDevice, () => "desktop");
}

export const DEVICE_LABEL: Record<Device, string> = {
  ios: "iPhone or iPad",
  android: "Android",
  desktop: "Windows or Mac (Chrome or Edge)",
  "mac-safari": "Mac (Safari)",
};

const OPEN = "Open my card";

/** Three short steps per device. `open` names the button that opens the card page. */
export function stepsFor(device: Device, open: string): string[] {
  switch (device) {
    case "ios":
      return [`Tap ${open}.`, "Tap the Share icon (square with an arrow), scroll down and tap Add to Home Screen.", "Tap Add. Your card is now an icon on your home screen."];
    case "android":
      return [`Tap ${open}.`, "Tap Install app on the card page (or the ⋮ menu, then Install app).", "Tap Install. Your card is now an icon on your home screen."];
    case "mac-safari":
      return [`Click ${open}.`, "In the menu bar choose File, then Add to Dock.", "Click Add. Your card is now in your Dock."];
    default:
      return [`Click ${open}.`, "Click Add to desktop on the card page (or the install icon at the right end of the address bar).", "Click Install. Your card opens in its own window from now on."];
  }
}

const ORDER: Device[] = ["ios", "android", "desktop", "mac-safari"];

/**
 * Device-aware "how to add your card" steps. Shows only the steps for the
 * device in use; the other devices sit in a closed list below.
 * `tone` picks the colours for a light panel or the dark card page; `onCard`
 * drops the "open my card" step when the person is already on the card page.
 */
export function AddCardSteps({ open = OPEN, tone = "light", onCard = false }: { open?: string; tone?: "light" | "dark"; onCard?: boolean }) {
  const device = useDevice();
  const dark = tone === "dark";
  const text = dark ? "text-white/80" : "text-charcoal/70";
  const strong = dark ? "text-white" : "text-charcoal";
  const badge = dark ? "bg-[#C6FF3D] text-[#07090F]" : "bg-charcoal text-ivory-soft";
  const line = dark ? "border-white/15" : "border-stone";
  const render = (d: Device) => (
    <ol className={`flex flex-col gap-2 text-xs leading-5 ${text}`}>
      {(onCard ? stepsFor(d, open).slice(1) : stepsFor(d, open)).map((step, i) => (
        <li key={step} className="flex gap-2.5">
          <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${badge}`}>{i + 1}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
  return (
    <div>
      <p className={`mb-2 text-xs font-semibold ${strong}`}>Add it to your {device === "ios" || device === "android" ? "phone" : "desktop"} ({DEVICE_LABEL[device]})</p>
      {render(device)}
      <details className={`mt-3 border-t pt-2 ${line}`}>
        <summary className={`cursor-pointer text-[11px] font-semibold ${text}`}>Using another device?</summary>
        <div className="mt-2 flex flex-col gap-3">
          {ORDER.filter((d) => d !== device).map((d) => (
            <div key={d}>
              <p className={`mb-1 text-[11px] font-semibold ${strong}`}>{DEVICE_LABEL[d]}</p>
              {render(d)}
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
