import "server-only";

/**
 * VIP pens catalogue. Server-only on purpose: this list must never be bundled
 * into client JavaScript. It is returned by /api/pens only after the server
 * confirms the account's membership with the CRM (or a Canadian request).
 */
export interface Pen {
  slug: string;
  name: string;
  subtitle: string;
  dose: string;
  doses: number;
  usdPrice: number;
  cadPrice: number;
  description: string;
  tags: string[];
}

export const PENS: Pen[] = [
  {
    slug: "bpc-157-pen",
    name: "BPC-157",
    subtitle: "BPC-157 Research Pen",
    dose: "5mg",
    doses: 30,
    usdPrice: 189,
    cadPrice: 261,
    description:
      "BPC-157 (Body Protection Compound) pre-filled autoinjector. 5mg per pen, 30 single-dose cartridges. Sterile, lyophilised peptide. For laboratory research use only.",
    tags: ["BPC-157", "Peptide"],
  },
  {
    slug: "tb-500-pen",
    name: "TB-500",
    subtitle: "TB-500 Research Pen",
    dose: "10mg",
    doses: 30,
    usdPrice: 219,
    cadPrice: 302,
    description:
      "Thymosin Beta-4 fragment pre-filled autoinjector. 10mg per pen, 30 doses. Angiogenesis and structural research compound. For laboratory research use only.",
    tags: ["TB-500", "Peptide"],
  },
  {
    slug: "sermorelin-pen",
    name: "Sermorelin",
    subtitle: "GH Releasing Pen",
    dose: "5mg",
    doses: 30,
    usdPrice: 199,
    cadPrice: 275,
    description:
      "Sermorelin GHRH analogue pre-filled autoinjector. 5mg per pen, 30 doses. Growth hormone secretagogue research compound. For laboratory research use only.",
    tags: ["GH", "Peptides"],
  },
  {
    slug: "ipamorelin-pen",
    name: "Ipamorelin",
    subtitle: "GH Secretagogue Pen",
    dose: "10mg",
    doses: 30,
    usdPrice: 229,
    cadPrice: 316,
    description:
      "Ipamorelin GH secretagogue pre-filled autoinjector. 10mg per pen, 30 doses. Selective GHSR agonist, minimal side-effect profile in research. For laboratory research use only.",
    tags: ["GH", "Peptides"],
  },
  {
    slug: "pt-141-pen",
    name: "PT-141",
    subtitle: "MC Receptor Pen",
    dose: "10mg",
    doses: 20,
    usdPrice: 249,
    cadPrice: 344,
    description:
      "Bremelanotide (PT-141) pre-filled autoinjector. 10mg per pen, 20 doses. Melanocortin receptor agonist research compound. For laboratory research use only.",
    tags: ["MC Receptor"],
  },
  {
    slug: "melanotan-ii-pen",
    name: "Melanotan II",
    subtitle: "MT-II Research Pen",
    dose: "10mg",
    doses: 20,
    usdPrice: 219,
    cadPrice: 302,
    description:
      "Melanotan II pre-filled autoinjector. 10mg per pen, 20 doses. Synthetic melanotropin analogue for melanocyte and sexual function research. For laboratory research use only.",
    tags: ["Melanocortin"],
  },
  {
    slug: "ghk-cu-pen",
    name: "GHK-Cu",
    subtitle: "Copper Peptide Pen",
    dose: "50mg",
    doses: 30,
    usdPrice: 189,
    cadPrice: 261,
    description:
      "GHK-Cu (Copper Peptide) pre-filled autoinjector. 50mg per pen, 30 doses. Tissue remodelling and wound-healing research compound. For laboratory research use only.",
    tags: ["Copper", "GHK-Cu"],
  },
  {
    slug: "nad-pen",
    name: "NAD+",
    subtitle: "Coenzyme Pen",
    dose: "500mg",
    doses: 20,
    usdPrice: 299,
    cadPrice: 413,
    description:
      "Nicotinamide Adenine Dinucleotide pre-filled autoinjector. 500mg per pen, 20 doses. Mitochondrial function and cellular energy research. For laboratory research use only.",
    tags: ["Mitochondria", "NAD"],
  },
  {
    slug: "epitalon-pen",
    name: "Epitalon",
    subtitle: "Telomere Bioregulator Pen",
    dose: "10mg",
    doses: 20,
    usdPrice: 209,
    cadPrice: 288,
    description:
      "Epitalon (Epithalon) tetrapeptide pre-filled autoinjector. 10mg per pen, 20 doses. Pineal gland bioregulator and telomere length research. For laboratory research use only.",
    tags: ["Bioregulator", "Telomere"],
  },
  {
    slug: "cjc-ipa-pen",
    name: "CJC+Ipa Blend",
    subtitle: "Synergy GH Pen",
    dose: "10mg",
    doses: 30,
    usdPrice: 269,
    cadPrice: 371,
    description:
      "CJC-1295 + Ipamorelin blend pre-filled autoinjector. 10mg per pen, 30 doses. Synergistic GHRH + GHSR agonism research. For laboratory research use only.",
    tags: ["GH", "Blend"],
  },
];
