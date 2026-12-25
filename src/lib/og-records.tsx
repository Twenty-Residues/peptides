import { notFound } from "next/navigation";
import { published, section } from "./editorial";
import { ogCard, TIER_COLOR, type OgPill } from "./og";

/** Card for a section's index page. */
export function sectionCard(path: string) {
  const { title, description } = section(path);
  return ogCard({ eyebrow: "Reference", headline: title, sub: description, pills: [] });
}

/** Card for one published record. A draft or unknown slug has no image. */
export async function recordCard(path: string, eyebrow: string, params: Promise<{ slug: string }>, pills: OgPill[] = []) {
  const { slug } = await params;
  const entry = section(path).entries.find(e => e.slug === slug);
  if (!entry) notFound();
  return ogCard({ eyebrow, headline: entry.title, sub: entry.line, pills });
}

/** The tier belongs to the weakest part alone, and the label has to say so. */
export async function stackCard(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const tier = published.stacks.find(s => s.slug === slug)?.tier;
  return recordCard("/stacks", "Stack", params, tier ? [{ color: TIER_COLOR[tier], label: `Weakest part alone: Tier ${tier}` }] : []);
}
