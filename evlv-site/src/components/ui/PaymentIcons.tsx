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

// Footer trust row: card networks + digital wallets + P2P apps. No PayPal --
// still available above (PayPalMark/CardOrCryptoIcons/CardIcons) for any row
// that wants it, just not part of the footer's default set. Uses the
// pixel-exact badge set (icon-only, no surrounding label text).
export function FooterPaymentIcons({ className = "" }: { className?: string }) {
  return (
    <span
      className={`cp-payment-icons ${className}`}
      role="img"
      aria-label="Visa, Mastercard, Google Pay, Apple Pay, Venmo, Zelle and Cash App accepted"
    >
      <VisaBadge /> <MastercardBadge /> <GooglePayBadge /> <ApplePayBadge /> <VenmoBadge /> <ZelleBadge /> <CashAppBadge />
    </span>
  );
}

// Checkout's card/crypto payment option: the main marks only (Visa,
// Mastercard, USDT, USDC), same exact badge set as the footer.
export function CheckoutCardIcons({ className = "" }: { className?: string }) {
  return (
    <span className={`cp-payment-icons ${className}`} role="img" aria-label="Visa, Mastercard, USDT and USDC accepted">
      <VisaBadge /> <MastercardBadge /> <UsdtBadge /> <UsdcBadge />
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
    <svg viewBox="0 0 48 32" width="52" height="35" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#fff" stroke="#e2e2e2" />
      <text x="24" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontStyle="italic" fontSize="14" fill="#1A1F71" letterSpacing="-0.5">VISA</text>
    </svg>
  );
}

function MastercardMark() {
  return (
    <svg viewBox="0 0 48 32" width="52" height="35" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#fff" stroke="#e2e2e2" />
      <circle cx="21" cy="16" r="9.5" fill="#EB001B" />
      <circle cx="31" cy="16" r="9.5" fill="#F79E1B" />
      <path d="M26 8.6a9.47 9.47 0 0 1 0 14.8 9.47 9.47 0 0 1 0-14.8Z" fill="#FF5F00" />
    </svg>
  );
}

function AmexMark() {
  return (
    <svg viewBox="0 0 48 32" width="52" height="35" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#016FD0" />
      <text x="24" y="20" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="11" fill="#fff" letterSpacing="0.3">AMEX</text>
    </svg>
  );
}

function PayPalMark() {
  return (
    <svg viewBox="0 0 48 32" width="52" height="35" aria-hidden="true">
      <rect width="48" height="32" rx="4" fill="#fff" stroke="#e2e2e2" />
      <path d="M18.5 10.5h5.6c3.2 0 4.7 1.5 4.3 3.9-.5 3.1-2.6 4.6-5.8 4.6h-1.6l-.7 4.3h-2.8l1-12.8Z" fill="#009EE3" />
      <path d="M21.3 10.5h5.6c3.2 0 4.7 1.5 4.3 3.9-.5 3.1-2.6 4.6-5.8 4.6h-1.6l-.7 4.3h-2.8l1-12.8Z" fill="#113984" />
      <path d="M20.1 13.1h5c1.9 0 2.7 1 2.4 2.5-.3 1.8-1.6 2.8-3.5 2.8h-1.2l-.5 3h-1.7l1.5-8.3Z" fill="#009EE3" />
    </svg>
  );
}

function UsdtMark() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#26A17B" />
      <text x="16" y="21.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="15" fill="#fff">₮</text>
    </svg>
  );
}

function UsdcMark() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#2775CA" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="13" fill="#fff">$</text>
      <circle cx="16" cy="16" r="12" fill="none" stroke="#fff" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

function CashAppMark() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#00D632" />
      <text x="16" y="21.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="17" fill="#fff">$</text>
    </svg>
  );
}

function VenmoMark() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#3D95CE" />
      <text x="16.5" y="22" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontStyle="italic" fontSize="17" fill="#fff">V</text>
    </svg>
  );
}

function ZelleMark() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#6D1ED4" />
      <path d="M10.5 10.5h11.8M10.5 21.5h11.8M12 21.5 20.8 9.3M18.3 10.5v3.2M13.7 18.3v3.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

