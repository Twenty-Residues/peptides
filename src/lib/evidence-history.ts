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

type Dimension = "human" | "trial" | "longTerm" | "reproduction" | "interactions";

type Selection = {
  id: string;
  kind: "Publication notices" | "Superseded claim" | "Editorial correction" |
    "Claim removed" | "Registry review" | "Trial findings" | "Label review" |
    "Study design" | "Safety review" | "Source correction" | "Evidence scope";
  fields?: [Dimension, ...Dimension[]];
  title: string;
  summary: string;
  records: [RecordLink, ...RecordLink[]];
  correction?: { target: string; excluded: string; reason: string };
};

// One selected change per monograph. Keep the full archive and its dates on the monograph.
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
  "semaglutide": {
    id: "formulation-guidance", kind: "Label review", fields: ["reproduction"],
    title: "Pregnancy guidance depends on the indication",
    summary: "The editors separated the pregnancy and breastfeeding information for oral and injectable semaglutide.",
    records: [
      { id: "ref-2be97cdf3c37c3d2f7b7", label: "Wegovy label" },
    ],
  },
  "tirzepatide": {
    id: "oral-contraception", kind: "Label review", fields: ["reproduction"],
    title: "Oral contraceptives can be less effective",
    summary: "The editors added precautions for oral contraception and described the limits of pregnancy data.",
    records: [
      { id: "ref-a4836867c35f23cbba7a", label: "Zepbound label" },
    ],
  },
  "tesamorelin": {
    id: "egrifta-pregnancy", kind: "Label review", fields: ["reproduction"],
    title: "The label guidance refers to Egrifta WR",
    summary: "The editors separated WR from SV and clarified the pregnancy contraindication and breastfeeding guidance.",
    records: [
      { id: "ref-8a5393e89b18ffc000c0", label: "Egrifta WR label" },
    ],
  },
  "cjc-1295": {
    id: "dac-trials", kind: "Study design", fields: ["human", "interactions"],
    title: "The trials studied CJC-1295 with DAC",
    summary: "The editors distinguished the duration of hormone changes from the length of follow-up and clarified which peptides the trials tested.",
    records: [
      { id: "ref-f3d82da9d21d99858fb7", label: "DAC trials" },
    ],
  },
  "ipamorelin": {
    id: "postoperative-safety", kind: "Safety review", fields: ["longTerm"],
    title: "Trial counts and safety reports answer different questions",
    summary: "The editors separated overall event rates in the postoperative trial from serious events reported by FDA.",
    records: [
      { id: "ref-20d71182347f4fdf59c0", label: "Postoperative trial" },
      { id: "ref-6b2b6b7f5b303448d763", label: "FDA safety review" },
    ],
  },
  "bpc-157": {
    id: "hamstring-registry", kind: "Registry review", fields: ["trial", "interactions"],
    title: "The knee report and hamstring trial are separate",
    summary: "The editors added the hamstring trial registration and identified participants who received a second peptide in the knee study.",
    records: [
      { id: "ref-eb96d56fd18612e5b233", label: "Hamstring registry" },
      { id: "ref-86992107b9d4965f6f0f", label: "Knee study" },
    ],
  },
  "tb-500": {
    id: "fragment-evidence", kind: "Source correction", fields: ["trial"],
    title: "The review distinguished TB-500 from its breakdown products",
    summary: "The editors removed two unrelated citations and separated the acetylated fragment from its metabolites and the full protein.",
    records: [
      { id: "ref-bc7eb9df405bee817ada", label: "Fragment study" },
      { id: "ref-467801a98e18399b0aec", label: "Cardiovascular registry" },
      { id: "ref-6b2b6b7f5b303448d763", label: "FDA review" },
    ],
  },
  "ghk-cu": {
    id: "skin-density", kind: "Claim removed", fields: ["trial"],
    title: "The cited registry did not identify GHK-Cu",
    summary: "The editors removed a skin density claim and separated patient satisfaction from measured skin changes after laser resurfacing.",
    records: [
      { id: "ref-3832076dde214849fb08", label: "Laser resurfacing study" },
    ],
  },
  "kpv": {
    id: "product-identity", kind: "Evidence scope", fields: ["trial"],
    title: "The human trial tested a different peptide",
    summary: "The editors replaced a broad statement about human research with findings specific to KPV and distinguished it from K(D)PT.",
    records: [
      { id: "ref-6b2b6b7f5b303448d763", label: "FDA review" },
      { id: "ref-5d1823128895f7f94e56", label: "Colitis trial" },
    ],
  },
  "epithalon": {
    id: "extract-follow-up", kind: "Evidence scope", fields: ["longTerm"],
    title: "The long follow-up involved a different preparation",
    summary: "The editors separated studies of synthetic Epithalon from follow-up of people who received a pineal extract.",
    records: [
      { id: "ref-14ba4629a44a2fa473c2", label: "Epithalamin follow-up" },
    ],
  },
  "selank": {
    id: "nasal-product", kind: "Source correction", fields: ["interactions"],
    title: "The instructions apply to nasal drops in Russia",
    summary: "The editors corrected the prescription status using Russian nasal drop instructions and qualified claims about interactions.",
    records: [
      { id: "ref-1b3e5673566769b1ce1f", label: "Nasal drop instructions" },
      { id: "ref-4f4bfb300f0996b8499e", label: "Animal study" },
    ],
  },
  "semax": {
    id: "nasal-restrictions", kind: "Safety review", fields: ["reproduction"],
    title: "The restrictions apply to Semax 1% nasal drops",
    summary: "The editors replaced a broad safety statement with restrictions from the instructions for Semax nasal drops.",
    records: [
      { id: "ref-2f523201c7914a9eb8c3", label: "Semax 1% instructions" },
    ],
  },
  "bremelanotide": {
    id: "reconnect-endpoints", kind: "Trial findings", fields: ["human", "trial"],
    title: "The trials measured desire, distress and sexual events separately",
    summary: "The editors clarified who took part in RECONNECT and distinguished changes in symptoms from the number of satisfying sexual events.",
    records: [
      { id: "ref-d47e61d33dfe11875176", label: "Vyleesi label" },
      { id: "ref-85ee7d0a0cbadf76b16b", label: "RECONNECT trials" },
    ],
  },
  "melanotan-ii": {
    id: "case-reports", kind: "Safety review", fields: ["longTerm"],
    title: "A case report cannot establish the cause of melanoma",
    summary: "The editors linked serious events to individual case reports and distinguished those reports from studies of pigmentation and erectile function.",
    records: [
      { id: "ref-ca27a2917769b7c2fc7f", label: "Melanoma case report" },
    ],
  },
  "liraglutide": {
    id: "product-labels", kind: "Label review", fields: ["reproduction"],
    title: "Two products have different pregnancy guidance",
    summary: "The editors separated the indications and pregnancy information for Saxenda and Victoza.",
    records: [
      { id: "ref-20991e4b2c8840195769", label: "Victoza label" },
      { id: "ref-8e1ca6b9b83396c7fd04", label: "Saxenda label" },
    ],
  },
  "cagrilintide": {
    id: "phase-two-safety", kind: "Safety review", fields: ["longTerm"],
    title: "Monitoring continued after treatment ended",
    summary: "The editors distinguished phase 2 safety counts and withdrawals from results for combination treatment.",
    records: [
      { id: "ref-841c854f8c41c77773ba", label: "Phase 2 study" },
      { id: "ref-8afc8df4be1985e2bd55", label: "Trial registry" },
    ],
  },
  "sermorelin": {
    id: "adult-study", kind: "Study design", fields: ["trial"],
    title: "The adult study lacked a control group",
    summary: "The editors corrected the Geref withdrawal timeline and added a study of growth hormone-releasing hormone in older men.",
    records: [
      { id: "ref-85fb596afb21f791826d", label: "FDA withdrawal record" },
      { id: "ref-2cdba23b0d57b7b352f3", label: "Adult study" },
    ],
  },
  "ghrp-2": {
    id: "pediatric-follow-up", kind: "Safety review", fields: ["longTerm"],
    title: "The review separated follow-up in children from safety reports",
    summary: "The editors added two pediatric follow-up studies and described FDA safety reports involving a different population.",
    records: [
      { id: "ref-6b2b6b7f5b303448d763", label: "FDA safety review" },
      { id: "ref-1968e160873007e969a4", label: "Pediatric study" },
    ],
  },
  "ghrp-6": {
    id: "glucose-signal", kind: "Safety review", fields: ["longTerm"],
    title: "The review added a possible effect on blood glucose",
    summary: "The editors separated overnight hormone measurements from longer-term metabolic questions and added the FDA safety signal.",
    records: [
      { id: "ref-3abecc41751c22a1afde", label: "Overnight study" },
      { id: "ref-6b2b6b7f5b303448d763", label: "FDA safety review" },
    ],
  },
  "hexarelin": {
    id: "cardiac-research", kind: "Source correction", fields: ["human", "trial"],
    title: "Researchers also studied cardiac function in people",
    summary: "The editors corrected a description that limited cardiac research to animals and distinguished brief measurements from clinical outcomes.",
    records: [
      { id: "ref-067e092f25d98c1954fd", label: "Bypass study" },
      { id: "ref-8a4dc08de206fdf53b42", label: "Hormone study" },
    ],
  },
  "afamelanotide": {
    id: "postmarketing-reports", kind: "Safety review", fields: ["longTerm"],
    title: "The label describes severe allergic reactions",
    summary: "The editors added the warning about anaphylaxis after approval and the contraindication for severe hypersensitivity.",
    records: [
      { id: "ref-94f4dccb7a6c5d1c9f6b", label: "Clinical trials" },
      { id: "ref-aad23118508618acf12f", label: "Scenesse label" },
    ],
  },
  "thymosin-beta-4": {
    id: "iv-volunteers", kind: "Safety review", fields: ["longTerm"],
    title: "A volunteer study examined short-term IV exposure",
    summary: "The editors added a volunteer study of IV exposure and clarified the participant counts in the separate ARISE-3 eye drop trial.",
    records: [
      { id: "ref-5b3f6391b43018ab88ff", label: "ARISE-3 registry" },
      { id: "ref-0d94e4f4e090a30b166a", label: "IV study" },
    ],
  },
  "ss-31": {
    id: "approval-basis", kind: "Trial findings",
    title: "The approval and the randomized trials point in different directions",
    summary: "The editors separated the accelerated approval, which rests on an open-label extension, from the trials that missed their primary endpoints.",
    records: [
      { id: "ref-0d5f95aab6c3d5369134", label: "MMPOWER-3" },
    ],
  },
  "humanin": {
    id: "human-exposure", kind: "Evidence scope",
    title: "Measuring humanin is not the same as giving it",
    summary: "The editors separated studies of natural humanin levels from experiments that gave humanin or its analog HNG to animals.",
    records: [
      { id: "ref-2532bd519972fc067de2", label: "Registered humanin study" },
      { id: "ref-eddf5af7fb2cb9a0c3eb", label: "Insulin study in rodents" },
    ],
  },
  "dsip": {
    id: "insomnia-studies", kind: "Trial findings",
    title: "Small insomnia studies reached different conclusions",
    summary: "The editors recorded why the insomnia studies disagree and which findings lacked a placebo group.",
    records: [
      { id: "ref-425361efbf838585b35b", label: "Trial in 16 people" },
    ],
  },
  "kisspeptin": {
    id: "trial-endpoints", kind: "Trial findings",
    title: "Two forms of kisspeptin need separate evidence",
    summary: "The editors distinguished kisspeptin-54, used in most trials, from kisspeptin-10, the form named in the FDA listing.",
    records: [
      { id: "ref-eec55c86efa6ea227a83", label: "IVF trial" },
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
  const fields = event.fields ?? ["trial"];
  if (!fields.length || new Set(fields).size !== fields.length) invalid("empty or duplicate passage");
  const lines = event.kind === "Publication notices"
    ? current.notices : [...current.notices, ...fields.map(field => current[field])];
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
  if (event.kind === "Registry review" && (g.trial.state !== "registered" || !fields.includes("trial"))) invalid("registry status");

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
