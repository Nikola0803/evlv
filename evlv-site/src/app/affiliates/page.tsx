import type { Metadata } from "next";
import { AffiliatesPageContent } from "../ambassadors/page";

export const metadata: Metadata = {
  title: "EVLV Affiliates | Apply to Partner With EVLV",
  description: "Apply to the EVLV affiliate program for tracked links, a personal code, and a live partner dashboard.",
  alternates: { canonical: "/affiliates" },
};

export default function AffiliatesPage() {
  return <AffiliatesPageContent />;
}
