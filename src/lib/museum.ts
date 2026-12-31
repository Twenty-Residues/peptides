export const museumPath = "/museum-of-failed-peptides";

export type Exhibit = {
  id: string;
  year: string;
  name: string;
  label: string;
  object: string;
  before: string;
  turn: string;
  after: string;
  lesson: string;
  sources: {label:string; href:string}[];
};

export const exhibits: Exhibit[] = [
  {
    id:"insulin", year:"1982", name:"Animal insulin", label:"A supply constraint",
    object:"One pound of insulin",
    before:"In 1981, making that pound took 8,000 pounds of pancreatic glands from 23,500 animals. The FDA estimates it would have supplied 750 people for a year. A prescription depended on a supply chain that began at the slaughterhouse.",
    turn:"On October 28, 1982, the FDA approved Humulin, human insulin made with recombinant DNA technology. For this product, the supply of animal pancreases no longer set the production ceiling.",
    after:"The medical need for insulin continued. The new process changed both the source and the identity of the product, from an animal insulin to a human one. The approval date marks the arrival of an alternative. It gives no date for the last use of animal insulin.",
    lesson:"A medicine can work while its supply chain runs out of room.",
    sources:[
      {label:"FDA · 100 Years of Insulin",href:"https://www.fda.gov/about-fda/fda-history-exhibits/100-years-insulin"},
    ],
  },
  {
    id:"growth-hormone", year:"1985", name:"Pituitary growth hormone", label:"A source retired",
    object:"One extra amino acid",
    before:"In 1958, Maurice Raben reported treating a patient with growth hormone recovered from human pituitary glands. Unlike insulin, animal growth hormone had failed to produce the required effect in humans. The source had to change.",
    turn:"In 1985, three deaths from Creutzfeldt-Jakob disease among former recipients alerted US officials to a risk from pituitary material. The US distribution program ended. That year, recombinant somatrem offered a way to supply growth hormone without human donor tissue.",
    after:"The first recombinant version carried an extra methionine at the start of the chain. Somatrem had 192 amino acids. Somatropin has 191, matching the principal mature human form. The move away from donor tissue and the return to a 191-residue sequence were separate advances.",
    lesson:"The first replacement solved the sourcing problem with an extra letter still attached.",
    sources:[
      {label:"NIDDK · US pituitary program",href:"https://www.niddk.nih.gov/health-information/endocrine-diseases/national-hormone-pituitary-program"},
      {label:"Historical review · 1958 and 1985",href:"https://pmc.ncbi.nlm.nih.gov/articles/PMC8287422/"},
      {label:"Somatrem · 1986 report",href:"https://pubmed.ncbi.nlm.nih.gov/3296632/"},
      {label:"DailyMed · Somatropin, section 11",href:"https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=ffebf88b-d257-4542-9808-74d9b7167765"},
    ],
  },
  {
    id:"exubera", year:"2008", name:"Exubera", label:"A commercial exit",
    object:"The inhaler that left the market",
    before:"By 2006, insulin had reached a second turning point. The European Commission authorized Exubera, a powder that delivered human insulin through the lungs. The design question had shifted from where insulin came from to how it reached the body.",
    turn:"In 2008 the manufacturer sought withdrawal of the European authorization. The European Medicines Agency records the reason as commercial. That distinction matters when a product disappears from a pharmacy.",
    after:"In 2014 the US FDA approved Afrezza, another inhaled human insulin. These were different products in different jurisdictions. The later approval shows that the route remained open to development. It says nothing about whether the two products were interchangeable.",
    lesson:"The product left. The route survived.",
    sources:[
      {label:"EMA · Exubera withdrawal",href:"https://www.ema.europa.eu/en/medicines/human/EPAR/exubera"},
      {label:"FDA · Afrezza approval record",href:"https://purplebooksearch.fda.gov/index.cfm?blaNo=022472&event=productdetails"},
    ],
  },
  {
    id:"calcitonin", year:"2013", name:"Nasal calcitonin", label:"A use withdrawn",
    object:"A label with a line removed",
    before:"Calcitonin appeared in injectable medicines in 1973. Nasal preparations followed in 1987. In Europe the spray became a way to treat osteoporosis, a condition that can require years of care.",
    turn:"The European review weighed limited protection from vertebral fractures in postmenopausal osteoporosis against a small increased cancer risk observed in long-term trials. In 2012 the agency recommended ending osteoporosis use. The European Commission issued its decision in February 2013.",
    after:"The spray lost its only European use. The review retained injectable or infused calcitonin for restricted indications, including certain cases of Paget’s disease. The same hormone faced a different balance of benefit and risk when the condition and duration changed.",
    lesson:"A withdrawal has a geography, a formulation and an indication.",
    sources:[
      {label:"EMA · 2012 risk assessment",href:"https://www.ema.europa.eu/en/news/european-medicines-agency-recommends-limiting-long-term-use-calcitonin-medicines"},
      {label:"EMA · 2013 European decision",href:"https://www.ema.europa.eu/en/medicines/human/referrals/calcitonin"},
    ],
  },
  {
    id:"serelaxin", year:"2019", name:"Serelaxin", label:"A trial missed its endpoints",
    object:"Two ways to measure breathlessness",
    before:"Researchers tested serelaxin, recombinant human relaxin-2, in people hospitalized with acute heart failure. In the first RELAX-AHF trial, 1,161 people were randomized. One of two primary measures of breathlessness improved significantly against placebo. The other did not.",
    turn:"The larger RELAX-AHF-2 trial included 6,545 people in its main analysis. It found no significant reduction in either primary outcome, worsening heart failure through day 5 or cardiovascular death through day 180.",
    after:"By day 180, cardiovascular death occurred in 8.7% of the serelaxin group and 8.9% of the placebo group. The hazard ratio was 0.98, with a 95% confidence interval of 0.83 to 1.15. The data leave uncertainty in both directions. A symptom score alone could never answer the survival question.",
    lesson:"A person can breathe more easily today. Survival six months later requires its own test.",
    sources:[
      {label:"RELAX-AHF · The Lancet",href:"https://pubmed.ncbi.nlm.nih.gov/23141816/"},
      {label:"RELAX-AHF-2 · NEJM",href:"https://pubmed.ncbi.nlm.nih.gov/31433919/"},
    ],
  },
];
