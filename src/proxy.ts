import { NextResponse, type NextRequest } from "next/server";

/**
 * Site-wide pause gate.
 *
 * The site owner has paused further development pending a legal consult. While
 * paused, every page request is answered with a self-contained "coming soon"
 * page and an HTTP 503 (Service Unavailable) so search engines treat the
 * outage as temporary rather than de-indexing the site.
 *
 *   SITE_PAUSED unset or "true"   → paused (the default): everyone sees the veil
 *   SITE_PAUSED="false"           → live: the gate lifts, the real site serves
 *   SITE_PREVIEW_KEY=<key>        → visiting /?preview=<key> sets a cookie that
 *                                   lifts the veil for that browser only
 *
 * Defaulting to paused means the pause is a deploy, not a flag flip — shipping
 * this takes the public site dark until the consult clears it.
 */
const PREVIEW_COOKIE = "site-preview";

function isPaused(): boolean {
  return process.env.SITE_PAUSED !== "false";
}

export function proxy(req: NextRequest): NextResponse {
  if (!isPaused()) return NextResponse.next();

  const key = process.env.SITE_PREVIEW_KEY;

  // Let the owner mint a preview cookie with ?preview=<key>.
  if (key) {
    const supplied = req.nextUrl.searchParams.get("preview");
    if (supplied === key) {
      const url = req.nextUrl.clone();
      url.searchParams.delete("preview");
      const res = NextResponse.redirect(url);
      res.cookies.set(PREVIEW_COOKIE, key, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 30,
        path: "/",
      });
      return res;
    }
    if (req.cookies.get(PREVIEW_COOKIE)?.value === key) {
      return NextResponse.next();
    }
  }

  return new NextResponse(COMING_SOON_HTML, {
    status: 503,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "retry-after": "86400",
    },
  });
}

/**
 * Run on every request except Next's internals and static assets, so the
 * favicon, icons and fonts still resolve and the page renders cleanly.
 */
export const config = {
  matcher: ["/((?!_next/|favicon\\.ico|icon\\.svg|.*\\.(?:png|jpg|svg|ico)).*)"],
};

const COMING_SOON_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<meta name="theme-color" content="#2f1e4e" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" href="/icon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-icon.png" />
<title>Coming soon · Peptides.info</title>
<style>
  :root {
    color-scheme: light;
    --paper: #faf7f1;
    --ink: #2f1e4e;
    --muted: #5e5267;
    --rule: #ded3db;
    --gold: #ffc107;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: radial-gradient(ellipse at 85% 35%, #eee4f0, transparent 56%), var(--paper);
    color: var(--ink);
    font-family: system-ui, sans-serif;
  }
  .page {
    width: min(calc(100% - 2 * clamp(1.125rem, 5vw, 4rem)), 75rem);
    min-height: 100svh;
    margin-inline: auto;
    display: grid;
    grid-template-rows: auto 1fr auto;
  }
  header, footer { display: flex; align-items: center; }
  header { padding-block: 1.5rem; border-bottom: 1px solid var(--rule); }
  .wordmark {
    display: flex;
    align-items: center;
    gap: .75rem;
    font: 700 1.5rem Georgia, serif;
    letter-spacing: -.035em;
  }
  .wordmark img { display: block; }
  main {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    align-items: center;
    gap: clamp(2rem, 5vw, 5rem);
    padding-block: clamp(2rem, 6vh, 5rem);
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: .65rem;
    margin: 0;
    padding: .5rem .75rem;
    border: 1px solid var(--rule);
    border-radius: 99px;
    background: #fff9;
    color: var(--muted);
    font-size: .75rem;
    font-weight: 700;
    letter-spacing: .13em;
    text-transform: uppercase;
  }
  .status::before {
    content: "";
    width: .55rem;
    height: .55rem;
    border-radius: 50%;
    background: var(--gold);
    box-shadow: 0 0 0 .2rem #f1e5c8;
  }
  h1 {
    margin: 1.4rem 0 1.25rem;
    font: 400 clamp(3rem, 6.5vw, 6.25rem)/.98 Georgia, serif;
    letter-spacing: -.055em;
  }
  h1 em { color: #69467b; font-weight: 400; }
  .description {
    max-width: 32ch;
    margin: 0;
    color: var(--muted);
    font-size: clamp(1rem, 1.6vw, 1.18rem);
    line-height: 1.65;
  }
  .art {
    display: block;
    width: 100%;
    height: auto;
    background: var(--ink);
    border-radius: 1.25rem;
    box-shadow: 0 1.3rem 3rem -1.6rem #2f1e4e80;
  }
  footer {
    padding-block: 1.25rem;
    border-top: 1px solid var(--rule);
    color: var(--muted);
    font-size: .83rem;
  }
  @media (max-width: 42rem) {
    main { grid-template-columns: minmax(0, 1fr); align-content: center; gap: 1.75rem; }
    h1 { font-size: clamp(2.85rem, 11vw, 4.5rem); margin-block: .9rem .8rem; }
    .art { border-radius: .9rem; }
  }
</style>
</head>
<body>
<div class="page">
  <header>
    <div class="wordmark"><img src="/icon.svg" width="38" height="38" alt="" />Peptides.info</div>
  </header>
  <main>
    <div>
      <p class="status">Coming soon</p>
      <h1>We&rsquo;ll be <em>back.</em></h1>
      <p class="description">Peptides.info is temporarily paused while we complete a review.</p>
    </div>
    <img class="art" src="/residue-pattern.svg" width="480" height="384" alt="" />
  </main>
  <footer>&copy; Twenty Residues</footer>
</div>
</body>
</html>`;
