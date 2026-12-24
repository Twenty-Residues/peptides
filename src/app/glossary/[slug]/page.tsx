import { GlossaryEntry } from "@/components/GlossaryEntry";
import { published, recordMetadata, section } from "@/lib/editorial";

type Props = { params: Promise<{ slug: string }> };

// Drafts and unknown slugs answer 404.
export const dynamicParams = false;
export const generateStaticParams = () => published.glossary.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  return recordMetadata(section("/glossary"), (await params).slug);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const record = published.glossary.find(r => r.slug === slug)!;
  // Related runs both ways, so an early entry needs no edit when a later one names it.
  const terms = published.glossary.filter(t => record.related.includes(t.slug) || t.related.includes(slug));
  return <GlossaryEntry record={record} terms={terms} />;
}
