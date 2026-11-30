import { permanentRedirect } from "next/navigation";

export default function LegacyKitsPage() {
  permanentRedirect("/peptide-kits");
}
