export const features = [
  {
    path: "/guides/recombinant-human-growth-hormone", title: "191 Amino Acids",
    next: "/the-peptide-century",
    bridge: "Putting 191 amino acids in order took generations of work. Where did the first clue come from?",
  },
  {
    path: "/the-body-keeps-time", title: "The Body Keeps Time",
    next: "/guides/recombinant-human-growth-hormone",
    bridge: "A sequence tells you which hormone you’re looking at. What can you learn by counting the amino acids yourself?",
  },
  {
    path: "/the-arithmetic-of-a-heart-attack", title: "The Arithmetic of a Heart Attack",
    next: "/evidence-illusion",
    bridge: "One person can appear in several rows. How many times can one trial appear in a bibliography?",
  },
  {
    path: "/the-missing-denominator", title: "The Missing Denominator",
    next: "/the-arithmetic-of-a-heart-attack",
    bridge: "Each dark dot counted a person. What if that person had both a heart attack and a stroke?",
  },
  {
    path: "/before-you-know-the-ending", title: "Before You Know the Ending",
    next: "/the-missing-denominator",
    bridge: "Keep the SELECT trial on your desk. How much can the headline change while the numbers stay the same?",
  },
  {
    path: "/the-peptide-century", title: "The Peptide Century",
    next: "/the-hormones-we-forgot",
    bridge: "Secretin kept its place in the history books. Which hormones slipped out of view?",
  },
  {
    path: "/the-molecules-that-changed-their-minds", title: "The Molecules That Changed Their Minds",
    next: "/before-you-know-the-ending",
    bridge: "Go back to the first Parkinson’s result. Which headline would you have printed before the larger trial reported?",
  },
  {
    path: "/the-hormones-we-forgot", title: "The Hormones We Forgot",
    next: "/the-molecules-that-changed-their-minds",
    bridge: "A hormone can outgrow its original name. Can a medicine outgrow its original purpose?",
  },
  {
    path: "/evolution-of-peptide-hormones", title: "The Evolution of Peptide Hormones",
    next: "/the-body-keeps-time",
    bridge: "Once we could reproduce a hormone, another question remained. When does the body release it?",
  },
  {
    path: "/museum-of-failed-peptides", title: "The Museum of Failed Peptides",
    next: "/evolution-of-peptide-hormones",
    bridge: "An insulin inhaler disappeared. Trace the changes in insulin that lasted.",
  },
  {
    path: "/evidence-illusion", title: "The Evidence Illusion",
    next: "/museum-of-failed-peptides",
    bridge: "Follow a promising finding into a larger trial. What becomes of the idea when the evidence changes?",
  },
] as const;

export type FeaturePath = typeof features[number]["path"];

export const questions = [
  { label: "Can a molecule find a second purpose?", path: "/the-molecules-that-changed-their-minds" },
  { label: "What happens when promising science fails?", path: "/museum-of-failed-peptides" },
  { label: "Can two headlines tell different truths?", path: "/the-missing-denominator" },
  { label: "What can a single blood sample miss?", path: "/the-body-keeps-time" },
  { label: "How did we discover hormones?", path: "/the-peptide-century" },
] satisfies { label: string; path: FeaturePath }[];

export function feature(path: FeaturePath) {
  return features.find(entry => entry.path === path)!;
}