// Pixel-exact payment badges (48x30, white card, brand marks) used by the
// footer and the checkout card/crypto option.
function VisaBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <path d="M19.8 19.6H17.5L18.9 10.4H21.2L19.8 19.6ZM15.5 10.4L13.3 16.7L13 15.3L12.2 11.3C12.1 10.7 11.6 10.4 11.1 10.4H7.5L7.4 10.6C8.2 10.8 9.1 11.2 9.7 11.6L11.7 19.6H14.1L17.9 10.4H15.5ZM33.5 19.6H35.6L33.8 10.4H31.9C31.4 10.4 31 10.7 30.8 11.1L27.3 19.6H29.7L30.2 18.2H33.1L33.5 19.6ZM30.9 16.4L32.1 13.1L32.8 16.4H30.9ZM27.6 12.6L27.9 10.7C27.2 10.4 26.3 10.2 25.3 10.2C23.1 10.2 21.5 11.4 21.5 13.1C21.5 14.4 22.6 15.1 23.5 15.5C24.4 15.9 24.7 16.2 24.7 16.6C24.7 17.2 24 17.5 23.3 17.5C22.2 17.5 21.5 17.3 20.8 17L20.5 18.9C21.2 19.2 22.2 19.5 23.3 19.5C25.7 19.5 27.2 18.3 27.2 16.5C27.2 15.4 26.5 14.6 25.1 13.9C24.3 13.5 23.8 13.2 23.8 12.8C23.8 12.4 24.3 12 25.2 12C26 12 26.8 12.2 27.6 12.6Z" fill="#1A1F71" />
    </svg>
  );
}

function MastercardBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="20.4" y="8.8" width="7.2" height="12.4" fill="#FF5F00" />
      <path d="M21 15C21 12.5 22.2 10.2 24 8.8C22.7 7.7 21 7.1 19.2 7.1C14.8 7.1 11.3 10.6 11.3 15C11.3 19.4 14.8 22.9 19.2 22.9C21 22.9 22.7 22.3 24 21.2C22.2 19.8 21 17.5 21 15Z" fill="#EB001B" />
      <path d="M36.7 15C36.7 19.4 33.2 22.9 28.8 22.9C27 22.9 25.3 22.3 24 21.2C25.8 19.8 27 17.5 27 15C27 12.5 25.8 10.2 24 8.8C25.3 7.7 27 7.1 28.8 7.1C33.2 7.1 36.7 10.6 36.7 15Z" fill="#F79E1B" />
    </svg>
  );
}

function ApplePayBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <path d="M16.6 11.3C17 10.8 17.3 10.1 17.2 9.4C16.6 9.4 15.8 9.8 15.4 10.3C15 10.7 14.7 11.5 14.8 12.1C15.5 12.2 16.2 11.8 16.6 11.3ZM17.2 12.3C16.3 12.2 15.5 12.8 15.1 12.8C14.6 12.8 13.9 12.3 13.2 12.3C12.2 12.3 11.3 12.9 10.8 13.8C9.8 15.6 10.5 18.2 11.5 19.6C12 20.3 12.6 21.1 13.3 21.1C14.1 21.1 14.4 20.6 15.2 20.6C16.1 20.6 16.3 21.1 17.1 21.1C17.9 21.1 18.4 20.4 18.9 19.7C19.5 18.9 19.7 18.1 19.7 18C19.7 18 18.1 17.4 18.1 15.5C18.1 13.9 19.4 13.2 19.5 13.1C18.7 12 17.6 12.3 17.2 12.3Z" fill="#0F172A" />
      <text x="21.5" y="19.2" fill="#0F172A" fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" fontSize="9.5" fontWeight="600" letterSpacing="-0.2">Pay</text>
    </svg>
  );
}

function GooglePayBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <path d="M18.4 15.1C18.4 14.7 18.4 14.4 18.3 14.1H14.2V16H16.6C16.5 16.6 16.1 17.1 15.6 17.4V18.7H17.2C18.1 17.8 18.4 16.6 18.4 15.1Z" fill="#4285F4" />
      <path d="M14.2 19.5C15.4 19.5 16.4 19.1 17.2 18.4L15.6 17.2C15.2 17.5 14.7 17.6 14.2 17.6C13.1 17.6 12.1 16.9 11.8 15.9H10.2V17.2C11 18.6 12.5 19.5 14.2 19.5Z" fill="#34A853" />
      <path d="M11.8 15.9C11.7 15.6 11.7 15.3 11.7 15C11.7 14.7 11.7 14.4 11.8 14.1V12.8H10.2C9.9 13.5 9.7 14.2 9.7 15C9.7 15.8 9.9 16.5 10.2 17.2L11.8 15.9Z" fill="#FBBC05" />
      <path d="M14.2 12.4C14.9 12.4 15.5 12.6 15.9 13.1L17.2 11.8C16.4 11 15.4 10.5 14.2 10.5C12.5 10.5 11 11.4 10.2 12.8L11.8 14.1C12.1 13.1 13.1 12.4 14.2 12.4Z" fill="#EA4335" />
      <text x="20.5" y="18.6" fill="#3C4043" fontFamily="'Inter', -apple-system, sans-serif" fontSize="9.5" fontWeight="600" letterSpacing="-0.2">Pay</text>
    </svg>
  );
}

function VenmoBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="24" y="18.2" textAnchor="middle" fill="#008CFF" fontFamily="'Inter', -apple-system, sans-serif" fontSize="9.2" fontWeight="800" fontStyle="italic" letterSpacing="-0.3">venmo</text>
    </svg>
  );
}

function ZelleBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="24" y="18.4" textAnchor="middle" fill="#6D1ED4" fontFamily="'Inter', -apple-system, sans-serif" fontSize="10" fontWeight="800" letterSpacing="-0.2">Zelle</text>
    </svg>
  );
}

function CashAppBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="8.5" y="7" width="16" height="16" rx="4" fill="#00D632" />
      <path d="M18.1 11.4C18.4 11.7 18.5 12 18.5 12.2C18.5 12.4 18.4 12.6 18.2 12.7C18 12.9 17.7 12.9 17.5 12.7C17.1 12.4 16.7 12.2 16.2 12.2C15.5 12.2 15.1 12.6 15.1 13.1C15.1 13.6 15.6 13.8 16.5 14.1C18.1 14.6 18.9 15.2 18.9 16.4C18.9 17.5 18.1 18.3 16.9 18.5L16.7 19.3C16.6 19.5 16.5 19.6 16.2 19.6H15.8C15.6 19.6 15.5 19.4 15.5 19.2L15.7 18.5C14.9 18.3 14.2 18 13.7 17.5C13.5 17.3 13.5 17 13.7 16.8L14.1 16.4C14.3 16.2 14.6 16.2 14.8 16.4C15.3 16.8 15.8 17.1 16.4 17.1C17.1 17.1 17.6 16.7 17.6 16.2C17.6 15.7 17.1 15.5 16.1 15.1C14.7 14.6 13.8 14.1 13.8 12.9C13.8 11.9 14.5 11.1 15.7 10.9L15.9 10.2C15.9 10 16.1 9.9 16.3 9.9H16.7C16.9 9.9 17.1 10.1 17 10.3L16.9 10.9C17.4 11 17.8 11.2 18.1 11.4Z" fill="#FFFFFF" />
      <text x="26.5" y="18" fill="#0F172A" fontFamily="'Inter', -apple-system, BlinkMacSystemFont, sans-serif" fontSize="7.5" fontWeight="700" letterSpacing="-0.2">Cash</text>
    </svg>
  );
}

function UsdcBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="13.5" cy="15" r="6.5" fill="#2775CA" />
      <text x="13.5" y="18" textAnchor="middle" fill="#FFFFFF" fontFamily="'Inter', sans-serif" fontSize="8.5" fontWeight="700">$</text>
      <text x="22" y="18" fill="#0F172A" fontFamily="'Inter', -apple-system, sans-serif" fontSize="7.8" fontWeight="700" letterSpacing="-0.2">USDC</text>
    </svg>
  );
}

function UsdtBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="13.5" cy="15" r="6.5" fill="#26A17B" />
      <path d="M14.3 14.1V12.8H16.5V11.3H10.5V12.8H12.7V14.1C11.1 14.2 10 14.5 10 14.9C10 15.3 11.1 15.6 12.7 15.7V18.8H14.3V15.7C15.9 15.6 17 15.3 17 14.9C17 14.5 15.9 14.2 14.3 14.1ZM13.5 15.4C11.9 15.4 10.8 15.1 10.8 14.9C10.8 14.7 11.9 14.4 13.5 14.4C15.1 14.4 16.2 14.7 16.2 14.9C16.2 15.1 15.1 15.4 13.5 15.4Z" fill="#FFFFFF" />
      <text x="22" y="18" fill="#0F172A" fontFamily="'Inter', -apple-system, sans-serif" fontSize="7.8" fontWeight="700" letterSpacing="-0.2">USDT</text>
    </svg>
  );
}

// Not wired into a row yet -- kept available for a future crypto row.
export function EthBadge() {
  return (
    <svg viewBox="0 0 48 30" width="48" height="30" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="47" height="29" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="14.5" cy="15" r="6.5" fill="#627EEA" />
      <path d="M14.5 10.3V13.8L17.4 15.1L14.5 10.3Z" fill="#FFFFFF" fillOpacity="0.6" />
      <path d="M14.5 10.3L11.6 15.1L14.5 13.8V10.3Z" fill="#FFFFFF" />
      <path d="M14.5 17.3V19.7L17.4 15.7L14.5 17.3Z" fill="#FFFFFF" fillOpacity="0.6" />
      <path d="M14.5 19.7V17.3L11.6 15.7L14.5 19.7Z" fill="#FFFFFF" />
      <path d="M14.5 16.7L17.4 15.1L14.5 13.8V16.7Z" fill="#FFFFFF" fillOpacity="0.2" />
      <path d="M11.6 15.1L14.5 16.7V13.8L11.6 15.1Z" fill="#FFFFFF" fillOpacity="0.6" />
      <text x="23.5" y="18" fill="#0F172A" fontFamily="'Inter', -apple-system, sans-serif" fontSize="8" fontWeight="700" letterSpacing="-0.1">ETH</text>
    </svg>
  );
}
