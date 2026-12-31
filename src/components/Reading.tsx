import Link from "next/link";
import { feature, questions, type FeaturePath } from "@/lib/reading";

export function Questions() {
  return <section className="reading-questions" aria-labelledby="reading-title">
    <h2 id="reading-title">Start with a question.</h2>
    <p>Follow your curiosity through a century of peptide science.</p>
    <ul>{questions.map(({ label, path }) => (
      <li key={path}><Link href={path}>
        <span>{label}</span>
        <span>{feature(path).title}<span aria-hidden="true">&nbsp;→</span></span>
      </Link></li>
    ))}</ul>
  </section>;
}

export function NextRead({ from }: { from: FeaturePath }) {
  const { next, bridge } = feature(from);
  return <aside className="reading-next" aria-label="Next read">
    <span>Next read</span>
    <p>{bridge}</p>
    <Link href={next}>{feature(next).title}<span aria-hidden="true">&nbsp;→</span></Link>
  </aside>;
}
