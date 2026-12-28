import { receptorSources, type ReceptorSourceId } from "./receptor-sources";
import { atlasRows, atlasSelections } from "./biological-atlas";
import { site } from "./site";

export const receptorFamilies = [
  { id: "incretin", atlas: "metabolic", name: "Incretin & glucagon receptors", detail: "Compare single, dual and triple agonist pharmacology without equating receptor count with benefit. Amylin is a separate signal outside this pilot." },
  { id: "ghrelin", atlas: "growth-axis", name: "Ghrelin receptor", detail: "Distinguish receptor assays from downstream hormone release. GHRH analogs and GH-derived fragments are not assigned to GHSR." },
  { id: "melanocortin", atlas: "melanocortin", name: "Melanocortin receptors", detail: "Compare four subtypes; MC2R (the ACTH receptor) is outside this pilot, not classified as inactive. KPV is not included as a melanocortin agonist." },
] as const;

type FamilyId = typeof receptorFamilies[number]["id"];
type Target = { slug: string; symbol: string; name: string; family: FamilyId; accession: string; native: string; signaling: string; limitation: string; source: ReceptorSourceId };
export const receptorTargets: readonly Target[] = [
  { slug: "glp1r", symbol: "GLP1R", name: "Glucagon-like peptide 1 receptor", family: "incretin", accession: "P43220", native: "GLP-1", signaling: "Activation can increase intracellular cAMP through adenylyl cyclase.", limitation: "A receptor response does not establish which downstream effects account for a clinical endpoint.", source: "glp1r" },
  { slug: "gipr", symbol: "GIPR", name: "Glucose-dependent insulinotropic polypeptide receptor", family: "incretin", accession: "P48546", native: "GIP", signaling: "GIP signaling is distinct from GLP-1 signaling, even when both receptors are engaged by one ligand.", limitation: "Clinical results for a multi-receptor ligand do not isolate GIPR's individual contribution.", source: "gipr" },
  { slug: "gcgr", symbol: "GCGR", name: "Glucagon receptor", family: "incretin", accession: "P47871", native: "Glucagon", signaling: "GCGR signaling regulates liver glucose production, including during fasting.", limitation: "A triple agonist's clinical outcomes do not establish isolated GCGR effects.", source: "gcgr" },
  { slug: "ghsr", symbol: "GHSR", name: "Growth hormone secretagogue receptor", family: "ghrelin", accession: "Q92847", native: "Acylated ghrelin", signaling: "The signaling receptor GHS-R1a can couple to Gq; activation is associated with GH release and appetite.", limitation: "The human target record is not evidence that every secretagogue has been tested at cloned human GHS-R1a. GH release is a downstream marker, not a receptor selectivity panel.", source: "ghsr" },
  { slug: "mc1r", symbol: "MC1R", name: "Melanocortin 1 receptor", family: "melanocortin", accession: "Q01726", native: "α-MSH among endogenous melanocortins", signaling: "MC1R activation in melanocytes can stimulate cAMP signaling and pigmentation.", limitation: "Pigmentation is not a measure of clinical benefit or safety for every ligand.", source: "mc1r" },
  { slug: "mc3r", symbol: "MC3R", name: "Melanocortin 3 receptor", family: "melanocortin", accession: "P41968", native: "Endogenous melanocortins including γ-MSH", signaling: "MC3R is a melanocortin-responsive GPCR with cAMP signaling.", limitation: "Experimental activity does not show that this subtype mediates a compound's clinical outcomes.", source: "mc3r" },
  { slug: "mc4r", symbol: "MC4R", name: "Melanocortin 4 receptor", family: "melanocortin", accession: "P32245", native: "Endogenous melanocortins including α-MSH", signaling: "MC4R is a melanocortin-responsive GPCR; its physiological roles include energy regulation.", limitation: "Receptor activity alone cannot explain sexual desire, weight or other clinical effects.", source: "mc4r" },
  { slug: "mc5r", symbol: "MC5R", name: "Melanocortin 5 receptor", family: "melanocortin", accession: "P33032", native: "Endogenous melanocortins including α-MSH", signaling: "MC5R responds to melanocortins and can signal through cAMP.", limitation: "A claim of subtype activity in vitro does not establish target engagement in people.", source: "mc5r" },
];

