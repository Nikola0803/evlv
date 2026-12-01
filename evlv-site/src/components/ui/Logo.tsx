import Link from "next/link";
import Image from "next/image";

/**
 * Canonical EVLV wordmark supplied by the brand.  It is intentionally not
 * recreated as text or swapped for a clean substitute.
 */
export function Logo({
  tone = "ivory",
  className = "",
  imgClassName = "h-6 w-auto md:h-7",
}: {
  tone?: "ivory" | "charcoal";
  className?: string;
  imgClassName?: string;
}) {
  const src = tone === "charcoal"
    ? "/images/certified/evlv-logo-dark-official.png"
    : "/images/certified/evlv-logo-white-official.png";
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`}>
      <Image src={src} alt="EVLV" width={252} height={84} sizes="(min-width: 768px) 126px, 105px" className={imgClassName} priority />
    </Link>
  );
}
