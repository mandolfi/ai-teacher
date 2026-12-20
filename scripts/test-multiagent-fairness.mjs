// Logic checks for the multi-agent + fairness lab engines.
// Run: node scripts/test-multiagent-fairness.mjs
// (compiles src/lib/labs/*.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/labs/multiagent.ts src/lib/labs/fairness.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-labtest",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const MA = req("/tmp/ai-teacher-labtest/labs/multiagent.js");
const FA = req("/tmp/ai-teacher-labtest/labs/fairness.js");
let fail = 0;
const check = (name, cond, extra = "") => { console.log(cond ? "OK " : "FAIL", name, extra); if (!cond) fail++; };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

/* ---------------- multi-agent: known graph ----------------
   Diamond: a -> {b, c} -> d. All agents matched specialists on the
   capable model, so duration = base * 1.0 * 0.85, tokens = base * 1.1 * 0.9.
   baseSeconds: a=10, b=20, c=6, d=10  =>  critical path a>b>d. */
{
  const tasks = [
    { id: "a", role: "r1", deps: [], baseSeconds: 10, baseTokens: 1000, difficulty: 0 },
    { id: "b", role: "r2", deps: ["a"], baseSeconds: 20, baseTokens: 2000, difficulty: 0 },
    { id: "c", role: "r3", deps: ["a"], baseSeconds: 6, baseTokens: 3000, difficulty: 0 },
    { id: "d", role: "r4", deps: ["b", "c"], baseSeconds: 10, baseTokens: 4000, difficulty: 0 },
  ];
  const agents = [
    { id: "A1", role: "r1" }, { id: "A2", role: "r2" },
    { id: "A3", role: "r3" }, { id: "A4", role: "r4" },
  ];
  const cfg = {
    assignment: { a: "A1", b: "A2", c: "A3", d: "A4" },
    modelByAgent: { A1: "capable", A2: "capable", A3: "capable", A4: "capable" },
    maxParallel: 4, retryOnce: false, supervisor: false,
  };
  const r = MA.evaluate(tasks, agents, cfg);
  const dur = (s) => s * MA.MODELS.capable.durationFactor * MA.ROLE_MATCH.duration;
  // Critical path a>b>d plus two cross-agent handoff delays.
  const expectedCp = dur(10) + dur(20) + dur(10) + 2 * MA.HANDOFF.delaySeconds;
  check("critical path is a>b>d", r.criticalPath.join(">") === "a>b>d", r.criticalPath.join(">"));
  check("critical path seconds", near(r.criticalPathSeconds, expectedCp, 1e-9),
    `${r.criticalPathSeconds.toFixed(2)} vs ${expectedCp.toFixed(2)}`);
  check("parallel latency = critical path (distinct agents)", near(r.latencySeconds, expectedCp, 1e-9),
    `lat=${r.latencySeconds.toFixed(2)}`);

  // Cost: sum of token costs + one handoff charge per cross-agent edge (4 edges).
  const tokCost = [1000, 2000, 3000, 4000]
    .reduce((s, t) => s + (t * MA.MODELS.capable.tokenFactor * MA.ROLE_MATCH.tokens / 1000)
      * MA.MODELS.capable.pricePer1k, 0);
  const handoffCost = 4 * (MA.HANDOFF.tokens / 1000) * MA.MODELS.capable.pricePer1k;
  check("cost = sum of task costs + handoff charges", near(r.costEur, tokCost + handoffCost, 1e-9),
    `€${r.costEur.toFixed(4)} vs €${(tokCost + handoffCost).toFixed(4)}`);

  // Success: product of task successes (difficulty 0) and handoff successes.
  const pTask = 1 - MA.MODELS.capable.baseError * MA.ROLE_MATCH.error;
  const expectedP = pTask ** 4 * (1 - MA.HANDOFF.error) ** 4;
  check("success = product of task and handoff probabilities", near(r.pSuccess, expectedP, 1e-12),
    `${r.pSuccess.toFixed(4)} vs ${expectedP.toFixed(4)}`);

  // Parallelism reduces latency, not cost.
  const seq = MA.evaluate(tasks, agents, { ...cfg, maxParallel: 1 });
  check("sequential latency > parallel latency", seq.latencySeconds > r.latencySeconds,
    `seq=${seq.latencySeconds.toFixed(1)} par=${r.latencySeconds.toFixed(1)}`);
  check("parallelism does not change cost", near(seq.costEur, r.costEur, 1e-12));
  check("parallelism does not change success", near(seq.pSuccess, r.pSuccess, 1e-12));

  // Same agent on both branches serialises them even with parallel slots.
  const sameAgent = MA.evaluate(tasks, agents, {
    ...cfg, assignment: { a: "A1", b: "A2", c: "A2", d: "A4" },
  });
  check("one agent cannot run two subtasks at once", sameAgent.latencySeconds > r.latencySeconds,
    `same=${sameAgent.latencySeconds.toFixed(1)} distinct=${r.latencySeconds.toFixed(1)}`);

  // Retry and supervisor raise success and expected cost; mismatch hurts.
  const retry = MA.evaluate(tasks, agents, { ...cfg, retryOnce: true });
  check("retry raises success and cost", retry.pSuccess > r.pSuccess && retry.costEur > r.costEur);
  const sup = MA.evaluate(tasks, agents, { ...cfg, supervisor: true });
  check("supervisor raises success and cost", sup.pSuccess > r.pSuccess && sup.costEur > r.costEur);
  const mismatched = MA.evaluate(tasks, agents, {
    ...cfg, assignment: { a: "A2", b: "A1", c: "A4", d: "A3" },
  });
  check("role mismatch lowers success, raises latency and cost",
    mismatched.pSuccess < r.pSuccess && mismatched.latencySeconds > r.latencySeconds
    && mismatched.costEur > r.costEur);
  const fast = MA.evaluate(tasks, agents, {
    ...cfg, modelByAgent: { A1: "fast", A2: "fast", A3: "fast", A4: "fast" },
  });
  check("fast model: cheaper and quicker, less reliable",
    fast.costEur < r.costEur && fast.latencySeconds < r.latencySeconds && fast.pSuccess < r.pSuccess);

  // Monte Carlo converges to the analytic model (seeded, deterministic).
  const mcCfg = { ...cfg, retryOnce: true, supervisor: true };
  const analytic = MA.evaluate(tasks, agents, mcCfg);
  const mc = MA.monteCarlo(tasks, agents, mcCfg, 20000, 123);
  check("Monte Carlo success rate ≈ analytic product",
    Math.abs(mc.successRate - analytic.pSuccess) < 0.02,
    `mc=${mc.successRate.toFixed(3)} analytic=${analytic.pSuccess.toFixed(3)}`);
  check("Monte Carlo mean cost ≈ expected cost",
    Math.abs(mc.meanCostEur - analytic.costEur) < 0.05 * analytic.costEur,
    `mc=€${mc.meanCostEur.toFixed(2)} analytic=€${analytic.costEur.toFixed(2)}`);

  // Scenario sanity: matched specialists + parallelism beat the solo baseline
  // on latency; solo has no handoffs.
  const matched = { research: "scout", data: "analyst", plan: "architect", build: "builder", test: "builder", write: "writer", review: "critic" };
  const team = MA.evaluate(MA.SCENARIO_TASKS, MA.SCENARIO_AGENTS, {
    assignment: matched,
    modelByAgent: Object.fromEntries(MA.SCENARIO_AGENTS.map((a) => [a.id, "capable"])),
    maxParallel: 4, retryOnce: false, supervisor: false,
  });
  const solo = MA.evaluateSolo(MA.SCENARIO_TASKS, false, false);
  check("team parallel latency < solo sequential latency",
    team.latencySeconds < solo.latencySeconds,
    `team=${team.latencySeconds.toFixed(1)}s solo=${solo.latencySeconds.toFixed(1)}s`);
  check("solo baseline has zero handoffs", solo.handoffCount === 0 && team.handoffCount > 0);
}

