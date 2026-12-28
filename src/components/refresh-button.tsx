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
      type="button"
      variant="outline"
      size="icon"
      title="Refresh"
      disabled={isPending}
      onClick={() => startRefresh(refresh)}
      className="cursor-pointer"
    >
      <RefreshCw className={isPending ? "animate-spin" : undefined} />
      <span className="sr-only">Refresh</span>
    </Button>
  );
}
