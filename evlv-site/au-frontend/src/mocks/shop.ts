export const shopCategories = [
  {
    slug: 'all',
    label: 'All products',
    blurb: 'Every vial currently on the shelf, held to the same documentation standard.',
  },
  {
    slug: 'metabolic',
    label: 'Metabolic',
    blurb: 'Incretin and metabolic research compounds, including the GLP family.',
  },
  {
    slug: 'peptides',
    label: 'RX Peptides',
    blurb:
      'Prescribed RX peptide protocols for recovery, body composition and immune support, dispensed after a provider review.',
  },
  {
    slug: 'blends',
    label: 'Blends',
    blurb: 'Two compounds supplied in one lot, documented separately by the supplier.',
  },
  {
    slug: 'longevity',
    label: 'Longevity',
    blurb: 'Mitochondrial, cellular ageing and metabolic signalling research.',
  },
];

export const shopProducts = [
  {
    slug: 'retatrutide-10mg',
    name: 'Retatrutide',
    size: '10 mg',
    price: 350,
    category: 'metabolic',
    summary:
      'Retatrutide is a triple agonist studied across GLP-1, GIP and glucagon pathways in a single molecule, one of the most referenced compounds in current metabolic research.',
    purity: '99.34%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-3-10mg.webp',
  },
  {
    slug: 'retatrutide-20mg',
    name: 'Retatrutide',
    size: '20 mg',
    price: 500,
    category: 'metabolic',
    summary:
      'The higher-load retatrutide lot for laboratories that need a larger quantity in a single vial without switching compound or supplier.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/evlv-3-20mg.png',
  },
  {
    slug: 'semaglutide-5mg',
    name: 'Semaglutide',
    size: '5 mg',
    price: 200,
    category: 'metabolic',
    summary:
      'Semaglutide is a GLP-1 receptor agonist and the most widely cited incretin compound in published appetite and glycaemic research.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-1-5mg.webp',
  },
  {
    slug: 'semaglutide-10mg',
    name: 'Semaglutide',
    size: '10 mg',
    price: 300,
    category: 'metabolic',
    summary:
      'A larger semaglutide lot for research programmes running repeat assays across several weeks without reordering mid-study.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-1-10mg.webp',
  },
  {
    slug: 'tirzepatide-10mg',
    name: 'Tirzepatide',
    size: '10 mg',
    price: 200,
    category: 'metabolic',
    summary:
      'Tirzepatide is a dual GIP and GLP-1 agonist, studied for the combined incretin effect that a single-receptor compound does not produce.',
    purity: '99.44%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-2-10mg.webp',
  },
  {
    slug: 'bpc-157-5mg',
    name: 'BPC-157',
    size: '5 mg',
    price: 120,
    category: 'peptides',
    summary:
      'BPC-157 is a synthetic pentadecapeptide widely used in tissue repair, tendon and gastrointestinal research models.',
    purity: '99.31%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/bpc-157-5mg.webp',
  },
  {
    slug: 'bpc-157-10mg',
    name: 'BPC-157',
    size: '10 mg',
    price: 180,
    category: 'peptides',
    summary:
      'The 10 mg BPC-157 vial, suited to longer research runs that need one consistent lot from start to finish.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/bpc-157-10mg.webp',
  },
  {
    slug: 'tb-500-10mg',
    name: 'TB-500',
    size: '10 mg',
    price: 350,
    category: 'peptides',
    summary:
      'TB-500 is a fragment of thymosin beta-4, studied for actin regulation, cell migration and tissue repair pathways.',
    purity: '99.65%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/tb-500-10mg.webp',
  },
  {
    slug: 'tesamorelin-10mg',
    name: 'Tesamorelin',
    size: '10 mg',
    price: 300,
    category: 'peptides',
    summary:
      'Tesamorelin is a stabilised growth hormone-releasing hormone analogue, studied for its effect on visceral adipose tissue.',
    purity: '99.86%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/tesamorelin-10mg.webp',
  },
  {
    slug: 'ghk-cu-50mg',
    name: 'GHK-Cu',
    size: '50 mg',
    price: 85,
    category: 'peptides',
    summary:
      'GHK-Cu is a copper-binding tripeptide used in skin remodelling, collagen and wound-repair research.',
    purity: '99.40%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/ghk-cu-50mg.webp',
  },
  {
    slug: 'mots-c-10mg',
    name: 'MOTS-c',
    size: '10 mg',
    price: 200,
    category: 'longevity',
    summary:
      'MOTS-c is a mitochondrial-derived peptide studied for its role in metabolic homeostasis and cellular stress response.',
    purity: '99.53%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/mots-c-10mg.webp',
  },
  {
    slug: 'selank-10mg',
    name: 'Selank',
    size: '10 mg',
    price: 250,
    category: 'peptides',
    summary:
      'Selank is a synthetic analogue of tuftsin, studied in anxiolytic, cognitive and immune-modulating research.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/selank-10mg.webp',
  },
  {
    slug: 'semax-10mg',
    name: 'Semax',
    size: '10 mg',
    price: 105,
    category: 'peptides',
    summary:
      'Semax is an ACTH fragment analogue studied for neuroprotective and cognitive endpoints in animal models.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/semax-10mg.webp',
  },
  {
    slug: 'cjc-1295-ipamorelin-10mg',
    name: 'CJC-1295 + Ipamorelin',
    size: '10 mg',
    price: 115,
    category: 'blends',
    summary:
      'A blended lot pairing CJC-1295 with ipamorelin, the growth hormone secretagogue combination most often requested for body composition research.',
    purity: '99.28% / 99.36%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/cjc-ipa-blend-10mg.webp',
  },
  {
    slug: 'aod-9604-10mg',
    name: 'AOD-9604',
    size: '10 mg',
    price: 185,
    category: 'metabolic',
    summary:
      'AOD-9604 is a growth hormone fragment studied for lipolytic activity without the IGF-1 signalling of the full hormone.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/aod-9604-10mg.webp',
  },
  {
    slug: 'igf-1-lr3-1mg',
    name: 'IGF-1 LR3',
    size: '1 mg',
    price: 175,
    category: 'longevity',
    summary:
      'IGF-1 LR3 is a long-acting insulin-like growth factor analogue used in cell proliferation and differentiation research.',
    purity: '99.00%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/igf-1-lr3-1mg.webp',
  },
  {
    slug: 'kpv-10mg',
    name: 'KPV',
    size: '10 mg',
    price: 105,
    category: 'peptides',
    summary:
      'KPV is a small tripeptide fragment of alpha-MSH, studied for anti-inflammatory activity in gut and skin models.',
    purity: '99.28%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/kpv-10mg.webp',
  },
  {
    slug: 'nad-plus-500mg',
    name: 'NAD+',
    size: '500 mg',
    price: 95,
    category: 'longevity',
    summary:
      'NAD+ is a coenzyme central to cellular energy metabolism and sirtuin signalling, supplied as a lyophilised research vial.',
    purity: '99.30%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/nad-500mg.webp',
  },
  {
    slug: 'ghk-cu-100mg',
    name: 'GHK-Cu',
    size: '100 mg',
    price: 115,
    category: 'peptides',
    summary:
      'A larger GHK-Cu lot for extended skin and repair protocols where one batch needs to cover repeated experiments.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/ghk-cu-100mg.png',
  },
  {
    slug: 'nad-plus-1000mg',
    name: 'NAD+',
    size: '1000 mg',
    price: 125,
    category: 'longevity',
    summary:
      'The 1000 mg NAD+ vial, intended for laboratories running high-volume mitochondrial and metabolic assays.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/nad-1000mg.png',
  },
  {
    slug: 'ipamorelin-10mg',
    name: 'Ipamorelin',
    size: '10 mg',
    price: 105,
    category: 'peptides',
    summary:
      'Ipamorelin is a selective growth hormone secretagogue peptide, studied for GH release with minimal effect on cortisol and appetite markers.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/ipamorelin-10mg.png',
  },
  {
    slug: 'aod-9604-5mg',
    name: 'AOD-9604',
    size: '5 mg',
    price: 105,
    category: 'metabolic',
    summary:
      'The 5 mg AOD-9604 vial, sized for smaller pilot studies rather than long-running protocols.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/aod-9604-5mg.png',
  },
  {
    slug: 'epithalon-50mg',
    name: 'Epithalon',
    size: '50 mg',
    price: 195,
    category: 'longevity',
    summary:
      'Epithalon is a synthetic tetrapeptide studied for telomerase activity and cellular ageing endpoints.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/epitalon-50mg.png',
  },
  {
    slug: 'dsip-10mg',
    name: 'DSIP',
    size: '10 mg',
    price: 95,
    category: 'peptides',
    summary:
      'DSIP, delta sleep-inducing peptide, is studied for sleep architecture and neuroendocrine regulation.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/dsip-10mg.png',
  },

  // ---- New metabolic sizes ----
  {
    slug: 'retatrutide-15mg',
    name: 'Retatrutide',
    size: '15 mg',
    price: 500,
    category: 'metabolic',
    summary:
      'The 15 mg retatrutide lot for laboratories running extended metabolic protocols that need a larger quantity from a single batch.',
    purity: '99.41%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-3-15mg.webp',
  },
  {
    slug: 'retatrutide-30mg',
    name: 'Retatrutide',
    size: '30 mg',
    price: 750,
    category: 'metabolic',
    summary:
      'High-load retatrutide lot for research programmes running multi-week assays from a single consistent batch.',
    purity: '99.43%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-3-30mg.webp',
  },
  {
    slug: 'semaglutide-30mg',
    name: 'Semaglutide',
    size: '30 mg',
    price: 600,
    category: 'metabolic',
    summary:
      'Large-format semaglutide lot for extended research programmes that need one consistent batch across multiple assay weeks.',
    purity: '99.4%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-1-10mg.webp',
  },
  {
    slug: 'tirzepatide-15mg',
    name: 'Tirzepatide',
    size: '15 mg',
    price: 275,
    category: 'metabolic',
    summary:
      'Mid-range tirzepatide lot for protocols requiring a larger quantity in a single vial across extended study windows.',
    purity: '99.28%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-2-15mg.webp',
  },
  {
    slug: 'tirzepatide-30mg',
    name: 'Tirzepatide',
    size: '30 mg',
    price: 500,
    category: 'metabolic',
    summary:
      'High-load tirzepatide lot for research programmes running repeat dual-agonist assays without changing supplier mid-study.',
    purity: '99.29%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/evlv-2-30mg.webp',
  },
  {
    slug: 'cagrilintide-10mg',
    name: 'Cagrilintide',
    size: '10 mg',
    price: 215,
    category: 'metabolic',
    summary:
      'Cagrilintide is a long-acting amylin analogue studied alongside GLP-1 agonists in appetite and metabolic signalling research.',
    purity: '99.3%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/cagrilintide-10mg.png',
  },

  // ---- New blends ----
  {
    slug: 'glow-70mg',
    name: 'GLOW',
    size: '70 mg',
    price: 230,
    category: 'blends',
    summary:
      'Three-compound blend of BPC-157, TB-500 and GHK-Cu combined in a single research vial, with per-compound documentation from the supplier.',
    purity: '99.45% BPC-157 / 99.16% TB-500 / 99.54% GHK-Cu',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/glow-70mg.webp',
  },
  {
    slug: 'klow-80mg',
    name: 'KLOW',
    size: '80 mg',
    price: 265,
    category: 'blends',
    summary:
      'Four-compound blend of GHK-Cu, KPV, TB-500 and BPC-157 supplied in a single research lot with available compound-level documentation.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/klow-80mg.webp',
  },
  {
    slug: 'cjc-1295-ipamorelin-20mg',
    name: 'CJC-1295 + Ipamorelin',
    size: '20 mg',
    price: 220,
    category: 'blends',
    summary:
      'Larger blended lot of CJC-1295 and ipamorelin for protocols requiring a higher total quantity from a single batch.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/cjc-ipa-blend-20mg.webp',
  },
  {
    slug: 'wolverine-10mg',
    name: 'Wolverine',
    size: '10 mg',
    price: 90,
    category: 'blends',
    summary:
      'BPC-157 and TB-500 combined in one research vial for tissue repair and recovery studies that use both compounds simultaneously.',
    purity: '99.31% BPC-157 / 99.59% TB-500',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/bpc-tb-500-blend-10mg.webp',
  },
  {
    slug: 'wolverine-20mg',
    name: 'Wolverine',
    size: '20 mg',
    price: 175,
    category: 'blends',
    summary:
      'High-load BPC-157 and TB-500 blend for extended repair-pathway research programmes running from a single batch.',
    purity: '99.31% BPC-157 / 99.59% TB-500',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/bpc-tb-500-blend-20mg.webp',
  },

  // ---- New peptides ----
  {
    slug: 'melanotan-ii-10mg',
    name: 'Melanotan II',
    size: '10 mg',
    price: 75,
    category: 'peptides',
    summary:
      'Melanotan II is a synthetic melanocortin peptide studied for its effect on melanogenesis and central receptor pathways.',
    purity: '99.0%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/melanotan-ii-10mg.webp',
  },
  {
    slug: 'pt-141-10mg',
    name: 'PT-141',
    size: '10 mg',
    price: 75,
    category: 'peptides',
    summary:
      'PT-141 is a melanocortin receptor agonist derived from Melanotan II, studied for central signalling endpoints.',
    purity: '99.1%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/pt-141-10mg.webp',
  },
  {
    slug: 'oxytocin-5mg',
    name: 'Oxytocin',
    size: '5 mg',
    price: 90,
    category: 'peptides',
    summary:
      'Oxytocin is a neuropeptide studied for its role in social bonding, stress response and neuroendocrine regulation.',
    purity: '99.0%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/oxytocin-10mg.webp',
  },
  {
    slug: 'oxytocin-1mg',
    name: 'Oxytocin',
    size: '1 mg',
    price: 30,
    category: 'peptides',
    summary:
      'Smaller oxytocin lot for pilot studies or assays requiring lower quantities per vial.',
    purity: '99.0%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/oxytocin-10mg.webp',
  },
  {
    slug: 'ss-31-50mg',
    name: 'SS-31',
    size: '50 mg',
    price: 270,
    category: 'peptides',
    summary:
      'SS-31 is a mitochondria-targeted peptide studied for its ability to stabilise cardiolipin and reduce oxidative stress in cellular models.',
    purity: '99.4%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/ss-31-50mg.png',
  },
  {
    slug: '5-amino-1mq-30mg',
    name: '5-Amino-1MQ',
    size: '30 mg',
    price: 185,
    category: 'peptides',
    summary:
      '5-Amino-1MQ is an NNMT inhibitor studied for its effects on metabolic gene expression and adipocyte differentiation.',
    purity: '99.2%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/5-amino-1mq-30mg.png',
  },
  {
    slug: 'sermorelin-10mg',
    name: 'Sermorelin',
    size: '10 mg',
    price: 110,
    category: 'peptides',
    summary:
      'Sermorelin is a GHRH(1-29) analogue studied as a growth hormone secretagogue in pituitary and metabolic research.',
    purity: '99.3%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/sermorelin-10mg.png',
  },
  {
    slug: 'hexarelin-10mg',
    name: 'Hexarelin',
    size: '10 mg',
    price: 130,
    category: 'peptides',
    summary:
      'Hexarelin is a synthetic GHRP-6 analogue studied for growth hormone release and cardiovascular endpoints in animal models.',
    purity: '99.3%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/hexarelin-10mg.png',
  },
  {
    slug: 'dsip-15mg',
    name: 'DSIP',
    size: '15 mg',
    price: 90,
    category: 'peptides',
    summary:
      'The 15 mg DSIP vial for extended sleep-architecture and neuroendocrine studies that require a larger lot.',
    purity: '99.3%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/dsip-15mg.png',
  },
  {
    slug: 'thymosin-alpha-1-10mg',
    name: 'Thymosin Alpha-1',
    size: '10 mg',
    price: 95,
    category: 'peptides',
    summary:
      'Thymosin Alpha-1 is a thymic peptide studied for immune modulation and T-cell maturation endpoints.',
    purity: '99.5%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/au-cutouts/thymosin-alpha-1-5mg.webp',
  },
  {
    slug: 'melanotan-i-10mg',
    name: 'Melanotan I',
    size: '10 mg',
    price: 105,
    category: 'peptides',
    summary:
      'Melanotan I is an alpha-MSH analogue studied for melanogenesis endpoints with a longer half-life than the native hormone.',
    purity: '99.1%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/melanotan-i-10mg.png',
  },
  {
    slug: 'kisspeptin-10mg',
    name: 'Kisspeptin',
    size: '10 mg',
    price: 105,
    category: 'peptides',
    summary:
      'Kisspeptin is a GPR54 agonist studied for its role in GnRH pulse regulation and reproductive endocrinology research.',
    purity: '99.2%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/kisspeptin-10mg.png',
  },
  {
    slug: 'glutathione-1500mg',
    name: 'Glutathione',
    size: '1500 mg',
    price: 145,
    category: 'peptides',
    summary:
      'Glutathione is a tripeptide antioxidant studied for cellular redox balance, detoxification and immune support pathways.',
    purity: '99.3%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/glutathione-1500mg.png',
  },
  {
    slug: 'vip-10mg',
    name: 'VIP',
    size: '10 mg',
    price: 120,
    category: 'peptides',
    summary:
      'VIP is a vasoactive intestinal peptide studied for smooth muscle relaxation, neuroprotection and immune modulation.',
    purity: '99.2%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/vip-10mg.png',
  },
  {
    slug: 'ghrp-6-5mg',
    name: 'GHRP-6',
    size: '5 mg',
    price: 90,
    category: 'peptides',
    summary:
      'GHRP-6 is a growth hormone-releasing hexapeptide studied for GH secretagogue activity and appetite-related endpoints.',
    purity: '99.3%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/ghrp-6-5mg.png',
  },
  {
    slug: 'slu-pp-332-10mg',
    name: 'SLU-PP-332',
    size: '10 mg',
    price: 175,
    category: 'peptides',
    summary:
      'SLU-PP-332 is an ERR agonist studied for exercise-mimetic effects on mitochondrial biogenesis and skeletal muscle metabolism.',
    purity: '99.1%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/slu-pp-332-10mg.png',
  },

  // ---- New longevity ----
  {
    slug: 'pinealon-2mg',
    name: 'Pinealon',
    size: '2 mg',
    price: 120,
    category: 'longevity',
    summary:
      'Pinealon is a synthetic tripeptide studied for neuroprotective and circadian-regulation endpoints in ageing models.',
    purity: '99.3%',
    coa: true,
    image:
      'https://www.evlvpeptides.com.au/images/products/pinealon-2mg.png',
  },

  // ---- Supplies ----
  {
    slug: 'bacteriostatic-water-10ml',
    name: 'Bacteriostatic Water',
    size: '10 ml',
    price: 15,
    category: 'peptides',
    summary:
      'Sterile bacteriostatic water for laboratory reconstitution of lyophilised research compounds.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/bacteriostatic-water-10ml.png',
  },
  {
    slug: 'gac-water-10ml',
    name: 'GAC Water',
    size: '10 ml',
    price: 15,
    category: 'peptides',
    summary:
      'GAC water vial for laboratory preparation and dilution workflows.',
    purity: '',
    coa: false,
    image:
      'https://www.evlvpeptides.com.au/images/products/gac-water-10ml.png',
  },
];

