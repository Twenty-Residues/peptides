import { buildScientificIndex } from "@/lib/scientific-search";

export const dynamic = "force-static";
export function GET() {
  return Response.json({ schema: 1, entries: buildScientificIndex() });
}
