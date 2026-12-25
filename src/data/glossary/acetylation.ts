import type { GlossaryRecord } from "../../../data/kinds";

export const acetylation: GlossaryRecord = {
  slug: "acetylation",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Acetylation",
  aka: ["N-terminal acetylation"],
  definition: "Adding an acetyl group to a molecule, often at the N-terminus of a peptide.",
  body: [
    "At that end it removes a charge and can change how the peptide binds and how long it lasts.",
    "An acetylated peptide and its plain version are different molecules. Check which one a study used.",
  ],
  sources: [
    { label: "Ree et al., 2018 (N-terminal acetylation)", href: "https://pubmed.ncbi.nlm.nih.gov/30054468/" },
  ],
  compounds: ["thymosin-alpha-1", "bremelanotide"],
  related: ["n-terminus"],
};
