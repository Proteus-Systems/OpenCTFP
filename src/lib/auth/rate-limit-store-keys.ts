export const GUEST_GLOBAL_KEY = "guest:global";

export function getGuestIpKey(ip: string): string {
  return `guest:ip:${ip}`;
}
