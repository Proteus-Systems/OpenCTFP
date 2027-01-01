"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { links } from "@/lib/nav";

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden flex-row items-center gap-5 md:flex">
      {links.map((link) => {
        const isActive = pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "text-sm font-medium",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            href={link.href}
          >
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}
