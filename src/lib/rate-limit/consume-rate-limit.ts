type Success = { allowed: true; timestamps: number[] };
type Failure = { allowed: false; timestamps: number[]; retryAfterMs: number };
export type ConsumeRateLimitResult = Success | Failure;

export function consumeRateLimit({
  timestamps,
  time,
  limit,
  windowMs,
}: {
  timestamps: readonly number[];
  time: number;
  limit: number;
  windowMs: number;
}): ConsumeRateLimitResult {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Attempt limit is invalid");
  }
  if (!Number.isInteger(windowMs) || windowMs <= 0) {
    throw new Error("Rate limit window is invalid");
  }
  const prunedTimestamps = timestamps.filter(
    (timestamp) => time - timestamp < windowMs,
  );

  if (prunedTimestamps.length < limit) {
    return { allowed: true, timestamps: [...prunedTimestamps, time] };
  }
  const retryAfterMs = Math.min(...prunedTimestamps) + windowMs - time;
  return { allowed: false, timestamps: prunedTimestamps, retryAfterMs };
}
