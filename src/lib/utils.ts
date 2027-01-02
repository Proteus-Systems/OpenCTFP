export { cn } from "cn";

const BASE_URL_DOCS = "https://docs.openctfp.uk/";

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);

  const firstName = words[0];
  if (!firstName) {
    return "?";
  }

  const lastName = words[words.length - 1];

  if (words.length === 1 || !lastName) {
    const initials = Array.from(firstName).slice(0, 2).join("").toUpperCase();
    return initials;
  }

  const initials = (
    Array.from(firstName).slice(0, 1).join("") +
    Array.from(lastName).slice(0, 1).join("")
  ).toUpperCase();

  return initials;
}

export function getPrettyWaitTime(retryAfterMs: number) {
  const mins = Math.ceil(retryAfterMs / 60_000);

  if (mins > 1) {
    return `${mins} minutes`;
  }
  return `${mins} minute`;
}

export function getRetryAfterMessage({
  reason,
  retryAfterMs,
}: {
  reason: string;
  retryAfterMs: number;
}): string {
  return `${reason}. Please try again in ${getPrettyWaitTime(retryAfterMs)}`;
}

export function getReleaseUrl(version: string) {
  if (/^v\d+\.\d+\.\d+/.test(version)) {
    return `https://github.com/Proteus-Systems/OpenCTFP/releases/tag/${version}`;
  }
  return null;
}

export function getDocsUrl(path = ""): string {
  return new URL(path, BASE_URL_DOCS).toString();
}

export function getClientIp(headers: Headers, headerName?: string): string {
  if (headerName) {
    const ip = headers.get(headerName)?.trim();

    if (ip) {
      return ip;
    }
  }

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

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function toDateTimeInput(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatCount(count: number, noun: string) {
  if (count === 1) {
    return `${count} ${noun}`;
  }
  return `${count} ${noun}s`;
}
