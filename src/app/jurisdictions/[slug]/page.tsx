import { JurisdictionRecord } from "@/components/JurisdictionRecord";
import { published, recordMetadata, section } from "@/lib/editorial";

type Props = { params: Promise<{ slug: string }> };

// Drafts and unknown slugs answer 404.
export const dynamicParams = false;
export const generateStaticParams = () => published.jurisdictions.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  return recordMetadata(section("/jurisdictions"), (await params).slug);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <JurisdictionRecord record={published.jurisdictions.find(r => r.slug === slug)!} />;
}
