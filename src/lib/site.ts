export const site = {
  name: "Peptides.info",
  org: "Twenty Residues",
  url: "https://peptides.info",
  repo: "https://github.com/Twenty-Residues/peptides",
  tagline: "Peptides, straight.",
  description:
    "An independent peptide reference: every claim tiered by how well it's proven and cited to a fixed record. No ads, no sponsored placements, no referral fees.",
};


export type NavItem = { href: string; label: string };

const compare = { href: "/compare", label: "Compare" };
const atlas = { href: "/atlas", label: "Biological atlas" };

export const nav: readonly NavItem[] = [
  { href: "/peptides", label: "Catalog" },
  compare,
  atlas,
];

/** Primary header navigation. */
export function primaryNav(): readonly NavItem[] {
  return nav;
}

/**
 * Directory links also supply page entries for search. The footer ships to the
 * browser, so editorial sections are listed by hand. A test keeps the list
 * equal to the sections that have published records.
 */
export const footerNav: readonly NavItem[] = [
  { href: "/news", label: "News" },
  { href: "/map", label: "Therapy map" },
  atlas,
  { href: "/receptors", label: "Receptor intelligence" },
  { href: "/structures", label: "Structural pharmacology" },
  { href: "/identifiers", label: "Molecular identifiers" },
  { href: "/sequences", label: "Sequence reference" },
  { href: "/research-network", label: "Research evidence network" },
  compare,
  { href: "/stacks", label: "Stacks" },
  { href: "/guides", label: "Guides" },
  { href: "/glossary", label: "Glossary" },
  { href: "/regulatory", label: "Regulatory status" },
  { href: "/jurisdictions", label: "Jurisdictions" },
  { href: "/retractions", label: "Retractions" },
  { href: "/data", label: "Open data" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms of use" },
];

export const editorial = {
  writtenBy: "Twenty Residues editorial",
  reviewedBy: "Pending named medical review",
  reviewStatus: "pending",
  contact: "corrections@peptides.info",
  questions: "questions@peptides.info",
} as const;
