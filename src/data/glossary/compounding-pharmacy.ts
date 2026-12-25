import type { GlossaryRecord } from "../../../data/kinds";

export const compoundingPharmacy: GlossaryRecord = {
  slug: "compounding-pharmacy",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Compounding pharmacy",
  aka: [],
  definition: "A pharmacy that prepares a medicine for a patient instead of dispensing a finished product.",
  body: [
    "US law exempts qualifying compounded drugs from the approval process. FDA has not reviewed them the way it reviews an approved drug.",
    "Sharing an ingredient name does not make a compounded product the one tested in trials.",
  ],
  sources: [
    { label: "21 USC 353a (pharmacy compounding)", href: "https://www.govinfo.gov/link/uscode/21/353a" },
  ],
  compounds: ["retatrutide", "aod-9604", "cjc-1295", "bpc-157", "tb-500", "ghk-cu", "kpv", "mots-c", "epithalon", "selank", "semax", "sermorelin", "ghrp-2", "ghrp-6", "ll-37", "dihexa", "dsip", "kisspeptin"],
  related: ["new-drug-application"],
};
