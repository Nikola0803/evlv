"use client";

/**
 * Santa's gift drop (see src/lib/santa-gift.ts for the whole mechanic).
 *  - SantaGiftDrop: waits for the delay, flies the sled over the page, drops
 *    the gift into the header cart, shows the reveal card and a small timer
 *    pill, and takes the gift back out when the clock runs out.
 *  - SantaGiftCard: the cart drawer / checkout card (clock + progress to $75).
 *  - useSantaGift: shared state for both.
 * AU (welcome kit live, au-stockup-offer.ts): the sled delivers the free
 * welcome kit (the same $0 BAC water line the CRM already gives every AU
 * order), so there is no CRM claim, no minimum and no clock.
 */

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { getProductBySlug } from "@/lib/products";
import { getProductImage } from "@/lib/product-images";
import { FREE_BAC_PACK_LABEL, isFreeBacLive, isWelcomeKitLive } from "@/lib/bf-offer";
import {
  activeSantaClaim, readSantaState, santaArrivedAt, santaCanDrop, santaDelayMs, santaSwitchedOff, writeSantaState,
  SANTA_CHECKOUT_GRACE_MS, SANTA_EVENT, SANTA_GIFT_SLUG, SANTA_HIDDEN_ROUTES, SANTA_PACK_LABEL, SANTA_SLED_IMAGE,
  type SantaConfig,
} from "@/lib/santa-gift";
import { pad } from "./useCountdown";

const money = (cents: number) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  return now;
}

/** Live claim + cart line + clock, re-read whenever the claim changes. */
export function useSantaGift() {
  const { lines, subtotal, removeLine } = useCart();
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(SANTA_EVENT, bump);
    window.addEventListener("storage", bump);
    return () => { window.removeEventListener(SANTA_EVENT, bump); window.removeEventListener("storage", bump); };
  }, []);
  const line = lines.find((l) => l.packLabel === SANTA_PACK_LABEL) ?? null;
  const now = useNow(Boolean(line));
  void version;
  const claim = typeof window === "undefined" ? null : activeSantaClaim(now, SANTA_CHECKOUT_GRACE_MS);
  const remainingMs = claim ? Math.max(0, claim.expiresAt - now) : 0;
  const minSpendCents = claim?.minSpendCents ?? 7500;
  // The gift itself is $0, so the cart subtotal is what counts toward the minimum.
  const subtotalCents = Math.round(subtotal * 100);
  const missingCents = Math.max(0, minSpendCents - subtotalCents);
  const remove = useCallback(() => {
    if (line) removeLine(line.product.id, line.packLabel);
    writeSantaState({ status: "done", at: Date.now() });
  }, [line, removeLine]);
  return { line, claim, remainingMs, minSpendCents, subtotalCents, missingCents, unlocked: missingCents === 0, remove };
}

