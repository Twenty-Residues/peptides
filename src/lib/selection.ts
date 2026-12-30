export const MAX_PICKS = 4;

export function validPicks(raw: string | string[] | undefined, catalog: readonly { slug: string }[]) {
  const ids = raw === undefined ? [] : [raw].flat();
  if (ids.length > MAX_PICKS || new Set(ids).size !== ids.length ||
      ids.some(id => !catalog.some(p => p.slug === id))) return [];
  return ids;
}

export function selectionUrl(path: "/peptides" | "/compare", ids: string[]) {
  const query = new URLSearchParams();
  for (const id of ids) query.append("pick", id);
  return ids.length ? path + "?" + query : path;
}
