import { CATEGORY_LABEL, cardTitle, getStory, news, primaryCount, STATUS_LABEL } from "@/lib/news";
import { ogCard, OG_SIZE } from "@/lib/og";
import { BRAND, SIGNAL_ON_DARK } from "@/lib/brand";

export const alt = "Peptides.info news";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return news.map((n) => ({ slug: n.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = getStory(slug);
  if (!s) return ogCard({ eyebrow: "News", headline: "Peptides.info", pills: [] });
  const primaries = primaryCount(s);
  return ogCard({
    eyebrow: CATEGORY_LABEL[s.category],
    headline: cardTitle(s),
    sub: s.openQuestion,
    pills: [
      {
        color: s.status === "settled" ? SIGNAL_ON_DARK.good : SIGNAL_ON_DARK.caution,
        label: STATUS_LABEL[s.status],
      },
      {
        color: SIGNAL_ON_DARK.info,
        label: `${primaries} primary ${primaries === 1 ? "record" : "records"}`,
      },
      { color: BRAND.gold, label: "No ads" },
    ],
  });
}
