import type { Product } from "./types";

// Products sold ONLY on EVLV Australia (Dec 9 2026): sizes and compounds on
// the AU supplier list that the US catalog has no entry for. getRegularProducts()
// adds these on the AU market only, so no US/Warrior/GB page can show them.
// Price here is a placeholder: the AU price comes from AU_PRICE_SCHEDULE
// (au-pricing.ts) and, live, from the CRM evlv-au mapping
// (peptide-saas prisma/evlv-au-pricing.json + prisma/evlv-au-new-products.json).
// Photos: /images/certified/vials[-cutout]/<slug>.webp (scripts/make-vial-label.py
// for the five with no existing label).
const STORAGE =
  "Store the sealed, lyophilized research material at 2–8°C in a dry, dark environment. Follow the product label and the laboratory's material-handling procedures.";

type AuOnly = { id: string; slug: string; sku: string; name: string; compound: string; size: string; categoryLabel?: string; blend?: boolean };

const AU_ONLY: AuOnly[] = [
  { id: "au-1", slug: "cerebrolysin-60mg", sku: "CBL-60", name: "CEREBROLYSIN 60MG", compound: "Cerebrolysin", size: "60mg" },
  { id: "au-2", slug: "cjc-1295-dac-5mg", sku: "CJCD-5", name: "CJC-1295 DAC 5MG", compound: "CJC-1295 DAC", size: "5mg" },
  { id: "au-3", slug: "epitalon-5mg", sku: "EPI-5", name: "EPITHALON 5MG", compound: "Epithalon", size: "5mg" },
  { id: "au-4", slug: "hcg-5000iu", sku: "HCG-5000", name: "HCG 5000IU", compound: "HCG", size: "5000IU" },
  { id: "au-5", slug: "humanin-10mg", sku: "HUM-10", name: "HUMANIN 10MG", compound: "Humanin", size: "10mg" },
  { id: "au-6", slug: "ll-37-5mg", sku: "LL37-5", name: "LL-37 5MG", compound: "LL-37", size: "5mg" },
  { id: "au-7", slug: "nad-100mg", sku: "NAD-100", name: "NAD+ 100MG", compound: "NAD+", size: "100mg", categoryLabel: "Peptide & Ancillary Research" },
  { id: "au-8", slug: "selank-semax-blend-10mg", sku: "SLSM-10", name: "SELANK + SEMAX BLEND 10MG", compound: "Selank + Semax", size: "10mg", blend: true },
  { id: "au-9", slug: "selank-5mg", sku: "SEL-5", name: "SELANK 5MG", compound: "Selank", size: "5mg" },
  { id: "au-10", slug: "semax-5mg", sku: "SMX-5", name: "SEMAX 5MG", compound: "Semax", size: "5mg" },
  { id: "au-11", slug: "tesamorelin-5mg", sku: "TES-5", name: "TESAMORELIN 5MG", compound: "Tesamorelin", size: "5mg" },
  { id: "au-12", slug: "thymosin-alpha-1-5mg", sku: "TA1-5", name: "THYMOSIN ALPHA-1 5MG", compound: "Thymosin Alpha-1", size: "5mg" },
  { id: "au-13", slug: "evlv-2-5mg", sku: "EVLV2-5", name: "TIRZEPATIDE 5MG", compound: "Tirzepatide", size: "5mg" },
];

export const AU_ONLY_PRODUCTS: Product[] = AU_ONLY.map((p) => ({
  id: p.id,
  slug: p.slug,
  sku: p.sku,
  name: p.name,
  category: "peptides",
  categoryLabel: p.categoryLabel ?? "Peptide Research",
  image: `/images/certified/vials/${p.slug}.webp`,
  price: 0,
  purity: "99%",
  avgMass: p.size,
  rating: 0,
  reviewCount: 0,
  inStock: true,
  shortDescription: `${p.compound} ${p.blend ? "research blend" : "research material"}, ${p.size} vial.`,
  description: `${p.compound} ${p.size} vial supplied for laboratory analytical research only. No human-use, dosing, administration, or therapeutic guidance is provided.`,
  storage: STORAGE,
}));
