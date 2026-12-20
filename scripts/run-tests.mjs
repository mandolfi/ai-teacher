// Runs every logic test script plus scene coverage and content validation.
// Usage: npm test   (or: node scripts/run-tests.mjs)
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const scripts = readdirSync(here)
  .filter((f) => /^test-.*\.mjs$/.test(f))
  .sort();
scripts.push("validate-scenes.mjs", "validate-content.mjs");

let failed = 0;
for (const script of scripts) {
  console.log(`\n=== ${script} ===`);
  const res = spawnSync(process.execPath, [join(here, script)], {
    stdio: "inherit",
    cwd: join(here, ".."),
  });
  if (res.status !== 0) {
    failed++;
    console.error(`FAILED: ${script} (exit ${res.status})`);
  }
}

console.log(
  failed === 0
    ? `\nALL ${scripts.length} TEST SCRIPTS OK`
    : `\n${failed}/${scripts.length} TEST SCRIPTS FAILED`,
);
process.exit(failed === 0 ? 0 : 1);
