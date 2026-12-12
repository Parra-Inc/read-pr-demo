import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifySignature } from "../src/lib/signature.js";

const sign = (body: string) => createHmac("sha256", "s3cret").update(body).digest("hex");

describe("verifySignature", () => {
  it("accepts a valid signature", () => {
    expect(verifySignature("{}", sign("{}"), "s3cret")).toBe(true);
  });

  it("rejects a missing header", () => {
    expect(verifySignature("{}", undefined, "s3cret")).toBe(false);
  });
});
