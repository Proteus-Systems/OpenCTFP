"use client";

import { useEffect, useState } from "react";

export function useCountdown(seconds: number): number {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (remaining <= 0) {
      return;
    }

    const timeout = setTimeout(() => {
      setRemaining((prev) => prev - 1);
    }, 1000);

    return () => {
      clearTimeout(timeout);
    };
  }, [remaining]);

  return remaining;
}
