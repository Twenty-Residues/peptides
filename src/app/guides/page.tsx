import { SectionIndex } from "@/components/SectionIndex";
import { section, sectionMetadata } from "@/lib/editorial";

const page = section("/guides");
export const metadata = sectionMetadata(page);

export default function Page() {
  return (
    <SectionIndex section={page}>
      These explain how to read the evidence. They do not say what to take,
      or how.
    </SectionIndex>
  );
}
