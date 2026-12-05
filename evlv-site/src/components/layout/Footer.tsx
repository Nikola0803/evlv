import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { NewsletterForm } from "./NewsletterForm";
import { getMarket } from "@/lib/market";
import { CardOrCryptoIcons, CashAppIcon, VenmoIcon } from "@/components/ui/PaymentIcons";

const SHOP = [
  ["All Products", "/shop"], ["Research Peptides", "/research-peptides"],
  ["Buy PT-141", "/buy-pt-141"], ["Buy Sermorelin", "/buy-sermorelin"], ["Buy Glutathione 1500mg", "/buy-glutathione-1500mg"],
  ["Peptide Blends", "/peptide-blends"], ["Bioregulators", "/bioregulators"],
  ["Metabolic Research", "/metabolic-research-peptides"], ["Mitochondrial Research", "/mitochondrial-research-peptides"],
  ["Research Peptides USA", "/research-peptides-usa"], ["American-Made Peptides", "/american-made-peptides"], ["COA Library", "/coas"], ["Wholesale Peptides", "/wholesale"],
] as const;

const SUPPORT = [
  ["Contact", "/contact"], ["Track Order", "/track-order"],
  ["Shipping", "/shipping"], ["Returns", "/returns"],
  ["Service Discount", "/heroes-discount"],
] as const;

const COMPANY = [
  ["About EVLV", "/about"], ["Research Journal", "/journal"],
  ["Partner Network", "/ambassadors"], ["FAQ", "/faq"], ["Sourcing & Quality", "/sourcing"],
] as const;

export function Footer() {
  const market = getMarket();
  const isUS = market.id === "US";
  const isAllscale = market.paymentProvider === "allscale";
  const shopLinks = !isUS ? SHOP.filter(([label]) => label !== "Research Peptides USA" && label !== "American-Made Peptides" && label !== "Wholesale Peptides") : SHOP;
  const supportLinks = !isUS ? SUPPORT.filter(([label]) => label !== "Service Discount") : SUPPORT;
  return (
    <footer className="cp-footer">
      <div className="cp-footer-inner">
        <div className="cp-footer-main">
          <div className="cp-footer-brand">
            <Logo tone="ivory" imgClassName="cp-footer-logo" />
            <p>Premium research-use-only peptides backed by transparent batch documentation.</p>
            <Link href="/contact">Contact support</Link>
          </div>

          <FooterColumn title="Shop" links={shopLinks} />
          <FooterColumn title="Support" links={supportLinks} />
          <FooterColumn title="Company" links={COMPANY} />
          <div className="cp-footer-newsletter"><NewsletterForm /></div>
        </div>

        <div className="cp-footer-meta">
          <div className="cp-footer-payments">
            <small>Secure card processing</small>
            {isAllscale
              ? <span><CardOrCryptoIcons />Card or crypto</span>
              : <Link href="/contact"><i className="ri-bank-card-line" />Card processing · contact us</Link>}
            {isAllscale && <span><i className="ri-shield-check-line" />Safe checkout</span>}
            {!isAllscale && <span><CashAppIcon />Cash App · save 5%</span>}
            {!isAllscale && <span><VenmoIcon />Venmo · save 5%</span>}
            <span><i className="ri-lock-line" />Secure checkout</span>
          </div>
          <div className="cp-footer-contact-meta">
            <Link href="/contact">Contact support</Link>
          </div>
          <nav aria-label="Legal"><Link href="/ruo">Research Use Only</Link><Link href="/indemnity-waiver">Indemnity</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></nav>
        </div>

        <details id="legal-disclaimer" className="cp-footer-disclaimer">
          <summary>Research-use disclaimer <span>+</span></summary>
          <div>
            <p>All products sold on this website are intended for research and identification purposes only. They are not intended for human dosing, injection, ingestion, or veterinary use.</p>
            <p>{isUS ? "The statements on this website have not been evaluated by the U.S. Food and Drug Administration. Neither the statements nor the products are intended to diagnose, treat, cure, or prevent disease." : "Products are supplied only for lawful laboratory and analytical research. They are not medicines, therapeutic goods, or intended for human or veterinary use."}</p>
            {isUS && <p>EVLV is a chemical supplier, not a compounding pharmacy or outsourcing facility as defined under sections 503A or 503B of the Federal Food, Drug, and Cosmetic Act.</p>}
          </div>
          <div className="cp-footer-badges">
            <p className="cp-footer-badges-label">Our success is being tracked by the best</p>
            <div className="cp-footer-badges-row">
              <a href="https://easydofollow.dev/e-commerce/evlv" target="_blank" rel="noopener">
                <img src="https://easydofollow.dev/badge/easydofollow-badge-light.svg" alt="Featured on EasyDoFollow" width="188" height="56" loading="lazy" />
              </a>
              <a href="https://launchorbit.co" target="_blank" rel="noopener noreferrer nofollow">
                <img src="/api/lb" alt="View this product on Launch Orbit" width="150" height="40" loading="lazy" />
              </a>
              <a href="https://nicklaunches.com/products/evlv-peptides/" target="_blank" rel="noopener">
                <img src="https://nicklaunches.com/badges/featured.png" alt="EVLV Peptides on Nick Launches" width="244" height="56" loading="lazy" />
              </a>
              <a href="https://launchstreak.dev/e-commerce/evlv" target="_blank" rel="noopener">
                <img src="https://launchstreak.dev/badge/launch-streak-badge-light.svg" alt="Launched on Launch Streak" width="248" height="68" loading="lazy" />
              </a>
            </div>
          </div>
        </details>

        <div className="cp-footer-bottom"><span>© EVLV {new Date().getFullYear()}. All rights reserved. {market.legalEntity}.</span><span>Strictly for laboratory and analytical research.</span></div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: ReadonlyArray<readonly [string, string]> }) {
  return <div className="cp-footer-column"><p>{title}</p>{links.map(([label, href]) => <Link href={href} key={label}>{label}</Link>)}</div>;
}
