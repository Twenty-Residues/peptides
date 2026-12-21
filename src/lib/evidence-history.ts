import { sourceId } from "../../data/sources";
import { glances } from "./glances";
import { monographReferences } from "./monograph-references";
import type { Peptide } from "./peptides";
import { resolveGlance } from "./resolve-glance";
import { isIsoDate, todayIso } from "./review";

type RecordLink = {
  id: `ref-${string}`;
  label: string;
  notice?: { kind: "concern" | "retraction" | "correction"; affected: string };
  replacedBy?: `ref-${string}`;
};

type Selection = {
  id: string;
  kind: "Publication notices" | "Superseded claim" | "Editorial correction" |
    "Claim removed" | "Registry review" | "Trial findings";
  title: string;
  summary: string;
  records: [RecordLink, ...RecordLink[]];
  correction?: { target: string; excluded: string; reason: string };
};

// One selected change per pilot. Keep the full archive and its dates on the monograph.
export const selections: Record<string, Selection> = {
  "dihexa": {
    id: "journal-notices", kind: "Publication notices",
    title: "Two papers have different notices",
    summary: "The editors separated the notice of concern from the retraction and identified the independent mouse study.",
    records: [
      { id: "ref-b522660eb6a7a711d815", label: "Notice of concern",
        notice: { kind: "concern", affected: "https://pubmed.ncbi.nlm.nih.gov/23055539/" } },
      { id: "ref-f5e550170fc8b6c88ef3", label: "Retraction",
        notice: { kind: "retraction", affected: "https://pubmed.ncbi.nlm.nih.gov/25187433/" } },
      { id: "ref-5c539cd5d2d51d2e1e96", label: "Mouse study" },
    ],
  },
  "thymosin-alpha-1": {
    id: "tests-analysis", kind: "Superseded claim",
    title: "A larger trial changed the survival assessment",
    summary: "The editors marked the earlier ETASS claim as superseded and added the corrected TESTS analysis.",
    records: [
      { id: "ref-e9a664d33e8228ec756d", label: "Earlier study", replacedBy: "ref-10aab6dc879ef4f8c37a" },
      { id: "ref-10aab6dc879ef4f8c37a", label: "TESTS" },
      { id: "ref-598c2f5ef88bd81b7836", label: "BMJ correction",
        notice: { kind: "correction", affected: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/" } },
    ],
  },
  "ll-37": {
    id: "trial-attribution", kind: "Editorial correction",
    title: "A trial tested a different intervention",
    summary: "The December 15 entry attributed the ILP100-Topical study to LL-37. The editors withdrew that attribution on December 20.",
    records: [
      { id: "ref-ec141401c6d6a852341c", label: "Venous ulcer trial" },
    ],
    correction: { target: "december-review", excluded: "NCT05608187", reason: "Different intervention" },
  },
  "aod-9604": {
    id: "weight-claim", kind: "Claim removed",
    title: "A safety report cannot settle weight loss",
    summary: "The editors removed a conclusion about weight loss in people and added the oral safety report and FDA assessment.",
    records: [
      { id: "ref-b92281abeccd791a8d04", label: "Safety report" },
      { id: "ref-fe3cc06e01935f8d8fcb", label: "Rat study" },
      { id: "ref-6b2b6b7f5b303448d763", label: "FDA assessment" },
    ],
  },
  "mots-c": {
    id: "mots-met", kind: "Registry review",
    title: "The review separated two kinds of human research",
    summary: "The editors distinguished measurements of naturally occurring MOTS-c from a trial of injected MOTS-c.",
    records: [
      { id: "ref-c3674428b64751ea90e2", label: "MOTS-MET registry" },
      { id: "ref-ce6690192523fa103538", label: "Exercise study" },
    ],
  },
  "retatrutide": {
    id: "triumph-outcomes", kind: "Trial findings",
    title: "Two trials addressed different outcomes",
    summary: "The editors added the TRIUMPH-4 knee osteoarthritis results and the TRIUMPH-2 sleep apnea results.",
    records: [
      { id: "ref-a5b97e5b2e6b0b3c9109", label: "TRIUMPH-4" },
      { id: "ref-d62e797687c5c245bdcc", label: "TRIUMPH-2" },
    ],
  },
};

export function resolveHistory(p: Peptide, event = selections[p.slug]) {
  if (!event) return null;
  function invalid(reason: string): never {
    throw new Error(`${p.slug}: invalid evidence history (${reason})`);
  }

  const notes = p.changelog ?? [];
  const ids = notes.flatMap(n => n.id ? [n.id] : []);
  if (ids.length !== new Set(ids).size) invalid("duplicate note ID");
  const entry = notes.find(n => n.id === event.id);
  if (!entry || !entry.note.trim() || !event.title.trim() || !event.summary.trim()) {
    return invalid("missing change");
  }
  const today = todayIso();
  if (notes.some(n => !isIsoDate(n.date) || n.date > today || !p.updated || n.date > p.updated)) {
    invalid("archive date");
  }

  const g = glances.find(record => record.slug === p.slug);
  if (!g) return invalid("missing evidence summary");
  const current = resolveGlance(p, g);
  const refs = monographReferences(p);
  const keys = refs.map(r => sourceId(r.href));
  const notices = g.notices ?? [];
  const lines = event.kind === "Publication notices"
    ? current.notices : [...current.notices, current.trial];
  const cited = new Set(lines.flatMap(line => line.citations));
  if (!cited.size || event.records.filter(r => r.notice).length !== notices.length) {
    invalid("missing evidence or notice");
  }
  const links = event.records.map(({ id, label, notice, replacedBy }) => {
    const index = keys.indexOf(id);
    if (index < 0 || keys.lastIndexOf(id) !== index || !label.trim()) invalid("unknown source");
    const href = refs[index].href;
    if (notice && !notices.some(n => n.kind === notice.kind && n.affected === notice.affected &&
      n.support.some(s => s.sourceId === id))) invalid("notice mismatch");
    if (replacedBy) {
      const replacement = p.claims.find(c => c.source?.href === href)?.supersededBy;
      if (!replacement || sourceId(replacement.href) !== replacedBy ||
          !cited.has(keys.indexOf(replacedBy) + 1) || cited.has(index + 1)) invalid("replacement mismatch");
    }
    return { label, number: index + 1 };
  });
  const linked = new Set(links.map(l => l.number));
  if (linked.size !== links.length || [...cited].some(n => !linked.has(n))) invalid("citation mismatch");
  if (event.kind === "Superseded claim" && !event.records.some(r => r.replacedBy)) invalid("missing replacement");
  if (event.kind === "Registry review" && g.trial.state !== "registered") invalid("registry status");

  const correction = event.correction;
  if ((event.kind === "Editorial correction") !== Boolean(correction)) invalid("correction details");
  if (correction) {
    const prior = notes.find(n => n.id === correction.target);
    if (!prior || notes.indexOf(prior) >= notes.indexOf(entry) || prior.date > entry.date) invalid("correction target");
    if (!/^NCT\d{8}$/.test(correction.excluded) || !entry.note.includes(correction.excluded) ||
        !correction.reason.trim() || refs.some(r => r.href.includes(correction.excluded))) invalid("excluded study");
  }
  return {
    date: entry.date, kind: event.kind, title: event.title, summary: event.summary,
    current: lines.map(line => line.text).join(" "), links, correction: correction ?? null,
  };
}

export function checkHistory(peptides: Peptide[]) {
  for (const slug of Object.keys(selections)) {
    const p = peptides.find(p => p.slug === slug);
    if (!p) throw new Error("Missing history entry: " + slug);
    resolveHistory(p);
  }
}

export function historyFor(p: Peptide) {
  try {
    return resolveHistory(p);
  } catch (error) {
    console.error(error);
    return null;
  }
}
