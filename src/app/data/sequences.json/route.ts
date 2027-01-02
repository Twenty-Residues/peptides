import { sequenceRegister } from "@/lib/sequence-register";

export const dynamic = "force-static";

export function GET() {
  return Response.json(sequenceRegister(), {
    headers: { "Content-Disposition": 'inline; filename="peptides-info-sequences.json"' },
  });
}
