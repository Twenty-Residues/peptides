import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { area, groups, gap, headlines, paper } from "@/lib/select-outcomes";
import { site } from "@/lib/site";
import { breadcrumbs, citation } from "@/lib/structured-data";
import st from "./room.module.css";

const title = "The Missing Denominator";
const path = "/the-missing-denominator";
const description = "Read the SELECT semaglutide trial three ways. Compare the hazard ratio, absolute difference and event counts in two rooms of 1,000 dots.";
export const metadata = pageMetadata(title, description, path);
const [drug, placebo] = groups;

function Room({group:g}: {group: typeof groups[number]}) {
  return <figure>
    <figcaption><strong>{g.name}</strong> {g.events} of {g.total.toLocaleString("en-US")} · {(g.fraction*100).toFixed(1)}%</figcaption>
    <svg aria-hidden="true" viewBox="0 0 400 250">
      <defs>
        {["quiet","event"].map(kind=><pattern key={kind} id={g.id+kind} patternUnits="userSpaceOnUse" width="10" height="10">
          <circle cx="5" cy="5" r={kind==="event"?4:3} fill={kind==="event"?"var(--plum)":"#c5becd"}/>
        </pattern>)}
      </defs>
      <rect width="400" height="250" fill={"url(#"+g.id+"quiet)"}/>
      <path d={area(g.dots)} fill={"url(#"+g.id+"event)"}/>
    </svg>
    <p>About <b>{g.dots} in 1,000</b> had an event.</p>
  </figure>;
}

export default function Denominator() {
  return <main className={st.page}>
    <JsonLd nodes={[breadcrumbs([{name:"The Evidence Illusion",path:"/evidence-illusion"},{name:title,path}]),{
      "@type":"Article", headline:title, description, url:site.url+path, datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name}, citation:[citation(paper)],
    }]}/>
    <nav><Link href="/evidence-illusion">The Evidence Illusion</Link> / SELECT</nav>
    <header>
      <small>Reading a trial · Semaglutide</small>
      <h1>The Missing <em>Denominator</em></h1>
      <p>One trial supports three headlines. Each answers a different question.</p>
    </header>
    <p>In SELECT, 17,604 adults with cardiovascular disease took part in a randomized trial. Researchers counted the first of three events for each participant – cardiovascular death, nonfatal heart attack or nonfatal stroke.</p>
    <fieldset className={st.switch}>
      <legend>01 / The Headline Switch</legend>
      <div className={st.options}>
        {headlines.map((h,i)=><div key={h.label} className={st.choice}>
          <label><input type="radio" name="headline" defaultChecked={i===0} aria-controls={"headline-"+i}/>{h.label}</label>
          <div id={"headline-"+i} className={st.plate}>
            <strong>{h.value}</strong>
            <h2>{h.title}</h2>
            <p>{h.note}</p>
          </div>
        </div>)}
      </div>
    </fieldset>
    <section>
      <small>02 / The Thousand-Person Room</small>
      <h2>Look at the second row.</h2>
      <p>Each room holds 1,000 dots. The dark dots represent participants who had a primary event. Each row holds 40. The first row fills in both rooms.</p>
      <div className={st.rooms}>{groups.map(g=><Room key={g.id} group={g}/>)}</div>
      <p>The second rows differ by about <b>{Math.round(1000*gap)} dots per 1,000</b>. Each room scales its group’s observed proportion to the nearest whole dot. The dots have no individual identities. We cannot point to 15 particular people and say what would have happened to them on placebo.</p>
      <details>
        <summary>Why can’t I recover 20% from the dots?</summary>
        <p>Start with the exact counts. The calculation 1 − ({drug.events} ÷ {drug.total}) ÷ ({placebo.events} ÷ {placebo.total}) gives a relative difference of {(100*(1-drug.fraction/placebo.fraction)).toFixed(1)}% in the observed proportions.</p>
        <p>Now imagine every event in one room happened a year earlier, with the same number of events. The dots would stay put. A time-to-event analysis could change. The reported 20% comes from 1 − 0.80, using the trial’s hazard ratio.</p>
      </details>
    </section>
    <section>
      <small>03 / The Fine Print</small>
      <h2>Who got a seat in the room?</h2>
      <details><summary>Population · Who took part?</summary>
        <p>Participants were at least 45 years old, had established cardiovascular disease and a body mass index of at least 27, and had no history of diabetes. The rooms describe that study population.</p>
      </details>
      <details><summary>Time · How long did the study follow people?</summary>
        <p>Mean follow-up was 39.8 months. Individual follow-up varied. Reading these proportions as one-year risks would put the wrong clock on the comparison.</p>
      </details>
      <details><summary>Endpoint · What does one dot count?</summary>
        <p>A participant who had a nonfatal stroke and later died of cardiovascular causes contributes one dark dot. The first qualifying event sets the time. The combined result alone cannot tell us how each component changed.</p>
      </details>
      <details><summary>Uncertainty · How precise was the estimate?</summary>
        <p>The hazard ratio was 0.80 with a 95% confidence interval from 0.72 to 0.90. On the relative hazard scale that interval spans reductions of 10% to 28%. It describes uncertainty in the group comparison. It cannot predict an individual outcome.</p>
      </details>
      <p><a href={paper.href}>{paper.label} ↗</a></p>
    </section>
    <footer>
      <h2>Which headline stayed with you?</h2>
      <p>If changing the denominator changes how impressed you are, what exactly impressed you in the first place?</p>
      <Link href="/the-arithmetic-of-a-heart-attack">What can one dark dot contain? The Arithmetic of a Heart Attack →</Link><br/>
      <Link href="/before-you-know-the-ending#semaglutide">Return to 2017, before SELECT reported its answer →</Link>
    </footer>
  </main>;
}