/* ---------------- fairness: known cases ---------------- */
{
  // Hand-built: group A scores/labels, group B shifted down.
  const items = [
    // A: 4 applicants, labels 1,1,0,0 ; scores .9,.6,.4,.2 -> th .5: TP,TP? .6>=.5 TP; FP0 FN0 TN2
    { group: "A", label: 1, score: 0.9 }, { group: "A", label: 1, score: 0.6 },
    { group: "A", label: 0, score: 0.4 }, { group: "A", label: 0, score: 0.2 },
    // B: labels 1,1,0,0 ; scores .7,.45,.3,.1 -> th .5: TP1 FN1 TN2 FP0
    { group: "B", label: 1, score: 0.7 }, { group: "B", label: 1, score: 0.45 },
    { group: "B", label: 0, score: 0.3 }, { group: "B", label: 0, score: 0.1 },
  ];
  const r = FA.evaluateFairness(items, { A: 0.5, B: 0.5 });
  check("selection rates A=0.5 B=0.25",
    near(r.perGroup.A.selectionRate, 0.5) && near(r.perGroup.B.selectionRate, 0.25));
  check("demographic parity diff = 0.25", near(r.demographicParityDiff, 0.25));
  check("TPR A=1 B=0.5, equal opportunity gap = 0.5",
    near(r.perGroup.A.tpr, 1) && near(r.perGroup.B.tpr, 0.5) && near(r.equalOpportunityGap, 0.5));
  check("FPR both 0, precision both 1",
    near(r.perGroup.A.fpr, 0) && near(r.perGroup.B.fpr, 0)
    && near(r.perGroup.A.precision, 1) && near(r.perGroup.B.precision, 1));
  check("accuracy = 7/8", near(r.accuracy, 7 / 8), `acc=${r.accuracy}`);

  // Per-group threshold for B matching A's selection rate zeroes the DP gap
  // (distinct scores => exact), at a known accuracy cost: B th=0.45 approves
  // the second qualified B applicant too, so accuracy becomes 8/8 here.
  const thB = FA.thresholdForSelectionRate(items, "B", r.perGroup.A.selectionRate);
  const r2 = FA.evaluateFairness(items, { A: 0.5, B: thB });
  check("per-group threshold can zero the selection-rate gap",
    near(r2.demographicParityDiff, 0), `thB=${thB} gap=${r2.demographicParityDiff}`);
  check("accuracy recomputed correctly after threshold change", near(r2.accuracy, 1));

  // Approve-all: gap 0 but accuracy = base rate (0.5) — fairness alone is trivial.
  const all = FA.evaluateFairness(items, { A: 0, B: 0 });
  check("approve-all zeroes gap, accuracy = base rate",
    near(all.demographicParityDiff, 0) && near(all.accuracy, 0.5));
}

