import { describe, expect, it, vi } from "vitest";
import { retry } from "../src/lib/retry.js";

describe("retry", () => {
  it("returns the first successful result", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValue("ok");
    await expect(retry(fn, { attempts: 3, delayMs: 1 })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("throws the last error after the final attempt", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("down"));
    await expect(retry(fn, { attempts: 2, delayMs: 1 })).rejects.toThrow("down");
  });
});
