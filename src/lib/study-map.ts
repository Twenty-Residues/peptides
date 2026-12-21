import { requireSource } from "../../data/sources";
import { glances } from "./glances";
import { monographReferences } from "./monograph-references";
import type { Peptide } from "./peptides";
import { resolveGlance, type ResolvedGlance } from "./resolve-glance";

const pilots = ["retatrutide", "mots-c", "dihexa"];
type Finding = ResolvedGlance["human"];
type Study = {
  icon: "people" | "knee" | "sleep" | "mouse" | "registry" | "notice" | "retraction";
  label: string;
  title: string;
  line: Finding;
};

export type StudyMapData = {
  studies: [Study, Study, Study];
  takeaway: string;
  findings: Finding[];
};

// Server only. Keep the study populations locked to the reviewed monograph.
// Resolve exact records again when the reference order changes.
export function resolveStudyMap(p: Peptide, g: ResolvedGlance): StudyMapData | null {
  if (!pilots.includes(p.slug)) return null;
  const record = glances.find(row => row.slug === p.slug);
  const invalid = (reason: string): never => {
    throw new Error(`${p.slug}: invalid study map (${reason})`);
  };
  if (!record || p.supersededBy || p.reviewed !== "2026-12-21" || record.reviewedWith !== p.reviewed) {
    return invalid("review date or supersession");
  }

  const refs = monographReferences(p);
  function claim(pmid: string, excerpts: string[], text: string): Finding {
    const source = requireSource(refs, pmid, p.slug);
    const matches = p.claims.filter(c => !c.supersededBy && c.kind !== "regulatory" &&
      c.source?.href === source.href && excerpts.every(part => c.text.includes(part)));
    if (matches.length !== 1 || record?.notices?.some(n => n.affected === source.href)) {
      invalid("missing, ambiguous or disputed claim " + pmid);
    }
    return { text, citations: [refs.indexOf(source) + 1] };
  }

  if (p.slug !== "dihexa" && g.notices.length) invalid("unexpected publication notice");
  if (p.slug === "retatrutide") {
    if (record.trial.state !== "reported") invalid("trial status");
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
  function notice(kind: "concern" | "retraction", affected: string, pmid: string) {
    const index = record?.notices?.findIndex(n => n.kind === kind && n.affected === affected);
    const line = index === undefined ? undefined : g.notices[index];
    if (!line || !line.citations.includes(refs.indexOf(requireSource(refs, pmid, p.slug)) + 1)) {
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
    takeaway: "Human benefit remains unresolved",
    findings: [g.human, g.trial],
  };
}

export function checkStudyMaps(peptides: Peptide[]) {
  for (const slug of pilots) {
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
