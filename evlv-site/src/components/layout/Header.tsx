"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { SearchWidget } from "./SearchWidget";
import { MarketSwitcher } from "./MarketSwitcher";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/types";
import { getBrand } from "@/lib/brand";

export function Header({ products }: { products?: Product[] } = {}) {
  const brand = getBrand();
  const isUS = (process.env.NEXT_PUBLIC_SITE_MARKET ?? "US") === "US";
  const isAU = (process.env.NEXT_PUBLIC_SITE_MARKET ?? "US") === "AU";
  // No kits on the Australian site (/kits 404s there).
  const showKits = !isAU;
  const [open, setOpen] = useState(false);
  const { count, openCart } = useCart();
  return (
    <header className="cp-site-header">
      <div className="cp-header-inner">
        <Logo tone="charcoal" imgClassName="cp-logo" />
        <nav className={open ? "cp-nav cp-nav-open" : "cp-nav"} onClick={() => setOpen(false)}>
          <div className="cp-nav-dropdown"><button type="button"><i className="ri-menu-2-line" /> Shop All</button><div className="cp-nav-dropdown-menu"><Link href="/shop?category=peptides">Shop Peptides</Link><Link href="/shop?focus=bioregulators">Shop Bioregulators</Link><Link href="/shop?focus=metabolic">Shop Lipotropics</Link><Link href="/shop">Shop All</Link></div></div>
          {showKits && <Link href="/peptide-kits">Peptide Kits</Link>}
          {brand.id === "EVLV" && <Link href="/plans">Membership</Link>}
          <Link href="/track-order">Track Order</Link>
          <Link href="/coas">COA Library</Link>
          {isUS && brand.id === "EVLV" && <Link href="/wholesale">Wholesale</Link>}
          <div className="cp-nav-dropdown"><button type="button">More <i className="ri-arrow-down-s-line" /></button><div className="cp-nav-dropdown-menu">{brand.id === "EVLV" && <Link href="/affiliates">Affiliates</Link>}{brand.id === "EVLV" && <Link href="/gift-cards">Gift Cards</Link>}{brand.id === "EVLV" && <Link href="/why-our-prices">Why our prices</Link>}{isUS && brand.id === "EVLV" && <Link href="/research-peptides-usa">Research Peptides USA</Link>}{isAU && <Link href="/peptides-australia">Peptides Australia</Link>}<Link href="/about">About Us</Link><Link href="/contact">Customer Support</Link><Link href="/faq">FAQ</Link>{brand.id === "EVLV" && <Link href="/journal">Research Center</Link>}{isUS && <Link href="/heroes-discount">Service Discount</Link>}<Link href="/shipping">Shipping Policy</Link><Link href="/terms">Terms &amp; Conditions</Link><Link href="/privacy">Privacy Policy</Link></div></div>
        </nav>
        <div className="cp-header-actions"><SearchWidget products={products} /><Link href="/account" aria-label="Account"><i className="ri-user-line" /></Link><button type="button" onClick={openCart} aria-label="Shopping cart"><i className="ri-shopping-bag-line" />{count > 0 && <span>{count}</span>}</button><MarketSwitcher /><Link className="cp-header-shop" href="/shop">Shop Now</Link><button className="cp-mobile-menu" type="button" onClick={() => setOpen(v => !v)} aria-label="Menu"><i className={open ? "ri-close-line" : "ri-menu-line"} /></button></div>
      </div>
    </header>
  );
}
