/**
 * Recognizable payment-method marks for trust rows (PDP buy box, checkout).
 * Inline SVGs — no external request, no CDN dependency, renders instantly.
 * Card network marks are shown in their standard colors purely to let
 * shoppers recognize an accepted payment method; EVLV has no affiliation
 * with Visa, Mastercard, Amex, PayPal, Tether, Circle, Block, or Zelle.
 */
export function CardOrCryptoIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Visa, Mastercard, American Express, PayPal, USDT and USDC accepted">
      <VisaMark /> <MastercardMark /> <AmexMark /> <PayPalMark /> <UsdtMark /> <UsdcMark />
    </span>
  );
}

export function CardIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Visa, Mastercard, American Express and PayPal accepted">
      <VisaMark /> <MastercardMark /> <AmexMark /> <PayPalMark />
    </span>
  );
}

export function P2PIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Cash App, Venmo and Zelle accepted">
      <CashAppMark /> <VenmoMark /> <ZelleMark />
    </span>
  );
}

// Single-mark exports for inline rows that name one method at a time
// (e.g. the footer's "Cash App · save 5%" / "Venmo · save 5%" lines).
export function CashAppIcon() {
  return <CashAppMark />;
}
export function VenmoIcon() {
  return <VenmoMark />;
}

function VisaMark() {
  return (
    <svg viewBox="0 0 48 32" width="40" height="27" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#fff" stroke="#e2e2e2" />
      <text x="24" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontStyle="italic" fontSize="14" fill="#1A1F71" letterSpacing="-0.5">VISA</text>
    </svg>
  );
}

function MastercardMark() {
  return (
    <svg viewBox="0 0 48 32" width="40" height="27" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#fff" stroke="#e2e2e2" />
      <circle cx="21" cy="16" r="9.5" fill="#EB001B" />
      <circle cx="31" cy="16" r="9.5" fill="#F79E1B" />
      <path d="M26 8.6a9.47 9.47 0 0 1 0 14.8 9.47 9.47 0 0 1 0-14.8Z" fill="#FF5F00" />
    </svg>
  );
}

function AmexMark() {
  return (
    <svg viewBox="0 0 48 32" width="40" height="27" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#016FD0" />
      <text x="24" y="20" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="11" fill="#fff" letterSpacing="0.3">AMEX</text>
    </svg>
  );
}

function PayPalMark() {
  return (
    <svg viewBox="0 0 48 32" width="40" height="27" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#fff" stroke="#e2e2e2" />
      <path d="M18.5 10.5h5.6c3.2 0 4.7 1.5 4.3 3.9-.5 3.1-2.6 4.6-5.8 4.6h-1.6l-.7 4.3h-2.8l1-12.8Z" fill="#009EE3" />
      <path d="M21.3 10.5h5.6c3.2 0 4.7 1.5 4.3 3.9-.5 3.1-2.6 4.6-5.8 4.6h-1.6l-.7 4.3h-2.8l1-12.8Z" fill="#113984" />
      <path d="M20.1 13.1h5c1.9 0 2.7 1 2.4 2.5-.3 1.8-1.6 2.8-3.5 2.8h-1.2l-.5 3h-1.7l1.5-8.3Z" fill="#009EE3" />
    </svg>
  );
}

function UsdtMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#26A17B" />
      <text x="16" y="21.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="15" fill="#fff">₮</text>
    </svg>
  );
}

function UsdcMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#2775CA" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="13" fill="#fff">$</text>
      <circle cx="16" cy="16" r="12" fill="none" stroke="#fff" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

function CashAppMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#00D632" />
      <text x="16" y="21.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="17" fill="#fff">$</text>
    </svg>
  );
}

function VenmoMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#3D95CE" />
      <text x="16.5" y="22" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontStyle="italic" fontSize="17" fill="#fff">V</text>
    </svg>
  );
}

function ZelleMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#6D1ED4" />
      <path d="M10.5 10.5h11.8M10.5 21.5h11.8M12 21.5 20.8 9.3M18.3 10.5v3.2M13.7 18.3v3.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}
