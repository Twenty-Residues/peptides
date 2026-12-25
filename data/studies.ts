import { requireSource } from "./sources";
import { peptides } from "../src/lib/peptides";
import { checkSimilarity } from "./similarity";
import type { Data } from "./schema";

type Dose = Data["dose_rows"][number];
type Source = Data["sources"][number];

export function studyGroup(kind: Source["kind"]) {
  if (kind === "label" || kind === "rct" || kind === "meta_analysis") return "human";
  if (kind === "animal" || kind === "in_vitro") return kind;
  return null;
}

export function amount(row: Pick<Dose, "dose_low" | "dose_high" | "basis" | "unit">) {
  const micro = ["mcg", "µg", "μg", "microg"].includes(row.unit);
  const unit = micro ? "mg" : row.unit;
  const format = (value: number) => micro ? Number((value / 1000).toPrecision(15)) : value;
  const span = row.dose_low === row.dose_high ? format(row.dose_low)
    : format(row.dose_low) + "–" + format(row.dose_high);
  const basis = { per_day: "/day", per_week: "/week", per_kg: "/kg", single: " per event",
    cycle: " per cycle", concentration: "" }[row.basis];
  const flag = unit !== "mg" && row.basis !== "concentration" ? " · mass conversion not verified" : "";
  return span + " " + unit + basis + flag;
}

export function studies(data: Data, slug: string) {
  const sources = new Map(data.sources.map(s => [s.id, s]));
  const groups = { human: [] as Dose[], animal: [] as Dose[], in_vitro: [] as Dose[] };
  for (const row of data.dose_rows) {
    if (row.compound_id !== slug || row.confidence === "unverified") continue;
    const group = studyGroup(sources.get(row.source_id)?.kind ?? null);
    if (group) groups[row.model ?? group].push(row);
  }
  const formulations = data.reconstitution.filter(r => r.compound_id === slug);
  return { groups, formulations, sources };
}

export const states = {
  established: "Established human evidence",
  limited: "Limited human evidence",
  none: "No verified human evidence",
};

