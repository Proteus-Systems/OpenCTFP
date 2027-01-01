"use client";

import { cn } from "cn";
import { SearchIcon, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Search({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "type">) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [value, setValue] = useState(searchParams.get("q") ?? "");

  function updateParams(value: string) {
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set("q", value);
    } else {
      params.delete("q");
    }
    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`);
  }

  const debouncedUpdate = useDebouncedCallback((value: string) => {
    updateParams(value);
  }, 500);

  function clearParams() {
    setValue("");
    debouncedUpdate.cancel();
    const params = new URLSearchParams(searchParams);

    params.delete("q");
    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="relative w-full sm:max-w-80">
      <Input
        type="text"
        {...props}
        className={cn("px-10", className)}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          debouncedUpdate(e.target.value);
        }}
      />
      <SearchIcon className="absolute inset-y-0 left-2 my-auto max-w-5 text-muted-foreground" />
      {value && (
        <Button
          aria-label="Clear search field"
          className="absolute inset-y-0 right-1 my-auto cursor-pointer"
          size="icon"
          type="button"
          variant="ghost"
          onClick={clearParams}
        >
          <X className="text-muted-foreground" />
        </Button>
      )}
    </div>
  );
}
