import { OG_SIZE } from "@/lib/og";
import { sectionCard } from "@/lib/og-records";

export const alt = "Peptides.info retractions and notices";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return sectionCard("/retractions");
}
