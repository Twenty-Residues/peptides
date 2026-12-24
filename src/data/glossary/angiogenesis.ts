import type { GlossaryRecord } from "../../../data/kinds";

export const angiogenesis: GlossaryRecord = {
  slug: "angiogenesis",
  status: "draft",
  term: "Angiogenesis",
  aka: ["blood vessel growth"],
  definition: "The growth of new blood vessels.",
  body: [
    "It is part of normal repair. It also feeds cancers.",
    "A peptide that promotes it in a dish raises both questions.",
  ],
  sources: [
    { label: "Carmeliet and Jain, 2011 (angiogenesis)", href: "https://pubmed.ncbi.nlm.nih.gov/21593862/" },
  ],
  compounds: ["bpc-157", "ll-37", "thymosin-beta-4"],
  related: [],
};
