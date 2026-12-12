import type { OrderEvent } from "../routes/webhooks.js";
import { cancelShipment, createShipment } from "../db/orders.js";
import { retry } from "../lib/retry.js";

const queue: OrderEvent[] = [];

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
      await retry(() => handle(event), { attempts: 3, delayMs: 500 });
    } catch (error) {
      console.error(`dropping event ${event.id}`, error);
    }
  }, intervalMs);
}
