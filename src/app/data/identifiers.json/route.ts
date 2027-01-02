import { identifiersReviewedOn, peptideIdentifiers } from "@/lib/identifiers";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    schema: 1,
    dataset: "peptides.info/identifiers",
    reviewed_at: identifiersReviewedOn,
    source: "PubChem compound records",
    records: peptideIdentifiers,
  }, {
    headers: { "Content-Disposition": 'inline; filename="peptides-info-identifiers.json"' },
  });
}
