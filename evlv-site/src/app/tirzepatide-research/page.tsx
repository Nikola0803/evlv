import type { Metadata } from "next";
import { CompoundHubPage } from "@/components/seo/CompoundHubPage";
import { COMPOUND_HUBS } from "@/lib/compound-hubs";

const hub = COMPOUND_HUBS.tirzepatide;
export const metadata: Metadata = {
  title: hub.metaTitle,
  description: hub.description,
  alternates: { canonical: hub.path },
  openGraph: {
    title: `${hub.metaTitle} | EVLV`,
    description: hub.description,
    url: hub.path,
    type: "website",
    images: [{ url: "/images/certified/vials/evlv-2-30mg.webp", width: 1254, height: 1254, alt: "EVLV GLP2-T research vial" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${hub.metaTitle} | EVLV`,
    description: hub.description,
    images: ["/images/certified/vials/evlv-2-30mg.webp"],
  },
};
export default function Page() { return <CompoundHubPage hub={hub} />; }
