import { routes } from "./discovery-routes";
import { exhibits } from "./museum";
import { stops } from "./peptide-century";

export const exercisePath = "/before-you-know-the-ending";

function opening(id: string, index: number) {
  const station = routes.find(r => r.id === id)!.stations[index];
  return { label: station.source, href: station.href };
}

export const cases = [
  {
    id: "exenatide", year: 2017, title: "What changed in Parkinson’s disease?",
    before: "A randomized trial with 62 participants reports a difference in motor scores favoring exenatide at 60 weeks. You have room for one headline.",
    source: opening("exenatide", 1),
    choices: [
      ["Exenatide slows the course of Parkinson’s disease", "That takes a step beyond the experiment. Symptom relief and slower progression could both produce a difference on the scale."],
      ["Motor scores favor exenatide in a small Parkinson’s trial", "This preserves the observation and leaves its cause open. Even if the next study disagrees, this headline can stand."],
    ],
    later: stops.find(s => s.id === "parkinsons")!,
    result: "The phase 3 trial randomized 194 people. At 96 weeks, it found no significant motor advantage for exenatide over placebo.",
    lesson: "What would have to be measured to distinguish feeling better today from losing function more slowly?",
  },
  {
    id: "semaglutide", year: 2017, title: "Who is missing from the headline?",
    before: "The FDA approves Ozempic to improve blood glucose control in adults with type 2 diabetes. Your editor wants to know what this means for heart attacks and strokes in people without diabetes.",
    source: opening("semaglutide", 0),
    choices: [
      ["Cardiovascular benefit without diabetes remains an open question", "The approval concerns a different outcome in a different population. The question deserves a trial of its own."],
      ["Semaglutide cuts cardiovascular risk in people without diabetes", "A later finding might make this look prescient. The approval in front of you cannot support it, and the headline leaves cardiovascular history unspecified."],
    ],
    later: stops.find(s => s.id === "select")!,
    result: "SELECT enrolled 17,604 adults with established cardiovascular disease, overweight or obesity and no history of diabetes. Cardiovascular death, nonfatal heart attack or nonfatal stroke occurred in 6.5% on semaglutide versus 8.0% on placebo.",
    lesson: "A prediction can come true and still have been a poor headline. Which readers would be included if you dropped the words “established cardiovascular disease”?",
  },
  {
    id: "serelaxin", year: 2013, title: "Which result gets the headline?",
    before: "Reading the January issue of The Lancet, you find two primary measures of breathlessness in RELAX-AHF. One favors serelaxin significantly and one does not. The researchers also report fewer deaths by day 180, a finding outside the primary endpoints.",
    source: exhibits.find(e => e.id === "serelaxin")!.sources[0],
    choices: [
      ["Serelaxin saves lives in acute heart failure", "You have promoted a mortality signal to a firm conclusion. With several outcomes under study, a favorable finding can arise by chance."],
      ["Mixed breathlessness results and a survival signal worth testing", "This gives both primary measures a place in the story. It also tells readers why a trial designed to test mortality would matter."],
    ],
    later: stops.find(s => s.id === "relax")!,
    result: "RELAX-AHF-2 made cardiovascular death by day 180 a primary endpoint. Rates were 8.7% with serelaxin and 8.9% with placebo. The difference was not statistically significant.",
    lesson: "Look closely at the deaths counted. The first report counted deaths from any cause. The later primary endpoint counted cardiovascular deaths. How much does that change the comparison?",
  },
];
