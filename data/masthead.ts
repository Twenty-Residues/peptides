import { site } from "../src/lib/site";
import { isIsoDate, todayIso } from "../src/lib/review";

export type MastheadPerson = {
  name: string;
  role: string;
  /** Financial or professional ties to any peptide business. Write "None declared" if there are none. */
  interests: string;
};

/**
 * Who runs the site and who pays for it. Only the site owner can supply these
 * facts. Until they do, the page says the record is missing. Never infer them
 * from commits, domains or past copy.
 */
export type Masthead = {
  operator: string;
  people: readonly MastheadPerson[];
  funding: {
    /** Who pays the running costs, in a sentence. Null until the owner states it. */
    paidBy: string | null;
    /** The operator's and owners' interests in any peptide business. */
    interests: string | null;
    /** The day the owner confirmed both. */
    confirmed: string | null;
  };
};

export const masthead: Masthead = {
  operator: site.org,
  people: [],
  // Stated by the site owner on 2026-12-25.
  funding: {
    paidBy: "The site is run pro bono and is free to read.",
    interests: "None.",
    confirmed: "2026-12-25",
  },
};

export function checkMasthead(m: Masthead = masthead, today = todayIso()) {
  for (const p of m.people) {
    if (![p.name, p.role, p.interests].every(v => v.trim()))
      throw new Error(`masthead "${p.name}": name, role and interests are all required`);
  }
  const { paidBy, interests, confirmed } = m.funding;
  const stated = [paidBy, interests, confirmed].filter(v => v?.trim()).length;
  if (stated !== 0 && stated !== 3)
    throw new Error("funding: paidBy, interests and confirmed must be stated together");
  if (confirmed && (!isIsoDate(confirmed) || confirmed > today))
    throw new Error("funding: confirmed must be a real date, not in the future");
}
