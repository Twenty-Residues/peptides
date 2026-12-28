import { receptorRows } from "@/lib/receptor-intelligence";
import { envelope } from "@/lib/dataset";

export const dynamic = "force-static";
export function GET() {
  return Response.json(envelope("receptor intelligence", receptorRows()), {
    headers: { "Content-Disposition": 'inline; filename="peptides-info-receptors.json"' },
  });
}
