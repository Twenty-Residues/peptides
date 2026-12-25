import { published } from "@/lib/editorial";
import { OG_SIZE } from "@/lib/og";
import { recordCard } from "@/lib/og-records";

export const alt = "Peptides.info jurisdiction entry";
export const size = OG_SIZE;
export const contentType = "image/png";

export const generateStaticParams = () => published.jurisdictions.map(({ slug }) => ({ slug }));

export default function Image({ params }: { params: Promise<{ slug: string }> }) {
  return recordCard("/jurisdictions", "Jurisdiction", params);
}
