import { createHmac } from "node:crypto";

/**
 * Verifies the `x-storefront-signature` header: hex HMAC-SHA256 of the raw body.
 */
export function verifySignature(rawBody: string, header: string | undefined, secret: string): boolean {
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return header === expected;
}
