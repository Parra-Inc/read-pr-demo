import { describe, expect, it, vi } from "vitest";
import { backoffDelay, retry } from "../src/lib/retry.js";

describe("backoffDelay", () => {
  it("doubles the step each attempt", () => {
    const max = () => 1;
    expect(backoffDelay(0, 100, 10_000, max)).toBe(100);
    expect(backoffDelay(3, 100, 10_000, max)).toBe(800);
  });

  it("caps at maxDelayMs", () => {
    expect(backoffDelay(20, 100, 5_000, () => 1)).toBe(5_000);
  });

  it("applies full jitter", () => {
    expect(backoffDelay(2, 100, 10_000, () => 0.25)).toBe(100);
  });
});

describe("retry", () => {
  it("returns the first successful result", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValue("ok");
    await expect(retry(fn, { attempts: 3, baseDelayMs: 1 })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("stops early when shouldRetry returns false", async () => {
    const fn = vi.fn().mockRejectedValue(Object.assign(new Error("unique"), { code: "23505" }));
    await expect(retry(fn, { attempts: 5, baseDelayMs: 1, shouldRetry: () => false })).rejects.toThrow("unique");
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
