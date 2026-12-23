// One set of parsers defines both the runtime JSON boundary and its TS types.
import { isIsoDate } from "../src/lib/review";

export type Parser<T> = (value: unknown, path: string) => T;
type Shape = Record<string, Parser<unknown>>;
type Parsed<S extends Shape> = { [K in keyof S]: ReturnType<S[K]> };

function field<T>(kind: string, valid: (v: T) => boolean): Parser<T> {
  return (v, path) => {
    if (!valid(v as T)) throw new Error(`${path}: expected ${kind}`);
    return v as T;
  };
}

export function object<S extends Shape>(shape: S): Parser<Parsed<S>> {
  return (value, path) => {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new Error(`${path}: expected object`);
    for (const key of Object.keys(value)) {
      if (!Object.hasOwn(shape, key)) throw new Error(`${path}.${key}: unknown field`);
    }
    return Object.fromEntries(Object.entries(shape).map(([key, parse]) =>
      [key, parse((value as Record<string, unknown>)[key], path + "." + key)]
    )) as Parsed<S>;
  };
}

export function list<T>(parse: Parser<T>): Parser<T[]> {
  return (value, path) => {
    if (!Array.isArray(value)) throw new Error(path + ": expected array");
    return value.map((v, i) => parse(v, path + "[" + i + "]"));
  };
}

export function nullable<T>(parse: Parser<T>): Parser<T | null> {
  return (v, path) => v == null ? null : parse(v, path);
}

export function choice<const T extends string[]>(...values: T) {
  return field<T[number]>(values.join("|"), v => values.includes(v));
}

export const text = field<string>("nonblank text", v => typeof v === "string" && !!v.trim());
const id = field<string>("identifier", v => typeof v === "string" && /^[\w.:-]+$/.test(v));
export const slug = field<string>("slug", v => typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v));
export const date = field<string>("ISO calendar date", isIsoDate);
const bool = field<boolean>("boolean", v => typeof v === "boolean");
const positive = field<number>("positive number", v => Number.isFinite(v) && v > 0);
const integer = field<number>("positive integer", v => Number.isSafeInteger(v) && v > 0);

export const recordUrl = field<string>("fixed HTTPS record", v =>
  typeof v === "string" && v.startsWith("https://") && URL.canParse(v) &&
  !/([?&]term=|\/search\b)/i.test(v));

const reviewFields = {
  updated_at: nullable(date), reviewed_at: nullable(date),
  medically_reviewed_at: nullable(date), reviewer: nullable(text),
};

const differentiators = object({
  mechanism_divergence: text, dose_divergence: text,
  overlap_score: field<number>("0–100", v => Number.isFinite(v) && v >= 0 && v <= 100),
  evidence_delta: text, half_life_delta: text,
  stacking_notes: text, choose_a_if: text, choose_b_if: text,
});

export const parseData = object({
  compounds: list(object({
    id, slug, name: text, aliases: list(text), class: text,
    mechanism_summary: nullable(text), half_life: nullable(text),
    molecular_weight: nullable(positive), cas: nullable(text), pubchem_id: nullable(integer),
    ruo_only: nullable(bool), regulatory_state: nullable(text),
    ...reviewFields,
  })),
  sources: list(object({
    id, kind: nullable(choice("label", "rct", "meta_analysis", "animal", "in_vitro", "registry", "monograph", "price_list")),
    title: nullable(text), authors: nullable(text), journal: nullable(text),
    year: nullable(integer), url: recordUrl, doi: nullable(text), retrieved_at: nullable(date),
  })),
  dose_rows: list(object({
    id, compound_id: id, route: text, dose_low: positive, dose_high: positive, unit: text,
    basis: choice("per_day", "per_week", "per_kg", "single", "cycle", "concentration"),
    study: nullable(text), tier: nullable(field<1 | 2 | 3>("tier 1–3", v => [1, 2, 3].includes(v))),
    second_source_id: nullable(id), model: nullable(choice("animal", "in_vitro")),
    frequency: nullable(text), duration: nullable(text), population: text, source_id: id,
    confidence: choice("unverified", "single_source", "corroborated", "contested"),
    verified_at: nullable(date),
    // What the record establishes and the nearest wrong conclusion (docs/copy/dose-notes.md).
    shows: nullable(text), not_shown: nullable(text),
  })),
  reconstitution: list(object({
    id, compound_id: id, vial_mg: positive, diluent: text, diluent_ml: positive,
    formulation: text, resulting_mg_per_ml: positive, notes: nullable(text), source_id: id,
  })),
  // General list-price ranges for catalog peptides and custom synthesis.
  // Never per compound, never a seller's offer for a product on this site.
  price_ranges: list(object({
    id, category: choice("catalog", "custom"), item: text,
    basis: choice("per_mg", "per_residue", "per_peptide"),
    low: positive, high: positive,
    currency: field<string>("currency code", v => typeof v === "string" && /^[A-Z]{3}$/.test(v)),
    purity: nullable(text), scale: nullable(text), length: nullable(text),
    note: nullable(text), source_id: id, observed_at: date,
  })),
  comparisons: list(object({
    id, slug, compound_a: id, compound_b: id, compound_c: nullable(id), compound_d: nullable(id),
    differentiators, authored_by: text, ...reviewFields,
  })),
  jurisdictions: list(object({
    id, region: choice("US", "UK", "EU", "AU", "CA"), compound_id: id,
    status: choice("unscheduled", "prescription", "ruo_only", "banned", "unknown"),
    citation_url: recordUrl, checked_at: date, detail: nullable(text),
  })),
});

export type Data = ReturnType<typeof parseData>;
