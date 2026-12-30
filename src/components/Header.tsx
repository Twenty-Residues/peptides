import Link from "next/link";
import { primaryNav, site } from "@/lib/site";
import { NavLinks } from "./NavLinks";
import { LogoMark, Wordmark } from "./Logo";
import { SearchButton } from "./SearchPalette";

export function Header() {
  return (
    <header className="site-header">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="header-row">
        <Link href="/" aria-label={`${site.name} home`} className="header-home">
          <LogoMark size={30} />
          <Wordmark className="text-xl" />
        </Link>
        <SearchButton />
        <nav aria-label="Primary">
          <NavLinks items={primaryNav()} />
        </nav>
      </div>
    </header>
  );
}
