"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { SearchIcon, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function Search({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "type">) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParams(value: string) {
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set("q", value);
    } else {
      params.delete("q");
    }
    params.delete("page");

    router.push(`${pathname}?${params.toString()}`);
  }

  function clearParams() {
    const params = new URLSearchParams(searchParams);

    params.delete("q");
    params.delete("page");

    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="relative max-w-70">
      <Input
        type="text"
        {...props}
        onChange={(e) => {
          updateParams(e.target.value);
        }}
        className={cn("pl-10", className)}
      />
      <SearchIcon className="absolute inset-y-0 left-2 my-auto max-w-5 text-muted-foreground" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Clear search field"
        onClick={clearParams}
        className="absolute inset-y-0 right-1 my-auto cursor-pointer"
      >
        <X className="text-muted-foreground" />
      </Button>
    </div>
  );
}
