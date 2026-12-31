import { NextRead } from "@/components/Reading";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { readings } from "@/lib/endocrine-clock";
import { pageMetadata } from "@/lib/editorial";
import { site } from "@/lib/site";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { Clock, Pattern } from "./Clock";
import st from "./time.module.css";

const title = "The Body Keeps Time";
const path = "/the-body-keeps-time";
const description = "Explore growth hormone and sleep on a 24-hour clock. Compare virtual blood samples, revisit the 1968 experiment and see how the timing of hormone pulses matters.";
export const metadata = pageMetadata(title+" · Growth hormone and sleep",description,path);

export default function Time() {
  return <main data-feature="" className={st.page}>
    <JsonLd nodes={[breadcrumbs([{name:"The Peptide Century",path:"/the-peptide-century"},{name:title,path}]),{
      "@type":"Article", headline:title, description, url:site.url+path, datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name}, citation:readings.map(citation),
    }]}/>
    <nav><Link href="/the-peptide-century">The Peptide Century</Link> / Growth hormone</nav>
    <header>
      <small>The Body Keeps Time · 01</small>
      <h1>The Hormone That Waits <em>Until You Fall Asleep</em></h1>
      <p>A growth hormone peak moved when sleep moved.</p>
    </header>
    <p>In 1968, eight young adults went to sleep while researchers took blood samples. Over 38 nights, the investigators kept two records. One showed what the brain was doing. The other showed how much growth hormone was circulating.</p>
    <p>In seven participants, a surge in growth hormone accompanied the start of deep sleep. Then the researchers tried a simple change. They delayed sleep. <a href={readings[0].href}>The peak came later too.</a></p>
    <p>The familiar form of human <Link href="/glossary/growth-hormone">growth hormone</Link> has <Link href="/guides/recombinant-human-growth-hormone">191 amino acids</Link>. Read every one in order and you still won’t know when the next pulse will arrive.</p>
    <section id="clock">
      <small>01 / The Endocrine Clock</small>
      <h2>Same hour. Different nights.</h2>
      <p>Growth hormone (GH) can rise during waking hours too. In adults, one especially reproducible pulse occurs early in sleep, often near the first stretch of slow-wave sleep. <a href={readings[1].href}>Read the sleep physiology review ↗</a></p>
      <p>These fictional curves run from noon to noon. Height represents relative GH concentration. The shaded bands mark eight hours of sleep. Both nights have the same area under the curve by design. The timings and heights are illustrative, with no patient measurements or clinical thresholds.</p>
      <p>Sample both nights at <b>00:30</b>. Then choose <b>03:30</b> and sample again. Switch off Full curves to leave only the points you collected.</p>
      <Clock/>
    </section>
    <section id="sampling">
      <small>02 / The Sampling Paradox</small>
      <h2>Which night had more growth hormone?</h2>
      <p>The first pair of samples points to Night 1. Three hours later, Night 2 looks higher. Each comparison is accurate at its own instant. Neither tells us which curve encloses more area over the day.</p>
      <details><summary>Try to miss both peaks</summary>
        <p>Clear the samples. Move the clock to 20:00, sample both nights, then repeat at 10:00. Hide the curves. Four quiet observations can sit on either side of a busy night.</p>
        <p>The table labels each point using the surrounding curve. A single blood sample by itself cannot tell you whether a concentration is rising or falling.</p>
      </details>
      <p>Real people complicate the picture. In a <a href={readings[2].href}>2004 study of men working different schedules</a>, night workers had a smaller sleep-related pulse and large pulses at unpredictable times while awake. Sliding a sleep window across a chart cannot capture that variation.</p>
    </section>
    <section id="pulses">
      <small>03 / The Language of Pulses</small>
      <h2>Can a pause carry information?</h2>
      <p>So far we have changed when we listen. In 1978, researchers changed when a signal arrived. They studied a different hormone, gonadotropin-releasing hormone (GnRH), in rhesus monkeys with damage to the hypothalamus that interrupted reproductive signaling.</p>
      <p>Switch the incoming signal below. The lines illustrate timing only. The caption describes the pituitary response observed in the <a href={readings[3].href}>animal experiment</a>.</p>
      <Pattern/>
      <p>The result belongs to that hormone and animal model. It raises a question for any experiment on a pulsing system. If we hold the signal steady, which part of the message have we removed?</p>
    </section>
    <section id="experiment">
      <small>04 / The Historical Experiment</small>
      <h2>Two records, one night</h2>
      <p>Takahashi, Kipnis and Daughaday collected blood every 30 minutes through a catheter. They recorded electrical activity from the brain and movements of the eyes throughout the night. Those recordings let them line up the blood measurements with sleep stages.</p>
      <details><summary>What the team could see</summary>
        <p>The prominent GH peaks lasted roughly 1½ to 3½ hours. Smaller peaks sometimes accompanied later periods of deep sleep. The half-hour sampling schedule supplied several observations during a long rise and fall.</p>
      </details>
      <details><summary>What 38 nights could leave unresolved</summary>
        <p>Repeated nights gave the team more observations of eight people. The study could not establish a universal peak hour or reveal every change between draws. The authors measured circulating hormone, which reflects both release and clearance.</p>
      </details>
      <ol>{readings.map(r=><li key={r.href}><a href={r.href}>{r.label} ↗</a></li>)}</ol>
    </section>
    <footer>
      <p>A tube of blood has a time printed on its label. The other time that mattered in this experiment was how long the person had been asleep.</p>
    </footer>
    <NextRead from="/the-body-keeps-time"/>
  </main>;
}
