import { NextRead } from "@/components/Reading";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { arms, combined, components, table } from "@/lib/select-composite";
import { paper } from "@/lib/select-outcomes";
import { site } from "@/lib/site";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { Sum, Timeline } from "./Counters";
import st from "./count.module.css";

const title = "The Arithmetic of a Heart Attack";
const path = "/the-arithmetic-of-a-heart-attack";
const description = "Explore SELECT’s composite cardiovascular endpoint. Count overlapping outcomes, follow two fictional patient histories and compare hazard ratios with confidence intervals.";
export const metadata = pageMetadata(title, description, path);

// Log hazard ratio scale from 0.5 to 2, centered on equal hazards.
const position = (n:number) => 50 * (1 + Math.log2(n));

export default function Arithmetic() {
  return <main data-feature="" className={st.page}>
    <JsonLd nodes={[breadcrumbs([{name:"The Evidence Illusion",path:"/evidence-illusion"},{name:title,path}]),{
      "@type":"Article", headline:title, description, url:site.url+path, datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name}, citation:[citation(paper)],
    }]}/>
    <nav><Link href="/evidence-illusion">The Evidence Illusion</Link> / SELECT</nav>
    <header>
      <small>Reading a trial · Composite endpoints</small>
      <h1>The Arithmetic of <em>a Heart Attack</em></h1>
      <p>One person can appear in three rows of a trial report.</p>
    </header>
    <section>
      <small>01 / The Impossible Sum</small>
      <h2>How many people had an event?</h2>
      <p>SELECT enrolled adults with established cardiovascular disease, overweight or obesity and no history of diabetes. Researchers followed {arms[0].total.toLocaleString("en-US")} participants assigned to semaglutide and {arms[1].total.toLocaleString("en-US")} assigned to placebo. Each row below counts people who experienced that outcome.</p>
      <Sum/>
      <details>
        <summary>Check the arithmetic in both groups</summary>
        {arms.map((g,i)=><p key={g.id}><b>{g.name}</b> · {components.map(c=>c.counts[i]).join(" + ")} = {g.sum} entries across the rows. The primary analysis counted {g.events} distinct people with an event.</p>)}
        <p>Two different outcomes for one person add one extra entry. Three add two. The totals alone leave the exact overlap unknown.</p>
      </details>
    </section>
    <section>
      <small>02 / One Patient, Three Events</small>
      <h2>The clock stops at the first event.</h2>
      <p>Step through either fictional history. The trial’s primary endpoint measures time to the first qualifying event. Later events still matter to the patient and may appear in other analyses.</p>
      <Timeline/>
      <p>At the last step, switch histories. Three events can occupy two rows or three. In both histories, one person reaches the composite endpoint.</p>
    </section>
    <section>
      <small>03 / The Composite Illusion</small>
      <h2>Which outcomes carry the evidence?</h2>
      <p>The primary result combines three outcomes. Open each row to see how much evidence supports a separate claim. The dot marks the hazard ratio for semaglutide versus placebo. The bar shows its 95% confidence interval.</p>
      <div className={st.axis}><span>0.5</span><span>1 · Equal hazards</span><span>2</span></div>
      {[combined,...components].map(r=><details key={r.name}>
        <summary>{r.name}
          <span className={st.track} aria-hidden="true">
            <i style={{left:position(r.low)+"%",width:(position(r.high)-position(r.low))+"%"}}/>
            <b style={{left:position(r.hr)+"%"}}/>
          </span>
          <span className={st.ratio}>HR {r.hr.toFixed(2)} · 95% CI {r.low.toFixed(2)}–{r.high.toFixed(2)}</span>
        </summary>
        <p>{r.counts[0]} participants on semaglutide · {r.counts[1]} on placebo</p>
        <p>{r.note}</p>
      </details>)}
      <p>All rows use the same logarithmic scale. A lower point estimate in one row does not establish a larger treatment effect than in another. That comparison needs its own statistical test.</p>
    </section>
    <footer>
      <h2>What disappeared in the total?</h2>
      <p>Imagine reading a chart that ends at someone’s first heart attack. For the primary analysis, the question is answered. For the person whose chart it is, the next morning matters too.</p>
      <p><a href={table.href}>{table.label} ↗</a><br/><a href={paper.href}>{paper.label} ↗</a></p>
    </footer>
    <NextRead from="/the-arithmetic-of-a-heart-attack"/>
  </main>;
}
