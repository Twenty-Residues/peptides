import { SectionIndex } from "@/components/SectionIndex";
import { section, sectionMetadata } from "@/lib/editorial";

const page = section("/jurisdictions");
export const metadata = sectionMetadata(page);

export default function Page() {
  return (
    <SectionIndex section={page}>
      One page per rule or register, each tied to the regulator’s own record.
      For the status of a single compound, see its entry in the catalog.
    </SectionIndex>
  );
}
