#!/usr/bin/env node
/**
 * Pre-deploy health check.
 *
 * Pings each service endpoint and fails the deploy if any response
 * is slower than the configured threshold or returns a non-2xx status.
 */

const fs = require("node:fs");
const path = require("node:path");

const CONFIG_PATH = path.join(__dirname, "..", "config", "thresholds.json");

function loadConfig() {
  const raw = fs.readFileSync(CONFIG_PATH, "utf8");
  return JSON.parse(raw);
}

async function checkEndpoint(name, { url, maxLatencyMs }) {
  const start = Date.now();
  const res = await fetch(url, { signal: AbortSignal.timeout(maxLatencyMs * 2) });
  const elapsed = Date.now() - start;

  if (!res.ok) {
    return { name, ok: false, reason: `status ${res.status}` };
  }
  if (elapsed > maxLatencyMs) {
    return { name, ok: false, reason: `${elapsed}ms > ${maxLatencyMs}ms budget` };
  }
  return { name, ok: true, elapsed };
}

async function main() {
  const config = loadConfig();
  const entries = Object.entries(config.endpoints);

  const results = await Promise.all(
    entries.map(([name, endpoint]) => checkEndpoint(name, endpoint)),
  );

  for (const result of results) {
    if (result.ok) {
      console.log(`ok   ${result.name} (${result.elapsed}ms)`);
    } else {
      console.error(`FAIL ${result.name}: ${result.reason}`);
    }
  }

  const failed = results.filter((r) => !r.ok);
  if (failed.length > 0) {
    console.error(`\n${failed.length} of ${results.length} checks failed.`);
    process.exit(1);
  }
  console.log(`\nAll ${results.length} checks passed.`);
}

main().catch((err) => {
  console.error("deploy-check crashed:", err.message);
  process.exit(1);
});