export type EvidenceKind = "assay" | "label" | "curated" | "model";
export const receptorEvidence: Record<EvidenceKind, { title: string; short: string; description: string }> = {
  assay: { title: "Functional assay", short: "Assay", description: "Experimental receptor activity in the stated system; not clinical efficacy." },
  label: { title: "Label pharmacology", short: "Label", description: "A named product's regulatory pharmacology description; not an independent comparative assay." },
  curated: { title: "Curated annotation", short: "Curated", description: "A curated ligand-target annotation, not a new direct human receptor measurement." },
  model: { title: "Model response", short: "Model", description: "A downstream response in an experimental model, not a direct human receptor assay." },
};
type Edge = { target: string; peptide: string; evidence: EvidenceKind; source: ReceptorSourceId; system: string; finding: string; limit: string };
const assay = (target: string, peptide: string, source: ReceptorSourceId, system: string, finding: string, limit: string): Edge =>
  ({ target, peptide, source, evidence: "assay", system, finding, limit });
const label = (target: string, peptide: string, source: ReceptorSourceId, finding: string, limit: string): Edge =>
  ({ target, peptide, source, evidence: "label", system: "Product label, clinical pharmacology section", finding, limit });
const triple = (target: string) => assay(target, "retatrutide", "retatrutide", "Discovery pharmacology; receptor activity in experimental systems", "The development study identifies retatrutide (LY3437943) as an agonist at GLP-1, GIP and glucagon receptors.", "The study of a triple agonist does not establish the isolated clinical contribution of this receptor.");
const mt2 = (target: string) => assay(target, "melanotan-ii", "mt2panel", "Human receptor subtypes in cell-based binding and cAMP assays", "Melanotan II (MT-II) was the agonist reference in the panel containing this receptor.", "Cell-based response is not a clinical selectivity estimate or evidence for safe use.");
const brem = (target: string, relevant: boolean) => label(target, "bremelanotide", "bremelanotide",
  relevant ? "The label lists activity at this subtype and identifies MC1R and MC4R as the most relevant at therapeutic exposure." : "The label includes this subtype in its reported potency order, below MC1R and MC4R.",
  relevant ? "The mechanism responsible for improvement in HSDD remains unknown." : "The label does not establish a therapeutically relevant role for this subtype.");
export const receptorEdges: readonly Edge[] = [
  label("glp1r", "semaglutide", "semaglutide", "The label describes selective binding and activation of GLP-1R.", "This does not constitute a complete off-target panel."),
  label("glp1r", "liraglutide", "liraglutide", "The label describes GLP-1R binding and activation.", "Do not infer equal clinical outcomes across GLP-1 agonists."),
  assay("glp1r", "tirzepatide", "tirzepatide", "Receptor signaling experiments, including cAMP and β-arrestin recruitment", "Tirzepatide favored cAMP signaling over β-arrestin recruitment relative to GLP-1 in the reported assay.", "Signaling bias depends on the experimental system and does not isolate clinical benefit."),
  assay("gipr", "tirzepatide", "tirzepatide", "Receptor signaling experiments", "The study found tirzepatide signaling at GIPR resembling that of native GIP.", "This does not measure an isolated clinical GIPR effect."),
  ...["glp1r", "gipr", "gcgr"].map(triple),
  assay("ghsr", "ghrp-6", "ghrp6", "Receptor–Gq complex structures and functional experiments", "The study located GHRP-6 in the receptor's orthosteric pocket and assessed activation.", "An engineered complex and functional assay do not establish clinical benefits."),
  { target: "ghsr", peptide: "ghrp-2", source: "ghrp2", evidence: "curated", system: "IUPHAR/BPS ligand annotation", finding: "Pralmorelin (GHRP-2) is annotated as an activator of the ghrelin receptor.", limit: "This mapping is curated rather than a directly extracted receptor assay; no human potency value is assigned." },
  { target: "ghsr", peptide: "ipamorelin", source: "ipamorelin", evidence: "model", system: "Primary rat pituitary cells and animal endocrine studies", finding: "Ipamorelin stimulated GH release in rat pituitary cells; animal studies also examined its endocrine responses.", limit: "Selective GH release in those experiments does not establish human receptor-subtype or off-target selectivity." },
  { target: "ghsr", peptide: "hexarelin", source: "hexarelin", evidence: "model", system: "Mouse pancreatic islet delta-cell calcium observations", finding: "Hexarelin increased calcium in identified mouse islet delta cells in the experimental model.", limit: "This downstream mouse-cell observation is not a direct measurement of cloned human GHS-R1a activity." },
  label("mc1r", "afamelanotide", "afamelanotide", "The product label identifies afamelanotide as an MC1R agonist.", "This label does not establish a complete receptor-selectivity panel."),
  brem("mc1r", true), brem("mc4r", true), brem("mc3r", false), brem("mc5r", false),
  assay("mc1r", "melanotan-ii", "mt2mc1", "Cloned human MC1R; binding and cAMP assays", "MT-II was evaluated in binding and cAMP stimulation experiments at human MC1R.", "These assays do not establish clinical outcomes or safety."),
  ...["mc3r", "mc4r", "mc5r"].map(mt2),
];

