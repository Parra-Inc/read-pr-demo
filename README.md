# read-pr-demo

Empty repo for testing fake PRs.

## Deploy check

`scripts/deploy-check.js` pings each endpoint in `config/thresholds.json`
before a deploy. A check fails on a non-2xx response or when latency
exceeds the endpoint's `maxLatencyMs` budget.

Run it with:

```sh
node scripts/deploy-check.js
```
