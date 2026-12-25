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
