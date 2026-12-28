import { claimRevisionRows, envelope } from "@/lib/dataset";

export const dynamic = "force-static";

export function GET() {
  return Response.json(envelope("claim revisions", claimRevisionRows()), {
    headers: { "Content-Disposition": 'inline; filename="peptides-info-claim-revisions.json"' },
  });
}
