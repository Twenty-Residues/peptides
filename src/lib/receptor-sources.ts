/** Fixed source records for receptor identity and ligand pharmacology only. */
export const receptorSources = {
  glp1r: { kind: "identity", label: "UniProt P43220 · human GLP1R", href: "https://www.uniprot.org/uniprotkb/P43220/entry" },
  gipr: { kind: "identity", label: "UniProt P48546 · human GIPR", href: "https://www.uniprot.org/uniprotkb/P48546/entry" },
  gcgr: { kind: "identity", label: "UniProt P47871 · human GCGR", href: "https://www.uniprot.org/uniprotkb/P47871/entry" },
  ghsr: { kind: "identity", label: "UniProt Q92847 · human GHSR", href: "https://www.uniprot.org/uniprotkb/Q92847/entry" },
  mc1r: { kind: "identity", label: "UniProt Q01726 · human MC1R", href: "https://www.uniprot.org/uniprotkb/Q01726/entry" },
  mc3r: { kind: "identity", label: "UniProt P41968 · human MC3R", href: "https://www.uniprot.org/uniprotkb/P41968/entry" },
  mc4r: { kind: "identity", label: "UniProt P32245 · human MC4R", href: "https://www.uniprot.org/uniprotkb/P32245/entry" },
  mc5r: { kind: "identity", label: "UniProt P33032 · human MC5R", href: "https://www.uniprot.org/uniprotkb/P33032/entry" },
  semaglutide: { kind: "label", label: "FDA Wegovy label, 2024 · §12.1", href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/215256s015lbl.pdf" },
  liraglutide: { kind: "label", label: "FDA Saxenda label, 2024 · §12.1", href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/206321s019lbl.pdf" },
  tirzepatide: { kind: "assay", label: "Willard et al., 2020 · receptor signaling studies", href: "https://pubmed.ncbi.nlm.nih.gov/32730231/" },
  retatrutide: { kind: "assay", label: "Coskun et al., 2022 · discovery pharmacology", href: "https://pubmed.ncbi.nlm.nih.gov/35985340/" },
  ghrp6: { kind: "assay", label: "2021 · ghrelin receptor structure and signaling", href: "https://pubmed.ncbi.nlm.nih.gov/34417468/" },
  ghrp2: { kind: "curated", label: "IUPHAR/BPS · pralmorelin ligand 1092", href: "https://www.guidetopharmacology.org/GRAC/LigandDisplayForward?ligandId=1092" },
  ipamorelin: { kind: "model", label: "Raun et al., 1998 · GH release in animal models", href: "https://pubmed.ncbi.nlm.nih.gov/9849822/" },
  hexarelin: { kind: "model", label: "Mouse islet delta-cell transcriptomic and calcium study", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5016554/" },
  afamelanotide: { kind: "label", label: "FDA Scenesse label, 2024 · §12.1", href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf" },
  bremelanotide: { kind: "label", label: "FDA Vyleesi label, 2026 · §12.1", href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf" },
  mt2mc1: { kind: "assay", label: "Haskell-Luevano et al., 1994 · cloned human MC1R", href: "https://pubmed.ncbi.nlm.nih.gov/7980588/" },
  mt2panel: { kind: "assay", label: "Human MC1R, MC3R, MC4R and MC5R ligand assays · Table 2", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1764620/" },
} as const;
export type ReceptorSourceId = keyof typeof receptorSources;
