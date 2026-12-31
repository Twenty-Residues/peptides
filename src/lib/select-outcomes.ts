export const paper = {
  href: "https://pubmed.ncbi.nlm.nih.gov/37952131/",
  label: "Lincoff et al. · SELECT · New England Journal of Medicine, 2023",
};

export const hazardRatio = 0.80;
export const groups = [
  { id: "semaglutide", name: "Semaglutide", events: 569, total: 8803 },
  { id: "placebo", name: "Placebo", events: 701, total: 8801 },
].map(group => ({
  ...group,
  fraction: group.events / group.total,
  dots: Math.round(1000 * group.events / group.total),
}));

const [drug, placebo] = groups;
export const gap = placebo.fraction - drug.fraction;
export const headlines = [
  {
    label: "Relative hazard",
    value: Math.round((1 - hazardRatio) * 100) + "%",
    title: "lower hazard of a first cardiovascular event on semaglutide",
    note: "The trial reported a hazard ratio of 0.80. At each event time, the comparison draws on people still under observation who have yet to experience the endpoint.",
  },
  {
    label: "Absolute difference",
    value: (100 * gap).toFixed(1),
    title: "percentage points between the two observed proportions",
    note: "Subtract the share with an event on semaglutide from the share on placebo. This comparison counts participants once and leaves out the timing of their events.",
  },
  {
    label: "Event counts",
    value: drug.events + " vs " + placebo.events,
    title: "participants with a first event on semaglutide versus placebo",
    note: "The groups were nearly equal in size. Their denominators were 8,803 and 8,801. Counts alone would be harder to compare if one group had twice as many people.",
  },
];

// A path over the first n positions of a 40-column dot pattern.
export function area(n: number) {
  const y = Math.floor(n / 40) * 10;
  const x = (n % 40) * 10;
  return `M0 0H400V${y}H${x}v10H0Z`;
}
