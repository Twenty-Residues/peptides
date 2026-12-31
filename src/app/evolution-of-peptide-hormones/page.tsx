import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { eras, historyPath as path } from "@/lib/hormone-history";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { site } from "@/lib/site";
import { Compare } from "./Compare";
import st from "./history.module.css";

const title = "The Evolution of Peptide Hormones";
const description = "Compare five advances in hormone medicine, from pancreatic extracts in 1921 to the contrasting time courses of engineered insulin analogues in 1996 and 2024.";
export const metadata = pageMetadata(title,description,path);
const sources = new Map(eras.flatMap(e=>e.sources.map(s=>[s.href,s] as const)));

export default function Evolution() {
  return <main className={st.history}>
    <JsonLd nodes={[breadcrumbs([{name:"Literature",path:"/sources"},{name:title,path}]),{
      "@type":"Article",headline:title,description,url:site.url+path,datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name},citation:[...sources.values()].map(citation),
    }]}/>
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/sources">Literature</Link> / <span aria-current="page">Hormone history</span></nav>
    <header className={st.cover}>
      <small>History of medicine · 1921–2024</small>
      <h1>The Evolution of <em>Peptide Hormones</em></h1>
      <p>Before we could write hormones, we had to harvest them.</p>
      <nav aria-label="Five advances">{eras.map(e=><a key={e.id} href={"#"+e.id}>
        <strong>{e.year}</strong><span>{e.name}</span>
      </a>)}</nav>
    </header>
    <div className={st.lead}>
      <p>In 1921, the challenge was to find the active substance in a pancreas. By 1996, scientists had a different ambition. They wanted insulin to come apart faster.</p>
      <p>Follow insulin across a century, with a detour through oxytocin and growth hormone. The dates mark selected experiments and approvals. Each method still has work to do.</p>
    </div>
    <Compare/>
    {eras.map((e,i)=><section key={e.id} id={e.id} className={st.chapter}>
      <aside><small>0{i+1} / {e.name}</small><strong>{e.year}</strong>{e.subject}</aside>
      <div>
        <h2>{e.title}</h2>
        <p>{e.text}</p><p>{e.insight}</p>
        {e.id==="recombinant" && <Link href="/guides/recombinant-human-growth-hormone">Count the 191 amino acids →</Link>}
        {e.id==="engineering" && <figure className={st.clocks}>
          <div><small>1996 · United States</small><b>Lispro</b>Faster separation into individual molecules</div>
          <div><small>2024 · European Union</small><b>Icodec</b>Prolonged action through reversible binding</div>
          <figcaption>Two approvals, two design goals. These dates describe regulatory decisions in different jurisdictions. The comparison concerns mechanisms, not relative clinical benefit.</figcaption>
        </figure>}
        <div className={st.refs}>{e.sources.map(s=><a key={s.href} href={s.href}>{s.label} ↗</a>)}</div>
      </div>
    </section>)}
    <footer>
      <small>Afterword · December 31, 2026</small>
      <h2>What counts as a faithful copy?</h2>
      <p>A matching amino acid sequence answers a question about identity. A working pancreas also changes its output over time. Once scientists could reproduce the molecule, they still had to reckon with the rhythm of the organ.</p>
      <p><Link href="/the-hormones-we-forgot">Next collection · The Hormones We Forgot →</Link></p>
      <Link href="/museum-of-failed-peptides#insulin">Visit the museum’s first insulin exhibit →</Link>
    </footer>
  </main>;
}
