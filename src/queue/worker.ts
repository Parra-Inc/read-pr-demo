import type { OrderEvent } from "../routes/webhooks.js";
import { cancelShipment, createShipment } from "../db/orders.js";
import { retry } from "../lib/retry.js";

const queue: OrderEvent[] = [];

const RETRYABLE_PG_CODES = new Set(["40001", "40P01", "57P01", "08006"]);

function isRetryable(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  return code === undefined || RETRYABLE_PG_CODES.has(code);
}

export async function enqueue(event: OrderEvent): Promise<void> {
  queue.push(event);
}

export async function handle(event: OrderEvent): Promise<void> {
  switch (event.type) {
    case "order.paid":
      await createShipment(event.orderId, event.lines);
      break;
    case "order.cancelled":
    case "order.refunded":
      await cancelShipment(event.orderId);
      break;
  }
}

export function startWorker(intervalMs = 250): NodeJS.Timeout {
  return setInterval(async () => {
    const event = queue.shift();
    if (!event) return;
    try {
      await retry(() => handle(event), {
        attempts: 6,
        baseDelayMs: 200,
        maxDelayMs: 10_000,
        shouldRetry: isRetryable,
      });
    } catch (error) {
      console.error(`dropping event ${event.id} after retries`, error);
    }
  }, intervalMs);
}
