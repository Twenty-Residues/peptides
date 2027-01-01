import { NextRead } from "@/components/Reading";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { routes, discoveryPath as path } from "@/lib/discovery-routes";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { site } from "@/lib/site";
import { DiscoveryMap } from "./DiscoveryMap";
import st from "./map.module.css";

const title = "The Molecules That Changed Their Minds";
const description = "Trace desmopressin, semaglutide and exenatide across medical specialties. See which new uses earned approval and which early finding failed a larger test.";
export const metadata = pageMetadata(title,description,path);

export default function Discovery() {
  return <main data-feature="" className={st.essay}>
    <JsonLd nodes={[breadcrumbs([{name:"Literature",path:"/sources"},{name:title,path}]),{
      "@type":"Article",headline:title,description,url:site.url+path,datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name},
      citation:routes.flatMap(r=>r.stations.map(s=>citation({label:r.title+" · "+s.source,href:s.href}))),
    }]}/>
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/sources">Literature</Link> / <span aria-current="page">Discovery map</span></nav>
    <header>
      <small>History of medicine · Therapeutic reinvention</small>
      <h1>The Molecules That <em>Changed Their Minds</em></h1>
      <p>The first question scientists asked about a molecule was rarely the last.</p>
    </header>
    <DiscoveryMap/>
    <div className={st.lead}>
      <p>A kidney specialist measures urine volume. A hematologist measures clotting factors. In two papers published a year apart, both were studying the same molecule.</p>
      <p>Each story below turns on a change in what researchers counted. Only one ends with a larger trial overturning the promise of a smaller one.</p>
    </div>
    {routes.map((r,i)=><article key={r.id} id={r.id}>
      <small>0{i+1} · {r.title}</small>
      <h2>{r.headline}</h2>
      <p className={st.question}>{r.question}</p>
      <p>{r.turn}</p>
      <p>{r.finding}</p>
      {r.id==="semaglutide" && <figure>
        <h3>SELECT · First major cardiovascular event</h3>
        {[["Semaglutide",6.5],["Placebo",8.0]].map(([label,value])=>
          <div key={label} className={st.bar}><span>{label}</span>
            <span aria-hidden="true"><i style={{width:Number(value)*10+"%"}}/></span>
            <b>{Number(value).toFixed(1)}%</b>
          </div>)}
        <figcaption>Scale from 0 to 10%. The observed difference was 1.5 percentage points. The hazard ratio was 0.80 (95% confidence interval 0.72 to 0.90). The hazard ratio accounts for time to the event. <Link href="/peptides/semaglutide">Semaglutide profile →</Link></figcaption>
      </figure>}
      <aside><small>What the evidence supports</small>{r.limit}</aside>
      <div className={st.refs}>
        {r.stations.map(s=><a key={s.href} href={s.href}>{s.source} ↗</a>)}
        {r.id==="desmopressin" && <>
          <a href="https://www.niddk.nih.gov/health-information/kidney-disease/diabetes-insipidus">NIDDK · Water balance ↗</a>
          <a href="https://pubmed.ncbi.nlm.nih.gov/24703870/">Review · Clotting factors ↗</a>
        </>}
      </div>
      <Link href={r.onward.href}>{r.onward.label} →</Link>
    </article>)}
    <footer>
      <small>Reading room · December 31, 2026</small>
      <h2>Follow the endpoint.</h2>
      <p>A change in clotting factors, a count of heart attacks and a change in a motor score are different kinds of evidence. When a familiar drug appears in a new specialty, start with the outcome the researchers chose. Then ask who was studied, what the comparison was and how long it lasted.</p>
      <Link href="/sources">Explore the literature →</Link>
    </footer>
    <NextRead from="/the-molecules-that-changed-their-minds"/>
  </main>;
}
