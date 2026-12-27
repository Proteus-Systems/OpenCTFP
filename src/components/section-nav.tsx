"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { SectionLink } from "@/lib/nav";

function getIsActive(
  href: string,
  pathname: string,
  exact: boolean | undefined,
): boolean {
  if (exact) {
    return href === pathname;
  }
  return pathname.startsWith(href);
}

export function SectionNav({
  label,
  links,
}: {
  label: string;
  links: SectionLink[];
}) {
  const pathname = usePathname();
  return (
    <nav
      aria-label={label}
      className="flex flex-row gap-1 overflow-x-auto lg:flex-col"
    >
      {links.map((link) => {
        const isActive = getIsActive(link.href, pathname, link.exact);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}
