function shingles(body: string) {
  const words = body.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const width = Math.min(3, words.length);
  const counts = new Map<string, number>();
  for (let i = 0; width && i + width <= words.length; i++) {
    const key = words.slice(i, i + width).join(" ");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const norm = Math.sqrt([...counts.values()].reduce((n, c) => n + c * c, 0));
  return { counts, norm };
}

export function checkSimilarity(pages: { slug: string; body: string }[]) {
  const vectors = pages.map(p => ({ slug: p.slug, ...shingles(p.body) }));
  for (const [i, a] of vectors.entries()) {
    if (!a.norm) throw new Error(a.slug + ": empty body");
    for (const b of vectors.slice(0, i)) {
      let dot = 0;
      for (const [key, count] of a.counts) dot += count * (b.counts.get(key) ?? 0);
      const cosine = dot / (a.norm * b.norm);
      if (cosine > 0.6 + Number.EPSILON)
        throw new Error(`${a.slug} and ${b.slug}: body similarity ${cosine.toFixed(4)} exceeds 0.6`);
    }
  }
}