export const shopDetailBlocks = [
  {
    key: 'included',
    icon: 'ri-archive-2-line',
    title: 'What arrives in the parcel',
    items: [
      'One sealed vial, labelled with the compound and the exact quantity shown above',
      'Bacteriostatic water and a sealed mixing syringe on request, at no extra cost',
      'Tracked Australian delivery in unbranded outer packaging',
      'A packing slip that lists the lot number for your records',
    ],
  },
  {
    key: 'handling',
    icon: 'ri-temp-cold-line',
    title: 'Handling and storage',
    items: [
      'Keep sealed vials at 2-8°C, out of direct light, until reconstitution',
      'Once mixed, refrigerate and use within the window printed on the label',
      'Do not freeze a reconstituted solution, and do not shake it vigorously',
      'Handle with gloves. This is laboratory material, not a medicine',
    ],
  },
  {
    key: 'documentation',
    icon: 'ri-file-shield-2-line',
    title: 'Documentation',
    items: [
      'Purity figures are copied from the supplier report for that specific lot',
      'Where no report exists for a lot, this page says so rather than estimating',
      'COA and endotoxin reports are emailed on request, usually the same day',
    ],
  },
];

export const shopDispatchNotes = [
  'Dispatched from within Australia, usually within one business day',
  'Tracked parcel with signature required on arrival',
  'Delivery is included in the price shown. No freight added at the end',
];

