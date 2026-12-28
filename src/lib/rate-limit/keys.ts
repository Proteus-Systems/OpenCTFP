export const GUEST_GLOBAL_KEY = "guest:global";

export function getGuestIpKey(ip: string): string {
  return `guest:ip:${ip}`;
}

export function getRecoveryRegenerateKey(userId: string): string {
  return `recovery:regenerate:user:${userId}`;
}

export const RECOVERY_SIGN_IN_GLOBAL_KEY = "recovery:sign-in:global";

export function getRecoverySignInIpKey(ip: string): string {
  return `recovery:sign-in:ip:${ip}`;
}

export function getGuestUpgradeKey(userId: string): string {
  return `guest:upgrade:user:${userId}`;
}

export function getPasswordChangeKey(userId: string): string {
  return `password:change:user:${userId}`;
}
