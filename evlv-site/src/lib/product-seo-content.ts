/**
 * Per-product on-page SEO content: title/meta overrides plus a mechanism and
 * research-context section with its own FAQ, rendered on /shop/[slug].
 *
 * All copy stays in research/literature framing: no personal-use claims and
 * no dosing, administration, or reconstitution guidance. Titles omit the
 * trailing "| EVLV" because the root layout's title template appends it.
 */

export interface ProductSeoContent {
  title: string;
  description: string;
  heading: string;
  body: string;
  /** Internal links to related listings. Filtered to the live catalogue at render time. */
  related: readonly { slug: string; label: string }[];
  faq: readonly { question: string; answer: string }[];
}

const RUO = "This listing is supplied strictly for laboratory and analytical research, not for human or veterinary use.";

const MELANOTAN_HEADING = "Melanotan I vs Melanotan II: Mechanism Comparison";
const MELANOTAN_BODY = "Both Melanotan I and Melanotan II are synthetic analogues of alpha-MSH studied for melanocortin-receptor activation. Melanotan I is more selective for the MC1 receptor tied to pigmentation research, while Melanotan II activates a broader range of melanocortin receptors, which is why it appears across a wider range of research contexts.";
const MELANOTAN_FAQ = [
  { question: "What is the difference between Melanotan I and Melanotan II?", answer: "Melanotan I is more selective for the MC1 melanocortin receptor, while Melanotan II activates a broader receptor range, which is reflected in the different research contexts each appears in." },
] as const;

const dsip = (strength: string): ProductSeoContent => ({
  title: `DSIP Peptide ${strength} | Mechanism & Research Overview`,
  description: "DSIP (Delta Sleep-Inducing Peptide) research material. Mechanism, sleep-architecture research context and batch documentation for laboratory use.",
  heading: "DSIP: Mechanism and What the Research Actually Shows",
  body: "DSIP is a nine-amino-acid peptide first isolated during sleep research in animal models, though its mechanism remains incompletely defined. Despite its name, published literature does not establish it as a direct sedative. Current research interest centers on its reported associations with sleep architecture, cortisol rhythm and stress-axis signaling in experimental models.",
  related: [],
  faq: [
    { question: "What is DSIP peptide studied for?", answer: `Published literature examines DSIP in experimental models of sleep architecture, cortisol rhythm and stress-axis signaling. Its mechanism is not fully established. ${RUO}` },
    { question: "What does the research literature say about DSIP and sleep?", answer: "Despite its name, published research does not establish DSIP as a direct sedative. It is not an approved drug, and EVLV supplies it only as a laboratory research material." },
  ],
});

const hexarelin = (strength: string): ProductSeoContent => ({
  title: `Hexarelin Peptide ${strength} | Mechanism & GH Secretagogue Research`,
  description: "Hexarelin research peptide, a ghrelin-receptor agonist studied for growth-hormone secretagogue activity. Mechanism, comparison context and batch documentation.",
  heading: "Hexarelin: Mechanism and Research Comparison",
  body: "Hexarelin is a synthetic hexapeptide that acts as a potent ghrelin-receptor agonist, studied for its growth-hormone secretagogue activity. It is often compared with GHRP-6 and GHRP-2, which share the same receptor target but differ in reported receptor potency and in the cortisol and prolactin co-release described in the literature.",
  related: [{ slug: "ghrp-6-5mg", label: "GHRP-6 5MG" }],
  faq: [
    { question: "How does Hexarelin differ from GHRP-6?", answer: `Both act on the ghrelin receptor. Published studies describe Hexarelin as the more potent agonist, with a different reported profile of cortisol and prolactin co-release. ${RUO}` },
  ],
});

const nad = (strength: string): ProductSeoContent => ({
  title: `NAD+ Peptide ${strength} | Buffered vs Unbuffered & Research Overview`,
  description: "NAD+ research compound. Mechanism, the buffered-vs-unbuffered distinction and batch documentation in one listing. For laboratory research use only.",
  heading: "NAD+ Research Peptide: Buffered vs Unbuffered",
  body: "NAD+ research material is described in the literature in both buffered and unbuffered formulations. Buffering affects the pH and stability of the solution, not the NAD+ molecule's core mechanism, which centers on its role as a coenzyme in cellular redox reactions and sirtuin-pathway activity studied in mitochondrial and cellular-aging research.",
  related: [],
  faq: [
    { question: "What is the difference between buffered and unbuffered NAD+?", answer: "Buffering affects the solution's pH and stability. It does not change NAD+'s core mechanism as a redox coenzyme studied in mitochondrial and sirtuin-pathway research." },
  ],
});

