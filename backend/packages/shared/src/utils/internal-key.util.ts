import * as crypto from 'crypto';

/**
 * 时序安全的内部密钥比较
 */
export function verifyInternalKeySafe(
  providedKey: string | undefined,
  expectedKey: string,
): boolean {
  if (!providedKey || !expectedKey) return false;
  const bufA = Buffer.from(providedKey);
  const bufB = Buffer.from(expectedKey);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
