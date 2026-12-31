"use client";

import { useIsBrowser } from "@/hooks/use-is-browser";

export function LocalTime({ date }: { date: Date }) {
  const isBrowser = useIsBrowser();

  return (
    <time dateTime={date.toISOString()}>
      {isBrowser &&
        date.toLocaleString("en-GB", {
          dateStyle: "medium",
          timeStyle: "short",
        })}
    </time>
  );
}