export const shopIncludedCards = [
  {
    icon: 'ri-flask-line',
    title: 'Purity stated per lot',
    text: 'Every figure is transcribed from the supplier report for that exact lot, not a historic average. Where a lot has no report, the page says so.',
  },
  {
    icon: 'ri-file-shield-2-line',
    title: 'COA and endotoxin on request',
    text: 'The certificate of analysis and endotoxin report for the vial you receive, emailed usually the same business day.',
  },
  {
    icon: 'ri-archive-2-line',
    title: 'Supplies in the parcel',
    text: 'Bacteriostatic water and a sealed mixing syringe travel with the vial at no extra cost.',
  },
  {
    icon: 'ri-temp-cold-line',
    title: 'Cold handling throughout',
    text: 'Sealed vials stay between 2 and 8 degrees and out of direct light from the moment they are picked to the moment they ship.',
  },
  {
    icon: 'ri-lock-line',
    title: 'Nothing on the outside',
    text: 'The parcel carries no compound name, no logo and no indication of what is inside.',
  },
  {
    icon: 'ri-truck-line',
    title: 'Tracked delivery included',
    text: 'Sent from within Australia with tracking and a signature on arrival. Freight is already in the price.',
  },
];

export const shopProductFaqs = [
  {
    q: 'Is this a prescription medicine?',
    a: 'No. Vials in this catalogue are supplied as laboratory reference material for analytical and research work only. They are not a medicine and are not for human or veterinary use. Prescribed RX peptide protocols are a separate path, handled through a provider assessment before anything is dispensed.',
  },
  {
    q: 'How does the vial arrive?',
    a: 'As a sealed glass vial of lyophilised powder, printed with the compound name, the quantity and the lot reference. It is not pre-mixed, so it keeps without refrigeration during transit.',
  },
  {
    q: 'How should I store it before use?',
    a: 'Keep the vial sealed, upright, between 2 and 8 degrees and out of direct light. Once it has been reconstituted, keep it refrigerated and use it within the window printed on the label. Never freeze a mixed solution.',
  },
  {
    q: 'Can I request the COA and endotoxin report?',
    a: 'Yes. Where a report exists for the lot, the purity figure is stated on this page and the full certificate of analysis and endotoxin report are emailed on request. Where no report exists for a lot, this page says report on request rather than estimating a number.',
  },
  {
    q: 'Is delivery included, and how long does it take?',
    a: 'Yes. Delivery is included in the price shown, with no freight added at checkout. Orders are picked and sent from within Australia, usually within one business day, in a tracked plain parcel with a signature required on arrival.',
  },
];