function clock(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

/** Card for the cart drawer and the checkout summary. */
export function SantaGiftCard({ compact = false }: { compact?: boolean }) {
  const santa = useSantaGift();
  if (!santa.line || !santa.claim) return null;
  const pct = Math.min(100, Math.round((santa.subtotalCents / santa.minSpendCents) * 100));
  const overtime = santa.remainingMs === 0;
  return (
    <div className="santa-card" data-compact={compact || undefined}>
      <div className="santa-card-top">
        <span className="santa-card-icon"><i className="ri-gift-2-fill" /></span>
        <div className="min-w-0 flex-1">
          <p className="santa-card-kicker">Santa&apos;s gift</p>
          <p className="santa-card-title">
            {santa.unlocked ? "Free BAC water unlocked" : `Add ${money(santa.missingCents)} to keep it free`}
          </p>
        </div>
        <span className="santa-card-clock" aria-label="Time left to claim">{overtime ? "Check out now" : clock(santa.remainingMs)}</span>
      </div>
      <div className="santa-card-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
      <p className="santa-card-note">
        {santa.unlocked
          ? "It ships free with this order. Check out before the timer ends."
          : `Free on orders of ${money(santa.minSpendCents)} or more. If the timer ends, the gift leaves your cart.`}
        {" "}
        <button type="button" onClick={santa.remove} className="santa-card-remove">Remove gift</button>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The sled                                                            */
/* ------------------------------------------------------------------ */

function DrawnSled() {
  // Drawn in code, facing right. Swap for Nikola's art via SANTA_SLED_IMAGE.
  return (
    <svg viewBox="0 0 460 150" className="santa-sled-svg" aria-hidden="true">
      <defs>
        <linearGradient id="santaSledRed" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e3263f" /><stop offset="1" stopColor="#9e0c24" /></linearGradient>
        <linearGradient id="santaDeer" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9a6a43" /><stop offset="1" stopColor="#6e4626" /></linearGradient>
      </defs>
      {/* reins */}
      <path d="M150 92 C 210 70, 260 70, 300 76 M150 96 C 230 92, 330 86, 380 80" stroke="#d9b85c" strokeWidth="2" fill="none" />
      {/* two reindeer */}
      {[{ x: 330, d: 0 }, { x: 395, d: 1 }].map(({ x, d }) => (
        <g key={x} transform={`translate(${x} ${62 - d * 6})`} className={d ? "santa-deer santa-deer--b" : "santa-deer"}>
          <ellipse cx="0" cy="18" rx="30" ry="13" fill="url(#santaDeer)" />
          <path d="M22 12 L34 -8 L44 -6 L36 16 Z" fill="url(#santaDeer)" />
          <ellipse cx="44" cy="-8" rx="10" ry="7" fill="url(#santaDeer)" />
          <circle cx="54" cy="-7" r="3.6" fill={d ? "#6e4626" : "#ff2d3f"} className={d ? undefined : "santa-nose"} />
          <circle cx="45" cy="-11" r="1.6" fill="#1a0f08" />
          <path d="M40 -15 l-4 -12 m2 6 l-7 -4 M46 -15 l3 -12 m-1 6 l7 -5" stroke="#d8c3a0" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M-20 26 l-8 16 M-10 28 l-2 16 M14 28 l8 14 M22 26 l14 10" stroke="#6e4626" strokeWidth="4.5" strokeLinecap="round" className="santa-legs" />
          <path d="M-29 14 q-8 -2 -10 4" stroke="#f3ebe0" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M18 8 q6 10 0 18" stroke="#c8102e" strokeWidth="4" fill="none" />
          <circle cx="20" cy="27" r="2.6" fill="#d9b85c" />
        </g>
      ))}
      {/* sled */}
      <path d="M40 112 H170 q22 0 26 -18" stroke="#d9b85c" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M58 110 v-14 M150 110 v-14" stroke="#d9b85c" strokeWidth="4" />
      <path d="M30 60 q0 36 26 40 H160 q16 0 18 -14 l6 -26 q-34 6 -60 6 H48 q-12 0 -18 -6 Z" fill="url(#santaSledRed)" />
      <path d="M36 78 q60 10 140 -4" stroke="#d9b85c" strokeWidth="3" fill="none" />
      {/* gift sack */}
      <path d="M36 62 q-6 -30 16 -40 q20 -8 30 10 q8 18 -4 34 Z" fill="#6d4a2c" />
      <rect x="44" y="34" width="16" height="16" rx="2" fill="#2f8f57" /><rect x="51" y="34" width="3" height="16" fill="#d9b85c" />
      {/* santa */}
      <path d="M96 66 q-4 -34 22 -38 q24 -2 28 32 Z" fill="#c8102e" />
      <rect x="94" y="56" width="56" height="8" rx="3" fill="#f3ebe0" />
      <circle cx="122" cy="22" r="13" fill="#f2c9a8" />
      <path d="M108 26 q14 22 28 0 q2 14 -14 18 q-16 -2 -14 -18 Z" fill="#fff" />
      <path d="M106 18 q10 -26 34 -8 q6 4 10 -4 l4 8 q-10 10 -18 4 q-10 -8 -30 0 Z" fill="#c8102e" />
      <rect x="104" y="14" width="34" height="7" rx="3.5" fill="#fff" />
      <circle cx="156" cy="2" r="5" fill="#fff" />
      <circle cx="127" cy="20" r="1.6" fill="#2a1a10" />
      <path d="M138 44 q16 6 14 28" stroke="#c8102e" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="152" cy="74" r="5" fill="#111" />
    </svg>
  );
}

function SledArt() {
  if (SANTA_SLED_IMAGE) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={SANTA_SLED_IMAGE} alt="" className="santa-sled-img" draggable={false} />;
  }
  return <DrawnSled />;
}

function GiftBox() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="5" y="17" width="38" height="27" rx="3" fill="#c8102e" />
      <rect x="2" y="11" width="44" height="10" rx="2.5" fill="#e3263f" />
      <rect x="21" y="11" width="6" height="33" fill="#d9b85c" />
      <path d="M24 11 q-14 -12 -16 -2 q2 6 16 2 Z M24 11 q14 -12 16 -2 q-2 6 -16 2 Z" fill="#d9b85c" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* The drop                                                            */
/* ------------------------------------------------------------------ */

type Phase = "idle" | "flying" | "reveal" | "pill";

export function SantaGiftDrop() {
  const pathname = usePathname() ?? "/";
  const { lines, addToCart, removeLine, openCart } = useCart();
  const santa = useSantaGift();
  const [phase, setPhase] = useState<Phase>("idle");
  const [config, setConfig] = useState<SantaConfig | null>(null);
  const sledRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const hiddenRoute = SANTA_HIDDEN_ROUTES.some((route) => pathname.startsWith(route));
  const onCheckout = pathname.startsWith("/checkout");
  const product = getProductBySlug(SANTA_GIFT_SLUG);

  // Clock ran out: take the gift back (checkout gets a short grace, the CRM honours it).
  useEffect(() => {
    if (!santa.line) return;
    const state = readSantaState();
    const expiresAt = state?.status === "claimed" ? state.expiresAt : 0;
    const endAt = expiresAt + (onCheckout ? SANTA_CHECKOUT_GRACE_MS : 0);
    const wait = endAt - Date.now();
    const drop = () => {
      removeLine(santa.line!.product.id, SANTA_PACK_LABEL);
      writeSantaState({ status: "done", at: Date.now() });
    };
    if (wait <= 0) { drop(); return; }
    const timer = window.setTimeout(drop, Math.min(wait, 2_147_000_000));
    return () => window.clearTimeout(timer);
  }, [santa.line, onCheckout, removeLine]);

  const runDrop = useCallback(async (cfg: SantaConfig | null) => {
    if (!product) return;
    // AU welcome kit: no CRM claim; the gift is the free BAC water line.
    let claim: (() => void) | null = null;
    if (cfg === null) {
      claim = () => {
        writeSantaState({ status: "done", at: Date.now() });
        addToCart(product, 1, 0, FREE_BAC_PACK_LABEL, { silent: true });
      };
    } else {
      const res = await fetch("/api/santa-gift", { method: "POST" }).catch(() => null);
      const data = res?.ok ? await res.json().catch(() => null) as { token?: string; expiresAt?: string; minSpendCents?: number } | null : null;
      if (!data?.token || !data.expiresAt) return;
      const expiresAt = new Date(data.expiresAt).getTime();
      claim = () => {
        writeSantaState({ status: "claimed", token: data.token!, expiresAt, minSpendCents: data.minSpendCents ?? cfg.minSpendCents });
        addToCart(product, 1, 0, SANTA_PACK_LABEL, { silent: true });
      };
    }
    setPhase("flying");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const land = () => {
      claim!();
      document.querySelector('.cp-header-actions button[aria-label="Shopping cart"]')?.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.35) rotate(-8deg)" }, { transform: "scale(1)" }],
        { duration: 520, easing: "cubic-bezier(.2,.9,.3,1.4)" },
      );
      setPhase("reveal");
    };
    if (reduced) { land(); return; }
    // Let React paint the sky layer before animating it.
    for (let i = 0; i < 10 && !sledRef.current; i++) await new Promise((r) => requestAnimationFrame(() => r(null)));

    // Sled crosses the top of the page; the box falls into the header cart.
    const sled = sledRef.current;
    const box = boxRef.current;
    if (!sled || !box) { land(); return; }
    const vw = window.innerWidth;
    const sledW = sled.offsetWidth;
    const flight = sled.animate(
      [
        { transform: `translate(${-sledW - 40}px, 70px) rotate(-6deg)` },
        { transform: `translate(${vw * 0.3}px, 30px) rotate(-3deg)`, offset: 0.4 },
        { transform: `translate(${vw * 0.62}px, 46px) rotate(-4deg)`, offset: 0.62 },
        { transform: `translate(${vw + 60}px, -40px) rotate(-10deg)` },
      ],
      { duration: vw < 700 ? 4200 : 5200, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" },
    );
    window.setTimeout(() => {
      const sledBox = sled.getBoundingClientRect();
      const cart = document.querySelector('.cp-header-actions button[aria-label="Shopping cart"]')?.getBoundingClientRect();
      const fromX = sledBox.left + sledBox.width * 0.16;
      const fromY = sledBox.top + sledBox.height * 0.3;
      const toX = cart ? cart.left + cart.width / 2 - 22 : vw - 60;
      const toY = cart ? cart.top + cart.height / 2 - 22 : 20;
      box.style.display = "block";
      const fall = box.animate(
        [
          { transform: `translate(${fromX}px, ${fromY}px) scale(.7) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${(fromX + toX) / 2}px, ${Math.max(fromY, toY) + 120}px) scale(1.25) rotate(200deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${toX}px, ${toY}px) scale(.55) rotate(380deg)`, opacity: 0.2 },
        ],
        { duration: 1300, easing: "cubic-bezier(.3,.1,.4,1)", fill: "forwards" },
      );
      fall.onfinish = () => { box.style.display = "none"; land(); };
    }, (vw < 700 ? 4200 : 5200) * 0.55);
    flight.onfinish = () => { sled.style.visibility = "hidden"; };
  }, [addToCart, product]);

  // Wait for the delay (counted from the first page of the visit), then drop.
  useEffect(() => {
    if (started.current || hiddenRoute || santaSwitchedOff() || !product) return;
    const preview = new URLSearchParams(window.location.search).get("santa") === "1";
    const kit = isWelcomeKitLive();
    if (kit) {
      // AU: once per 48h, and not when the welcome kit is already in the cart.
      if (!preview && (!santaCanDrop() || lines.some((l) => l.packLabel === FREE_BAC_PACK_LABEL))) return;
    } else {
      if (!preview && (!santaCanDrop() || isFreeBacLive())) return;
      if (lines.some((l) => l.packLabel === SANTA_PACK_LABEL)) return;
    }
    let cancelled = false;
    let timer = 0;
    (async () => {
      let cfg: SantaConfig | null = null;
      if (!kit) {
        const res = await fetch("/api/santa-gift").catch(() => null);
        const got = res?.ok ? await res.json().catch(() => null) as SantaConfig | { live: false } | null : null;
        if (cancelled || !got || got.live !== true) return;
        cfg = got;
        setConfig(got);
      }
      const due = preview ? 0 : Math.max(0, santaArrivedAt() + santaDelayMs() - Date.now());
      const go = () => {
        if (cancelled) return;
        // Never over the age gate or another popup.
        if (document.querySelector(".cp-ruo-gate, .cp-ruo-gate-auth-overlay, .cp-access-shell, [role='dialog'][aria-modal='true']")) {
          timer = window.setTimeout(go, 1500);
          return;
        }
        if (document.visibilityState !== "visible") {
          timer = window.setTimeout(go, 1500);
          return;
        }
        started.current = true;
        void runDrop(cfg);
      };
      timer = window.setTimeout(go, due);
    })();
    return () => { cancelled = true; window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiddenRoute, product, runDrop]);

  // Checkout and account pages: clock still runs (effects above), nothing drawn.
  if (hiddenRoute) return null;
  const kitMode = isWelcomeKitLive();

  const minCents = santa.claim?.minSpendCents ?? config?.minSpendCents ?? 7500;
  const giftValue = config?.gift.regularPriceCents ?? (product ? Math.round(product.price * 100) : 0);

  return (
    <>
      {phase === "flying" && (
        <div className="santa-sky" aria-hidden="true">
          <div ref={sledRef} className="santa-sled"><SledArt /></div>
          <div ref={boxRef} className="santa-box"><GiftBox /></div>
        </div>
      )}

      {phase === "reveal" && kitMode && product && (
        <div className="santa-reveal" role="dialog" aria-modal="false" aria-labelledby="santa-reveal-title">
          <button type="button" className="santa-reveal-close" onClick={() => setPhase("idle")} aria-label="Close"><i className="ri-close-line" /></button>
          <div className="santa-reveal-media">
            <Image src={getProductImage(product)} alt="BAC water 10ml" width={180} height={225} sizes="120px" />
            <span className="santa-reveal-free">FREE</span>
          </div>
          <div className="santa-reveal-copy">
            <p className="santa-reveal-kicker"><i className="ri-gift-2-fill" /> Santa stopped by</p>
            <h2 id="santa-reveal-title">He dropped your free welcome kit in your cart</h2>
            <p className="santa-reveal-sub">A free BAC water 10ml with your order, on us. Plus buy 2 vials, get 1 free.</p>
            <div className="santa-reveal-actions">
              <button type="button" className="santa-btn" onClick={() => { setPhase("idle"); openCart(); }}>View cart</button>
              <button type="button" className="santa-btn-ghost" onClick={() => setPhase("idle")}>Keep shopping</button>
            </div>
            <p className="santa-reveal-fine">One per order, free with any other product.</p>
          </div>
        </div>
      )}

      {phase === "reveal" && !kitMode && santa.line && santa.claim && product && (
        <div className="santa-reveal" role="dialog" aria-modal="false" aria-labelledby="santa-reveal-title">
          <button type="button" className="santa-reveal-close" onClick={() => setPhase("pill")} aria-label="Close"><i className="ri-close-line" /></button>
          <div className="santa-reveal-media">
            <Image src={getProductImage(product)} alt="BAC water 10ml" width={180} height={225} sizes="120px" />
            <span className="santa-reveal-free">FREE</span>
          </div>
          <div className="santa-reveal-copy">
            <p className="santa-reveal-kicker"><i className="ri-gift-2-fill" /> Santa stopped by</p>
            <h2 id="santa-reveal-title">He left a free BAC water in your cart</h2>
            <p className="santa-reveal-sub">
              {giftValue > 0 ? <>Worth {money(giftValue)}. </> : null}Free with any order of {money(minCents)} or more.
            </p>
            <div className="santa-reveal-clock">
              <span>Claim it in</span>
              <strong>{clock(santa.remainingMs)}</strong>
            </div>
            <div className="santa-reveal-actions">
              <button type="button" className="santa-btn" onClick={() => { setPhase("pill"); openCart(); }}>View cart</button>
              <button type="button" className="santa-btn-ghost" onClick={() => setPhase("pill")}>Keep shopping</button>
            </div>
            <p className="santa-reveal-fine">One per order. If the timer ends, the gift leaves your cart.</p>
          </div>
        </div>
      )}

      {(phase === "idle" || phase === "pill") && santa.line && santa.claim && (
        <button type="button" className="santa-pill" onClick={openCart} aria-label="Santa's gift, open cart">
          <i className="ri-gift-2-fill" />
          <span>{santa.unlocked ? "Gift unlocked" : `Free gift at ${money(minCents)}`}</span>
          <b>{clock(santa.remainingMs)}</b>
        </button>
      )}
    </>
  );
}
