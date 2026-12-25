import type { GlossaryRecord } from "../../../data/kinds";

export const acetateSalt: GlossaryRecord = {
  slug: "acetate-salt",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Acetate salt",
  aka: ["peptide acetate"],
  definition: "A peptide paired with acetate ions.",
  body: [
    "Peptides with positive charges carry a partner ion. Acetate and trifluoroacetate are two common ones.",
    "The partner adds weight, so the mass of a powder is more than its peptide content.",
  ],
  sources: [
    { label: "Roux et al., 2008 (exchanging trifluoroacetate)", href: "https://pubmed.ncbi.nlm.nih.gov/18035848/" },
  ],
  compounds: [],
  related: ["molecular-weight"],
};
