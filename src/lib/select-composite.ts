import { groups, hazardRatio } from "./select-outcomes";

// Lincoff et al., SELECT, Table 2. Counts are participants per outcome.
export const table = {
  label: "SELECT · Table 2 and statistical analysis",
  href: "https://www.nejm.org/doi/full/10.1056/NEJMoa2307563#t2",
};

export const components = [
  { name: "Cardiovascular death", counts: [223, 262], hr: 0.85, low: 0.71, high: 1.01,
    note: "The first confirmatory secondary test asked about cardiovascular death. Its interval includes 1. The trial did not establish a reduction in cardiovascular death alone (P = 0.07)." },
  { name: "Nonfatal heart attack", counts: [234, 322], hr: 0.72, low: 0.61, high: 0.85,
    note: "This supporting analysis had the lowest point estimate. Its interval falls below 1. The analysis did not adjust for multiple comparisons, so this result carries less certainty than the primary test." },
  { name: "Nonfatal stroke", counts: [154, 165], hr: 0.93, low: 0.74, high: 1.15,
    note: "This supporting interval extends across 1. The data are compatible with a lower or a higher hazard. The researchers did not adjust this interval for multiple comparisons." },
];

export const combined = {
  name: "First of any of the three", counts: groups.map(g => g.events),
  hr: hazardRatio, low: 0.72, high: 0.90,
  note: "The primary analysis compared time to the first qualifying event. Its interval lies below 1. A single hazard ratio for the combined outcome cannot describe each component separately.",
};

export const arms = groups.map((g, i) => {
  const sum = components.reduce((n,c) => n + c.counts[i], 0);
  return { ...g, sum, excess: sum - g.events };
});

export const histories = [
  ["Nonfatal heart attack", "Nonfatal stroke", "Cardiovascular death"],
  ["Nonfatal heart attack", "Nonfatal heart attack", "Nonfatal stroke"],
];

export function tally(events: string[]) {
  return { events: events.length, rows: new Set(events).size, people: Number(events.length > 0) };
}
