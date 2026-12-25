import { notFound } from "next/navigation";
import { compareRank } from "@/lib/compare";
import { comparisons, pairOf } from "@/lib/comparisons";
import { comparatorPairs } from "@/lib/editorial";
import { glances } from "@/lib/glances";
import { ogCard, OG_SIZE, TIER_COLOR } from "@/lib/og";

export const alt = "Peptides.info comparison";
export const size = OG_SIZE;
export const contentType = "image/png";

// The page itself is in the Pages Router, which names this image in its head.
const cards = [
  ...comparisons.map(c => {
    const pair = pairOf(c);
    return {
      slug: c.slug, title: pair.map(p => p.name).join(" vs "), hook: c.hook,
      graded: pair.map(p => ({ name: p.name, tier: compareRank(p, glances.find(g => g.slug === p.slug)?.notices).floor })),
    };
  }),
  // A comparator has no tier, so its card grades the peptide alone.
  ...comparatorPairs().map(c => ({ slug: c.slug, title: c.title, hook: c.hook, graded: [c.peptide] })),
];

export const generateStaticParams = () => cards.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = cards.find(c => c.slug === slug);
  if (!card) notFound();
  return ogCard({
    eyebrow: "Head to head",
    // Keep a hyphenated name on one line.
    headline: card.title.replaceAll("-", "\u2011"),
    sub: card.hook,
    pills: card.graded.flatMap(({ name, tier }) => tier ? [{ color: TIER_COLOR[tier], label: `${name}: best evidence Tier ${tier}` }] : []),
  });
}
