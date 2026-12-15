/**
 * The site-wide disclaimer. One wording, used everywhere it appears, so the
 * footer and the monographs can never drift apart.
 */
export const DISCLAIMER =
  "Peptides.info is an independent educational reference on peptide research. It isn't medical advice, and we don't sell, supply, or recommend any product. Many compounds covered here are investigational and not approved for human use.";

export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p role="note" className={`leading-relaxed ${className}`}>
      {DISCLAIMER}
    </p>
  );
}
