"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from "react";
import { Product } from "./types";
import { trackEvent } from "./pixel";
import { trackOmnisendAddedToCart } from "./omnisend";
import { getQuantityUnitPrice } from "./quantity-pricing";
import { useCurrency } from "./currency-context";
import { getProducts } from "./products";
import { isAustralianMarket } from "./market";
import { AU_BF_ENDS_AT, AU_BF_STARTS_AT } from "./au-black-friday";
import { FREE_BAC_PACK_LABEL, isFreeBacLive } from "./bf-offer";
import { activeSantaClaim, SANTA_CHECKOUT_GRACE_MS, SANTA_PACK_LABEL, writeSantaState } from "./santa-gift";

// $0 gift lines: the gift-day BAC water and Santa's gift (santa-gift.ts).
const isGiftLine = (packLabel: string) => packLabel === FREE_BAC_PACK_LABEL || packLabel === SANTA_PACK_LABEL;

interface CartLine {
  product: Product;
  qty: number;
  unitPrice: number;
  packLabel: string;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  toastMessage: string | null;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, qty: number, unitPrice: number, packLabel: string, options?: { silent?: boolean }) => void;
  removeLine: (productId: string, packLabel: string) => void;
  setLineQty: (productId: string, packLabel: string, qty: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "evlv_cart_v1";

function loadStoredLines(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        l && typeof l === "object" && l.product && typeof l.qty === "number" && typeof l.unitPrice === "number"
        // The free BAC water line disappears once the gift day ends.
        && !(l.packLabel === FREE_BAC_PACK_LABEL && !isFreeBacLive())
        // Santa's gift leaves once its claim clock (plus checkout grace) is over.
        && !(l.packLabel === SANTA_PACK_LABEL && !activeSantaClaim(Date.now(), SANTA_CHECKOUT_GRACE_MS))
    );
  } catch {
    return [];
  }
}

