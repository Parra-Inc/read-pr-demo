import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { webhooks } from "./routes/webhooks.js";
import { startWorker } from "./queue/worker.js";

const app = new Hono();

app.get("/healthz", (c) => c.json({ ok: true }));
app.route("/webhooks", webhooks);

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port });
startWorker();

console.log(`parcel-relay listening on :${port}`);
