import { archivePath, portraits } from "./forgotten-hormones";
import { historyPath, eras } from "./hormone-history";
import { museumPath, exhibits } from "./museum";
import { discoveryPath, routes } from "./discovery-routes";
import { refs } from "./portrait-sources";
import { reports } from "./evidence-illusion";

export const centuryPath = "/the-peptide-century";
export const themes = {
  Signals:"How do organs communicate?",
  Design:"What can change in a molecule?",
  Reinvention:"Where else could it work?",
  Setbacks:"What ended, and why?",
  Evidence:"What did the study establish?",
};
type Theme = keyof typeof themes;
type Source = {label:string;href:string};

function portrait(id:string) {
  const p=portraits.find(x=>x.id===id)!;
  return {year:p.year, path:archivePath+"#"+id, source:{label:p.paper,href:p.original}};
}
function era(id:string) {
  const e=eras.find(x=>x.id===id)!;
  return {year:e.year,path:historyPath+"#"+id,source:e.sources[0]};
}
function exhibit(id:string) {
  const e=exhibits.find(x=>x.id===id)!;
  return {year:Number(e.year),path:museumPath+"#"+id,source:e.sources[e.sources.length-1]};
}
function route(id:string,index:number) {
  const s=routes.find(r=>r.id===id)!.stations[index];
  return {year:Number(s.date),path:discoveryPath+"#"+id,source:{label:s.source,href:s.href}};
}
function report(id:string) {
  const r=reports.find(x=>x.id==="PMID "+id)!;
  return {year:Number(r.year),path:"/evidence-illusion#anatomy",source:{label:r.label,href:"https://pubmed.ncbi.nlm.nih.gov/"+id+"/"}};
}
function stop(id:string,theme:Theme,base:{year:number;path:string;source:Source},title:string,text:string) {
  return {id,theme,...base,title,text};
}

export const stops = [
  stop("secretin","Signals",portrait("secretin"),"A message without a wire","Acid in the intestine prompted a response from the pancreas. Bayliss and Starling traced a message through the blood. They called it secretin. The word hormone would follow three years later."),
  stop("extract","Signals",era("extraction"),"The pancreas sends a message back","The organ that listened to secretin could send signals of its own. In Toronto, researchers saw blood sugar fall in diabetic animals after they received pancreatic extracts."),
  stop("purity","Evidence",era("purification"),"A clearer signal","James Collip improved the purity of pancreatic extracts. In January, the Toronto team observed lower blood sugar in a patient. An effect seen in animals had reached a human study."),
  stop("oxytocin","Design",era("synthesis"),"A drawing put to the test","The chemical synthesis of oxytocin let scientists start with a proposed structure and test whether the resulting molecule reproduced the activity of a pituitary hormone."),
  stop("gip","Signals",portrait("gip"),"An inhibitor stimulates","The name gastric inhibitory polypeptide recalled an effect in the stomach. Researchers showed that GIP could also stimulate insulin secretion in people. Two organs gave the same initials different meanings."),
  stop("somatostatin","Signals",portrait("somatostatin"),"A pause carries information","Another team reported a peptide that suppressed growth hormone release. A quiet interval could reflect an active inhibitory signal. Measuring the output alone could miss the message."),
  stop("desmopressin","Reinvention",route("desmopressin",1),"A second specialty","A vasopressin analogue studied for water balance appeared in a report on bleeding disorders. The investigators followed a different effect of desmopressin, this time on clotting."),
  stop("insulin","Design",era("recombinant"),"A new source for insulin","The FDA approved recombinant human insulin. The supply of this product could grow independently of the number of animal pancreases available."),
  stop("somatrem","Design",{...exhibit("growth-hormone"),source:exhibits.find(e=>e.id==="growth-hormone")!.sources[1]},"One letter longer","As US distribution of pituitary growth hormone ended, recombinant somatrem offered a different source. Its chain carried an extra amino acid. Replacing the source and matching the native sequence were separate advances."),
  stop("amylin","Signals",portrait("amylin"),"Insulin had company","A peptide linked to deposits in pancreatic islets acquired a second identity as amylin. Beta cells release it alongside insulin. One cell can send more than one message."),
  stop("complex","Design",{year:1992,path:"/guides/recombinant-human-growth-hormone",source:refs[5]},"One hormone, two partners","A crystal structure showed one human growth hormone molecule bound to two extracellular receptor domains. A chain of 191 amino acids had become a three-dimensional account of recognition."),
  stop("lispro","Design",era("engineering"),"Making insulin come apart","In insulin lispro, two neighboring amino acids trade positions. The change helps insulin molecules separate more quickly. Time had become a design goal."),
  stop("exubera","Setbacks",exhibit("exubera"),"An inhaler disappears","The manufacturer sought withdrawal of Exubera’s European authorization for commercial reasons. A different inhaled insulin reached US approval six years later. The product and the route had different futures."),
  stop("calcitonin","Setbacks",exhibit("calcitonin"),"One use ends","The European decision on calcitonin removed its osteoporosis use while retaining restricted uses for injectable forms. A withdrawal can apply to one indication within one jurisdiction."),
  stop("motor","Reinvention",route("exenatide",1),"A question moves into neurology","A small Parkinson’s trial reported a motor score difference favoring exenatide, a diabetes medicine. The result left open whether the underlying disease had slowed."),
  stop("relax","Setbacks",exhibit("serelaxin"),"Breathlessness and survival","The larger RELAX-AHF-2 trial found no significant reduction in worsening heart failure at five days or cardiovascular death at 180 days with serelaxin. A symptom score could never settle the survival question."),
  stop("extension","Evidence",report("35441470"),"An extra year, familiar faces","Researchers followed 327 participants from STEP 1 after treatment ended. A second paper added time to the record. The participants were already part of the first trial."),
  stop("select","Evidence",route("semaglutide",1),"Count the events","SELECT followed people with cardiovascular disease and overweight or obesity who had no history of diabetes. The semaglutide group had fewer major cardiovascular events than the placebo group."),
  stop("wegovy","Reinvention",route("semaglutide",2),"A trial becomes an indication","The FDA approved Wegovy injection to reduce cardiovascular risk in adults with cardiovascular disease and overweight or obesity. The label and the enrollment criteria tell slightly different stories."),
  stop("parkinsons","Setbacks",route("exenatide",2),"Eight years later","A phase 3 trial found no significant motor benefit from exenatide at 96 weeks. The earlier Parkinson’s signal had earned a larger test. It did not survive it."),
  stop("evoke","Evidence",report("41865758"),"Two trials under one title","One paper reported EVOKE and EVOKE+, two trials of oral semaglutide in early symptomatic Alzheimer’s disease. Neither showed significant slowing on the primary clinical measure. A single publication can hold two separate answers."),
];

export type Stop = typeof stops[number];
