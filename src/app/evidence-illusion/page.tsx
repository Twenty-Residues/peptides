import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import bibliography from "@/lib/bibliography.json";
import { pageMetadata } from "@/lib/editorial";
import { doiMatches, registrations, reports, tests } from "@/lib/evidence-illusion";
import { empty, fragment } from "@/lib/literature";
import { site } from "@/lib/site";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { Collapse, Independence, Trace } from "./Plates";
import st from "./essay.module.css";

const path = "/evidence-illusion";
const title = "The Evidence Illusion";
const description = "Trace semaglutide papers to their trials, group duplicate identifiers and see how a BMJ correction changed a mortality estimate.";
export const metadata = pageMetadata(title, description, path);

const matches = doiMatches(Object.entries(bibliography).map(([id,fields])=>({id,fields})));
const handbook = "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-04";
const registry = (id:string) => "https://clinicaltrials.gov/study/"+id;
const paper = (id:string) => "https://pubmed.ncbi.nlm.nih.gov/"+id.slice(5)+"/";
const article = "https://doi.org/10.1136/bmj-2024-082583";
const correction = "https://doi.org/10.1136/bmj.r1098";
const sources = [
  ...reports.map(r=>({label:r.label+" · "+r.year,href:paper(r.id)})),
  ...registrations.map(r=>({label:r.label,href:registry(r.id)})),
  {label:"TESTS trial",href:article}, {label:"TESTS correction",href:correction},
  {label:"Cochrane Handbook, chapter 4",href:handbook},
];

function RecordLink({id}:{id:string}) {
  return <a href={"/sources"+fragment({...empty,record:id})}>{id}</a>;
}

// A shared log scale keeps reciprocal hazard ratios equidistant from 1.
function position(value:number) {
  return 50 + 50*Math.log(value)/Math.log(1.5);
}

