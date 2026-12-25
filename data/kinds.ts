/**
 * Editorial record kinds. Records live in src/data/<kind>/ as typed modules;
 * these parsers define both the build-time check and the TS types.
 */
import { peptides, type CitationNeeded, type Peptide, type Source } from "../src/lib/peptides";
import { reviewFields, todayIso } from "../src/lib/review";
import { researchUses } from "./reviews";
import { choice, date, list, nullable, object, recordUrl, slug, text, type Parser } from "./schema";

const source = object({ label: text, href: recordUrl });

/** The gap a marker names, or null when the value is a real source. */
export function citationGap(value: unknown): string | null {
  return typeof value === "string" ? /^\[CITATION NEEDED: ([^\]]*[^\]\s])\]$/.exec(value)?.[1] ?? null : null;
}

/** A fixed record, or a marker naming the record still to be found. */
export const citation: Parser<Source | CitationNeeded> = (value, path) => {
  if (typeof value !== "string") return source(value, path);
  if (!citationGap(value)) throw new Error(path + ": expected [CITATION NEEDED: <what to find>]");
  return value as CitationNeeded;
};

const common = {
  slug,
  /** A draft is validated and projected, but never routed or listed. */
  status: choice("draft", "published"),
  updated: nullable(date), reviewed: nullable(date),
};

// A definition, not a claim, so there is no tier field and the parser rejects one.
const glossary = object({
  ...common, term: text, aka: list(text),
  /** One line. Shown alone in lists and link previews. */
  definition: text,
  body: list(text), sources: list(source),
  /** Monographs that use the term, and related terms. */
  compounds: list(slug), related: list(slug),
});

/** One paragraph. Source is null only when the text makes no claim about the evidence. */
const passage = object({ text, source: nullable(citation) });

const guide = object({
  ...common, title: text, deck: text,
  sections: list(object({ id: slug, heading: text, paragraphs: list(passage) })),
  compounds: list(slug), glossary: list(slug),
});

// No tier field: a stack is graded from its parts (see loadEditorial).
const stack = object({
  ...common, name: text, aka: list(text), compounds: list(slug),
  /** What is not known about the combination. Every page opens with it. */
  evidenceGap: list(passage),
});

// A rule or register, not a compound's status: records.json jurisdictions own that.
const jurisdiction = object({
  ...common, region: choice("US", "UK", "EU", "AU", "CA"),
  title: text, authority: text, summary: text,
  facts: list(object({ text, source: citation })),
  compounds: list(slug),
  /** When an editor last read the cited record. */
  checked: date,
});

// Only for notices no monograph carries. The rest come from src/lib/glances.ts.
const registerEntry = object({
  ...common, kind: choice("concern", "correction", "retraction"),
  /** The original paper, never the notice. */
  affected: source, notices: list(source), text, compounds: list(slug),
});

const cited = object({ text, source: citation });

/**
 * A treatment outside the catalog, and the one comparison page that needs it.
 * No tier field: the Standard grades peptide claims, so a finding names its
 * study type in words. The peptide is always the first side.
 */
const comparator = object({
  ...common, name: text, type: choice("drug", "supplement", "procedure"), description: text,
  /** Exactly one: the peptide on the other side. */
  compounds: list(slug),
  topics: list(text),
  findings: list(object({ study: text, text, source: citation })),
  hook: list(cited), summary: list(cited),
  /** Whether any cited study tested the two directly. */
  direct: list(cited),
  mechanism: list(cited), combination: list(cited), focusA: list(cited), focusB: list(cited),
  differences: list(object({ aspect: text, a: cited, b: cited })),
  faqs: list(object({ q: text, a: list(cited) })),
});

/** One notice per paper and kind, so the slug follows from the record. */
export function noticeSlug(kind: string, affected: string) {
  return kind + "-" + new URL(affected).pathname.split("/").filter(Boolean).at(-1)!.toLowerCase();
}

export const parseEditorial = object({
  glossary: list(glossary), guides: list(guide), stacks: list(stack),
  jurisdictions: list(jurisdiction), register: list(registerEntry),
  comparators: list(comparator),
});

export type Editorial = ReturnType<typeof parseEditorial>;

/** Authoring shape: a field that accepts null may be left out. */
type Optional<T> = { [K in keyof T]-?: null extends T[K] ? K : never }[keyof T];
type Authored<T> = T extends string ? T : T extends (infer U)[] ? Authored<U>[]
  : T extends object ? { [K in Exclude<keyof T, Optional<T>>]: Authored<T[K]> } & { [K in Optional<T>]?: Authored<T[K]> }
  : T;
export type GlossaryRecord = Authored<Editorial["glossary"][number]>;
export type StackRecord = Authored<Editorial["stacks"][number]>;
export type JurisdictionRecord = Authored<Editorial["jurisdictions"][number]>;
export type RegisterRecord = Authored<Editorial["register"][number]>;
export type ComparatorRecord = Authored<Editorial["comparators"][number]>;
export type GuideRecord = Authored<Editorial["guides"][number]>;

const known = new Set(peptides.map(p => p.slug));

