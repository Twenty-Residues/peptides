import { SectionIndex } from "@/components/SectionIndex";
import { section, sectionMetadata } from "@/lib/editorial";

const page = section("/glossary");
export const metadata = sectionMetadata(page);

export default function Page() {
  return (
    <SectionIndex section={page}>
      These are definitions, not claims, so they carry no evidence tier. A
      word can be exact while the evidence behind it is thin.
    </SectionIndex>
  );
}