// AU prices change when the Black Friday sale starts and ends. A saved cart
// keeps the unit price it was added at, so on the AU site every line is
// repriced from the current catalog (the same prices the CRM charges).
function repriceAuLines(lines: CartLine[]): CartLine[] {
  if (!isAustralianMarket()) return lines;
  const catalog = getProducts();
  return lines.map((line) => {
    // The free BAC water gift stays at $0, and a Christmas drop line keeps
    // its drop price (the static catalog doesn't know today's drop).
    if (isGiftLine(line.packLabel) || line.product.dropPercent != null) return line;
    const current = catalog.find((product) => product.slug === line.product.slug);
    if (!current) return line;
    return { ...line, product: current, unitPrice: getQuantityUnitPrice(current.price, line.qty) };
  });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { currency } = useCurrency();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const toastTimer = useRef<number | undefined>(undefined);
  const hasHydrated = useRef(false);

  // Rehydrate cart from localStorage once, after mount (avoids SSR/hydration mismatch).
  useEffect(() => {
    const stored = loadStoredLines();
    if (stored.length > 0) {
      setLines(repriceAuLines(stored));
    }
    hasHydrated.current = true;
  }, []);

  // Reprice an open AU cart the moment the sale starts or ends.
  useEffect(() => {
    if (!isAustralianMarket()) return;
    const now = Date.now();
    const next = [AU_BF_STARTS_AT, AU_BF_ENDS_AT].find((at) => at > now);
    if (next == null || next - now > 2_147_000_000) return;
    const timer = window.setTimeout(() => setLines((prev) => repriceAuLines(prev)), next - now + 1000);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist cart to localStorage on every change, but only after the initial
  // hydration read has happened (otherwise the empty initial state would
  // immediately overwrite whatever was saved).
  useEffect(() => {
    if (!hasHydrated.current) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // ignore storage failures (e.g. private browsing quota)
    }
  }, [lines]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addToCart = useCallback((product: Product, qty: number, unitPrice: number, packLabel: string, options?: { silent?: boolean }) => {
    setLines((prev) => {
      const existingIndex = prev.findIndex((l) => l.product.id === product.id && l.packLabel === packLabel);
      // One free gift per order, always $0.
      if (isGiftLine(packLabel)) {
        return existingIndex >= 0 ? prev : [...prev, { product, qty: 1, unitPrice: 0, packLabel }];
      }
      if (existingIndex >= 0) {
        const next = [...prev];
        const line = next[existingIndex];
        const mergedQty = line.qty + qty;
        // Re-price by the merged quantity, same as setLineQty and the CRM
        // (3+ / 5+ vials on one line). Kits and wholesale cases keep their price.
        const fixedPrice = packLabel === "10 Pack" || packLabel === "Wholesale · 10-vial case";
        next[existingIndex] = { ...line, qty: mergedQty, unitPrice: fixedPrice ? line.unitPrice : getQuantityUnitPrice(line.product.price, mergedQty) };
        return next;
      }
      return [...prev, { product, qty, unitPrice, packLabel }];
    });
    setToastMessage(`${product.name} added to cart`);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 2600);
    if (!options?.silent) setIsOpen(true);
    trackEvent("add_to_cart", {
      currency,
      valueCents: Math.round(unitPrice * qty * 100),
      properties: { name: product.name, slug: product.slug, sku: product.sku },
      items: [{
        item_id: product.sku,
        item_name: product.name,
        item_category: product.category,
        quantity: qty,
        price: unitPrice,
      }],
    });
    trackOmnisendAddedToCart(product, qty, unitPrice);
  }, [currency]);

  const removeLine = useCallback((productId: string, packLabel: string) => {
    // Removing Santa's gift ends the claim (no new drop for a while).
    if (packLabel === SANTA_PACK_LABEL) writeSantaState({ status: "done", at: Date.now() });
    setLines((prev) => {
      const removed = prev.find((l) => l.product.id === productId && l.packLabel === packLabel);
      if (removed) {
        trackEvent("remove_from_cart", {
          currency,
          valueCents: Math.round(removed.unitPrice * removed.qty * 100),
          items: [{
            item_id: removed.product.sku,
            item_name: removed.product.name,
            item_category: removed.product.category,
            quantity: removed.qty,
            price: removed.unitPrice,
          }],
        });
      }
      return prev.filter((l) => !(l.product.id === productId && l.packLabel === packLabel));
    });
  }, [currency]);

  const setLineQty = useCallback((productId: string, packLabel: string, qty: number) => {
    setLines((prev) =>
      prev
        .map((l) => {
          if (l.product.id !== productId || l.packLabel !== packLabel) return l;
          if (isGiftLine(l.packLabel)) return { ...l, qty: 1, unitPrice: 0 };
          const wholesaleCase = l.packLabel === "Wholesale · 10-vial case";
          // Retail kits (10 Pack) stay whole kits so the CRM prices them as
          // kits (never BOGO) and the Black Friday kit tiers apply.
          const retailKit = l.packLabel === "10 Pack";
          const nextQty = wholesaleCase || retailKit ? Math.max(10, Math.round(qty / 10) * 10) : Math.max(1, qty);
          return {
            ...l,
            qty: nextQty,
            unitPrice: wholesaleCase || retailKit ? l.unitPrice : getQuantityUnitPrice(l.product.price, nextQty),
          };
        })
        .filter((l) => l.qty > 0)
    );
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const count = useMemo(() => lines.reduce((sum, l) => sum + l.qty, 0), [lines]);
  const productSubtotal = useMemo(() => lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0), [lines]);
  const subtotal = productSubtotal;

  const value = useMemo(
    () => ({ lines, count, subtotal, toastMessage, isOpen, openCart, closeCart, addToCart, removeLine, setLineQty, clearCart }),
    [lines, count, subtotal, toastMessage, isOpen, openCart, closeCart, addToCart, removeLine, setLineQty, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
