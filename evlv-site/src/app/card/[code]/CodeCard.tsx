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
 * Safari has no prompt, so it gets one line on how to add it by hand.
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
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#07090F] px-4 py-8">
      <canvas ref={canvasRef} className="w-full max-w-[420px] rounded-xl" aria-label={`EVLV code ${code} with QR code`} />
      {!installed && (
        <div className="flex w-full max-w-[420px] flex-col gap-2">
          {install ? (
            <button type="button" onClick={addToDesktop} className={`${btn} bg-[#C6FF3D] text-[#07090F] hover:opacity-90`}>
              <i className="ri-download-2-line mr-1" aria-hidden />Add to desktop
            </button>
          ) : (
            <p className="text-center text-xs leading-5 text-white/60">
              To keep it: in Chrome or Edge use the browser menu, then Install. On iPhone tap Share, then Add to Home Screen. On Mac Safari: File, then Add to Dock.
            </p>
          )}
          <button type="button" onClick={copyLink} className={`${btn} border border-white/30 text-white hover:bg-white/10`}>
            {copied ? "Link copied" : "Copy my link"}
          </button>
        </div>
      )}
    </div>
  );
}
