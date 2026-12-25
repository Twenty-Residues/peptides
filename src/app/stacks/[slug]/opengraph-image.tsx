import { published } from "@/lib/editorial";
import { OG_SIZE } from "@/lib/og";
import { stackCard } from "@/lib/og-records";

export const alt = "Peptides.info stack entry";
export const size = OG_SIZE;
export const contentType = "image/png";

export const generateStaticParams = () => published.stacks.map(({ slug }) => ({ slug }));

export default function Image({ params }: { params: Promise<{ slug: string }> }) {
  return stackCard(params);
}
