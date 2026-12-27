import { cn } from "cn";

export function PageContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-7xl px-5 py-8 md:py-12", className)}>
      {children}
    </div>
  );
}
