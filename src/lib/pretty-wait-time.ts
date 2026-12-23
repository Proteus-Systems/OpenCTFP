export function getPrettyWaitTime(retryAfterMs: number) {
  const mins = Math.ceil(retryAfterMs / 60_000);

  if (mins > 1) {
    return `${mins} minutes`;
  }
  return `${mins} minute`;
}
