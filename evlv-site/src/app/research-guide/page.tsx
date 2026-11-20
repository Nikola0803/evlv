import { permanentRedirect } from "next/navigation";

// next.config.ts handles this as a 301 before the page renders; this is a fallback.
export default function ResearchGuidePage() {
  permanentRedirect("/ruo");
}
