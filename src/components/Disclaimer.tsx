/**
 * The site-wide disclaimer. One wording, used everywhere it appears, so the
 * footer and the monographs can never drift apart.
 */
export const DISCLAIMER =
  "Peptides.info is an educational reference. Nothing here is medical advice. We sell no products and endorse none, and many peptides discussed are not approved for human use.";

export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p role="note" className={`leading-relaxed ${className}`}>
      {DISCLAIMER}
    </p>
  );
}
