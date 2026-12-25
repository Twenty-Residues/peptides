import { requireSource } from "../../data/sources";
import { studyContexts } from "./study-context";
import { glances } from "./glances";
import { monographReferences } from "./monograph-references";
import type { Peptide } from "./peptides";
import { resolveGlance, type ResolvedGlance } from "./resolve-glance";
import { reviewLock } from "./review-locks";

const mappedSlugs = ["retatrutide", "mots-c", "dihexa", "semaglutide", "tirzepatide", "bremelanotide", "bpc-157", "cagrilintide", ...Object.keys(studyContexts)];
type Finding = ResolvedGlance["human"];
type Study = {
  icon: "heart" | "followUp" | "scale" | "groups" | "people" | "knee" | "sleep" | "mouse" | "registry" | "notice" | "retraction";
  label: string;
  title: string;
  line: Finding;
};

export type StudyMapData = {
  studies: [Study, Study] | [Study, Study, Study];
  takeaway: string;
  findings: Finding[];
};

// Server only. Keep the study populations locked to the reviewed monograph.
// Resolve exact records again when the reference order changes.
export function resolveStudyMap(p: Peptide, g: ResolvedGlance): StudyMapData | null {
  if (!mappedSlugs.includes(p.slug)) return null;
  const record = glances.find(row => row.slug === p.slug);
  const invalid = (reason: string): never => {
    throw new Error(`${p.slug}: invalid study map (${reason})`);
  };
  if (!record || p.supersededBy || p.reviewed !== reviewLock(p.slug) || record.reviewedWith !== p.reviewed) {
    return invalid("review date or supersession");
  }

  const refs = monographReferences(p);
  function claim(sourceKey: string, excerpts: string[], text: string): Finding {
    const source = requireSource(refs, sourceKey, p.slug);
    const matches = p.claims.filter(c => !c.supersededBy && c.kind !== "regulatory" &&
      c.source?.href === source.href && excerpts.every(part => c.text.includes(part)));
    if (matches.length !== 1 || record?.notices?.some(n => n.affected === source.href)) {
      invalid("missing, ambiguous or disputed claim " + sourceKey);
    }
    return { text, citations: [refs.indexOf(source) + 1] };
  }

  const context = studyContexts[p.slug];
  if (context) {
    const corrected = p.slug === "thymosin-alpha-1";
    if (record.trial.state !== context.state || g.notices.length !== (corrected ? 1 : 0)) {
      return invalid("trial status or publication history");
    }
    const basis = record.human.basis;
    const study: Study = {
      icon: basis === "preclinical" ? "mouse" : basis === "unresolved" ? "registry" : "people",
      label: basis === "preclinical" ? "Preclinical research" : basis === "unresolved" ? "Human exposure" : "Human research",
      title: context.population, line: g.human,
    };
    const result: Study = {
      icon: context.state === "registered" ? "registry" : "scale",
      label: context.state === "registered" ? "Registered trial" : context.state === "reported" ? "Study findings" : "Evidence limits",
      title: context.endpoint, line: g.trial,
    };
    const lines = [g.human, g.trial, ...g.notices];
    return {
      studies: corrected ? [
        { icon: "notice", label: "Correction", title: "TESTS follow-up",
          line: notice("correction", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/", "PMC12123687") },
        study, result,
      ] : [study, result],
      takeaway: context.takeaway,
      findings: [{ text: context.interpretation, citations: [...new Set(lines.flatMap(line => line.citations))] }],
    };
  }

  if (p.slug !== "dihexa" && g.notices.length) invalid("unexpected publication notice");
  if (p.slug === "bpc-157") {
    if (record.trial.state !== "registered") invalid("trial status");
    const animal = claim("40756949", ["animal studies of muscle and tendon injury", "function, structure and biomechanics"],
      "A review of preclinical studies reported better muscle and tendon repair in injured animals.");
    const tendon = claim("42542926", ["not significantly stronger than controls"],
      "A 2026 rat study found no significant gain in tendon strength.");
    return {
      studies: [
        { icon: "mouse", label: "Animal research", title: "Tissue repair", line: animal },
        { icon: "people", label: "Human research", title: "Small reports", line: g.human },
        { icon: "registry", label: "Registered trial", title: "Hamstring injury", line: g.trial },
      ],
      takeaway: "Healing in people remains uncertain",
      findings: [tendon, {
        text: "The animal studies and small human reports cannot establish whether BPC-157 speeds recovery from a hamstring injury.",
        citations: [...animal.citations, ...g.human.citations, ...g.trial.citations],
      }],
    };
  }

  if (p.slug !== "mots-c" && p.slug !== "dihexa" && record.trial.state !== "reported") invalid("trial status");
  if (p.slug === "semaglutide") {
    return {
      studies: [
        {
          icon: "people", label: "Weight change", title: "STEP 1",
          line: claim("33567185", ["68 weeks in adults with obesity (STEP 1)"],
            "Researchers tracked weight change in adults with obesity over 68 weeks."),
        },
        {
          icon: "followUp", label: "After treatment", title: "STEP 1 extension",
          line: claim("35441470", ["regained about two-thirds", "year after semaglutide and lifestyle support ended"],
            "In the year after semaglutide and lifestyle support ended, participants regained about two-thirds of the weight they had lost, on average."),
        },
        {
          icon: "heart", label: "Cardiovascular risk", title: "SELECT",
          line: claim("37952131", ["established cardiovascular disease and overweight or obesity without diabetes (SELECT)"],
            "Participants had cardiovascular disease and overweight or obesity. They did not have diabetes."),
        },
      ],
      takeaway: "What SELECT found",
      findings: [g.trial],
    };
  }
  if (p.slug === "tirzepatide") {
    const followUp = ["36-week lead-in", "SURMOUNT-4 participants switched to placebo regained weight over 52 weeks",
      "continuing tirzepatide lost additional weight"];
    return {
      studies: [
        {
          icon: "people", label: "Weight change", title: "SURMOUNT-1",
          line: claim("35658024", ["body-weight reduction at 72 weeks", "placebo (SURMOUNT-1)"],
            "Researchers compared weight change on tirzepatide and placebo over 72 weeks."),
        },
        {
          icon: "followUp", label: "SURMOUNT-4", title: "First 36 weeks",
          line: claim("38078870", followUp, "All participants started on tirzepatide."),
        },
        {
          icon: "groups", label: "SURMOUNT-4", title: "Next 52 weeks",
          line: claim("38078870", followUp, "One group continued tirzepatide. The other switched to placebo."),
        },
      ],
      takeaway: "What happened after the switch",
      findings: [g.trial],
    };
  }
  if (p.slug === "bremelanotide") {
    const outcomes = ["two 24-week RECONNECT trials", "0.35 points more than with placebo on a 1.2 to 6 scale",
      "Distress fell by 0.33 points more on a 0 to 4 scale"];
    return {
      studies: [
        { icon: "people", label: "Two 24-week trials", title: "RECONNECT", line: g.human },
        {
          icon: "scale", label: "Primary outcome", title: "Sexual desire",
          line: claim("PMC6819021", outcomes, "Desire scores rose 0.35 points more than with placebo on a scale from 1.2 to 6."),
        },
        {
          icon: "scale", label: "Primary outcome", title: "Distress about low desire",
          line: claim("PMC6819021", outcomes, "Distress scores fell 0.33 points more than with placebo on a scale from 0 to 4."),
        },
      ],
      takeaway: "Satisfying sexual events",
      findings: [claim("210557", ["Neither trial found a statistically significant difference", "satisfying sexual events, a secondary outcome"],
        "The change in the number of satisfying sexual events did not differ significantly from placebo in either trial. This was a secondary outcome.")],
    };
  }
  if (p.slug === "cagrilintide") {
    const combination = claim("40544433", ["Combined with semaglutide (CagriSema)", "20.4% mean weight loss vs 3.0% on placebo",
      "68 weeks in a Phase 3 trial of 3,417 adults"],
      "At 68 weeks, mean weight loss was 20.4% with cagrilintide plus semaglutide and 3.0% with placebo.");
    return {
      studies: [
        { icon: "groups", label: "Study design", title: "Two weight-loss trials", line: g.human },
        { icon: "people", label: "Phase 2", title: "Cagrilintide alone", line: g.trial },
        { icon: "scale", label: "REDEFINE 1", title: "CagriSema", line: combination },
      ],
      takeaway: "What the combination result means",
      findings: [{
        text: "The 20.4% average belongs to the combination group. It cannot isolate the effect of cagrilintide.",
        citations: combination.citations,
      }],
    };
  }
  if (p.slug === "retatrutide") {
    return {
      studies: [
        {
          icon: "people", label: "Weight", title: "TRIUMPH-1",
          line: claim("42814954", ["80 weeks", "2,339 adults with obesity without diabetes", "TRIUMPH-1"],
            "The trial followed 2,339 adults with obesity and no diabetes for 80 weeks."),
        },
        {
          icon: "knee", label: "Knee pain", title: "TRIUMPH-4",
          line: claim("43001755", ["knee-osteoarthritis", "68 weeks", "445 adults with obesity", "TRIUMPH-4"],
            "Researchers studied knee pain in 445 adults with obesity over 68 weeks."),
        },
        {
          icon: "sleep", label: "Sleep apnea", title: "TRIUMPH-2-OSA",
          line: claim("42904878", ["448 adults with type 2 diabetes and moderate-to-severe sleep apnea", "TRIUMPH-2-OSA"],
            "The study enrolled 448 adults with type 2 diabetes and moderate to severe sleep apnea."),
        },
      ],
      takeaway: "Different trials answer different questions",
      findings: [g.trial],
    };
  }

  if (p.slug === "mots-c") {
    if (record.human.basis !== "observational" || record.trial.state !== "registered" ||
        record.trial.registryId !== "NCT07505745") invalid("observation or registration");
    return {
      studies: [
        {
          icon: "mouse", label: "Animal research", title: "Mouse experiments",
          line: claim("25738459", ["insulin resistance and diet-induced obesity in mouse experiments"],
            "Researchers studied insulin resistance and diet-induced obesity in mice."),
        },
        { icon: "people", label: "Human observation", title: "Circulating MOTS-c", line: g.human },
        { icon: "registry", label: "Registered trial", title: "Injected MOTS-c", line: g.trial },
      ],
      takeaway: "Treatment benefit remains unresolved",
      findings: [{
        text: "Measuring the body’s own MOTS-c cannot establish whether injections help people.",
        citations: [...g.human.citations, ...g.trial.citations],
      }],
    };
  }

  // Keep the journal actions attached to their own papers, even if reordered.
  function notice(kind: "concern" | "retraction" | "correction", affected: string, sourceKey: string) {
    const index = record?.notices?.findIndex(n => n.kind === kind && n.affected === affected);
    const line = index === undefined ? undefined : g.notices[index];
    if (!line || !line.citations.includes(refs.indexOf(requireSource(refs, sourceKey, p.slug)) + 1)) {
      return invalid("missing or mismatched " + kind);
    }
    return line;
  }
  if (g.notices.length !== 2 || record.trial.state !== "unverified") invalid("publication history");
  return {
    studies: [
      {
        icon: "notice", label: "Notice of concern", title: "Rat study",
        line: notice("concern", "https://pubmed.ncbi.nlm.nih.gov/23055539/", "34551989"),
      },
      {
        icon: "retraction", label: "Retraction", title: "Mechanism paper",
        line: notice("retraction", "https://pubmed.ncbi.nlm.nih.gov/25187433/", "40312093"),
      },
      {
        icon: "mouse", label: "Animal research", title: "Independent mouse study",
        line: claim("34827486", ["independent group reported better spatial learning", "APP/PS1 mice"],
          "A separate group studied spatial learning in a mouse model of Alzheimer’s disease."),
      },
    ],
    takeaway: "A related drug did not beat placebo",
    findings: [g.human, g.trial],
  };
}

export function checkStudyMaps(peptides: Peptide[]) {
  for (const slug of mappedSlugs) {
    const p = peptides.find(row => row.slug === slug);
    const g = glances.find(row => row.slug === slug);
    if (!p || !g) throw new Error("Missing study map entry: " + slug);
    resolveStudyMap(p, resolveGlance(p, g));
  }
}

export function studyMapFor(p: Peptide, g: ResolvedGlance) {
  try {
    return resolveStudyMap(p, g);
  } catch (error) {
    console.error(error);
    return null;
  }
}
