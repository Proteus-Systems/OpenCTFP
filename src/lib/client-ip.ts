export function getClientIp(headers: Headers): string {
  const forwardedForIps = headers.get("x-forwarded-for");
  if (forwardedForIps) {
    const ips = forwardedForIps
      .split(",")
      .map((ip) => ip.trim())
      .filter(Boolean);
    const ip = ips.at(-1);
    if (ip) {
      return ip;
    }
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }
  // Behind Traefik, x-forwarded-for is always set, so 'unknown' in production means the proxy setup has changed.
  return "unknown";
}
