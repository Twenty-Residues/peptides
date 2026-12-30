"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/site";

export function NavLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname() ?? "";
  return items.map(({ href, label }) => {
    const current = pathname === href ? "page"
      : pathname.startsWith(href + "/") ? "location"
      : undefined;
    return (
      <Link prefetch={false} key={href} href={href} aria-current={current}>
        {label}
      </Link>
    );
  });
}
