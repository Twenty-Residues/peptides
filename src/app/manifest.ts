import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { BRAND } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Peptides",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: BRAND.canvas,
    theme_color: BRAND.plum,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
