import { SectionIndex } from "@/components/SectionIndex";
import { section, sectionMetadata } from "@/lib/editorial";

const page = section("/stacks");
export const metadata = sectionMetadata(page);

export default function Page() {
  return (
    <SectionIndex section={page}>
      Most combinations have never been tested in people as a combination.
      Each page starts with what is not known.
    </SectionIndex>
  );
}