export default function EvidenceIllusion() {
  return <main className={st.essay}>
    <JsonLd nodes={[breadcrumbs([{name:"Literature",path:"/sources"},{name:title,path}]),{
      "@type":"Article", headline:title, description, url:site.url+path, datePublished:"2026-12-31",
      publisher:{"@type":"Organization", name:site.name}, citation:sources.map(citation),
    }]}/>
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <a href="/sources">Literature</a> / <span aria-current="page">{title}</span></nav>
    <article>
      <header className={st.hero}>
        <div>
          <span className={st.kicker}>Reading the evidence · 01</span>
          <h1>The Evidence <em>Illusion</em></h1>
          <p>One paper can hide a second trial in plain sight.</p>
        </div>
        <Trace/>
      </header>

      <div className={st.intro}>
        <p>Take the three semaglutide papers above. Two describe the same trial. The third describes two trials. Count the papers and the trials and both totals come to three.</p>
        <p>The two counting errors cancel each other out. Count papers about weight and the apparent number of trials doubles. Count papers about Alzheimer’s disease and half the trials disappear.</p>
      </div>

      <nav className={st.contents} aria-label="Essay sections">
        <a href="#identifiers">01 · Identifiers</a><a href="#anatomy">02 · Participants</a>
        <a href="#correction">03 · Corrections</a><a href="#independence">04 · Independence</a>
      </nav>

      <section id="identifiers">
        <span className={st.kicker}>01 / The disappearing bibliography</span>
        <h2>Two addresses for one paper</h2>
        <p>A retatrutide structure paper has a <a href="https://pubmed.ncbi.nlm.nih.gov/39019866/">PubMed entry</a> and a <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11255275/">full text in PubMed Central</a>. Each database assigns its own identifier. Both entries list the same digital object identifier (DOI).</p>
        <Collapse matches={matches}/>
        <details className={st.ledger}>
          <summary>Inspect the {matches.length} DOI matches in the library</summary>
          <ol>{matches.map(g=><li key={g.doi}><b>{g.title}</b>
            <div>{g.ids.map(id=><RecordLink id={id} key={id}/>)}</div>
          </li>)}</ol>
        </details>
        <p>Matching ignores letter case and surrounding spaces. Records without a DOI stay separate. Registrations are excluded. A shared DOI helps identify the same publication. Different DOIs leave the question of shared participants open.</p>
      </section>

      <section id="anatomy">
        <span className={st.kicker}>02 / The anatomy of a study</span>
        <h2>The extra year is new.</h2>
        <p>STEP 1 randomized 1,961 adults with overweight or obesity and without diabetes to semaglutide or placebo alongside lifestyle intervention. At week 68, the trial interventions ended. Researchers followed a subset for another year.</p>
        <figure className={st.cohort}>
          <div><strong>1,961</strong> randomized <small>Week 0</small></div>
          <div aria-hidden="true"><span style={{width:(327/registrations[0].n*100)+"%"}}/></div>
          <div><strong>327</strong> in the extension analysis <small>Week 120</small></div>
          <figcaption>The gold segment shows the 327 people already counted in the original 1,961. Adding the samples would count them twice.</figcaption>
        </figure>
        <p>The <a href={paper(reports[0].id)}>primary report</a> measured weight change during treatment. The <a href={paper(reports[1].id)}>exploratory extension</a> examined what happened after withdrawal. Separate questions, one <a href={registry(registrations[0].id)}>randomized trial</a>.</p>

        <h3>Reverse the count.</h3>
        <p>In early symptomatic Alzheimer’s disease, <a href={paper(reports[2].id)}>one Lancet article</a> reported two placebo-controlled trials of oral semaglutide. Neither showed a significant slowing of clinical progression on the primary measure at 104 weeks.</p>
        <div className={st.pair}>{registrations.slice(1).map(r=>
          <a key={r.id} href={registry(r.id)}>{r.label}<strong>{r.n.toLocaleString("en-US")}</strong> randomized<small>{r.id} ↗</small></a>
        )}</div>
        <p className={st.note}>The registration numbers identify the two protocols. The paper reports the randomization counts for each. A registration alone cannot establish a result.</p>
      </section>

      <section id="correction">
        <span className={st.kicker}>03 / The correction layer</span>
        <h2>Same title. Different job.</h2>
        <p>The <a href={article}>TESTS trial report</a> and its <a href={correction}>BMJ correction</a> carry the same title and different DOIs. The second record documents a change to the first. Follow-up information for nine participants prompted an update to the survival analyses.</p>
        <figure className={st.plot}>
          <h3>Death within 28 days</h3>
          <figcaption>Thymosin α1 versus placebo in adults with sepsis. Hazard ratio with 95% confidence interval.</figcaption>
          {tests.map(row=><div key={row.id} className={st.estimate}>
            <div><b>{row.label}</b> <span>{row.date}</span></div>
            <div className={st.axis} aria-hidden="true">
              <i style={{left:position(row.low)+"%",width:(position(row.high)-position(row.low))+"%"}}/>
              <b style={{left:position(row.hr)+"%"}}/>
            </div>
            <div><strong>{row.hr}</strong> ({row.low} to {row.high})</div>
          </div>)}
          <figcaption>Both rows use the same logarithmic scale. The vertical line marks 1, the value for equal hazards. Both intervals include 1. The point estimate moved, and the trial still did not establish a difference in mortality.</figcaption>
        </figure>
        <p>For the current estimate, cite the corrected article. For the history of the change, cite the notice too. Neither use adds a second trial.</p>
        <p className={st.note}>Read the <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/">article</a> and <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12123687/">correction</a> in PubMed Central. Compare their library records, <RecordLink id={tests[0].id}/> and <RecordLink id={tests[1].id}/>, or visit the <a href="/retractions">publication notices register</a>.</p>
      </section>

      <section id="independence">
        <span className={st.kicker}>04 / The independence question</span>
        <h2>Three trials. One lead sponsor.</h2>
        <p>The registrations for <a href={registry(registrations[0].id)}>STEP 1</a>, <a href={registry(registrations[1].id)}>EVOKE</a> and <a href={registry(registrations[2].id)}>EVOKE+</a> all name Novo Nordisk A/S as lead sponsor. Each trial randomized participants separately. Shared sponsorship tells us who backed the work. It cannot settle whether a result is valid.</p>
        <Independence/>
        <p>Before counting confirmations, write down the claim. Then mark which reports share participants, which measure the same outcome, and who ran and funded each analysis. Leave an unknown relationship open.</p>
        <aside className={st.end}>
          <h3>Try it on another bibliography.</h3>
          <p>Find the registration number in the methods. Look for it again in the next paper. A repeated number is a reason to read both.</p>
          <Link href="/the-arithmetic-of-a-heart-attack">Count the people behind a composite endpoint →</Link><br/>
          <Link href="/the-missing-denominator">See one trial at three scales · The Missing Denominator →</Link><br/>
          <Link href="/before-you-know-the-ending">Try the editor’s chair · Before You Know the Ending →</Link><br/>
          <Link href="/the-molecules-that-changed-their-minds#exenatide">When a second trial changes the picture →</Link><br/>
          <a href="/sources">Explore the literature →</a><br/>
          <Link href="/museum-of-failed-peptides">Next essay · The Museum of Failed Peptides →</Link>
        </aside>
      </section>
      <footer>
        <p>Published December 31, 2026 · Methods essay · <a href={handbook}>Cochrane Handbook, chapter 4, section 4.6</a></p>
        <p>Source scope follows the <a href="/methodology">evidence tiers</a>. The phase 3 trial reports are Tier 1. The exploratory follow-up is Tier 2. Registry entries and the correction document study history. The examples are selected, and the DOI comparison uses the Peptides.info bibliography.</p>
      </footer>
    </article>
  </main>;
}
