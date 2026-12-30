"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function useIsBrowser() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
