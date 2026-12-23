import { StackRecord } from "@/components/StackRecord";
import { published, recordMetadata, section } from "@/lib/editorial";

type Props = { params: Promise<{ slug: string }> };

// Drafts and unknown slugs answer 404.
export const dynamicParams = false;
export const generateStaticParams = () => published.stacks.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  return recordMetadata(section("/stacks"), (await params).slug);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <StackRecord record={published.stacks.find(r => r.slug === slug)!} />;
}
