import { complexRows, structuralScope } from "@/lib/structural-pharmacology";
import { envelope } from "@/lib/dataset";

export const dynamic = "force-static";
export function GET() {
  return Response.json({ ...envelope("receptor structure records", complexRows()), scope: structuralScope }, {
    headers: { "Content-Disposition": 'inline; filename="peptides-info-receptor-structures.json"' },
  });
}
