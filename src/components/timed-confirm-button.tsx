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
      className={cn("cursor-pointer", className)}
      disabled={remaining > 0}
      onClick={onConfirm}
    >
      {label} {remaining > 0 && `(${remaining})`}
    </Button>
  );
}
