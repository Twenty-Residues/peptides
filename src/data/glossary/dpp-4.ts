import type { GlossaryRecord } from "../../../data/kinds";

export const dpp4: GlossaryRecord = {
  slug: "dpp-4",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "DPP-4",
  aka: ["DPP4", "dipeptidyl peptidase-4"],
  definition: "An enzyme that cuts certain peptides near the N-terminus, including GLP-1.",
  body: [
    "It favors peptides with alanine or proline in the second position.",
    "Some GLP-1 drugs change that residue to resist it. A separate class of drugs, the DPP-4 inhibitors, blocks the enzyme instead.",
  ],
  sources: [
    { label: "Mulvihill and Drucker, 2014 (DPP-4 review)", href: "https://pubmed.ncbi.nlm.nih.gov/25216328/" },
  ],
  compounds: ["semaglutide", "tesamorelin"],
  related: ["peptidase", "n-terminus"],
};
