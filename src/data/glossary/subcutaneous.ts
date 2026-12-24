import type { GlossaryRecord } from "../../../data/kinds";

export const subcutaneous: GlossaryRecord = {
  slug: "subcutaneous",
  status: "draft",
  term: "Subcutaneous",
  aka: [],
  definition: "Into the layer of tissue beneath the skin.",
  body: [
    "A drug given this way passes into the blood gradually, so levels rise more slowly than after delivery into a vein.",
    "The word describes the route used in a study or on a label. It is not an instruction.",
  ],
  sources: [],
  compounds: ["mots-c", "ghrp-2", "hexarelin", "afamelanotide"],
  related: ["bioavailability"],
};
