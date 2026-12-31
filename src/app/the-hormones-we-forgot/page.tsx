import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/editorial";
import { portraits, archivePath as path } from "@/lib/forgotten-hormones";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { site } from "@/lib/site";
import { IndexCards } from "./IndexCards";
import st from "./archive.module.css";

const title = "The Hormones We Forgot";
const description = "Read the original papers behind secretin, GIP, somatostatin and amylin. Trace the discoveries that still shape diagnostic tests and modern peptide medicines.";
export const metadata = pageMetadata(title,description,path);

export default function Archive() {
  const sources = portraits.flatMap(e=>[{label:e.paper,href:e.original},...e.refs]);
  return <main className={st.archive}>
    <JsonLd nodes={[breadcrumbs([{name:"Literature",path:"/sources"},{name:title,path}]),{
      "@type":"Article",headline:title,description,url:site.url+path,datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name},citation:sources.map(citation),
    }]}/>
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/sources">Literature</Link> / <span aria-current="page">{title}</span></nav>
    <header className={st.cover}>
      <small>History of medicine · Four portraits</small>
      <h1>The Hormones <em>We Forgot</em></h1>
      <p>GIP kept its initials and changed their meaning.</p>
      <IndexCards/>
    </header>
    <div className={st.lead}>
      <p>Imagine searching a century of papers for the word “amylin.” An early report calls it “diabetes-associated peptide.” A search for “secretin” in titles alone could miss the paper that introduced it.</p>
      <p>Sometimes the history of a hormone slips out of sight because the vocabulary moved on. These four stories start with the words the researchers used at the time.</p>
    </div>
    {portraits.map(e=><article id={e.id} key={e.id}>
      <aside>
        <small>Archive · {e.year}</small>
        <h2>{e.name}</h2>
        <a href={e.original}><cite>{e.paper}</cite> ↗</a>
      </aside>
      <div className={st.story}>
        <h3>{e.heading}</h3>
        <p>{e.opening}</p><p>{e.history}</p><p>{e.legacy}</p>
        <div className={st.continuation}>
          <small>Where the story continues</small>
          <p>{e.now}</p>
          <Link href={e.path}>{e.link} →</Link>
        </div>
        <div className={st.refs}>{e.refs.map(r=><a key={r.href} href={r.href}>{r.label} ↗</a>)}</div>
      </div>
    </article>)}
    <footer>
      <small>Reading room · December 31, 2026</small>
      <h3>Try the old name first.</h3>
      <p>Compare two PubMed searches for papers published through 1990. Each searches titles alone. Look for titles that appear in only one list.</p>
      <div className={st.refs}>
        <a href="https://pubmed.ncbi.nlm.nih.gov/?term=amylin%5BTitle%5D+AND+1800%3A1990%5Bdp%5D">Amylin ↗</a>
        <a href="https://pubmed.ncbi.nlm.nih.gov/?term=%22islet+amyloid+polypeptide%22%5BTitle%5D+AND+1800%3A1990%5Bdp%5D">Islet amyloid polypeptide ↗</a>
      </div>
      <p>These live searches illustrate how wording affects retrieval. The dated sources beside each portrait document the history.</p>
      <p><Link href="/the-molecules-that-changed-their-minds">The Molecules That Changed Their Minds →</Link></p>
      <Link href="/evidence-illusion">Continue to The Evidence Illusion →</Link>
    </footer>
  </main>;
}