/* ---------------- fairness: synthetic population ---------------- */
{
  const data = FA.generateApplicants(600, 7);
  const scoreAll = (opts) => data.map((a) => ({
    group: a.group, label: a.label, score: FA.scoreApplicant(a, opts),
  }));
  const base = FA.evaluateFairness(scoreAll({ rebalance: 0, removeProxy: false }), { A: 0.5, B: 0.5 });
  check("true base rates are near-equal by design",
    Math.abs(base.perGroup.A.baseRate - base.perGroup.B.baseRate) < 0.08,
    `A=${base.perGroup.A.baseRate.toFixed(3)} B=${base.perGroup.B.baseRate.toFixed(3)}`);
  check("biased model creates a large selection gap at a global threshold",
    base.demographicParityDiff > 0.15, `gap=${base.demographicParityDiff.toFixed(3)}`);

  const noProxy = FA.evaluateFairness(scoreAll({ rebalance: 0, removeProxy: true }), { A: 0.5, B: 0.5 });
  check("removing the proxy feature shrinks the gap",
    noProxy.demographicParityDiff < base.demographicParityDiff,
    `${base.demographicParityDiff.toFixed(3)} -> ${noProxy.demographicParityDiff.toFixed(3)}`);

  const rebalanced = FA.evaluateFairness(scoreAll({ rebalance: 1, removeProxy: true }), { A: 0.5, B: 0.5 });
  check("full rebalance + no proxy shrinks the gap further",
    rebalanced.demographicParityDiff < noProxy.demographicParityDiff,
    `${noProxy.demographicParityDiff.toFixed(3)} -> ${rebalanced.demographicParityDiff.toFixed(3)}`);

  // Per-group thresholds on the biased scores can (nearly) zero the DP gap.
  const items = scoreAll({ rebalance: 0, removeProxy: false });
  const thB = FA.thresholdForSelectionRate(items, "B", base.perGroup.A.selectionRate);
  const fixed = FA.evaluateFairness(items, { A: 0.5, B: thB });
  check("per-group thresholds (nearly) zero DP gap on synthetic data",
    fixed.demographicParityDiff < 0.01, `gap=${fixed.demographicParityDiff.toFixed(4)} thB=${thB.toFixed(3)}`);

  // Trade-off curve: endpoints behave (low threshold approves almost all).
  const curve = FA.tradeoffCurve(items);
  check("trade-off curve spans thresholds with sane accuracy",
    curve.length > 10 && curve.every((p) => p.accuracy >= 0 && p.accuracy <= 1)
    && curve[0].demographicParityDiff < base.demographicParityDiff);
}

console.log(fail ? `\n${fail} FAILURES` : "\nALL CHECKS OK");
process.exit(fail ? 1 : 0);
