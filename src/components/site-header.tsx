import Link from "next/link";
import { Suspense } from "react";

import { Logo } from "@/components/logo";
import { MainNav } from "@/components/main-nav";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/user-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-2xl">
      <div className="mx-auto grid h-16 max-w-full grid-cols-[1fr_auto_1fr] items-center border-b px-5 py-2">
        <Link href="/" className="flex justify-self-start text-2xl">
          <Logo />
        </Link>
        <div>
          <MainNav />
        </div>
        <div className="hidden flex-row items-center justify-end gap-2 justify-self-end md:flex">
          <ThemeToggle />
          <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
            <UserMenu />
          </Suspense>
        </div>
        <MobileNav
          userMenu={
            <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
              <UserMenu />
            </Suspense>
          }
        />
      </div>
    </header>
  );
}
