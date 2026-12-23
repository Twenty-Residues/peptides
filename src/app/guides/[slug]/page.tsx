import { GuideArticle } from "@/components/GuideArticle";
import { published, recordMetadata, section } from "@/lib/editorial";

type Props = { params: Promise<{ slug: string }> };

// Drafts and unknown slugs answer 404.
export const dynamicParams = false;
export const generateStaticParams = () => published.guides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  return recordMetadata(section("/guides"), (await params).slug);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const record = published.guides.find(r => r.slug === slug)!;
  return <GuideArticle record={record} terms={published.glossary.filter(t => record.glossary.includes(t.slug))} />;
}
