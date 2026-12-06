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
  if (brand.id !== "EVLV") {
    return (
      <Link href="/" className={`inline-flex shrink-0 items-center font-display font-semibold uppercase tracking-[0.14em] ${tone === "charcoal" ? "text-charcoal" : "text-ivory"} ${className}`}>
        {brand.wordmarkText}
      </Link>
    );
  }
  const src = tone === "charcoal"
    ? "/images/certified/evlv-logo-dark-official.png"
    : "/images/certified/evlv-logo-white-official.png";
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`}>
      <Image src={src} alt={brand.name} width={252} height={84} sizes="(min-width: 768px) 126px, 105px" className={imgClassName} priority />
    </Link>
  );
}
