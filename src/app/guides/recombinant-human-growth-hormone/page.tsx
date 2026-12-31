import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs, citation } from "@/lib/structured-data";
import { pageMetadata } from "@/lib/editorial";
import { site } from "@/lib/site";
import { Counts, Explorer } from "./Explorer";
import st from "./portrait.module.css";

const path = "/guides/recombinant-human-growth-hormone";
const title = "191 Amino Acids — Recombinant Human Growth Hormone";
const description = "Count the residues of somatropin, rotate the growth hormone receptor complex and find the seven positions missing from its experimental backbone trace.";
export const metadata = pageMetadata(title, description, path);
const refs = [
  ["GENOTROPIN · Somatropin prescribing information, sections 11 and 12", "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=ffebf88b-d257-4542-9808-74d9b7167765"],
  ["UniProt P01241 · Human somatotropin, sequence and processing", "https://www.uniprot.org/uniprotkb/P01241/entry"],
  ["Somatrem and the additional methionine · PMID 3296632", "https://pubmed.ncbi.nlm.nih.gov/3296632/"],
  ["RCSB PDB 3HHR · Experimental coordinates and validation", "https://www.rcsb.org/structure/3HHR"],
  ["3HHR coordinate file · DBREF, SEQRES, HELIX, SSBOND and remarks 465 and 470", "https://files.rcsb.org/download/3HHR.pdb"],
  ["de Vos, Ultsch & Kossiakoff · Science, 1992 · PMID 1549776", "https://pubmed.ncbi.nlm.nih.gov/1549776/"],
  ["Goeddel and colleagues · Nature, 1979 · PMID 386136", "https://pubmed.ncbi.nlm.nih.gov/386136/"],
  ["Stanley and colleagues · GH pulsatility in healthy men, 2011 · PMID 20943777", "https://pubmed.ncbi.nlm.nih.gov/20943777/"],
  ["UniProt P10912 · Human growth hormone receptor", "https://www.uniprot.org/uniprotkb/P10912/entry"],
].map(([label,href])=>({label,href}));

function note(...numbers: number[]) {
  return numbers.map(i=><sup key={i}><a href={`#source-${i}`} aria-label={refs[i-1].label}>[{i}]</a></sup>);
}

