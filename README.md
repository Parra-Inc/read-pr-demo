# Parcel Relay

A small order-fulfillment webhook service. It receives signed order events from
a storefront, queues them, and writes shipments to Postgres.

This repository is a public sample used to demonstrate
[Read PR](https://readpr.dev): open any pull request's **Files changed** tab with
the Read PR extension installed to see per-file reading progress.

## Layout

- `src/routes/webhooks.ts`: HTTP entry point, verifies signatures
- `src/queue/worker.ts`: pulls events off the queue and applies them
- `src/db/orders.ts`: order and shipment persistence
- `src/lib/retry.ts`: retry helper used by the worker

## Develop

```
npm install
npm test
npm run dev
```