// Review the study design and population, not the number of arms. References
// resolve against the original monograph so a changed citation breaks the build.
const reviews: Record<string, [keyof typeof states, string, string]> = {
  semaglutide: ["established", "33567185", "STEP 1 studied weekly injections alongside lifestyle changes. The oral arm below comes from a different trial. A milligram of the tablet cannot be compared directly with a milligram of the injection."],
  tirzepatide: ["established", "35658024", "SURMOUNT-1 excluded diabetes and included a 20-week escalation period. The second trial enrolled adults with type 2 diabetes. The study arms below describe targets reached over time."],
  retatrutide: ["established", "42814954", "The phase 3 obesity trial followed adults without diabetes for 80 weeks. The earlier phase 2 trial used different target arms over 48 weeks. Phase 3 evidence does not confer regulatory approval."],
  "aod-9604": ["limited", "11146367", "The oral study measured weight gain in obese Zucker rats over 19 days. The separate human safety report describes a 24-week oral trial. The animal row cannot establish a human weight-loss effect."],
  tesamorelin: ["established", "022505s020", "The pivotal trials used the original 1 mg vial in adults with HIV-associated lipodystrophy. The SV and WR labels describe distinct formulations. Their vial contents, concentrations and labeled amounts differ."],
  "cjc-1295": ["limited", "16352683", "The two ascending-dose trials lasted 28 and 49 days. They tracked growth hormone and IGF-1 in healthy adults. The abstract does not map each amount to its corresponding schedule, so the arms remain unlisted."],
  ipamorelin: ["limited", "25331030", "The phase 2 trial studied recovery after bowel resection. Time to the first tolerated meal did not differ significantly from placebo. The weight-based amount below belongs to that hospital study."],
  "bpc-157": ["limited", "NCT07437547", "The registered hamstring trial has no posted results. Earlier reports examined knee pain, bladder symptoms or short-term IV safety. They cannot establish an amount for injury recovery."],
  "tb-500": ["none", "NCT07487363", "A registered cardiovascular study describes research on the fragment. Registration alone provides no completed outcomes. The eye-drop trial of full-length thymosin beta-4 concerns a different molecule."],
  "ghk-cu": ["limited", "16847171", "Thirteen participants completed a randomized study of skin care regimens after laser resurfacing. The abstract identifies GHK-Cu but does not specify a mass of copper peptide applied per treatment."],
  kpv: ["none", "18061177", "The same paper studied a cell reporter and drinking water in a mouse model of colitis. The units describe concentrations in different media. Water intake would be needed to infer the amount each mouse received."],
  "mots-c": ["none", "NCT07505745", "MOTS-MET is recruiting and has no posted results. It will assess insulin sensitivity after 12 weeks of treatment. Earlier human studies measured naturally occurring MOTS-c. The intervention data below come from mice and cells."],
  epithalon: ["limited", "12195242", "The retinal study examined synthetic Epitalon in people. Its abstract gives too little detail to verify how researchers assigned treatment, how much they gave or how often. The longer survival reports concerned Epithalamin, a different preparation."],
  selank: ["limited", "18454096", "The report compared 30 people receiving Selank with 32 receiving medazepam. The abstract describes psychiatric assessments but gives too little information to verify allocation, amount and schedule together."],
  semax: ["limited", "29798983", "A rehabilitation study followed people after ischemic stroke. Its abstract describes groups by timing of rehabilitation without clearly establishing randomized allocation. The rat hippocampus experiment addresses a separate question."],
  "thymosin-alpha-1": ["limited", "PMC11780596", "The table describes the earlier ETASS regimen. The larger phase 3 TESTS trial used a different schedule and found no clear reduction in 28-day mortality versus placebo. Its corrected analysis is linked here."],
  bremelanotide: ["established", "210557", "Two 24-week trials enrolled premenopausal women with acquired, generalized hypoactive sexual desire disorder. Both studied use as needed. A single event cannot be expressed as a fixed daily amount."],
  "melanotan-ii": ["limited", "8637402", "The early phase 1 pilot involved three volunteers and alternated active treatment with saline. Its abstract does not establish randomized assignment, so the table uses a later crossover trial in ten men. A separate toxicity case cannot establish a therapeutic range."],
  liraglutide: ["established", "26132939", "The weight-management trials included escalation to a daily target. Study 3 selected participants who had already lost weight during a dietary run-in. Its starting population differs from that of the other trials."],
  cagrilintide: ["limited", "34798060", "The dose-finding trial compared five weekly cagrilintide arms with liraglutide and placebo. The 26 weeks of treatment excluded a further six weeks of observation. These rows concern cagrilintide alone."],
  sermorelin: ["limited", "18031173", "The cited review discusses both a diagnostic growth hormone challenge and longer-term growth studies in children. A diagnostic response cannot establish a repeated treatment amount. The row below is a separate randomized trial that used continuous infusion, not nightly injections."],
  "ghrp-2": ["limited", "7559885", "Researchers compared growth hormone responses in children of short stature after intravenous and intranasal exposure. A short stimulation test cannot establish an ongoing treatment schedule. Randomization remains unverified there, so the row below comes from a study of critically ill adults."],
  "ghrp-6": ["limited", "7617137", "The sleep experiment tracked overnight hormone secretion and electroencephalograms after repeated intravenous exposures. Its abstract mentions placebo but does not establish random assignment. The rows below are single hormone tests. The oral pediatric study used a different route."],
  hexarelin: ["limited", "11888836", "Six healthy young men underwent 24-hour hormone sampling. The study also included a separate intravenous challenge at the end of sampling. Its abstract does not establish randomized allocation, so it is missing from the table. The two studies listed were short hormone tests."],
  afamelanotide: ["established", "26132941", "Two trials studied sunlight exposure in erythropoietic protoporphyria. They used the same implant strength but different numbers of implants and observation periods. The strength is per implant."],
  "ll-37": ["limited", "34687253", "HEAL LL-37 assessed topical treatment alongside compression for venous leg ulcers. The full study population showed no significant healing benefit over placebo. Concentration alone cannot establish mass applied per wound."],
  "thymosin-beta-4": ["limited", "26056426", "The phase 2 dry-eye trial evaluated RGN-259 ophthalmic solution over 28 days. The percent strength refers to the full-length peptide in solution. It supplies no amount for the shorter TB-500 fragment."],
  "ss-31": ["established", "37268435", "MMPOWER-3 enrolled 218 people with primary mitochondrial myopathy and missed both primary endpoints. FDA approval covers only Barth syndrome, under the accelerated pathway. The same daily amount appears in trials that failed, so an amount alone says nothing about benefit."],
  humanin: ["none", "34351816", "Participants in the exercise study gave blood samples and received no humanin. The registered studies found in this review also measure natural levels. Animal experiments often used HNG, an analog with a different sequence. The rows below come from papers that name humanin itself."],
  dsip: ["limited", "1299794", "Sixteen people with chronic insomnia received intravenous DSIP or glucose solution on three afternoons before sleep recordings. The abstract reports weak effects. It cannot support any amount for ongoing use."],
  kisspeptin: ["limited", "28854728", "The IVF trial timed kisspeptin-54 to a single treatment cycle under hospital supervision. The table lists kisspeptin-54 alone, measured in nanomoles. Studies that infused it by the hour are left out. None of this establishes an amount of kisspeptin-10, a shorter molecule."],
  dihexa: ["none", "34827486", "The mouse study describes both intragastric and intraperitoneal administration in its methods. The route remains unresolved, so the table omits these arms. The study measured spatial learning in an Alzheimer’s disease model."],
};