export default function Portrait() {
  return <main className={st.article}>
    <JsonLd nodes={[breadcrumbs([{name:"Guides",path:"/guides"},{name:title,path}]),{
      "@type":"Article", headline:title, description, url:site.url+path, datePublished:"2026-12-31",
      publisher:{"@type":"Organization",name:site.name}, citation:refs.map(citation),
      about:{"@type":"Protein",name:"Human somatotropin",sameAs:refs[1].href},
      mentions:{"@type":"Protein",name:"Growth hormone receptor",sameAs:refs[8].href},
    }]} />
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/guides">Guides</Link> / <span aria-current="page">191 amino acids</span></nav>
    <header className={st.hero}>
      <b aria-hidden="true">191</b>
      <div><small>Molecular portrait · 01</small>
        <h1><span className="sr-only">191 </span>Amino acids</h1>
        <p>Recombinant human growth hormone, from the first phenylalanine to the last.</p>
      </div>
    </header>
    <p className={st.lead}>A pharmacist counts 191. A geneticist finds 217. Open a celebrated crystal structure and you can draw only 184 points. Where did the others go?</p>
    <section className={st.chapter}>
      <small>01 / The label</small>
      <h2>What exactly are we counting?</h2>
      <p>Start with the description of somatropin on the GENOTROPIN label. It gives two numbers for the protein. One is a count of 191 amino acid residues. The other is a molecular mass of 22,124 daltons. That second number is why this form of human growth hormone is often called 22 kDa GH.{note(1)}</p>
      <p>The small word doing the most work here is <em>form</em>. The human body produces more than one form of GH. This portrait follows the principal 22 kDa sequence. Change what you count and the number changes with it.{note(2)}</p>
      <p>Choose a record below. Each dot represents one position. The rows wrap every 31 positions simply to fit the page.</p>
    </section>
    <Counts />
    <section className={st.chapter}>
      <small>02 / The sequence</small>
      <h2>The first letter is the twenty-seventh.</h2>
      <p>At the start of the canonical human GH1 precursor sits a 26-residue signal peptide. It helps direct the newly made chain into the cell’s secretory pathway. After that segment is removed, phenylalanine 27 becomes phenylalanine 1 of the mature hormone. The last residue, also phenylalanine, is 217 in one system and 191 in the other.{note(2)}</p>
      <blockquote>Two papers can name different positions and still be pointing to the same atom.</blockquote>
      <p>Try this with the first disulfide bridge. UniProt lists cysteines 79 and 191. Subtract 26 from each number. In the mature chain, the same bridge joins 53 and 165. The second joins 182 and 189.{note(2,5)}</p>
      <details><summary>So which amino acid is residue 191?</summary>
        <p>In the precursor it is cysteine, part of that first bridge. In the mature chain it is the terminal phenylalanine. A residue number needs a reference sequence, just as a page number needs an edition.</p>
      </details>
    </section>
    <section id="fold" className={st.chapter}>
      <small>03 / The fold</small>
      <h2>112 places apart. Neighbours in space.</h2>
      <p>Start at Cys 53. Jump to its partner, Cys 165. Watch how far the selection travels down the sequence and how little the white ring moves in space. Folding brings the two side chains close enough to form a covalent bond.{note(5)}</p>
      <p>Select a letter or use the residue slider. Gold marks the four principal helices. The dashed cells show where this particular model has no alpha carbon.</p>
    </section>
    <Explorer />
    <p className={st.caption}>Plate 01 · Experimental X-ray model <a href={refs[3].href}>3HHR</a>, 2.8 Å resolution. Lines connect consecutive alpha carbons, rounded to 0.1 Å. Pink lines mark paired cysteines schematically. The ring shows a projected position, even when it lies behind the chain. This view omits side chains and does not simulate motion.{note(4,5)}</p>
    <section className={st.chapter}>
      <small>04 / The experiment</small>
      <h2>Seven missing points. Three different reasons.</h2>
      <p>The coordinate file contains its own detective story. Chain A lists 190 residues. Its sequence agrees with the first 190 of the mature hormone. The terminal phenylalanine, 191, is outside that deposited sequence.{note(2,5)}</p>
      <p>Now select <strong>148</strong>. Threonine is present in the record, but only its backbone nitrogen has coordinates. The alpha carbon needed for our trace is missing. At <strong>149–153</strong>, the experiment did not locate the five residues at all. The trace picks up again at 154.{note(5)}</p>
      <blockquote>191 − 1 − 1 − 5 = 184 visible positions.</blockquote>
      <p>Drawing a smooth line across that opening would make an attractive picture. It would also turn missing observations into an invented path.</p>
      <p>Select <strong>With receptors</strong> in the <a href="#fold">structure explorer</a>. One four-helix hormone contacts two copies of the extracellular portion of the growth hormone receptor. The two copies bind different surfaces of the hormone. What the crystal cannot show is the timing of events across a living cell membrane.{note(4,6,9)}</p>
    </section>
    <section className={st.chapter}>
      <small>05 / The recombinant era</small>
      <h2>One extra letter made history.</h2>
      <p><strong>1979.</strong> Goeddel and colleagues reported direct expression of a human growth hormone coding sequence in bacteria. A new question came into focus. How closely did the manufactured protein correspond to the pituitary hormone?{note(7)}</p>
      <p><strong>1986.</strong> A contemporary account describes somatrem. Its chain starts with an additional methionine, followed by the 191 residues of the hormone. That makes 192. The extra methionine is distinct from the signal peptide of the human precursor.{note(3)}</p>
      <p><strong>1992.</strong> The receptor complex published in <em>Science</em> made another comparison possible. Researchers could place findings from earlier mutation studies onto the actual contact surfaces of the hormone and receptor.{note(6)}</p>
      <p>Somatropin matches the 191-residue sequence described on the label. A count alone cannot establish the order of those residues, their folding, the purity of a sample or how a finished medicine performs. Even swapping two different letters would preserve both the count and the total molecular mass.{note(1)}</p>
    </section>
    <section id="signal" className={st.chapter}>
      <small>06 / The signal</small>
      <h2>A sequence has no clock.</h2>
      <p>Supplying somatropin introduces GH itself. A <Link href="/glossary/secretagogue">secretagogue</Link> acts upstream. Consider <Link href="/peptides/tesamorelin">tesamorelin</Link>, an analogue of <Link href="/glossary/ghrh">growth hormone-releasing hormone</Link>. In a study of 13 healthy men, investigators asked how the pattern of endogenous GH release changed over two weeks.{note(8)}</p>
      <p>One analysis found larger GH pulses without a statistically significant change in their number. A higher average could have hidden that distinction. The study addressed secretion in a small group over a short period. It cannot establish equivalent clinical effects for two different interventions.{note(8)}</p>
      <p><Link href="/glossary/igf-1">IGF-1</Link> adds another layer. Its concentration can rise in response to GH, but a downstream measurement cannot reconstruct the timing of every preceding GH pulse.{note(1,8)}</p>
      <blockquote>Read a sequence for identity. Read a structure for arrangement. Read a time series for rhythm. Then ask what changed for the patient.</blockquote>
      <p>Return to the <Link href="/glossary/growth-hormone">growth hormone definition</Link>, compare <Link href="/compare/tesamorelin-vs-cjc-1295">two GHRH analogues</Link>, or explore <Link href="/structures">other receptor structures</Link>.</p>
    </section>
    <footer className={st.sources}>
      <small className={st.kicker}>Reading room · 31 December 2026</small>
      <h2>Check the count</h2>
      <p>For the shortest route through the evidence, compare section 11 of the label with the chain annotation in UniProt. Then search the coordinate file for REMARK 465 and REMARK 470.</p>
      <ol>{refs.map((r,i)=><li id={`source-${i+1}`} key={r.href}><a href={r.href}>{r.label}</a></li>)}</ol>
      <Link href="/guides">All guides →</Link>
    </footer>
  </main>;
}
