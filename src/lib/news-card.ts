import { primaryCount, type NewsStory } from "./news";

/** Renderable news card, without sending full article bodies and sources in
 * Pages Router props. Dates, copy and source counts remain unchanged. */
export type NewsCardRecord = Pick<NewsStory,
  "slug" | "title" | "shortTitle" | "dek" | "category" | "published" | "updated" | "status"
> & { primaries: number; secondaries: number };

export function compactNewsCard(story: NewsStory): NewsCardRecord {
  const primaries = primaryCount(story);
  return {
    slug: story.slug,
    title: story.title,
    ...(story.shortTitle === undefined ? {} : { shortTitle: story.shortTitle }),
    dek: story.dek,
    category: story.category,
    published: story.published,
    ...(story.updated === undefined ? {} : { updated: story.updated }),
    status: story.status,
    primaries,
    secondaries: story.sources.length - primaries,
  };
}
