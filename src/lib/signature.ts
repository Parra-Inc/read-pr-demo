import { createHmac, timingSafeEqual } from "node:crypto";

/** Events older than this are rejected to stop replays. */
export const MAX_SKEW_SECONDS = 300;

/**
 * Verifies `x-storefront-signature: t=<unix>,v1=<hex>`, where v1 is
 * HMAC-SHA256 of `${t}.${rawBody}`. Comparison is constant-time.
 */
export function verifySignature(
  rawBody: string,
  header: string | undefined,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=", 2) as [string, string]));
  const timestamp = Number(parts.t);
  if (!Number.isFinite(timestamp) || Math.abs(nowSeconds - timestamp) > MAX_SKEW_SECONDS) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest();
  const received = Buffer.from(parts.v1 ?? "", "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}