export function receptorRows(targets: readonly Target[] = receptorTargets, edges: readonly Edge[] = receptorEdges) {
  const atlas = new Map(atlasRows().map(row => [row.slug, row]));
  const seenTarget = new Set<string>(), seenAccession = new Set<string>(), seenEdge = new Set<string>();
  const rows = targets.map(t => {
    const source = receptorSources[t.source];
    const family = receptorFamilies.find(f => f.id === t.family);
    if (!family || !source || source.kind !== "identity" || !source.href.endsWith(`/${t.accession}/entry`) ||
        t.slug !== t.symbol.toLowerCase() || seenTarget.has(t.slug) || seenAccession.has(t.accession)) throw new Error(`Invalid receptor identity: ${t.slug}`);
    seenTarget.add(t.slug); seenAccession.add(t.accession);
    const ligands = edges.filter(e => e.target === t.slug).map(e => {
      const context = atlas.get(e.peptide);
      const ref = receptorSources[e.source];
      const id = `${e.target}-${e.peptide}`;
      if (seenEdge.has(id) || !context || context.family !== family.atlas || context.relation !== "Receptor agonism" ||
          !ref || ref.kind !== e.evidence || !receptorEvidence[e.evidence] || !e.system.trim() || !e.finding.trim() || !e.limit.trim()) {
        throw new Error(`Invalid receptor relationship: ${id}`);
      }
      seenEdge.add(id);
      return { ...e, id, name: context.name, source_record: ref, context_claim_id: context.claim_id,
        context_claim_url: context.claim_url, context_claim_revision: context.claim_revision, context_claim_text: context.claim_text,
        atlas_url: context.atlas_url, monograph_url: context.page, url: `${site.url}/receptors/${t.slug}#${e.peptide}` };
    });
    if (!ligands.length) throw new Error(`Empty receptor dossier: ${t.slug}`);
    return { ...t, identity: source, organism: "Homo sapiens", url: `${site.url}/receptors/${t.slug}`, ligands };
  });
  if (seenEdge.size !== edges.length) throw new Error("Orphaned receptor relationship");
  for (const f of receptorFamilies) if (!rows.some(r => r.family === f.id)) throw new Error(`Empty receptor family: ${f.id}`);
  return rows;
}

export function receptorLinksFor(peptide: string) {
  const atlasEntry = atlasSelections.find(r => r.slug === peptide);
  if (!atlasEntry || atlasEntry.relation !== "Receptor agonism") return [];
  return receptorTargets.filter(t => receptorEdges.some(e => e.target === t.slug && e.peptide === peptide))
    .map(t => ({ slug: t.slug, symbol: t.symbol }));
}
