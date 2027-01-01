"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const canCopy = useSyncExternalStore(
    subscribe,
    () => !!navigator.clipboard,
    () => false,
  );

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => {
      clearTimeout(timeout);
    };
  }, [copied]);

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
      setCopied(true);
    } catch {
      toast.error("Couldn't copy, select the text instead");
    }
  }

  if (!canCopy) return null;

  return (
    <Button
      aria-label={label}
      className="cursor-pointer"
      disabled={copied}
      size="icon"
      title={label}
      variant="ghost"
      onClick={handleClick}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}
