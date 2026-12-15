import Link from "next/link";
import type { Supersession } from "@/lib/peptides";

/**
 * Shown directly under a claim (or above an entry's evidence) that a newer
 * record has overtaken. The note says what changed; the link goes to it.
 */
export function SupersededBanner({
  s,
  scope,
  className = "",
}: {
  s: Supersession;
  scope: "claim" | "entry";
  className?: string;
}) {
  const internal = s.href.startsWith("/");
  const linkClass =
    "inline-flex min-h-6 items-center font-medium text-plum-500 underline underline-offset-4 hover:text-plum-600";
  return (
    <div
      role="note"
      aria-label={scope === "claim" ? "This claim has been superseded" : "This entry has been superseded"}
      className={`border-l-4 border-plum bg-plum-050 py-2 pr-3 pl-4 text-sm leading-relaxed text-ink/85 ${className}`}
    >
      <p>
        <span className="font-semibold text-plum">Superseded.</span>{" "}
        {s.note}{" "}
        {internal ? (
          <Link href={s.href} className={linkClass}>
            See the record
          </Link>
        ) : (
          <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            See the record
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </p>
    </div>
  );
}
