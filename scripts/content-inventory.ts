// Independent of sitemap generation so a missing sitemap row cannot hide an orphan.
import { complexRecords } from "../src/lib/complex-records";
import { receptorTargets, receptorEdges } from "../src/lib/receptor-intelligence";
import { peptides } from "../src/lib/peptides";
import { comparisons } from "../src/lib/comparisons";
import { categoriesFor } from "../src/lib/categories";
import { news } from "../src/lib/news";
import { sharedTopics } from "../src/lib/related";
import { site } from "../src/lib/site";
import { comparatorPairs, sections } from "../src/lib/editorial";
import { loadData, loadEditorial } from "../data/catalog";

const { price_ranges } = loadData();
const editorial = loadEditorial();
// Kinds with a page per record. A draft here must answer 404.
const PATHS = { glossary: "/glossary", guides: "/guides", stacks: "/stacks", jurisdictions: "/jurisdictions" } as const;
const compounds = peptides.map(p => ({
  slug: p.slug,
  categories: categoriesFor(p).map(c => c.slug),
  eligible: peptides.filter(q => sharedTopics(p, q).length).map(q => q.slug),
}));

console.log(JSON.stringify({
  complexes: complexRecords.map(r => ({ pdb: r.pdb, target: r.target, peptide: r.peptide })),
  receptors: receptorTargets.map(t => ({ path: "/receptors/" + t.slug, compounds: receptorEdges.filter(e => e.target === t.slug).map(e => e.peptide) })),
  origin: site.url, prices: price_ranges.length > 0, compounds, pairs: comparisons.map(c => c.pair),
  comparators: comparatorPairs().map(c => ({ path: "/compare/" + c.slug, compound: c.peptide.slug })), news: news.map(n => n.slug),
  sections: sections().map(s => ({
    path: s.path, live: s.count > 0, compounds: s.compounds,
    entries: s.entries.map(e => ({ path: s.path + "/" + e.slug, compounds: e.compounds })),
  })),
  drafts: [
    ...Object.entries(PATHS).flatMap(([kind, path]) =>
      editorial[kind as keyof typeof PATHS].filter(r => r.status === "draft").map(r => path + "/" + r.slug)),
    ...editorial.comparators.filter(c => c.status === "draft").map(c => "/compare/" + c.page),
  ],
}));
