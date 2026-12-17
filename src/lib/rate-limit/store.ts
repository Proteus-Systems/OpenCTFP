import "server-only";

import {
  consumeRateLimit,
  type ConsumeRateLimitResult,
} from "@/lib/rate-limit/consume-rate-limit";

const SWEEP_INTERVAL_MS = 1000 * 60;
// This must be at least the longest window used
const RETENTION_MS = 1000 * 60 * 60;
// Cap on memory usage against floods of distinct keys. Existing keys continue working.
const MAX_KEYS = 10_000;

const globalForRate = globalThis as unknown as {
  rateLimitStore?: Map<string, number[]>;
  lastSweptTimeMs?: number;
};

globalForRate.rateLimitStore ??= new Map();

const rateLimitStore = globalForRate.rateLimitStore;

function sweep(now: number) {
  const lastSweptTimeMs = globalForRate.lastSweptTimeMs ?? 0;
  if (now - lastSweptTimeMs < SWEEP_INTERVAL_MS) {
    return;
  }

  for (const [key, timestamps] of rateLimitStore) {
    const latestTimestamp = timestamps.at(-1);
    if (
      latestTimestamp === undefined ||
      now - latestTimestamp >= RETENTION_MS
    ) {
      rateLimitStore.delete(key);
    }
  }

  globalForRate.lastSweptTimeMs = now;
}

// Deliberately synchronous so that the read and writes cannot be interleaved with another request.
// Do not add await anywhere in this function.
export function consumeRateLimitFor({
  key,
  limit,
  windowMs,
}: {
  key: string;
  limit: number;
  windowMs: number;
}): ConsumeRateLimitResult {
  const now = Date.now();
  sweep(now);

  if (rateLimitStore.size >= MAX_KEYS && !rateLimitStore.has(key)) {
    return {
      allowed: false,
      timestamps: [],
      retryAfterMs: SWEEP_INTERVAL_MS,
    };
  }

  const timestamps = rateLimitStore.get(key) ?? [];

  const result = consumeRateLimit({
    timestamps,
    time: now,
    limit,
    windowMs,
  });

  if (result.timestamps.length === 0) {
    rateLimitStore.delete(key);
  } else {
    rateLimitStore.set(key, result.timestamps);
  }

  return result;
}
