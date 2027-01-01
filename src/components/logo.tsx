import { cn } from "cn";

export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-label="OpenCTFP"
      className={cn(
        "inline-flex items-center gap-[0.3em] font-display leading-none tracking-[-0.02em]",
        className,
      )}
      role="img"
    >
      <LogoMark />
      <span>
        <span className="font-normal text-muted-foreground">open</span>
        <span className="font-bold text-foreground">CTFP</span>
      </span>
    </span>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("size-[1.4em] shrink-0", className)}
      fill="none"
      viewBox="0 0 64 64"
    >
      <path
        d="M52 32A20 20 0 1 0 32 52"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="6"
      />
      <path
        d="M42 35v16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <path className="fill-flag" d="M42 34l16 6-16 6z" />
    </svg>
  );
}
