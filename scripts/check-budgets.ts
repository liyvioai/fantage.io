import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

/**
 * Fails when the homepage's initial JS or CSS is over budget. It reads what the
 * built HTML really loads, so code split into later chunks does not count.
 */
const KB = 1024;
const BUDGETS = [
  {
    name: "Initial JS",
    limit: 110 * KB,
    pattern: /<script[^>]*\ssrc="([^"]+\.js)[^>]*>/g,
  },
  {
    name: "CSS",
    limit: 30 * KB,
    pattern: /<link[^>]*\shref="([^"]+\.css)[^>]*>/g,
  },
];

const html = await readFile(".next/server/app/index.html", "utf8");

for (const { name, limit, pattern } of BUDGETS) {
  const files = [...html.matchAll(pattern)]
    // Modern browsers skip the legacy polyfills.
    .filter(([tag]) => !/nomodule/i.test(tag))
    .map(([, url = ""]) => url.replace("/_next/", ".next/"));
  if (files.length === 0)
    throw new Error(`${name}: no files found in the HTML`);

  let total = 0;
  for (const file of new Set(files)) {
    total += gzipSync(await readFile(file)).length;
  }

  const over = total > limit;
  console.log(
    `${over ? "OVER" : "ok  "} ${name}: ${(total / KB).toFixed(1)} KB of ${limit / KB} KB gzip`,
  );
  if (over) process.exitCode = 1;
}
