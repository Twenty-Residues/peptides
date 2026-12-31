// Fictional shapes on a noon-to-noon axis. No concentration or patient data.
export const nights = [
  { sleep: "23:00", onset: 22 },
  { sleep: "02:00", onset: 28 },
];

export function clockTime(slot: number) {
  const hour = (12 + Math.floor(slot / 2)) % 24;
  return String(hour).padStart(2,"0") + (slot % 2 ? ":30" : ":00");
}

export function signal(slot: number, onset: number) {
  const pulse = (center: number, width: number) =>
    Math.max(0, 1 - Math.abs(slot - center) / width);
  return 6 + 24*pulse(6,2) + 90*pulse(onset+3,3) + 30*pulse(onset+10,2);
}

export function describe(slot: number, onset: number) {
  const level = signal(slot,onset);
  if (level === 6) return "Between pulses";
  if (level === 96) return "Main peak";
  return level > signal(slot-1,onset) ? "Rising" : "Falling";
}

export function collect(samples: number[], slot: number) {
  return [...new Set([...samples,slot])].sort((a,b)=>a-b);
}

export const readings = [
  {label:"Takahashi, Kipnis & Daughaday · Growth hormone secretion during sleep (1968)", href:"https://www.jci.org/articles/view/105893"},
  {label:"Van Cauter & Plat · Physiology of growth hormone secretion during sleep (1996)", href:"https://pubmed.ncbi.nlm.nih.gov/8627466/"},
  {label:"Growth hormone rhythms in men working days and nights (2004)", href:"https://pubmed.ncbi.nlm.nih.gov/15339260/"},
  {label:"Belchetz et al. · Continuous and intermittent GnRH in rhesus monkeys (1978)", href:"https://pubmed.ncbi.nlm.nih.gov/100883/"},
];
