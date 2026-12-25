import Head from "next/head";
import { site } from "@/lib/site";

/** Head tags for a Pages Router page. The App Router builds the same set itself. */
export function PageHead({ title, share = title, description, path, image, alt }: {
  /** Browser title, before the site name. */
  title: string;
  share?: string;
  description: string;
  path: string;
  /** Path of the page whose card this is. */
  image: string;
  alt: string;
}) {
  const url = site.url + path;
  return (
    <Head>
      <title>{title + " · " + site.name}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={share} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={site.url + image + "/opengraph-image"} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:card" content="summary_large_image" />
      <link rel="icon" href="/icon.svg" />
    </Head>
  );
}
