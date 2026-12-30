"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function LocalTime({ date }: { date: Date }) {
  const isBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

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
