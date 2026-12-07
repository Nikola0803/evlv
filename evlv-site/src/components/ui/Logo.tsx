import Link from "next/link";
import Image from "next/image";
import { getBrand } from "@/lib/brand";

/**
 * Canonical wordmark supplied by the brand. For EVLV it is intentionally not
 * recreated as text or swapped for a clean substitute. Other brands (see
 * src/lib/brand.ts) render as a text wordmark until a real logo asset is
 * provided and wired in here.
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
  const brand = getBrand();
  const src = brand.id === "WARRIOR"
    ? "/images/warrior/warrior-peptides-wordmark.png"
    : tone === "charcoal"
    ? "/images/certified/evlv-logo-dark-official.png"
    : "/images/certified/evlv-logo-white-official.png";
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`}>
      <Image src={src} alt={brand.id === "WARRIOR" ? "Warrior Peptides" : brand.name} width={brand.id === "WARRIOR" ? 2172 : 252} height={brand.id === "WARRIOR" ? 724 : 84} sizes="(min-width: 768px) 140px, 116px" className={imgClassName} priority />
    </Link>
  );
}
