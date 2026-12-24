import type { GlossaryRecord } from "../../../data/kinds";

export const molecularWeight: GlossaryRecord = {
  slug: "molecular-weight",
  status: "draft",
  term: "Molecular weight",
  aka: ["molecular mass"],
  definition: "The mass of one molecule, usually given in daltons.",
  body: [
    "A mass reading can show that a sample contains a molecule of the expected weight. Different sequences can share the same mass.",
    "Salt and water add weight to a powder without adding peptide.",
  ],
  sources: [],
  compounds: [],
  related: ["sequence"],
};
