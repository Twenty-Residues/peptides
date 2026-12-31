import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { stops, centuryPath as path } from "@/lib/peptide-century";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { site } from "@/lib/site";
import { Tour } from "./Tour";
import st from "./century.module.css";

const title = "The Peptide Century";
const description = "Explore peptide history from secretin in 1902 to clinical trials in 2026. Trace hormone signals, molecular design, new uses, setbacks and changing evidence.";
export const metadata = pageMetadata(title+" · 1902–2026",description,path);
const chapters = [
  [1902,"The organ that listened","The pancreas enters this story twice. First it receives instructions from the intestine. Then it becomes the source of a signal that travels through the body."],
  [1953,"From finding to making","Once a hormone could be made, researchers had a new way to ask how its structure accounted for its activity. Even the direction of a response could surprise them."],
  [1982,"The meaning of a copy","A change of source, a change of sequence and a change of timing are three different events. The histories of insulin and growth hormone separate them."],
  [2008,"The things that disappear","A product can leave the market while the idea behind it survives. A trial can end with an answer that narrows what anyone can claim."],
  [2022,"How many answers?","A study can generate two papers. One paper can describe two trials. In the final years of this collection, the unit worth counting keeps changing."],
] as const;

export default function Century(){
  const refs = new Map(stops.map(s=>[s.source.href,s.source] as const));
  return <main className={st.page}>
    <JsonLd nodes={[breadcrumbs([{name:"Literature",path:"/sources"},{name:title,path}]),{
      "@type":"Article",headline:title,description,url:site.url+path,datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name},citation:[...refs.values()].map(citation),
    }]}/>
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/sources">Literature</Link> / <span aria-current="page">{title}</span></nav>
    <header>
      <small>Interactive exhibition · 1902–2026</small>
      <h1>The Peptide <em>Century</em></h1>
      <p>How do we know what one organ says to another?</p>
    </header>
    <Tour items={stops}/>
    <p style={{textAlign:"center",marginTop:"1.4rem"}}><Link href="/before-you-know-the-ending">Before You Know the Ending · Choose a headline with only the evidence available then →</Link></p>
    <div className={st.intro}>
      <small>Complete chronology · {stops.length} stops</small>
      <p>In 1902, a pancreas responded to a message from the intestine. By 2026, researchers had asked whether a medicine modeled on a gut signal could slow a disease of the brain.</p>
      <p>What connects those experiments is the distance a claim has to travel, from a change in one organ to a change in someone’s life.</p>
    </div>
    {chapters.map(([year,name,lead],i)=><section className={st.chapter} key={year}>
      <small>Chapter 0{i+1} · {year}–{chapters[i+1]?chapters[i+1][0]-1:2026}</small>
      <h2>{name}</h2><p>{lead}</p>
      {stops.filter(s=>s.year>=year && s.year<(chapters[i+1]?.[0]??2027)).map(s=>
        <article id={s.id} key={s.id}>
          <a href={"#"+s.id} aria-label={"Permalink for "+s.title}>{s.year}</a>
          <div><small>{s.theme}</small><h3>{s.title}</h3><p>{s.text}</p>
            <a href={s.path}>Read the story →</a><a href={s.source.href}>{s.source.label} ↗</a>
          </div>
        </article>)}
    </section>)}
    <footer>
      <small>Curator’s note · December 31, 2026</small>
      <h2>Back to the first experiment</h2>
      <p>Secretin explained how a message could travel. It took another kind of experiment to find out whether changing a message helps a patient. The gap between those questions is where this history keeps unfolding.</p>
      <p>Dates mark selected reports, regulatory decisions and historical events. The collection follows six essays and includes unsuccessful trials. The literature explorer covers the wider bibliography.</p>
      <p><Link href="/the-body-keeps-time">Inside the 1968 sleep experiment · The Body Keeps Time →</Link></p>
      <Link href="/sources">Open the literature explorer →</Link>
    </footer>
  </main>;
}
