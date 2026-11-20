import { permanentRedirect } from "next/navigation";

// Product bundles are not part of the approved research-material catalogue.
// Preserve old inbound links without publishing an alternative bundle page.
// next.config.ts handles this as a 301 before the page renders; this is a fallback.
export default function BundlesPage() {
  permanentRedirect("/shop");
}
