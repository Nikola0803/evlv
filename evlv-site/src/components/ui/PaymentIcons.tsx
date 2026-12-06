/**
 * Recognizable payment-method marks for trust rows (PDP buy box, checkout,
 * footer). Inline SVGs — no external request, no CDN dependency, renders
 * instantly. Card network marks are shown in their standard colors purely to
 * let shoppers recognize an accepted payment method; EVLV has no affiliation
 * with Visa, Mastercard, Amex, PayPal, Tether, Circle, Block, Venmo, or Zelle.
 *
 * Every mark shares one `.cp-pay-mark` class with no hardcoded width/height —
 * height is set once in CSS and width follows the viewBox ratio, so cards,
 * coins and app badges all sit on the same baseline instead of some towering
 * over others.
 */
export function CardOrCryptoIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Visa, Mastercard, American Express, PayPal, USDT and USDC accepted">
      <VisaMark /><MastercardMark /><AmexMark /><PayPalMark /><UsdtMark /><UsdcMark />
    </span>
  );
}

export function CardIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Visa, Mastercard, American Express and PayPal accepted">
      <VisaMark /><MastercardMark /><AmexMark /><PayPalMark />
    </span>
  );
}

export function P2PIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Cash App, Venmo and Zelle accepted">
      <CashAppMark /><VenmoMark /><ZelleMark />
    </span>
  );
}

// Single-mark exports for inline rows that name one method at a time
// (e.g. the footer's "Cash App" / "Venmo" lines).
export function CashAppIcon() {
  return <span className="cp-payment-icons"><CashAppMark /></span>;
}
export function VenmoIcon() {
  return <span className="cp-payment-icons"><VenmoMark /></span>;
}
export function ZelleIcon() {
  return <span className="cp-payment-icons"><ZelleMark /></span>;
}

function VisaMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 48 30" aria-hidden="true">
      <rect width="48" height="30" rx="4" fill="#fff" stroke="#e2e2e2" />
      <text x="24" y="20" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontStyle="italic" fontSize="13" fill="#1A1F71" letterSpacing="-0.5">VISA</text>
    </svg>
  );
}

function MastercardMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 48 30" aria-hidden="true">
      <rect width="48" height="30" rx="4" fill="#fff" stroke="#e2e2e2" />
      <circle cx="21" cy="15" r="9" fill="#EB001B" />
      <circle cx="30" cy="15" r="9" fill="#F79E1B" />
      <path d="M25.5 8.1a8.98 8.98 0 0 1 0 13.8 8.98 8.98 0 0 1 0-13.8Z" fill="#FF5F00" />
    </svg>
  );
}

function AmexMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 48 30" aria-hidden="true">
      <rect width="48" height="30" rx="4" fill="#016FD0" />
      <text x="24" y="19" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="10" fill="#fff" letterSpacing="0.3">AMEX</text>
    </svg>
  );
}

function PayPalMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 48 30" aria-hidden="true">
      <rect width="48" height="30" rx="4" fill="#fff" stroke="#e2e2e2" />
      <path d="M19 9.5h5.4c3.1 0 4.5 1.4 4.1 3.7-.5 3-2.5 4.4-5.6 4.4h-1.5l-.7 4.1h-2.7l1-12.2Z" fill="#009EE3" />
      <path d="M21.6 9.5h5.4c3.1 0 4.5 1.4 4.1 3.7-.5 3-2.5 4.4-5.6 4.4h-1.5l-.7 4.1h-2.7l1-12.2Z" fill="#113984" />
      <path d="M20.5 11.9h4.8c1.8 0 2.6 1 2.3 2.4-.3 1.7-1.5 2.7-3.3 2.7h-1.2l-.5 2.9h-1.6l1.5-8Z" fill="#009EE3" />
    </svg>
  );
}

function UsdtMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="15" fill="#26A17B" />
      <text x="15" y="20" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="14" fill="#fff">₮</text>
    </svg>
  );
}

function UsdcMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="15" fill="#2775CA" />
      <text x="15" y="19.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="12" fill="#fff">$</text>
      <circle cx="15" cy="15" r="11.3" fill="none" stroke="#fff" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

function CashAppMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 30 30" aria-hidden="true">
      <rect width="30" height="30" rx="8" fill="#00D632" />
      <text x="15" y="20" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="16" fill="#fff">$</text>
    </svg>
  );
}

function VenmoMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 30 30" aria-hidden="true">
      <rect width="30" height="30" rx="8" fill="#3D95CE" />
      <text x="15.5" y="20.5" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontStyle="italic" fontSize="16" fill="#fff">V</text>
    </svg>
  );
}

function ZelleMark() {
  return (
    <svg className="cp-pay-mark" viewBox="0 0 30 30" aria-hidden="true">
      <rect width="30" height="30" rx="8" fill="#6D1ED4" />
      <path d="M9.5 9.8h11M9.5 20.2h11M11 20.2 19.5 8.7" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M12.3 9.8V13M17.3 17v3.2" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