// For an entry with no eligible human row: the record that would fill the table.
const needed: Record<string, string> = {
  "aod-9604": "The 24-week oral trial enrolled people, but we have not verified its arms and amounts against a primary efficacy report. That report would fill this table.",
  "cjc-1295": "The two 2006 trials were randomized. Their full report would fill this table if it matches each amount to its schedule. We have read only the abstract.",
  "bpc-157": "The registered hamstring trial assigns people at random. Its results would fill this table if they state the amount, route and schedule for each group.",
  "tb-500": "Results from the registered cardiovascular trial would fill this table, because it assigns people at random and tests the fragment. Results for full-length thymosin beta-4 would not count.",
  "ghk-cu": "A report of the laser resurfacing study that states the strength of GHK-Cu applied would fill this table. So would results from the registered wound gel trial.",
  kpv: "No study cited here gave KPV to people. The first randomized trial to name a route, an amount and a schedule would be the first row.",
  "mots-c": "Results from MOTS-MET would fill this table once posted. The trial assigns people at random, and the report would need to give the amount each group received.",
  epithalon: "The full retinal study would fill this table if it shows random assignment and states an amount and a schedule. Studies of Epithalamin cannot, because it is a different preparation.",
  selank: "The 62-person anxiety trial would fill this table if its full Russian report states the amount and schedule. We have read only the English abstract.",
  semax: "The stroke rehabilitation study would fill this table if its full report confirms random assignment and gives the amount for each group.",
  humanin: "No study cited here gave humanin to people. Measuring the natural level in blood does not count. A randomized trial that administers the peptide would be needed.",
  dsip: "The 1992 insomnia study reports an amount, but its abstract does not say how patients were assigned. The full paper would fill this table if assignment was random.",
  dihexa: "No study cited here gave Dihexa itself to people, so a first human trial would have to run and report. The animal table is empty too. It needs a paper that states one route and one amount, and that carries no journal notice.",
};

export function coverage(slug: string) {
  const [status, key, note] = reviews[slug] ?? [];
  const p = peptides.find(p => p.slug === slug);
  if (!p || !key) throw new Error(slug + ": missing coverage citation");
  const sources = [...p.claims, p.regulatory].flatMap(row => row?.source ? [row.source] : []);
  const reference = requireSource(sources, key, slug);
  return { status, note, reference, needed: needed[slug] ?? null };
}

export function checkCoverage(data: Data) {
  checkSimilarity(peptides.map(({ slug }) => {
    const { note, status, needed } = coverage(slug);
    const { groups, formulations } = studies(data, slug);
    if ((status === "none" && groups.human.length) ||
        (status === "established" && !groups.human.some(row => row.tier === 1)))
      throw new Error(slug + ": inconsistent human coverage");
    if (!needed === !groups.human.length)
      throw new Error(slug + ": an empty human table needs a note on what would fill it, and only an empty one");
    const rows = Object.values(groups).flat().map(r =>
      [r.study, r.population, r.route, amount(r), r.frequency, r.duration].join(" "));
    return { slug, body: [note, needed, ...rows, ...formulations.map(f => f.notes)].join(" ") };
  }));
}
