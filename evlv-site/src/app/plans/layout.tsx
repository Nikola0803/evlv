import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Research Peptide Access Plans | EVLV" },
  description:
    "EVLV Standard and Member access plans for research peptide compounds. Request Member access for exclusive blend formulations, or start with Standard for the full catalog.",
};

export default function PlansLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
