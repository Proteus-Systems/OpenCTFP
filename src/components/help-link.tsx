import { cn } from "cn";
import { ExternalLink } from "lucide-react";

import { getDocsUrl } from "@/lib/utils";

export function HelpLink({
  label,
  path,
  className,
}: {
  label: string;
  path: string;
  className?: string;
}) {
  return (
    <a
      className={cn(
        "inline-flex items-center gap-1 text-sm text-muted-foreground transition duration-300 hover:text-foreground hover:underline",
        className,
      )}
      href={getDocsUrl(path)}
      rel="noreferrer"
      target="_blank"
    >
      {label}
      <ExternalLink className="size-3.5" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
