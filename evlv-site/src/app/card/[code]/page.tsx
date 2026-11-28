import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { PASS_CODE_RE, passContent } from "@/lib/wallet/pass-content";
import { CodeCard } from "./CodeCard";

type Params = { params: Promise<{ code: string }> };

function readCode(raw: string) {
  const code = decodeURIComponent(raw).trim().toUpperCase();
  return PASS_CODE_RE.test(code) ? code : null;
}

export const viewport: Viewport = { themeColor: "#07090F" };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const code = readCode((await params).code);
  if (!code) return { robots: { index: false, follow: false } };
  return {
    title: `EVLV code ${code}`,
    description: "Scan to shop EVLV.",
    robots: { index: false, follow: false },
    manifest: `/api/wallet/manifest?code=${encodeURIComponent(code)}`,
    appleWebApp: { capable: true, title: `EVLV ${code}`, statusBarStyle: "black-translucent" },
  };
}

/**
 * A single installable code card: the same design as the flyer, full screen.
 * Public on purpose (code and link only, same as the flyer and wallet pass).
 */
export default async function CardPage({ params }: Params) {
  const code = readCode((await params).code);
  if (!code) notFound();
  const { link } = passContent(code, "referral");
  return <CodeCard code={code} link={link} />;
}
