import type { GuideRecord } from "../../../data/kinds";

export const peptideVsProtein: GuideRecord = {
  slug: "peptide-vs-protein",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  title: "Peptide or protein?",
  deck: "The difference is length, and the main cutoffs disagree.",
  sections: [
    {
      id: "the-short-answer",
      heading: "The short answer",
      paragraphs: [
        { text: "Peptides and proteins are made of the same thing: amino acids joined by peptide bonds. A protein is a longer chain. There is no single agreed length at which one becomes the other." },
        { text: "The scientific naming rules use protein for chains of more than about 50 residues with a specific sequence. They add that authors differ on where to start using the word.", source: { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" } },
        { text: "The same rules allow two more words. A chain of fewer than about 10 to 20 residues may be called an oligopeptide. A longer one is a polypeptide. Neither word says anything about what the molecule does.", source: { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" } },
        { text: "US drug rules draw a sharper line. FDA’s regulations define a protein as a chain of amino acids with a specific, defined sequence that is more than 40 amino acids long.", source: { label: "21 CFR 600.3 (definition of protein)", href: "https://www.govinfo.gov/link/cfr/21/600?sectionnum=3&year=mostrecent" } },
      ],
    },
    {
      id: "between-the-lines",
      heading: "The molecules between the two lines",
      paragraphs: [
        { text: "Thymosin β4 has 43 residues. The naming rules would leave it among the peptides. At more than 40, it fits FDA’s definition of a protein. The molecule is the same either way.", source: { label: "UniProt – thymosin β4 (P62328)", href: "https://www.uniprot.org/uniprotkb/P62328/entry" } },
        { text: "The line has legal effects. Tesamorelin carries a 44-amino-acid sequence, and its US product is marketed under a biologics license. Its label says it is made synthetically, so the license does not mean it came from living cells.", source: { label: "DailyMed – Egrifta SV label and license", href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3d783378-b02d-4f19-99dd-0fc91a042224" } },
        { text: "Tirzepatide has a 39-residue backbone, just under the line.", source: { label: "FDA label – Mounjaro, 2026 (accessdata)", href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf" } },
        { text: "Its US products are marketed under new drug applications, the route used for ordinary drugs.", source: { label: "DailyMed – Zepbound label and application", href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=487cd7e7-434c-4925-99fa-aa80b1cc776b" } },
        { text: "Insulin has 51 residues in two linked chains, one of 21 and one of 30. Neither chain passes 40 alone. FDA’s definition adds the chains together when they are joined the way they are in nature, so insulin counts as a protein.", source: { label: "21 CFR 600.3 (definition of protein)", href: "https://www.govinfo.gov/link/cfr/21/600?sectionnum=3&year=mostrecent" } },
        { text: "Some products changed sides without changing at all. A 2010 law set a date, ten years later, when approved applications for biological products would be treated as biologics licenses.", source: { label: "42 USC 262 (biological products, with notes)", href: "https://www.govinfo.gov/link/uscode/42/262" } },
      ],
    },
    {
      id: "lengths-on-this-site",
      heading: "How long the molecules here are",
      paragraphs: [
        { text: "Most are short. GHK and KPV have three residues. TB-500 has seven. BPC-157 has 15, and LL-37 has 37. The sequence section of each monograph gives the chain and where we read it." },
        { text: "Growth hormone has 191, so it is a protein under either rule. AOD-9604 is based on a short stretch of it. A result for the whole hormone is not a result for the stretch, and the reverse is also true.", source: { label: "UniProt – somatotropin (P01241)", href: "https://www.uniprot.org/uniprotkb/P01241/entry" } },
        { text: "The body often makes a peptide by cutting it out of a longer chain. GLP-1, the hormone semaglutide is modeled on, comes from a precursor of 180 residues. The same precursor contains glucagon, which has a different job.", source: { label: "UniProt – pro-glucagon (P01275)", href: "https://www.uniprot.org/uniprotkb/P01275/entry" } },
      ],
    },
    {
      id: "what-length-changes",
      heading: "What length changes",
      paragraphs: [
        { text: "Shape. Long chains fold, and the folds are easier to disturb than the chain. Heat can undo the shape and leave every peptide bond in place. The sequence is then intact and the shape is gone.", source: { label: "Forbes Kaprive and Merheb, 2026 (StatPearls, protein structure)", href: "https://pubmed.ncbi.nlm.nih.gov/32965931/" } },
        { text: "Short peptides can depend on shape too. Six of bremelanotide’s seven residues form a ring. The same seven in a straight chain would be a different molecule.", source: { label: "FDA label – Vyleesi (October 2026)", href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf" } },
        { text: "How it is made. Short peptides are commonly built by chemical synthesis, one amino acid at a time on a solid support. Chains of more than about 50 are still hard to make that way in quantity. Human insulin and growth hormone are made with recombinant DNA technology instead. The two routes leave different impurities to look for.", source: { label: "Wang et al., 2022 (therapeutic peptides review)", href: "https://pubmed.ncbi.nlm.nih.gov/35165272/" } },
        { text: "What a test can show. A mass reading can match the expected weight of a chain. It cannot prove the order, because the same amino acids in a different order weigh the same. The longer the chain, the more orders there are to rule out. For a protein, the fold needs its own test." },
      ],
    },
    {
      id: "what-length-does-not-change",
      heading: "What length does not change",
      paragraphs: [
        { text: "Digestion. Enzymes in the stomach and intestine cut most peptides apart, which is why most peptide drugs are injected. A capsule needs its own evidence that the molecule gets through.", source: { label: "Wang et al., 2022 (therapeutic peptides review)", href: "https://pubmed.ncbi.nlm.nih.gov/35165272/" } },
        { text: "Risk. Short does not mean mild. Ipamorelin has five residues, and it triggered a pulse of growth hormone in healthy volunteers.", source: { label: "Gobburu et al., 1999 (Pharm Res)", href: "https://pubmed.ncbi.nlm.nih.gov/10496658/" } },
        { text: "Natural origin. Some peptides here copy a sequence the body makes. That tells you where the idea came from. It does not show what happens when the copy is given as a drug." },
        { text: "Evidence. We tier claims about peptides and proteins the same way. The question is always who was studied, what was measured and what it was compared with." },
      ],
    },
    {
      id: "when-names-mislead",
      heading: "When names mislead",
      paragraphs: [
        { text: "TB-500 and thymosin β4 are often treated as one thing. TB-500 usually means a seven-residue fragment. Thymosin β4 is the 43-residue parent. One rat study of tendon repair describes its TB-500 as synthetic thymosin beta-4, which leaves the reader unsure which was given.", source: { label: "Biçer et al., 2026 · Achilles tendon repair in rats", href: "https://pubmed.ncbi.nlm.nih.gov/42542926/" } },
        { text: "Thymosin alpha-1 and thymosin beta-4 share a name because both trace back to extracts of the thymus gland. They are different molecules. Evidence for one is not evidence for the other.", source: { label: "Hannappel and Huff, 2003 (the thymosins)", href: "https://pubmed.ncbi.nlm.nih.gov/12852257/" } },
        { text: "The word peptide on a product describes a structure. It does not tell you whether the molecule has been tested, approved or made well." },
      ],
    },
    {
      id: "how-to-check",
      heading: "How to check a molecule yourself",
      paragraphs: [
        { text: "Open the monograph and find the sequence. Count the residues. That tells you which side of 40 and 50 the chain falls on." },
        { text: "Then read what is attached. Ac at the start, NH₂ at the end, a D in front of a residue and a fatty chain are all part of the molecule. Leave one out and you have named a different one." },
        { text: "Last, match the sequence to the study. If the paper used another length or another form, its result belongs to that molecule." },
      ],
    },
  ],
  compounds: ["thymosin-beta-4", "tb-500", "tesamorelin", "tirzepatide", "ghk-cu", "kpv", "bpc-157", "ll-37", "aod-9604", "semaglutide", "bremelanotide", "ipamorelin", "thymosin-alpha-1"],
  glossary: ["peptide", "protein", "amino-acid", "residue", "peptide-bond", "sequence", "fragment", "molecular-weight"],
};
