import { RecordPage } from "@/components/EditorialRecord";
import { RetractionRegister } from "@/components/RetractionRegister";
import { published, section, sectionMetadata } from "@/lib/editorial";

const page = section("/retractions");
export const metadata = sectionMetadata(page);

export default function RetractionsPage() {
  return (
    <RecordPage title={page.title} trail={[{ name: page.title, path: page.path }]}>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink/85">
        This is not a register of every retraction in peptide research. It
        covers papers tied to the entries on this site, and only the notices
        recorded in them.
      </p>
      <p className="mt-4 max-w-prose leading-relaxed text-ink/75">
        A notice changes what a paper can support. We keep the history visible
        and link the notice itself, not a report about it.
      </p>
      <RetractionRegister entries={published.register} />
    </RecordPage>
  );
}
