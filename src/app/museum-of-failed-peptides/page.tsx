import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { site } from "@/lib/site";
import { exhibits, museumPath as path } from "@/lib/museum";
import st from "./museum.module.css";

const title = "The Museum of Failed Peptides";
const description = "Five histories of peptide hormones, from animal insulin and pituitary growth hormone to inhaled insulin, nasal calcitonin and an unconfirmed survival benefit.";
export const metadata = pageMetadata(title,description,path);

// Symbolic catalogue illustrations, not molecular structures or device specifications.
function Plate({id}:{id:string}) {
  const art: Record<string,React.ReactNode> = {
    insulin: <>
      <path d="M41 17h38v12H41z M46 29v10q0 5-9 10v48q0 6 6 6h34q6 0 6-6V49q-9-5-9-10V29 M37 54h46M37 87h46M46 61v18M50 61v18"/>
      <path stroke="var(--gold)" d="M58 65h17m-17 6h12m-12 6h16"/>
    </>,
    "growth-hormone": <>
      <path d="M24 36H85a12 12 0 0 1 0 24H35a12 12 0 0 0 0 24h62"/>
      {[36,60,84].map(y=>[45,65,85].map(x=><circle key={x+"-"+y} cx={x} cy={y} r="5" fill="var(--plum)"/>))}
      <circle cx="24" cy="36" r="8" fill="var(--gold)" stroke="none"/>
    </>,
    exubera: <>
      <path d="M55 18v35L32 72m33-54v35l23 19M49 43C32 31 12 79 18 96q5 8 31-5ZM71 43c17-12 37 36 31 53q-5 8-31-5Z"/>
      {[22,30,38,46,54].map(y=><circle key={y} cx="60" cy={y} r="2" fill="var(--gold)" stroke="none"/>)}
    </>,
    calcitonin: <>
      <path d="M31 18h44l14 14v70H31zM75 18v14h14M42 44h36M42 54h30M42 64h35M42 74h29M42 84h34"/>
      <path stroke="var(--gold)" strokeWidth="4" d="M37 64h46"/>
    </>,
    serelaxin: <>
      <path d="M60 99 22 60C-2 30 38 5 60 36c22-31 62-6 38 24Z"/>
      <path stroke="var(--gold)" d="M10 60h32l8-13 10 29 10-26 6 10h34"/>
    </>,
  };
  return <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    <circle cx="60" cy="60" r="57" strokeDasharray="1 5" opacity=".45"/>{art[id]}
  </svg>;
}

export default function Museum() {
  return <main className={st.museum}>
    <JsonLd nodes={[breadcrumbs([{name:"Literature",path:"/sources"},{name:title,path}]),{
      "@type":"Article",headline:title,description,url:site.url+path,datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name},citation:exhibits.flatMap(e=>e.sources.map(citation)),
    }]}/>
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/sources">Literature</Link> / <span aria-current="page">Museum</span></nav>
    <header className={st.hall}>
      <small>Peptides.info · Special collection 01</small>
      <h1>The Museum of <em>Failed Peptides</em></h1>
      <p>Some of the most important exhibits worked.</p>
      <nav aria-label="Choose an exhibit">{exhibits.map(e=>
        <a key={e.id} href={"#"+e.id}><Plate id={e.id}/><b>{e.year}</b>{e.name}</a>
      )}</nav>
    </header>
    <div className={st.intro}>
      <p>A vial leaves a pharmacy shelf. Its absence tells us almost nothing. A factory may have found a better source. A company may have stopped selling it. A trial may have overturned the reason for prescribing it.</p>
      <p>These five labels record what changed. Open each one to see what survived.</p>
    </div>
    {exhibits.map((e,i)=><section key={e.id} id={e.id} className={st.case}>
      <div className={st.plate}>
        <small>Exhibit 0{i+1}</small><Plate id={e.id}/><strong>{e.year}</strong>
        <span>{e.label}</span>
      </div>
      <div className={st.body}>
        <small>{e.name}</small><h2>{e.object}</h2>
        <p>{e.before}</p><p>{e.turn}</p>
        <details>
          <summary>What survived</summary>
          <p>{e.after}</p>
          <blockquote>{e.lesson}</blockquote>
          {e.id==="growth-hormone" && <Link href="/guides/recombinant-human-growth-hormone">Explore the 191 amino acids →</Link>}
          {e.id==="insulin" && <a href="#exubera">Follow insulin to the inhaler →</a>}
          {e.id==="serelaxin" && <Link href="/evidence-illusion">How trial reports can mislead →</Link>}
        </details>
        <div className={st.refs}>{e.sources.map(s=><a key={s.href} href={s.href}>{s.label} ↗</a>)}</div>
      </div>
    </section>)}
    <footer>
      <small>Exit label · December 31, 2026</small>
      <h2>What became obsolete?</h2>
      <p>In the first two cases, a source of supply. In the third, a commercial product. In the fourth, a particular medical use in Europe. In the fifth, a prediction about clinical outcomes failed its test.</p>
      <p>The most revealing object in this museum is the second insulin exhibit. In 1982, innovation changed where insulin came from. In 2008, an inhaler disappeared. Six years later another arrived. The history of one hormone contains all three events.</p>
      <p><Link href="/evolution-of-peptide-hormones">Continue to The Evolution of Peptide Hormones →</Link></p>
      <p><Link href="/the-hormones-we-forgot">Four portraits · The Hormones We Forgot →</Link></p>
      <Link href="/sources">Return to the literature explorer →</Link>
    </footer>
  </main>;
}
