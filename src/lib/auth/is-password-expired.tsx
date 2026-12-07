export function isPasswordExpired(expiryTime: Date | null | undefined) {
  return !expiryTime || expiryTime <= new Date();
}
