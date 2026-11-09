import { Metadata } from "next";
import { PensPageClient } from "./PensPageClient";

// Restricted, manually verified accounts only. Kept out of search indexes and
// the sitemap; the public layer carries no product or format description.
export const metadata: Metadata = {
  title: "Member Catalogue | Verified Accounts Only",
  description:
    "A restricted catalogue section available to manually verified EVLV accounts. Sign in to check access. For laboratory research use only.",
  robots: { index: false, follow: false },
};

export default function PensPage() {
  return <PensPageClient />;
}
