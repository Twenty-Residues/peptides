import { sourceId } from "../../data/catalog";
import { glances, type Glance, type Line, type Support } from "./glances";
import { monographReferences } from "./monograph-references";
import type { Peptide } from "./peptides";
import { isIsoDate, todayIso } from "./review";

// Server and build only. Never persist positional claim or citation numbers.
export function resolveGlance(p: Peptide, g: Glance) {
  const invalid = (reason: string): never => {
    throw new Error(`${p.slug}: invalid evidence summary (${reason})`);
  };
  if (g.slug !== p.slug || p.supersededBy) invalid("wrong or superseded entry");
  if (!isIsoDate(g.reviewedWith) || g.reviewedWith !== p.reviewed || g.reviewedWith > todayIso()) {
    invalid("review date");
  }

  const refs = monographReferences(p);
  const numbers = new Map(refs.map((s, i) => [sourceId(s.href), i + 1]));
  const passages = {
    claim: p.claims.filter(c => !c.supersededBy),
    safety: p.safety ?? [],
    regulatory: p.regulatory ? [{ text: p.regulatory.detail, source: p.regulatory.source }] : [],
  };
  function citation({ from, sourceId: id, excerpt }: Support) {
    const n = numbers.get(id);
    if (!n || !excerpt.trim()) return invalid("missing citation or excerpt");
    const matches = passages[from].filter(row =>
      row.source?.href === refs[n - 1].href && row.text.includes(excerpt)
    );
    if (matches.length !== 1) invalid("missing or ambiguous " + from + " passage");
    return n;
  }
  function line(row: Line) {
    if (!row?.text.trim() || !row.support.length) return invalid("empty line");
    const citations = [...new Set(row.support.map(citation))].sort((a, b) => a - b);
    return { text: row.text, citations };
  }

  const trial = line(g.trial);
  if (g.trial.state === "registered") {
    const { registryId } = g.trial;
    if (!/^NCT\d{8}$/.test(registryId) ||
        !trial.citations.some(n => refs[n - 1].href === "https://clinicaltrials.gov/study/" + registryId)) {
      invalid("trial registration");
    }
  }
  if (g.trial.state === "reported" && !g.trial.support.some(s =>
    s.from === "claim" && passages.claim.some(c => c.kind !== "regulatory" && c.tier <= 2 &&
      c.source && sourceId(c.source.href) === s.sourceId && c.text.includes(s.excerpt))
  )) invalid("missing human result");

  const notices = (g.notices ?? []).map(notice => {
    const cited = line(notice);
    if (cited.citations.some(n => refs[n - 1].href === notice.affected)) invalid("self-referencing notice");
    return cited;
  });
  const rows = {
    human: line(g.human), trial, longTerm: line(g.longTerm),
    reproduction: line(g.reproduction), interactions: line(g.interactions),
    context: g.context && { ...line(g.context), scope: g.context.scope },
  };
  for (const notice of g.notices ?? []) {
    if (notice.kind === "retraction" && Object.values(rows).some(row =>
      row?.citations.some(n => refs[n - 1].href === notice.affected)
    )) invalid("retracted support");
  }
  return { ...rows, notices };
}

export type ResolvedGlance = ReturnType<typeof resolveGlance>;

/** Strict at build time. An unexpected mismatch at request time retains the old snapshot. */
export function checkGlances(peptides: Peptide[], records = glances) {
  const seen = new Set<string>();
  for (const g of records) {
    const p = peptides.find(p => p.slug === g.slug);
    if (!p || seen.has(g.slug)) throw new Error("Unknown or duplicate evidence summary: " + g.slug);
    seen.add(g.slug);
    resolveGlance(p, g);
  }
  for (const p of peptides) {
    if (!seen.has(p.slug)) throw new Error("Missing evidence summary: " + p.slug);
  }
}

export function glanceFor(p: Peptide) {
  const g = glances.find(g => g.slug === p.slug);
  if (!g) return null;
  try {
    return resolveGlance(p, g);
  } catch (error) {
    console.error(error);
    return null;
  }
}
