import { requireSource, sourceId } from "../../data/sources";
import { selections } from "./evidence-history";
import { monographReferences } from "./monograph-references";
import type { Peptide } from "./peptides";
import { isIsoDate, todayIso } from "./review";

// Preserve the reviewed precision for each publication, label or registry posting.
// See docs/evidence-timeline.md for locators and the online/issue distinction.
const dates = {
  "37366315": "2023-06", "42814954": "2026-09", "42904878": "2026-10", "43001755": "2026-11",
  PMC6819021: "2019-11", "31599847": "2019-11", "210557": "2026-10",
  "34324435": "2021", NCT07437547: "2026-02-27", "42885452": "2026-10",
  "33567185": "2021", "35441470": "2022", "37952131": "2023", "215256": "2026-05",
  "23327199": "2013", PMC11780596: "2025-01-15", PMC12123687: "2025-05-30",
  "23055539": "2013", "25187433": "2014", "34551989": "2021", "34827486": "2021", "40312093": "2025",
};
type Key = keyof typeof dates;
type Event = {
  source: Key;
  kind: string;
  title: string;
  text: string;
  action?: "correction" | "concern" | "retraction";
  target?: Key;
  replacedBy?: Key;
  excerpt?: string;
  safetyExcerpt?: string;
};

export const timelines: Partial<Record<string, Event[]>> = {
  retatrutide: [
    { source: "37366315", kind: "Phase 2", title: "A 48-week weight trial",
      excerpt: "Mean loss was 24.2% in that group versus 2.1% with placebo",
      text: "Participants in the highest dose group lost an average of 24.2% of their weight, compared with 2.1% in the placebo group." },
    { source: "42814954", kind: "Phase 3", title: "TRIUMPH-1 measured weight change",
      excerpt: "2,339 adults with obesity without diabetes",
      text: "Researchers followed 2,339 adults with obesity and no diabetes for 80 weeks." },
    { source: "42904878", kind: "Phase 3", title: "TRIUMPH-2-OSA studied sleep apnea",
      excerpt: "448 adults with type 2 diabetes and moderate-to-severe sleep apnea",
      text: "Among 448 adults with type 2 diabetes and moderate-to-severe sleep apnea, breathing disruptions fell more with retatrutide than with placebo." },
    { source: "43001755", kind: "Phase 3", title: "TRIUMPH-4 studied knee pain",
      excerpt: "445 adults with obesity, with more serious adverse events than placebo",
      text: "In a trial of 445 adults with obesity and knee osteoarthritis, the retatrutide group reported less knee pain and had more serious adverse events than the placebo group." },
  ],
  bremelanotide: [
    { source: "PMC6819021", kind: "Clinical trials", title: "RECONNECT measured desire and distress",
      excerpt: "Across two 24-week RECONNECT trials",
      text: "Premenopausal women with acquired, generalized hypoactive sexual desire disorder reported greater improvements in desire and distress with bremelanotide than with placebo." },
    { source: "31599847", kind: "Open-label extension", title: "Who completed follow-up?",
      safetyExcerpt: "684 enrolled and 272 completed it",
      text: "Of 684 participants, 272 completed the 52-week extension. Everyone received bremelanotide, so there was no continuing placebo group." },
    { source: "210557", kind: "US label revision", title: "The label reports a separate outcome",
      excerpt: "satisfying sexual events, a secondary outcome",
      text: "Neither trial found a statistically significant difference from placebo in the change in the number of satisfying sexual events. This was a secondary outcome." },
  ],
  "bpc-157": [
    { source: "34324435", kind: "Human report", title: "Knee pain and mixed exposures",
      safetyExcerpt: "four also received thymosin β4",
      text: "Four participants also received thymosin beta-4. Without an untreated group, the study could not isolate the effect of BPC-157." },
    { source: "NCT07437547", kind: "Registry posting", title: "Hamstring trial first listed",
      excerpt: "The registered Phase 2 hamstring trial has no posted results.",
      text: "ClinicalTrials.gov first posted the record for a placebo-controlled trial of hamstring injury. At editorial review, the registry had no posted results." },
    { source: "42885452", kind: "Systematic review", title: "Small human studies",
      safetyExcerpt: "plus an IV pilot (2)",
      text: "Reviewers found two small reports on knee or bladder symptoms and a two-person intravenous safety study. These studies cannot establish whether BPC-157 speeds hamstring recovery." },
  ],
  semaglutide: [
    { source: "33567185", kind: "Clinical trial", title: "STEP 1 measured weight change",
      excerpt: "14.9% mean body-weight loss",
      text: "Over 68 weeks, adults with obesity lost about 14.9% of their weight on average with semaglutide and 2.4% with placebo." },
    { source: "35441470", kind: "Follow-up", title: "After treatment ended",
      excerpt: "regained about two-thirds",
      text: "In the year after semaglutide and lifestyle support ended, participants regained about two-thirds of their previous weight loss on average." },
    { source: "37952131", kind: "Clinical trial", title: "SELECT studied cardiovascular events",
      excerpt: "overweight or obesity without diabetes (SELECT)",
      text: "In adults with cardiovascular disease, excess weight and no diabetes, semaglutide reduced the relative risk of major cardiovascular events by about 20%." },
    { source: "215256", kind: "US label revision", title: "Wegovy guidance varies by use",
      text: "Pregnancy guidance depends on the indication. The tablets carry a breastfeeding precaution." },
  ],
  "thymosin-alpha-1": [
    { source: "23327199", kind: "Superseded claim", title: "ETASS gave mixed results",
      replacedBy: "PMC11780596",
      text: "The statistical conclusion depended on the analysis. The larger TESTS trial now informs the survival assessment." },
    { source: "PMC11780596", kind: "Corrected trial", title: "TESTS compared treatment with placebo",
      text: "In the corrected analysis, 28-day mortality was 23.4% with thymosin alpha-1 and 24.1% with placebo." },
    { source: "PMC12123687", kind: "Correction", title: "The BMJ corrected the TESTS analysis",
      action: "correction", target: "PMC11780596",
      text: "The journal corrected the survival analysis after updating follow-up for nine participants." },
  ],
  dihexa: [
    { source: "23055539", kind: "Concern flagged", title: "McCoy and colleagues studied rats",
      text: "The journal later issued a notice of concern about this paper." },
    { source: "25187433", kind: "Retracted paper", title: "Benoist and colleagues studied a mechanism",
      text: "The journal retracted this paper in 2025. Its findings do not support the current assessment." },
    { source: "34551989", kind: "Notice of concern", title: "The journal flagged the 2013 rat study",
      action: "concern", target: "23055539",
      text: "This notice concerns the McCoy paper. The separate retraction concerns the Benoist paper." },
    { source: "34827486", kind: "Animal study", title: "An independent group studied mice",
      excerpt: "independent group reported better spatial learning",
      text: "Sun and colleagues examined spatial learning in a mouse model of Alzheimer’s disease. This animal study cannot establish a benefit in people." },
    { source: "40312093", kind: "Retraction", title: "The journal retracted the 2014 paper",
      action: "retraction", target: "25187433",
      text: "The retraction applies to the mechanism paper by Benoist and colleagues." },
  ],
};

