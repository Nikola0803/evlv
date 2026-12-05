/**
 * Recognizable payment-method marks for trust rows (PDP buy box, checkout).
 * Inline SVGs — no external request, no CDN dependency, renders instantly.
 * Card network marks are shown in their standard colors purely to let
 * shoppers recognize an accepted payment method; EVLV has no affiliation
 * with Visa, Mastercard, Amex, Tether, Circle, Block, or PayPal.
 */
export function CardOrCryptoIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Visa, Mastercard, American Express, USDT and USDC accepted">
      <VisaMark /> <MastercardMark /> <AmexMark /> <UsdtMark /> <UsdcMark />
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

function VisaMark() {
  return (
    <svg viewBox="0 0 48 32" width="34" height="22" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#1A1F71" />
      <text x="24" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontStyle="italic" fontSize="13" fill="#fff">VISA</text>
    </svg>
  );
}

function MastercardMark() {
  return (
    <svg viewBox="0 0 48 32" width="34" height="22" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#16171A" />
      <circle cx="20" cy="16" r="9" fill="#EB001B" />
      <circle cx="28" cy="16" r="9" fill="#F79E1B" fillOpacity="0.95" />
    </svg>
  );
}

function AmexMark() {
  return (
    <svg viewBox="0 0 48 32" width="34" height="22" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#2E77BC" />
      <text x="24" y="20" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="10" fill="#fff">AMEX</text>
    </svg>
  );
}

function UsdtMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#26A17B" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="12" fill="#fff">₮</text>
    </svg>
  );
}

function UsdcMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#2775CA" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="11" fill="#fff">$</text>
    </svg>
  );
}

function CashAppMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#00D632" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="14" fill="#fff">$</text>
    </svg>
  );
}

function VenmoMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#3D95CE" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="12" fill="#fff">V</text>
    </svg>
  );
}

function ZelleMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#6D1ED4" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="12" fill="#fff">Z</text>
    </svg>
  );
}
