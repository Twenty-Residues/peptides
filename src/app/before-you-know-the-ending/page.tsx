import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { cases, exercisePath as path } from "@/lib/headline-cases";
import { centuryPath } from "@/lib/peptide-century";
import { site } from "@/lib/site";
import { breadcrumbs, citation } from "@/lib/structured-data";
import st from "./editor.module.css";

const title = "Before You Know the Ending";
const description = "Choose a headline for three peptide studies, then open the follow-up evidence on exenatide, semaglutide and serelaxin. Explore hindsight bias in medical reporting.";
export const metadata = pageMetadata(title, description, path);

export default function Editor() {
  return <main className={st.page}>
    <JsonLd nodes={[breadcrumbs([{name:"The Peptide Century",path:centuryPath},{name:title,path}]), {
      "@type":"Article", headline:title, description, url:site.url+path, datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name},
      citation:cases.flatMap(c=>[c.source,c.later.source]).map(citation),
    }]}/>
    <nav aria-label="Breadcrumb"><Link href={centuryPath}>The Peptide Century</Link> / Editor’s desk</nav>
    <header>
      <small>Three decisions · Six sources</small>
      <h1>Before You Know <em>the Ending</em></h1>
      <p>Tomorrow’s paper goes to press in ten minutes. The next result is years away.</p>
    </header>
    <p>Choose the headline you would print using only the evidence on your desk. Open either draft for an editorial note, then break the seal on the later study. These headlines are exercises written for this collection.</p>
    {cases.map((c,i)=><article key={c.id} id={c.id}>
      <small>File 0{i+1}  /  {c.year}  /  {c.id}</small>
      <h2>{c.title}</h2>
      <p>{c.before}</p>
      <a href={c.source.href}>{c.source.label} ↗</a>
      <h3>Which draft would you print?</h3>
      {c.choices.map(([headline,note],j)=><details key={headline} name={c.id}>
        <summary><span>{j===0?"A":"B"}</span>{headline}</summary>
        <p>{note}</p>
      </details>)}
      <details className={st.seal}>
        <summary>Open the {c.later.year} record · {c.later.year-c.year} years later</summary>
        <p>{c.result}</p>
        <p><em>{c.lesson}</em></p>
        <a href={c.later.source.href}>{c.later.source.label} ↗</a>
        <Link href={centuryPath+"#"+c.later.id}>Locate in the chronology →</Link>
      </details>
    </article>)}
    <footer>
      <h2>Now take the dates away.</h2>
      <p>Imagine the later results had gone the other way. Which of your headlines would need a correction? Which would simply need a sequel?</p>
      <Link href="/the-missing-denominator">Read the SELECT numbers three ways · The Missing Denominator →</Link><br/>
      <Link href="/evidence-illusion">Read The Evidence Illusion →</Link>
    </footer>
  </main>;
}