// Resolve after D4 has validated the active passages, notices and replacement.
export function resolveTimeline(p: Peptide, events = timelines[p.slug]) {
  if (!events) return null;
  const refs = monographReferences(p);
  const source = (key: Key) => requireSource(refs, key, p.slug);
  const records = selections[p.slug].records;
  const keys = events.map(e => e.source);
  function invalid(reason: string): never {
    throw new Error(p.slug + ": invalid timeline " + reason);
  }
  if (p.reviewed !== "2026-12-21" || p.supersededBy || keys.length < 2 || new Set(keys).size !== keys.length) {
    invalid("review or duplicate source");
  }
  const actions = events.filter(e => e.action);
  if (actions.length !== records.filter(r => r.notice).length ||
      events.filter(e => e.replacedBy).length !== records.filter(r => r.replacedBy).length) invalid("history links");
  return events.map((event, i) => {
    const { source: key, target, action, replacedBy, excerpt, safetyExcerpt } = event;
    const date = dates[key];
    const day = date.length === 4 ? date + "-01-01" : date.length === 7 ? date + "-01" : date;
    if (!isIsoDate(day) || day > todayIso() || day > p.reviewed || (i && dates[keys[i - 1]] > date)) invalid("date");
    const notice = actions.find(a => a.target === key);
    // The retracted paper is intentionally absent from the bibliography.
    const citations: Key[] = key === "25187433" ? [] : [key];
    if (notice) citations.push(notice.source);
    if (action || target) {
      if (!target || !action || !keys.slice(0, i).includes(target) ||
          !records.some(r => r.id === sourceId(source(key).href) && r.notice?.kind === action &&
            r.notice.affected === (target === "25187433" ? "https://pubmed.ncbi.nlm.nih.gov/25187433/" : source(target).href))) {
        invalid("notice target");
      }
    }
    if (replacedBy) {
      if (!keys.slice(i + 1).includes(replacedBy) ||
          !records.some(r => r.id === sourceId(source(key).href) && r.replacedBy === sourceId(source(replacedBy).href))) {
        invalid("replacement");
      }
      citations.push(replacedBy);
    }
    if (excerpt && p.claims.filter(c => !c.supersededBy && c.source?.href === source(key).href &&
        c.text.includes(excerpt)).length !== 1) invalid("claim support");
    if (safetyExcerpt && p.safety?.filter(row => row.source?.href === source(key).href &&
        row.text.includes(safetyExcerpt)).length !== 1) invalid("safety support");
    if (key === "NCT07437547" && (selections[p.slug].kind !== "Registry review" ||
        !records.some(r => r.id === sourceId(source(key).href)))) invalid("registry review");
    if (!citations.length) invalid("uncited event");
    const warning = Boolean(replacedBy || [action, notice?.action].some(a => a === "concern" || a === "retraction"));
    return { ...event, date, warning, citations: citations.map(k => refs.indexOf(source(k)) + 1) };
  });
}
