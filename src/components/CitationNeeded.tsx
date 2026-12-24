/** An open hole, shown where a source number would be. Never hide one. */
export function CitationNeeded({ gap }: { gap: string }) {
  return (
    <span className="box-decoration-clone rounded bg-caution-bg px-1.5 py-0.5 text-xs font-medium text-caution ring-1 ring-caution-ring/20 ring-inset">
      Citation needed: {gap}
    </span>
  );
}
