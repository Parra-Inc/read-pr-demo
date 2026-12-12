import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { MAX_SKEW_SECONDS, verifySignature } from "../src/lib/signature.js";

const NOW = 1_765_000_000;
const sign = (body: string, t = NOW, secret = "s3cret") =>
  `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;

describe("verifySignature", () => {
  it("accepts a fresh, valid signature", () => {
    expect(verifySignature("{}", sign("{}"), "s3cret", NOW)).toBe(true);
  });

  it("rejects a replayed event outside the skew window", () => {
    const old = NOW - MAX_SKEW_SECONDS - 1;
    expect(verifySignature("{}", sign("{}", old), "s3cret", NOW)).toBe(false);
  });

  it("rejects a signature made with another secret", () => {
    expect(verifySignature("{}", sign("{}", NOW, "other"), "s3cret", NOW)).toBe(false);
  });

  it("rejects malformed headers without throwing", () => {
    expect(verifySignature("{}", "v1=zz", "s3cret", NOW)).toBe(false);
    expect(verifySignature("{}", undefined, "s3cret", NOW)).toBe(false);
  });
});
