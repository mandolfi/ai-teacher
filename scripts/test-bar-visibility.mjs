// Logic checks for the lesson top-bar hide-on-scroll state machine.
// Run: node scripts/test-bar-visibility.mjs
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/bar-visibility.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-bartest",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const B = req("/tmp/ai-teacher-bartest/bar-visibility.js");
let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};
const run = (ys) => ys.reduce((s, y) => B.nextBarState(s, y), B.initialBarState(0));

// Visible at the top and inside the top zone.
check("top: visible", run([0]).hidden === false);
check("top zone: visible", run([40, 64]).hidden === false);
// Small scroll down past the top zone but under the hide threshold: visible.
check("small scroll down: still visible", run([0, 80]).hidden === false);
// Scroll down beyond threshold: hidden, and stays hidden going deeper.
check("scroll down: hidden", run([0, 120]).hidden === true);
check("deeper: still hidden", run([0, 120, 600, 1400]).hidden === true);
// Slow scroll in small steps accumulates and hides.
check("slow scroll accumulates", run([70, 76, 82, 88, 94]).hidden === true);
// Tiny jitter up while hidden does not flicker it back.
check("jitter up: still hidden", run([600, 594, 598]).hidden === true);
// Scroll up beyond threshold from the deepest point: visible again.
check("scroll up: visible again", run([600, 580]).hidden === false);
check("scroll up in steps: visible again", run([600, 596, 592, 588]).hidden === false);
// Returning near the top always shows it.
check("back to top: visible", run([900, 30]).hidden === false);
// After reappearing, scrolling down hides it again.
check("hide again after show", run([600, 560, 620]).hidden === true);
// Negative overscroll (mobile rubber-band) is treated as top.
check("overscroll: visible", run([600, -20]).hidden === false);

if (fail) { console.error(`${fail} FAILURES`); process.exit(1); }
console.log("ALL BAR VISIBILITY CHECKS OK");
