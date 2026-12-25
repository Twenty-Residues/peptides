import type { ComparatorRecord } from "../../../data/kinds";

// Two cohorts compare surgery with the drug class, not with semaglutide. The
// text must keep saying so. The network analysis names semaglutide, indirectly.
const barrett = { label: "Barrett et al., 2025 · surgery and GLP-1 drugs, US records", href: "https://pubmed.ncbi.nlm.nih.gov/40960852/" };
const dicker = { label: "Dicker et al., 2024 · deaths after surgery or GLP-1 drugs", href: "https://pubmed.ncbi.nlm.nih.gov/38848064/" };
const network = { label: "De Luca et al., 2026 · network analysis of obesity treatments", href: "https://pubmed.ncbi.nlm.nih.gov/41539943/" };
const armms = { label: "Courcoulas et al., 2024 (ARMMS-T2D)", href: "https://pubmed.ncbi.nlm.nih.gov/38411644/" };
const mingrone = { label: "Mingrone et al., 2021 · 10-year diabetes trial", href: "https://pubmed.ncbi.nlm.nih.gov/33485454/" };
const step1 = { label: "Wilding et al., 2021 (NEJM, STEP 1)", href: "https://pubmed.ncbi.nlm.nih.gov/33567185/" };
const select = { label: "Lincoff et al., 2023 (NEJM, SELECT)", href: "https://pubmed.ncbi.nlm.nih.gov/37952131/" };
const extension = { label: "Wilding et al., 2022 (STEP 1 extension)", href: "https://pubmed.ncbi.nlm.nih.gov/35441470/" };
const bariStep = { label: "BARI-STEP, 2026 · semaglutide after surgery", href: "https://pubmed.ncbi.nlm.nih.gov/42174253/" };

export const bariatricSurgery: ComparatorRecord = {
  slug: "bariatric-surgery",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  name: "Bariatric surgery",
  type: "procedure",
  description: "Bariatric surgery is a group of operations on the stomach or gut that treat obesity. Results differ between operations.",
  compounds: ["semaglutide"],
  topics: ["Weight management", "Glycemic control", "Cardiovascular outcomes"],
  hook: [{ text: "Patient records show more weight loss after surgery than on GLP-1 drugs.", source: barrett }],
  summary: [
    { text: "In US medical records, people lost more weight after surgery than on GLP-1 drugs, the class that includes semaglutide.", source: barrett },
    { text: "Those patients were not assigned at random, and the drug group mixed six medicines.", source: barrett },
    { text: "A 2026 analysis that linked separate trials found semaglutide’s short-term weight loss was not inferior to surgery.", source: network },
    { text: "Serious side effects were generally more common with surgery than with medicines.", source: network },
  ],
  direct: [
    { text: "We found no trial that randomly assigned people to semaglutide or surgery. The closest is an analysis that linked separate trials.", source: network },
    { text: "A 2025 study of patient records compared surgery with six GLP-1 drugs as one group. It did not report semaglutide alone in its summary.", source: barrett },
    { text: "A 2024 study in Israel also compared surgery with the drug class, and its authors describe those drugs as first generation.", source: dicker },
  ],
  mechanism: [
    { text: "Semaglutide copies GLP-1, a gut hormone. In STEP 1 it was given with diet and exercise support.", source: step1 },
    { text: "The operations are different from one another. One set of trials included gastric bypass, sleeve gastrectomy and gastric banding.", source: armms },
  ],
  differences: [
    {
      aspect: "Weight loss",
      a: { text: "Average loss of 14.9% after 68 weeks, against 2.4% with placebo, in a trial of 1,961 adults without diabetes.", source: step1 },
      b: { text: "Average loss of 28.3% in patient records. People on GLP-1 drugs as a class lost 10.3% in the same study.", source: barrett },
    },
    {
      aspect: "Diabetes over many years",
      a: { text: "STEP 1 excluded people with diabetes and lasted 68 weeks. It cannot answer this.", source: step1 },
      b: { text: "In pooled randomized trials, 18.2% were in remission at 7 years, against 6.2% with medical and lifestyle care.", source: armms },
    },
    {
      aspect: "Heart attacks and strokes",
      a: { text: "Fewer major events than placebo in SELECT, which enrolled people with heart disease and no diabetes.", source: select },
      b: { text: "No difference in major events from medical and lifestyle care in the pooled diabetes trials, which followed 262 people.", source: armms },
    },
    {
      aspect: "Known harms",
      a: { text: "Nausea and diarrhea were the most common. In STEP 1, 4.5% stopped treatment because of gut symptoms.", source: step1 },
      b: { text: "Anemia, fractures and gut problems were more common after surgery than with medical care.", source: armms },
    },
    {
      aspect: "What happens later",
      a: { text: "People regained about two-thirds of the lost weight in the year after semaglutide and lifestyle support ended.", source: extension },
      b: { text: "Diabetes can return. In a 10-year trial, 20 of 34 people in remission at 2 years later relapsed.", source: mingrone },
    },
  ],
  focusA: [
    { text: "The semaglutide question is what the drug does for weight and the heart against placebo. SELECT answers the heart question only for people who already had heart disease.", source: select },
  ],
  focusB: [
    { text: "The surgery question is how long the effect lasts. Pooled trials followed people for up to 12 years and still found better blood sugar control than medical and lifestyle care.", source: armms },
  ],
  combination: [
    { text: "Semaglutide has been tested after surgery. In a trial of 70 people who had lost less than 20% of their weight from an operation, it reduced weight more than placebo over 68 weeks.", source: bariStep },
    { text: "The trial does not show how using both compares with either one alone.", source: bariStep },
  ],
  findings: [
    { study: "Pooled randomized trials with long follow-up", text: "In 262 people with type 2 diabetes, blood sugar fell more after surgery than with medical and lifestyle care, at 7 and 12 years. A quarter of the medical group later had surgery.", source: armms },
    { study: "Randomized trial, 10-year follow-up", text: "Of 60 people with type 2 diabetes, 37.5% of those who had surgery stayed in remission for 10 years.", source: mingrone },
    { study: "Study of patient records", text: "Surgery was linked to more weight loss than GLP-1 drugs as a class. Weight data covered 1,548 of the 30,458 patients.", source: barrett },
    { study: "Matched study of patient records", text: "Among people with diabetes for 10 years or less, fewer died after surgery than on GLP-1 drugs as a class. There was no clear difference in people with longer-standing diabetes.", source: dicker },
    { study: "Network analysis of randomized trials", text: "Surgery appeared superior in the long term, where data on most medicines were lacking.", source: network },
  ],
  faqs: [
    { q: "Does surgery lead to more weight loss than semaglutide?", a: [
      { text: "Patient records suggest more weight loss with surgery than with GLP-1 drugs as a class.", source: barrett },
      { text: "An indirect analysis found semaglutide not inferior over the first year.", source: network },
      { text: "A randomized trial of the two would be needed to settle it.", source: network },
    ] },
    { q: "Do people live longer after surgery than on GLP-1 drugs?", a: [
      { text: "One matched study found fewer deaths after surgery in people with diabetes for 10 years or less. The study was not randomized, and it tested older drugs in the class.", source: dicker },
    ] },
  ],
};
