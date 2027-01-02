import { evidenceNetwork } from "@/lib/evidence-network";

export const dynamic = "force-static";

export function GET() {
  return Response.json(evidenceNetwork(), {
    headers: { "Content-Disposition": 'inline; filename="peptides-info-evidence-network.json"' },
  });
}
