import { peptides, type Peptide } from "./peptides";
import { categoriesFor } from "./categories";
import { researchUses } from "../../data/reviews";

// Narrow categories also have structural neighbors. These groupings describe
// the molecules in the monographs, without implying common clinical effects.
const families = [
  { label: "Thymosin β4 and its fragment", members: ["tb-500", "thymosin-beta-4"] },
  { label: "Proopiomelanocortin fragments and analogs", members: ["kpv", "semax", "afamelanotide"] },
  { label: "α-MSH derivatives", members: ["afamelanotide", "melanotan-ii", "bremelanotide", "kpv"] },
  { label: "Short peptides · 3–4 residues", members: ["epithalon", "ghk-cu", "kpv"] },
  { label: "Immune peptide analogs and fragments", members: ["selank", "thymosin-alpha-1"] },
  { label: "Immune signaling", members: ["thymosin-alpha-1", "ll-37", "kpv"] },
  { label: "Inflammation research", members: ["dihexa", "ll-37", "kpv"] },
];

export function sharedTopics(p: Peptide, q: Peptide) {
  if (p.slug === q.slug) return [];
  const uses = (researchUses[p.slug] ?? []).filter(use => researchUses[q.slug]?.includes(use));
  const mine = categoriesFor(p);
  const categories = categoriesFor(q).filter(c => mine.includes(c));
  const targets = ["GHRH", "GLP-1", "GIP", "secretagogue", "angiogenesis", "gut"]
    .filter(t => p.tags.includes(t) && q.tags.includes(t));
  const groups = families.filter(f => f.members.includes(p.slug) && f.members.includes(q.slug));
  return [
    ...(p.class === q.class ? [{ label: p.class, weight: 8 }] : []),
    ...targets.map(label => ({ label, weight: 4 })),
    ...uses.map(label => ({ label, weight: 3 })),
    ...categories.map(c => ({ label: c.label, weight: c.slug === "gh-axis" &&
      (p.tags.includes("GH-fragment") || q.tags.includes("GH-fragment")) ? 1 : 4 })),
    ...groups.map(f => ({ label: f.label, weight: 2 })),
  ];
}

export function relatedPeptides(p: Peptide, limit = 3): Peptide[] {
  return peptides
    .map(q => ({ q, score: sharedTopics(p, q).reduce((sum, topic) => sum + topic.weight, 0) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.q.slug.localeCompare(b.q.slug))
    .slice(0, limit)
    .map(x => x.q);
}
