"use client";

import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { useCountdown } from "@/hooks/use-countdown";

export function TimedConfirmButton({
  label,
  seconds = 3,
  onConfirm,
  className,
}: {
  label: string;
  seconds?: number;
  onConfirm: () => void;
  className?: string;
}) {
  const remaining = useCountdown(seconds);

  return (
    <Button
      disabled={remaining > 0}
      onClick={onConfirm}
      className={cn("cursor-pointer", className)}
    >
      {label} {remaining > 0 && `(${remaining})`}
    </Button>
  );
}
