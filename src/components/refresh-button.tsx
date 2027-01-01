"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";

export function RefreshButton() {
  const { refresh } = useRouter();
  const [isPending, startRefresh] = useTransition();

  return (
    <Button
      className="cursor-pointer"
      disabled={isPending}
      size="icon"
      title="Refresh"
      type="button"
      variant="outline"
      onClick={() => startRefresh(refresh)}
    >
      <RefreshCw className={isPending ? "animate-spin" : undefined} />
      <span className="sr-only">Refresh</span>
    </Button>
  );
}
