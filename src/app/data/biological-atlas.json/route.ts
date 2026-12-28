import { atlasRows } from "@/lib/biological-atlas";
import { envelope } from "@/lib/dataset";

export const dynamic = "force-static";
export function GET() {
  return Response.json(envelope("biological atlas", atlasRows()), {
    headers: { "Content-Disposition": 'inline; filename="peptides-info-biological-atlas.json"' },
  });
}
