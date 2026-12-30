import Link from "next/link";
import { editorial, footerNav, primaryNav, site, type NavItem } from "@/lib/site";
import { categories } from "@/lib/categories";
import { LogoMark, Wordmark } from "./Logo";
import { Disclaimer } from "./Disclaimer";
import { ResidueChain } from "./ResidueChain";

function LinkGroup({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div>
      <h2>{title}</h2>
      <ul>
        {items.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} prefetch={false}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  // Consume each destination once. New site links default to the library.
  const remaining = new Map([...primaryNav(), ...footerNav].map(item => [item.href, item]));
  function take(...paths: string[]) {
    const items: NavItem[] = [];
    for (const path of paths) {
      const item = remaining.get(path);
      if (item) items.push(item);
      remaining.delete(path);
    }
    return items;
  }

  const actions = take("/peptides", "/compare");
  const shortcuts = take("/atlas", "/methodology");
  const policies = take("/about", "/privacy", "/terms");
  const maps = take("/map", "/receptors", "/structures");
  const evidence = take("/regulatory", "/jurisdictions", "/retractions", "/data");
  const topics = categories.map(({ slug, label }) => ({
    href: `/peptides?category=${slug}`,
    label,
  }));

  return (
    <footer className="reference-footer">
      <div className="footer-wrap">
        <div className="footer-mast">
          <div>
            <Link href="/" className="footer-home">
              <LogoMark size={32} />
              <Wordmark className="text-xl" />
            </Link>
            <p>{site.tagline}</p>
          </div>
          <ResidueChain className="footer-chain" />
          <div className="footer-actions">
            {actions.map(({ href, label }) => (
              <Link key={href} href={href}>
                {href === "/peptides" ? "Browse catalog" : label}
              </Link>
            ))}
          </div>
        </div>

        <nav aria-label="Footer directory">
          <details>
            <summary>
              Browse topics and tools
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" stroke="currentColor" strokeWidth="1.7">
                <path d="M2 9h14" />
                <path d="M9 2v14" />
              </svg>
            </summary>
            <div className="footer-groups">
              <LinkGroup title="Topics" items={topics} />
              <LinkGroup title="Library" items={[...remaining.values()]} />
              <LinkGroup title="Maps and structures" items={maps} />
              <LinkGroup title="Evidence" items={evidence} />
            </div>
          </details>
        </nav>

        <div className="footer-scope">
          <Disclaimer />
          <div>
            {shortcuts.map(({ href, label }) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} {site.org}</span>
          <div>
            {policies.map(({ href, label }) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
            <a href={`mailto:${editorial.contact}`}>Report a correction</a>
          </div>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
