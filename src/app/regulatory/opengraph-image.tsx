import { ogCard, OG_SIZE } from "@/lib/og";
import { STATUSES } from "@/lib/regulatory-status";

export const alt = "Peptides.info regulatory status";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "Reference", headline: "Peptide regulatory status",
    sub: STATUSES.map(s => s.label).join(" · ") + ". Every status links to its record.", pills: [],
  });
}
