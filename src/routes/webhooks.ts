import { Hono } from "hono";
import { z } from "zod";
import { verifySignature } from "../lib/signature.js";
import { enqueue } from "../queue/worker.js";

const OrderEvent = z.object({
  id: z.string(),
  type: z.enum(["order.paid", "order.cancelled", "order.refunded"]),
  orderId: z.string(),
  occurredAt: z.string().datetime(),
  lines: z.array(z.object({ sku: z.string(), quantity: z.number().int().positive() })),
});

export type OrderEvent = z.infer<typeof OrderEvent>;

export const webhooks = new Hono();

webhooks.post("/storefront", async (c) => {
  const raw = await c.req.text();
  const secret = process.env.STOREFRONT_WEBHOOK_SECRET ?? "";
  if (!verifySignature(raw, c.req.header("x-storefront-signature"), secret)) {
    return c.json({ error: "invalid signature" }, 401);
  }

  const parsed = OrderEvent.safeParse(JSON.parse(raw));
  if (!parsed.success) return c.json({ error: "invalid payload" }, 400);

  await enqueue(parsed.data);
  return c.json({ accepted: true }, 202);
});
