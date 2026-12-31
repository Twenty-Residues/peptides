import Link from "next/link";
import type { Section } from "@/lib/editorial";
import { RecordPage } from "./EditorialRecord";

export function SectionIndex({ section: s, children }: { section: Section; children: React.ReactNode }) {
  return (
    <RecordPage title={s.title} trail={[{ name: s.title, path: s.path }]}>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink/85">{children}</p>
      {s.path === "/guides" && <div className="mt-8"><Link href="/guides/recombinant-human-growth-hormone" className="group flex items-center gap-5 rounded-xl bg-plum px-5 py-5 text-surface sm:gap-8 sm:px-8">
          <span className="font-serif text-6xl text-gold sm:text-7xl">191</span>
          <span><span className="block text-xs uppercase tracking-widest text-gold">Molecular portrait</span>
          <span className="mt-1 block font-serif text-xl leading-tight group-hover:underline sm:text-2xl">Growth hormone, one amino acid at a time →</span></span>
        </Link></div>}
      {s.entries.length ? (
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {s.entries.map(e => (
            <li key={e.slug} className="py-5">
              <Link href={`${s.path}/${e.slug}`} className="text-lg font-medium text-plum-500 underline-offset-4 hover:underline">{e.title}</Link>
              <p className="mt-1 max-w-prose leading-relaxed text-ink/75">{e.line}</p>
            </li>
          ))}
        </ul>
      ) : <p className="mt-10 text-muted">Nothing is published here yet.</p>}
    </RecordPage>
  );
}
