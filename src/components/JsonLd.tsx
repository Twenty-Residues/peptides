import { serialize } from "@/lib/structured-data";

export function JsonLd({ nodes }: { nodes: Parameters<typeof serialize> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(...nodes) }} />;
}
