import { RecordPage } from "@/components/EditorialRecord";
import { RetractionRegister } from "@/components/RetractionRegister";
import { published, section, sectionMetadata } from "@/lib/editorial";
import { getPeptide } from "@/lib/peptides";
import { entity, webPage } from "@/lib/structured-data";

const page = section("/retractions");
export const metadata = sectionMetadata(page);

const about = webPage({ name: page.title, path: page.path, description: page.description,
  about: page.compounds.map(slug => entity(getPeptide(slug)!)) });

export default function RetractionsPage() {
  return (
    <RecordPage title={page.title} nodes={[about]} trail={[{ name: page.title, path: page.path }]}>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink/85">
        This is not a register of every retraction in peptide research. It
        covers papers cited in the entries on this site, and only the notices
        we have found.
      </p>
      <p className="mt-4 max-w-prose leading-relaxed text-ink/75">
        A notice changes what a paper can support. We keep the history visible
        and link the notice itself, not a report about it.
      </p>
      <RetractionRegister entries={published.register} />
    </RecordPage>
  );
}