function checkMembers(owner: string, values: string[], allowed: Set<string>, kind: string) {
  if (new Set(values).size !== values.length) throw new Error(owner + ": repeated " + kind);
  for (const value of values) if (!allowed.has(value)) throw new Error(`${owner}: unknown ${kind} ${value}`);
}

const contraindications = list(object({
  text, basis: choice("label", "trial-exclusion", "reported-harm", "unresolved"), source: citation,
}));

export function checkContraindications(entries: Pick<Peptide, "slug" | "contraindications">[]) {
  for (const p of entries) {
    if (p.contraindications === undefined) continue;
    const owner = p.slug + ".contraindications";
    const rows = contraindications(p.contraindications, owner);
    if (!rows.length) throw new Error(owner + ": empty, use an unresolved entry with a citation marker");
    for (const [i, row] of rows.entries()) {
      if ((row.basis === "unresolved") !== (citationGap(row.source) !== null))
        throw new Error(`${owner}[${i}]: a citation marker and the unresolved basis go together`);
    }
  }
}

/** Study amounts and prices never appear on a comparator page. */
const AMOUNT = /[$€£]\s?\d|\d\s?(?:mg|mcg|µg|μg|g|mL|IU|units)\b/i;

export function sharedUses(c: Editorial["comparators"][number]) {
  return (researchUses[c.compounds[0]] ?? []).filter(use => c.topics.includes(use));
}

export function checkEditorial(data: Editorial) {
  for (const [kind, rows] of Object.entries(data)) {
    const slugs = new Set<string>();
    for (const row of rows) {
      const owner = kind + "/" + row.slug;
      if (slugs.has(row.slug)) throw new Error("duplicate " + owner);
      slugs.add(row.slug);
      reviewFields({ slug: owner, updated: row.updated ?? undefined, reviewed: row.reviewed ?? undefined });
      if (row.status === "published" && !row.reviewed) throw new Error(owner + ": published without an editorial review");
      checkMembers(owner, row.compounds, known, "compound");
    }
  }

  const terms = new Set(data.glossary.map(g => g.slug));
  const names = new Map<string, string>();
  for (const g of data.glossary) {
    const owner = "glossary/" + g.slug;
    checkMembers(owner, g.related, terms, "term");
    if (g.related.includes(g.slug)) throw new Error(owner + ": related to itself");
    if (/\n/.test(g.definition) || g.definition.split(/\s+/).length > 30)
      throw new Error(owner + ": definition must be one line, 30 words or fewer");
    // Two terms with one name would make every automatic link ambiguous.
    for (const name of [g.term, ...g.aka].map(n => n.toLowerCase())) {
      if (names.has(name)) throw new Error(`${owner}: "${name}" already names ${names.get(name)}`);
      names.set(name, g.slug);
    }
  }

  for (const g of data.guides) {
    const owner = "guide/" + g.slug;
    checkMembers(owner, g.glossary, terms, "term");
    if (!g.sections.length || g.sections.some(s => !s.paragraphs.length)) throw new Error(owner + ": empty section");
    // Section ids are the page's anchors.
    if (new Set(g.sections.map(s => s.id)).size !== g.sections.length) throw new Error(owner + ": repeated section id");
  }

  const members = new Map<string, string>();
  for (const s of data.stacks) {
    const owner = "stack/" + s.slug;
    if (s.compounds.length < 2) throw new Error(owner + ": needs at least two compounds");
    if (!s.evidenceGap.length) throw new Error(owner + ": missing evidence gap");
    const key = [...s.compounds].sort().join("+");
    if (members.has(key)) throw new Error(`${owner}: same compounds as ${members.get(key)}`);
    members.set(key, s.slug);
  }

  for (const j of data.jurisdictions) {
    const owner = "jurisdiction/" + j.slug;
    if (!j.facts.length) throw new Error(owner + ": no cited facts");
    if (j.checked > todayIso()) throw new Error(owner + ": checked in the future");
  }

  for (const r of data.register) {
    const owner = "register/" + r.slug;
    if (r.slug !== noticeSlug(r.kind, r.affected.href)) throw new Error(`${owner}: expected slug ${noticeSlug(r.kind, r.affected.href)}`);
    if (!r.notices.length) throw new Error(owner + ": no notice cited");
    if (r.notices.some(n => n.href === r.affected.href)) throw new Error(owner + ": the affected paper cannot be its own notice");
  }

  for (const c of data.comparators) {
    const owner = "comparator/" + c.slug;
    if (known.has(c.slug)) throw new Error(owner + ": already a catalog peptide");
    if (c.compounds.length !== 1) throw new Error(owner + ": needs exactly one peptide");
    if (sharedUses(c).length < 2) throw new Error(owner + ": fewer than two shared research topics");
    for (const key of ["findings", "hook", "summary", "direct", "mechanism", "combination", "focusA", "focusB", "differences"] as const)
      if (!c[key].length) throw new Error(`${owner}: missing ${key}`);
    const words = c.summary.map(s => s.text).join(" ").split(/\s+/).length;
    if (words < 40 || words > 80) throw new Error(owner + ": expected a 40–80 word summary");
    const amount = AMOUNT.exec(JSON.stringify(c));
    if (amount) throw new Error(`${owner}: states an amount or price (${amount[0]})`);
  }
  return data;
}
