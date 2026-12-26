// Headings and interpretations of the two cited D1 passages. Keep each
// interpretation within the population, comparator and endpoint shown.
type Context = {
  state: "reported" | "unverified" | "registered";
  population: string;
  endpoint: string;
  takeaway: string;
  interpretation: string;
};

export const studyContexts: Readonly<Partial<Record<string, Context>>> = {
  liraglutide: {
    state: "reported", population: "SCALE and LEADER", endpoint: "Weight change in SCALE",
    takeaway: "Two different populations",
    interpretation: "The 56-week weight figures come from adults without diabetes. LEADER enrolled people with type 2 diabetes.",
  },
  tesamorelin: {
    state: "reported", population: "HIV-associated lipodystrophy", endpoint: "After switching to placebo",
    takeaway: "Which fat did the trials measure?",
    interpretation: "The finding concerns fat around the abdominal organs in adults with HIV-associated lipodystrophy. It does not establish general weight loss.",
  },
  afamelanotide: {
    state: "reported", population: "Sunlight exposure", endpoint: "Pain and skin reactions",
    takeaway: "Who the findings apply to",
    interpretation: "The trials measured how long adults with erythropoietic protoporphyria could spend in sunlight without pain.",
  },
  "aod-9604": {
    state: "unverified", population: "Oral safety study", endpoint: "Weight in rats",
    takeaway: "Safety and weight loss are separate questions",
    interpretation: "The 18 reports cover all trial groups. That count alone cannot show whether the drug caused the events or helped people lose weight.",
  },
  "cjc-1295": {
    state: "reported", population: "Healthy adults", endpoint: "Hormone levels",
    takeaway: "What the measurements mean",
    interpretation: "The reported durations describe hormone changes after exposure to the DAC form. They do not establish a lasting health benefit.",
  },
  ipamorelin: {
    state: "reported", population: "After surgery", endpoint: "Time to tolerate a meal",
    takeaway: "Recovery after bowel surgery",
    interpretation: "A change in hormone release alone cannot tell us how soon a patient can eat after surgery.",
  },
  sermorelin: {
    state: "unverified", population: "Children and older men", endpoint: "Adult body composition",
    takeaway: "Age and outcome matter",
    interpretation: "Growth in children with a hormone deficiency cannot predict changes in body composition in older men.",
  },
  "ghrp-2": {
    state: "unverified", population: "Growth hormone testing", endpoint: "Peak hormone response",
    takeaway: "What the test measures",
    interpretation: "The peak shows how much hormone the test stimulated. It does not tell us whether symptoms improved.",
  },
  "ghrp-6": {
    state: "reported", population: "Adults and children", endpoint: "Recovery after stroke",
    takeaway: "What the stroke trials tested",
    interpretation: "Everyone treated in the stroke trials also received EGF. The result cannot isolate the effect of GHRP-6.",
  },
  hexarelin: {
    state: "reported", population: "Surgery and hormone studies", endpoint: "During bypass surgery",
    takeaway: "A short observation window",
    interpretation: "The change in blood flow during surgery cannot establish how well patients recovered afterward.",
  },
  "tb-500": {
    state: "registered", population: "FDA review of the fragment", endpoint: "Cardiovascular trial",
    takeaway: "Tissue repair remains unresolved",
    interpretation: "The registered heart and blood vessel study cannot answer whether TB-500 helps an injured tendon heal.",
  },
  "ghk-cu": {
    state: "reported", population: "Skin and wound studies", endpoint: "After laser resurfacing",
    takeaway: "Different ways to measure recovery",
    interpretation: "Participants’ satisfaction and the investigators’ skin scores gave different answers. Neither measures wound closure with the gel.",
  },
  kpv: {
    state: "unverified", population: "Mouse and cell studies", endpoint: "The K(D)PT trial",
    takeaway: "Which peptide did people receive?",
    interpretation: "The human trial tested K(D)PT. Its findings cannot establish whether KPV treats colitis in people.",
  },
  epithalon: {
    state: "unverified", population: "Retinitis pigmentosa", endpoint: "Limits of the abstract",
    takeaway: "What the study measured",
    interpretation: "Even a clear improvement in a retinal condition would leave the question of lifespan unanswered.",
  },
  selank: {
    state: "unverified", population: "People with anxiety symptoms", endpoint: "Comparison with medazepam",
    takeaway: "Why the comparison matters",
    interpretation: "Similar relief in two treatment groups leaves open how symptoms would have changed with placebo.",
  },
  semax: {
    state: "unverified", population: "Stroke rehabilitation", endpoint: "BDNF and daily function",
    takeaway: "What remains uncertain",
    interpretation: "The link between a blood measurement and daily function cannot show whether Semax caused recovery.",
  },
  "thymosin-alpha-1": {
    state: "reported", population: "Sepsis and hepatitis studies", endpoint: "28-day survival in TESTS",
    takeaway: "How to read the corrected result",
    interpretation: "The corrected mortality figures apply to adults with sepsis. They cannot answer questions about chronic hepatitis.",
  },
  "melanotan-ii": {
    state: "reported", population: "Men with erectile dysfunction", endpoint: "Erections after injections",
    takeaway: "What the counts represent",
    interpretation: "The counts refer to injections in a study of ten men. They cannot tell us how many different men responded.",
  },
  "ll-37": {
    state: "reported", population: "Two types of ulcers", endpoint: "Venous leg ulcer healing",
    takeaway: "Why the subgroup matters",
    interpretation: "The signal in large wounds came from a later analysis. It does not establish a healing benefit across the full trial.",
  },
  "thymosin-beta-4": {
    state: "reported", population: "Full-length thymosin beta-4", endpoint: "Dry-eye trial",
    takeaway: "The formulation matters",
    interpretation: "The eye-drop findings concern the full peptide. They cannot establish a benefit for the shorter TB-500 fragment.",
  },
  "ss-31": {
    state: "reported", population: "Four different conditions", endpoint: "MMPOWER-3",
    takeaway: "Approval and trial results differ",
    interpretation: "The label bases approval on knee strength measured without a placebo group. The randomized trials shown here missed their primary endpoints or found no significant change.",
  },
  humanin: {
    state: "unverified", population: "Natural levels in blood", endpoint: "No treatment trial",
    takeaway: "Measured, not given",
    interpretation: "A blood level that rises with exercise or tracks with illness cannot show what giving humanin would do.",
  },
  dsip: {
    state: "reported", population: "Chronic insomnia", endpoint: "The 16-person trial",
    takeaway: "Why the studies disagree",
    interpretation: "These studies were small and lasted days. A chance change in the placebo group or a difference at baseline can account for part of the results.",
  },
  kisspeptin: {
    state: "reported", population: "Fertility and desire", endpoint: "Egg yield in IVF",
    takeaway: "Which form did people receive?",
    interpretation: "These trials used kisspeptin-54. They cannot establish the effects of kisspeptin-10 or of long-term use.",
  },
};