export const PRODUCT_SEO_CONTENT: Record<string, ProductSeoContent> = {
  "slu-pp-332-10mg": {
    title: "SLU-PP-332 Peptide 10MG | Mechanism & Research Overview",
    description: "SLU-PP-332 research material, an ERR agonist studied in preclinical mitochondrial and metabolic research. Mechanism, research context and batch documentation.",
    heading: "SLU-PP-332: Mechanism and Research Context",
    body: "SLU-PP-332 is a synthetic agonist of the estrogen-related receptors ERR-alpha, ERR-beta and ERR-gamma, transcription factors that control mitochondrial biogenesis and oxidative metabolism in skeletal muscle. In rodent studies it is described as an exercise mimetic because it reproduced several molecular signatures of endurance training, including increased mitochondrial density. Research in this area remains early-stage and is primarily rodent-model based; it is not an approved drug.",
    related: [],
    faq: [
      { question: "What is SLU-PP-332 studied for in research?", answer: `Preclinical literature studies SLU-PP-332 as an ERR-pathway agonist, examining mitochondrial density and oxidative metabolism in rodent models. ${RUO}` },
    ],
  },
  "ss-31-50mg": {
    title: "SS-31 Peptide 50MG | Mechanism & Research Overview",
    description: "SS-31 research peptide, 50mg, 99.4% purity. Mitochondrial mechanism, cardiolipin binding, published research context and batch documentation.",
    heading: "SS-31: Mechanism and Research Background",
    body: "SS-31 is a cell-permeable synthetic tetrapeptide that concentrates in the inner mitochondrial membrane and binds cardiolipin, a phospholipid central to electron-transport-chain organization. It is among the more extensively published mitochondria-targeting research peptides, with a literature spanning cell and animal models. It is frequently discussed alongside MOTS-c in mitochondrial research, though the two act through different mechanisms.",
    related: [{ slug: "mots-c-10mg", label: "MOTS-C 10MG" }],
    faq: [
      { question: "What is SS-31 peptide studied for in research?", answer: `SS-31 is studied for its cardiolipin-binding mechanism at the inner mitochondrial membrane, in cell and animal models. ${RUO}` },
      { question: "How does SS-31 differ from MOTS-c?", answer: "Both are studied in mitochondrial research, but SS-31 is reported to bind cardiolipin directly, while MOTS-c is studied in connection with AMPK signaling, a different pathway." },
    ],
  },
  "dsip-15mg": dsip("15MG"),
  "dsip-10mg": dsip("10MG"),
  "hexarelin-10mg": hexarelin("10MG"),
  "hexarelin-2mg": hexarelin("2MG"),
  "ghrp-6-5mg": {
    title: "GHRP-6 Peptide 5MG | Mechanism & GH Secretagogue Research",
    description: "GHRP-6 research peptide, a ghrelin-receptor agonist studied in growth-hormone secretagogue research. Mechanism, comparison context and batch documentation.",
    heading: "GHRP-6: Mechanism and Research Comparison",
    body: "GHRP-6 is a growth-hormone-releasing hexapeptide studied for ghrelin-receptor agonist activity, with a reported effect on feeding behavior in animal models that distinguishes it from GHRP-2 and Hexarelin in preclinical literature.",
    related: [{ slug: "hexarelin-10mg", label: "Hexarelin 10MG" }, { slug: "hexarelin-2mg", label: "Hexarelin 2MG" }],
    faq: [
      { question: "GHRP-6 vs GHRP-2, what is the difference?", answer: "Both are ghrelin-receptor agonists studied for GH release. In animal-model literature, GHRP-6 is more specifically associated with effects on feeding behavior than GHRP-2." },
    ],
  },
  "kpv-10mg": {
    title: "KPV Peptide 10MG | Mechanism, Research Overview & COA",
    description: "KPV tripeptide research material, 10mg, 99.28% purity. Mechanism, published research context and batch documentation in one listing.",
    heading: "KPV: Mechanism and Research Context",
    body: "KPV is a tripeptide fragment of alpha-melanocyte-stimulating hormone, studied in preclinical literature for its effect on inflammatory signaling independent of the parent hormone's pigmentation activity. Research interest centers on cell and animal models, where KPV has been reported to modulate inflammatory signaling pathways without acting through the melanocortin receptors tied to pigmentation. It is frequently paired with BPC-157 and TB-500 in blended formulations such as EVLV's KLOW and GLOW blends.",
    related: [{ slug: "klow-80mg", label: "KLOW 80MG blend" }, { slug: "glow-70mg", label: "GLOW 70MG blend" }],
    faq: [
      { question: "What does KPV peptide do in research?", answer: "Published preclinical research on KPV examines inflammatory signaling pathways in cell and animal models, independent of its parent hormone's pigmentation activity." },
      { question: "What is KPV peptide used for?", answer: `In the EVLV catalogue, KPV is a standalone research material and a named component of the KLOW and GLOW blends. ${RUO}` },
    ],
  },
  "melanotan-ii-10mg": {
    title: "Melanotan II 10MG Research Peptide | MT-I vs MT-II Mechanism | COA",
    description: "Melanotan II research peptide, a melanocortin-receptor agonist. Mechanism, Melanotan I vs II comparison and batch documentation in one listing.",
    heading: MELANOTAN_HEADING,
    body: MELANOTAN_BODY,
    related: [{ slug: "melanotan-i-10mg", label: "Melanotan I 10MG" }],
    faq: MELANOTAN_FAQ,
  },
  "melanotan-i-10mg": {
    title: "Melanotan I 10MG Research Peptide | MT-I vs MT-II Mechanism | COA",
    description: "Melanotan I research peptide, an MC1-selective melanocortin-receptor agonist. Mechanism, Melanotan I vs II comparison and batch documentation in one listing.",
    heading: MELANOTAN_HEADING,
    body: MELANOTAN_BODY,
    related: [{ slug: "melanotan-ii-10mg", label: "Melanotan II 10MG" }],
    faq: MELANOTAN_FAQ,
  },
  "5-amino-1mq-30mg": {
    title: "5-Amino-1MQ Peptide 30MG | Mechanism & Research Overview",
    description: "5-Amino-1MQ research material, an NNMT inhibitor studied in metabolic research. Mechanism, published research context and batch documentation.",
    heading: "5-Amino-1MQ: Mechanism and What It Actually Does",
    body: "5-Amino-1MQ is a small-molecule inhibitor of NNMT (nicotinamide N-methyltransferase), an enzyme implicated in cellular energy metabolism. Preclinical research studies its effect on NNMT activity in metabolic tissue models.",
    related: [],
    faq: [
      { question: "What does 5-Amino-1MQ do?", answer: `It is studied as an NNMT inhibitor, with preclinical research focused on cellular energy metabolism in cell and animal models. ${RUO}` },
    ],
  },
  "nad-500mg": nad("500MG"),
  "nad-1000mg": nad("1000MG"),
  "glutathione-1500mg": {
    title: "Glutathione Peptide 1500MG | Is Glutathione a Peptide? | COA",
    description: "Glutathione research peptide, 1500mg. Mechanism, the 'is glutathione a peptide' question answered directly, and batch documentation.",
    heading: "Is Glutathione a Peptide? Mechanism Overview",
    body: "Glutathione is technically a tripeptide, composed of glutamate, cysteine and glycine, which is why it is catalogued alongside other research peptides despite functioning primarily as the principal intracellular antioxidant in published literature.",
    related: [],
    faq: [
      { question: "Is glutathione a peptide?", answer: "Yes, technically. It is a tripeptide made of glutamate, cysteine and glycine, though it is most often discussed in the literature for its antioxidant role rather than peptide-specific mechanisms." },
    ],
  },
};

export function getProductSeoContent(slug: string): ProductSeoContent | undefined {
  return PRODUCT_SEO_CONTENT[slug];
}
