import type { JurisdictionRecord } from "../../../data/kinds";

const sources = {
  uk2: {
    label: "Human Medicines Regulations 2012, regulation 2",
    href: "https://www.legislation.gov.uk/uksi/2012/1916/regulation/2",
  },
  uk46: {
    label: "Human Medicines Regulations 2012, regulation 46",
    href: "https://www.legislation.gov.uk/uksi/2012/1916/regulation/46",
  },
  uk167: {
    label: "Human Medicines Regulations 2012, regulation 167",
    href: "https://www.legislation.gov.uk/uksi/2012/1916/regulation/167",
  },
  uk214: {
    label: "Human Medicines Regulations 2012, regulation 214",
    href: "https://www.legislation.gov.uk/uksi/2012/1916/regulation/214",
  },
  mhra: {
    label: "MHRA – GLP-1 medicines: what you need to know",
    href: "https://www.gov.uk/government/publications/glp-1-medicines-for-weight-loss-and-diabetes-what-you-need-to-know/glp-1-medicines-for-weight-loss-and-diabetes-what-you-need-to-know",
  },
};

export const uk: JurisdictionRecord = {
  slug: "uk",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  region: "UK",
  title: "UK medicines law",
  authority: "Medicines and Healthcare products Regulatory Agency",
  summary: "A medicine needs an authorization before anyone sells or supplies it in the UK. How a product is presented can make it a medicine.",
  facts: [
    {
      text: "A product is a medicine if it is presented as preventing or treating disease. It is also a medicine if it may be given to people to change how the body works through a pharmacological, immunological or metabolic action.",
      source: sources.uk2,
    },
    {
      text: "A person may not sell, supply or offer an unauthorized medicine. The rule has listed exceptions.",
      source: sources.uk46,
    },
    {
      text: "Possessing an unauthorized medicine is barred when the person knows, or has reason to believe, it is meant for supply to someone else.",
      source: sources.uk46,
    },
    {
      text: "One exception covers “specials”. A prescriber orders the product to meet the special needs of a patient under their direct care. The order must be unsolicited, and the product may not be advertised.",
      source: sources.uk167,
    },
    {
      text: "A prescription-only medicine may be supplied only on a prescription from an appropriate practitioner.",
      source: sources.uk214,
    },
    {
      text: "All licensed GLP-1 medicines are prescription-only. The regulator says GLP-1 products supplied as a powder in vials to be mixed with a liquid are not authorized.",
      source: sources.mhra,
    },
  ],
  compounds: ["semaglutide", "tirzepatide", "liraglutide"],
  checked: "2026-12-25",
};
