import type { GlossaryRecord } from "../../../data/kinds";

export const animalModel: GlossaryRecord = {
  slug: "animal-model",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Animal model",
  aka: [],
  definition: "An animal, often a mouse or rat, used to stand in for a human condition.",
  body: [
    "The injury or disease is usually created in the laboratory, so it can differ from the human one.",
    "Treatments that looked promising in animals have repeatedly failed in people.",
  ],
  sources: [
    { label: "van der Worp et al., 2010 (animal models)", href: "https://pubmed.ncbi.nlm.nih.gov/20361020/" },
  ],
  compounds: ["thymosin-beta-4"],
  related: ["preclinical", "in-vivo"],
};
