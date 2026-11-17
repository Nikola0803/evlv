"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { drawFlyer } from "@/components/referral/ReferralFlyer";
import { currentOffer } from "@/lib/promo-offer";

const noop = () => () => {};
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches;

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/**
 * Full-screen code card with an "Add to desktop" button. Chrome/Edge (desktop
 * and Android) fire beforeinstallprompt because the page has its own manifest;
 * Safari has no prompt, so every device gets written steps under the card.
 */
export function CodeCard({ code, link }: { code: string; link: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [accepted, setAccepted] = useState(false);
  const standalone = useSyncExternalStore(noop, isStandalone, () => false);
  const installed = accepted || standalone;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (canvasRef.current) drawFlyer(canvasRef.current, link, code, currentOffer()).catch(() => {});
  }, [link, code]);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallPrompt);
    };
    const onInstalled = () => setAccepted(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function addToDesktop() {
    if (!install) return;
    await install.prompt();
    const choice = await install.userChoice;
    if (choice.outcome === "accepted") setAccepted(true);
    setInstall(null);
  }

  async function copyLink() {
    await navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const btn = "rounded-md px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide transition";
  return (
    <div className="flex min-h-screen flex-col items-center gap-5 bg-[#07090F] px-4 py-8 sm:justify-center">
      <canvas ref={canvasRef} className="w-full max-w-[420px] rounded-xl" aria-label={`EVLV code ${code} with QR code`} />
      {!installed && (
        <div className="flex w-full max-w-[420px] flex-col gap-2">
          {install && (
            <button type="button" onClick={addToDesktop} className={`${btn} bg-[#C6FF3D] text-[#07090F] hover:opacity-90`}>
              <i className="ri-download-2-line mr-1" aria-hidden />Add to desktop
            </button>
          )}
          <button type="button" onClick={copyLink} className={`${btn} border border-white/30 text-white hover:bg-white/10`}>
            {copied ? "Link copied" : "Copy my link"}
          </button>
        </div>
      )}
      {!installed && (
        <section className="w-full max-w-[420px] rounded-xl border border-white/15 p-5 text-left" aria-labelledby="keep-card">
          <h2 id="keep-card" className="text-sm font-semibold text-white">Keep this card on your device</h2>
          <p className="mt-1 text-xs leading-5 text-white/60">Add it once and it opens in one tap, full screen, with your code and QR ready to scan. Free, no app store.</p>
          <ol className="mt-4 flex flex-col gap-4 text-xs leading-5 text-white/80">
            <li>
              <p className="font-semibold text-white">iPhone or iPad (Safari)</p>
              <p>Tap the <b>Share</b> icon (square with an arrow), scroll down, tap <b>Add to Home Screen</b>, then <b>Add</b>.</p>
            </li>
            <li>
              <p className="font-semibold text-white">Android (Chrome)</p>
              <p>Tap the <b>⋮</b> menu, then <b>Install app</b> (or <b>Add to Home screen</b>), then <b>Install</b>.</p>
            </li>
            <li>
              <p className="font-semibold text-white">Windows or Mac (Chrome or Edge)</p>
              <p>Click <b>Add to desktop</b> above, or the install icon at the right end of the address bar, then <b>Install</b>.</p>
            </li>
            <li>
              <p className="font-semibold text-white">Mac (Safari)</p>
              <p>Choose <b>File</b>, then <b>Add to Dock</b>.</p>
            </li>
          </ol>
        </section>
      )}
    </div>
  );
}
