"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

/**
 * Personal "digital flyer": a phone-sized PNG (1080x1350) with the EVLV
 * wordmark, a headline, the shopper's own referral QR code and code.
 * Anyone who scans it lands on evlvpeptides.com/?ref=CODE, which
 * ReferralCapture remembers for 30 days. Rendered client-side on a canvas,
 * so it needs no server work and no new API.
 *
 * Copy stays catalogue-only (no human-use or outcome claims), same rule as
 * the partner guidelines.
 */
type Props = {
  link: string;
  code: string;
  /** Short line under the headline, e.g. "$15 off your first order". */
  offer?: string;
  /** Used in the downloaded filename. */
  label?: string;
};

const W = 1080;
const H = 1350;
const NIGHT = "#07090F";
const LIME = "#C6FF3D";
const GREEN = "#0B2F2C";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function drawFlyer(canvas: HTMLCanvasElement, link: string, code: string, offer?: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = W;
  canvas.height = H;
  const font = "'Helvetica Neue', Helvetica, Arial, sans-serif";

  ctx.fillStyle = NIGHT;
  ctx.fillRect(0, 0, W, H);
  // lime band at the top
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, W, 18);

  try {
    const logo = await loadImage("/logo/evlv-logo-light.webp");
    const lw = 300;
    const lh = (logo.height / logo.width) * lw;
    ctx.drawImage(logo, (W - lw) / 2, 90, lw, lh);
  } catch {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 72px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText("EVLV", W / 2, 160);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 92px ${font}`;
  ctx.fillText("Scan. Shop EVLV.", W / 2, 330);
  if (offer) {
    ctx.fillStyle = LIME;
    ctx.font = `bold 50px ${font}`;
    ctx.fillText(offer, W / 2, 410);
  }

  // QR on a white card
  const card = 620;
  const cx = (W - card) / 2;
  const cy = 470;
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, cx, cy, card, card, 40);
  ctx.fill();
  const qr = await QRCode.toDataURL(link, { errorCorrectionLevel: "M", margin: 1, width: 560, color: { dark: GREEN, light: "#FFFFFF" } });
  const qrImg = await loadImage(qr);
  ctx.drawImage(qrImg, cx + 30, cy + 30, card - 60, card - 60);

  ctx.fillStyle = "#AAB3C7";
  ctx.font = `bold 28px ${font}`;
  ctx.fillText("CODE", W / 2, 1160);
  ctx.fillStyle = LIME;
  ctx.font = `900 56px ${font}`;
  ctx.fillText(code, W / 2, 1225);

  ctx.fillStyle = "#7E879B";
  ctx.font = `22px ${font}`;
  ctx.fillText("evlvpeptides.com  ·  For laboratory research use only. 21+.", W / 2, 1300);
}

export function ReferralFlyer({ link, code, offer, label = "referral" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [wallet, setWallet] = useState<{ apple: boolean; google: boolean }>({ apple: false, google: false });

  // Wallet buttons only show once the Apple/Google keys are configured.
  useEffect(() => {
    fetch("/api/wallet/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => body && setWallet({ apple: Boolean(body.apple), google: Boolean(body.google) }))
      .catch(() => {});
  }, []);
  const walletQuery = `code=${encodeURIComponent(code)}&kind=${label === "partner" ? "partner" : "referral"}`;

  useEffect(() => {
    if (!canvasRef.current || !link) return;
    setReady(false);
    drawFlyer(canvasRef.current, link, code, offer)
      .then(() => setReady(true))
      .catch(() => setError("Your flyer could not be generated. Copy your link instead."));
  }, [link, code, offer]);

  // Email CTAs link to ...#flyer; the account page renders client-side, so
  // scroll once the flyer exists.
  useEffect(() => {
    if (ready && typeof window !== "undefined" && window.location.hash === "#flyer") {
      wrapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [ready]);

  function filename() {
    return `evlv-flyer-${label}-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = filename();
    a.click();
  }

  async function share() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const file = new File([blob], filename(), { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      await nav.share({ files: [file], text: link }).catch(() => {});
    } else {
      download();
    }
  }

  return (
    <div id="flyer" ref={wrapRef} className="scroll-mt-28 rounded-xl border border-stone bg-ivory-soft p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-copper">Your digital flyer</p>
      <h3 className="mt-2 text-lg font-semibold text-charcoal">Show it, send it, print it.</h3>
      <p className="mt-1 text-sm leading-6 text-charcoal/60">Anyone who scans your QR code lands on EVLV through your link, and it stays tagged to you for 30 days.</p>
      {error ? (
        <p className="mt-4 text-sm font-semibold text-red-700">{error}</p>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-[220px_1fr] sm:items-center">
          <canvas ref={canvasRef} className="w-full max-w-[220px] rounded-md shadow-sm" aria-label="Your EVLV referral flyer with QR code" />
          <div className="flex flex-col gap-2">
            <button type="button" onClick={share} disabled={!ready} className="rounded-md bg-charcoal px-5 py-3 text-xs font-semibold uppercase tracking-wide text-ivory-soft transition hover:bg-sage-deep disabled:opacity-40">Share flyer</button>
            <button type="button" onClick={download} disabled={!ready} className="rounded-md border border-charcoal px-5 py-3 text-xs font-semibold uppercase tracking-wide text-charcoal transition hover:bg-sage-deep hover:text-ivory-soft disabled:opacity-40">Download PNG</button>
            {wallet.apple && <a href={`/api/wallet/apple?${walletQuery}`} className="rounded-md bg-charcoal px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-ivory-soft transition hover:bg-sage-deep"><i className="ri-apple-fill mr-1" aria-hidden />Add to Apple Wallet</a>}
            {wallet.google && <a href={`/api/wallet/google?${walletQuery}`} target="_blank" rel="noopener" className="rounded-md border border-charcoal px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-charcoal transition hover:bg-sage-deep hover:text-ivory-soft"><i className="ri-google-fill mr-1" aria-hidden />Save to Google Wallet</a>}
          </div>
        </div>
      )}
    </div>
  );
}
