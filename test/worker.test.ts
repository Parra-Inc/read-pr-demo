import { beforeEach, describe, expect, it, vi } from "vitest";

const seen = new Set<string>();
const createShipment = vi.fn();

vi.mock("../src/db/orders.js", () => ({
  onceForEvent: async (id: string, apply: (tx: unknown) => Promise<void>) => {
    if (seen.has(id)) return false;
    seen.add(id);
    await apply({});
    return true;
  },
  createShipment,
  cancelShipment: vi.fn(),
}));

const { handle } = await import("../src/queue/worker.js");

const paid = {
  id: "evt_8f2c",
  type: "order.paid" as const,
  orderId: "ord_10482",
  occurredAt: "2026-12-01T15:04:05Z",
  lines: [{ sku: "MUG-STONE-12OZ", quantity: 2 }],
};

describe("handle", () => {
  beforeEach(() => {
    seen.clear();
    createShipment.mockClear();
  });

  it("creates one shipment for a redelivered event", async () => {
    await handle(paid);
    await handle(paid);
    expect(createShipment).toHaveBeenCalledTimes(1);
  });
});
