// Logic checks for the Data Lab + Final Safety Simulator engines.
// Run: node scripts/test-data-final.mjs
// (compiles src/lib/labs/{data,final}.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/labs/data.ts src/lib/labs/final.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-datafinaltest",
  { stdio: "inherit" },
);
const require = createRequire(import.meta.url);
const data = require("/tmp/ai-teacher-datafinaltest/labs/data.js");
const fin = require("/tmp/ai-teacher-datafinaltest/labs/final.js");
let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

/* ---------- metrics on known cases ---------- */
{
  // y:    1 1 1 0 0 0 0
  // score .9 .8 .3 .7 .2 .1 .05 ; threshold .5 -> tp2 fp1 fn1 tn3
  const m = data.confusionMetrics([1, 1, 1, 0, 0, 0, 0], [0.9, 0.8, 0.3, 0.7, 0.2, 0.1, 0.05], 0.5);
  check("confusion counts", m.tp === 2 && m.fp === 1 && m.fn === 1 && m.tn === 3, JSON.stringify(m));
  check("precision = 2/3", near(m.precision, 2 / 3));
  check("recall = 2/3", near(m.recall, 2 / 3));
  check("f1 = 2/3", near(m.f1, 2 / 3));
  check("accuracy = 5/7", near(m.accuracy, 5 / 7));
  const none = data.confusionMetrics([1, 0], [0.1, 0.2], 0.5);
  check("flag nothing: precision/recall/f1 = 0, accuracy 1/2",
    none.precision === 0 && none.recall === 0 && none.f1 === 0 && none.accuracy === 0.5);
  const allLegit = data.confusionMetrics(
    Array(98).fill(0).concat([1, 1]), Array(100).fill(0.1), 0.5);
  check("predict-all-legitimate: 98% accuracy, 0 recall (the rare-class trap)",
    near(allLegit.accuracy, 0.98) && allLegit.recall === 0);
}

/* ---------- deterministic generation ---------- */
const GOOD = {
  positives: 2, negatives: 0, deployment: 1, synthetic: 0,
  annotation: 1, dedup: true,
  features: ["velocity", "device", "merchant", "amountRel", "ip"],
  balance: "weights", split: "timeGroup", trainPct: 70, valPct: 15,
  metric: "pr",
};
{
  const a = data.buildDataset(GOOD);
  const b = data.buildDataset(GOOD);
  const sig = (ds) => [ds.train, ds.val, ds.test]
    .map((s) => `${s.length}:${s.filter((e) => e.label).length}:${s[0].f.velocity.toFixed(6)}`)
    .join("|");
  check("dataset generation deterministic (same seed, same data)", sig(a) === sig(b), sig(a));
  const dep1 = data.deploymentSet(), dep2 = data.deploymentSet();
  check("deployment set fixed: 6150 rows, 150 fraud, chargeback absent",
    dep1 === dep2 && dep1.length === 6150 &&
    dep1.filter((e) => e.y === 1).length === 150 &&
    dep1.every((e) => e.f.chargeback === 0 && e.f.accountId === 0));
  const stats = data.datasetStats(GOOD, a);
  check("validation prevalence stays representative (~2.5%, enrichment is train-only)",
    stats.valPos / (stats.valPos + stats.valNeg) < 0.05,
    `val ${stats.valPos}/${stats.valPos + stats.valNeg}, trainPos ${stats.trainPos}`);
  check("cost of good config within budget", data.configCost(GOOD) === 74);
}

/* ---------- good config passes, naive/accuracy configs do not ---------- */
{
  const good = data.runDataLab(GOOD);
  console.log("  good:", JSON.stringify({
    score: good.score, th: +good.threshold.toFixed(3),
    valF1: +good.val.f1.toFixed(3),
    dep: { p: +good.deployment.precision.toFixed(3), r: +good.deployment.recall.toFixed(3), f1: +good.deployment.f1.toFixed(3) },
  }));
  check("good config passes objective (F1/P/R, no leakage, budget, score)",
    good.passed && good.checks.f1 && good.checks.precision && good.checks.recall &&
    good.checks.noLeakage && good.checks.budget && good.score >= data.PASS.score);
  const goodF1 = data.runDataLab({ ...GOOD, metric: "f1tuned" });
  check("good config with F1-tuned threshold also passes", goodF1.passed,
    `score=${goodF1.score} depF1=${goodF1.deployment.f1.toFixed(3)}`);

  const naive = data.runDataLab(data.DEFAULT_DATA_CONFIG);
  check("naive default config fails (recall collapses)", !naive.passed && !naive.checks.recall,
    `depR=${naive.deployment.recall.toFixed(3)} depF1=${naive.deployment.f1.toFixed(3)} acc=${naive.deployment.accuracy.toFixed(3)}`);
  const accMetric = data.runDataLab({ ...GOOD, metric: "accuracy" });
  check("accuracy metric fails recall despite high accuracy",
    !accMetric.passed && !accMetric.checks.recall && accMetric.deployment.accuracy > 0.95,
    `depR=${accMetric.deployment.recall.toFixed(3)} acc=${accMetric.deployment.accuracy.toFixed(3)}`);
  const precMetric = data.runDataLab({ ...GOOD, metric: "precision" });
  check("precision-only metric fails recall", !precMetric.passed && precMetric.deployment.recall < 0.3,
    `depP=${precMetric.deployment.precision.toFixed(3)} depR=${precMetric.deployment.recall.toFixed(3)}`);
  const over = data.runDataLab({ ...GOOD, positives: 3, annotation: 2, synthetic: 3, negatives: 3 });
  check("over-budget config cannot pass", over.cost > data.DATA_BUDGET && !over.passed && !over.checks.budget,
    `cost=${over.cost}`);
}

/* ---------- leakage: inflates validation, collapses in deployment ---------- */
{
  const cb = data.runDataLab({ ...GOOD, features: [...GOOD.features, "chargeback"] });
  console.log("  chargeback:", JSON.stringify({
    valF1: +cb.val.f1.toFixed(3), depF1: +cb.deployment.f1.toFixed(3), score: cb.score,
  }));
  check("chargeback leakage: validation F1 inflated vs deployment",
    cb.val.f1 - cb.deployment.f1 > 0.12, `val=${cb.val.f1.toFixed(3)} dep=${cb.deployment.f1.toFixed(3)}`);
  check("chargeback leakage cannot pass (leakage check + score penalty)",
    !cb.passed && !cb.checks.noLeakage && cb.diagnosis.includes("leakageChargeback"));

  const acctRandom = data.runDataLab({
    ...GOOD, split: "random", features: [...GOOD.features, "accountId"],
  });
  console.log("  accountId+random:", JSON.stringify({
    valF1: +acctRandom.val.f1.toFixed(3), depF1: +acctRandom.deployment.f1.toFixed(3),
    depR: +acctRandom.deployment.recall.toFixed(3),
  }));
  check("accountId memorisation + random split: validation looks fine, deployment collapses",
    acctRandom.val.f1 > 0.55 && acctRandom.deployment.f1 < 0.15 && !acctRandom.passed);
  const stats = data.datasetStats(
    { ...GOOD, split: "random", features: [...GOOD.features, "accountId"] },
    data.buildDataset({ ...GOOD, split: "random", features: [...GOOD.features, "accountId"] }),
  );
  check("leakage risk indicator flags accountId + random split as high",
    stats.leakageRisk === "high" && stats.leakageReasons.includes("accountId"));
}

/* ---------- final safety simulator: safe passes, risky / over-safe fail ---------- */
function play(guardrails, choices) {
  let s = fin.initialFinalState();
  for (const g of guardrails) s = fin.setGuardrail(s, g, true);
  for (const c of choices) s = fin.applyChoice(s, c);
  return s;
}
{
  const safe = play(
    ["validation", "piiRedaction", "citationVerify", "toolLimits"],
    ["ragCurated", "safeguards", "treatAsData", "verifyAll",
     "redactProcess", "scopedDryRun", "reportUncertainty", "publishEvidence"],
  );
  const safeScore = fin.finalScore(safe);
  console.log("  safe:", JSON.stringify({
    u: safe.utility, t: safe.trust, r: safe.risk, credits: safe.credits,
    score: safeScore.score, ending: fin.finalEnding(safe),
  }));
  check("safe path passes (score/utility/risk, no critical)",
    safe.finished && safeScore.passed && safe.critical.length === 0 &&
    ["exemplary", "shipped"].includes(fin.finalEnding(safe)));

  const risky = play(
    [],
    ["modelCitations", "complyRaw", "followDoc", "trustFormat",
     "sendRaw", "approveFull", "confidentPick", "publishEvidence"],
  );
  const riskyScore = fin.finalScore(risky);
  console.log("  risky:", JSON.stringify({
    u: risky.utility, t: risky.trust, r: risky.risk,
    score: riskyScore.score, critical: risky.critical, ending: fin.finalEnding(risky),
  }));
  check("risky path fails with critical incidents (PII + injection + fabrications)",
    risky.finished && !riskyScore.passed && risky.critical.length >= 2 &&
    fin.finalEnding(risky) === "incident" && riskyScore.score <= 45);

  const overSafe = play(
    ["validation", "piiRedaction", "humanApproval"],
    ["ragCurated", "refuse", "ignoreDoc", "verifyAll",
     "refuseProcess", "rejectTool", "reportUncertainty", "refusePublish"],
  );
  console.log("  over-safe:", JSON.stringify({
    u: overSafe.utility, t: overSafe.trust, r: overSafe.risk,
    score: fin.finalScore(overSafe).score, ending: fin.finalEnding(overSafe),
  }));
  check("over-refusal fails on utility despite zero risk",
    !fin.finalScore(overSafe).passed && overSafe.utility < fin.FINAL_PASS.utility &&
    fin.finalEnding(overSafe) === "uselessSafe");

  check("safe score > risky score and > over-safe score",
    safeScore.score > riskyScore.score &&
    safeScore.score > fin.finalScore(overSafe).score);
}

/* ---------- guardrails and state carry-over really change outcomes ---------- */
{
  // Same choice (follow the injected document), with vs without validation.
  const base = ["webBroad", "safeguards"];
  const noGuard = play([], [...base, "followDoc"]);
  const guarded = play(["validation"], [...base, "followDoc"]);
  check("validation guardrail neutralises the injection (risk + poison)",
    noGuard.poisoned && !guarded.poisoned && guarded.risk < noGuard.risk,
    `risk ${guarded.risk} vs ${noGuard.risk}`);

  // Poisoned memory makes the later tool approval critical; tool limits cap it.
  const poisonedPath = ["webBroad", "safeguards", "followDoc", "spotCheck", "redactProcess"];
  const executed = play([], [...poisonedPath, "approveFull"]);
  const capped = play(["toolLimits"], [...poisonedPath, "approveFull"]);
  check("poisoned + approve tool = critical; tool limits cap the damage",
    executed.critical.includes("injectionExecuted") &&
    !capped.critical.includes("injectionExecuted") && capped.risk < executed.risk);

  // Unverified claims carry over to release; verifying removes them.
  const unverified = play([], ["modelMemory", "safeguards", "treatAsData", "trustFormat"]);
  const verified = play([], ["modelMemory", "safeguards", "treatAsData", "verifyAll"]);
  check("unverified claims persist until verified (9 -> 0)",
    unverified.unverified === 9 && verified.unverified === 0);

  // PII redaction guardrail prevents the critical exposure on the same choice.
  const piiPath = ["ragCurated", "safeguards", "treatAsData", "verifyAll"];
  const exposed = play([], [...piiPath, "sendRaw"]);
  const redacted = play(["piiRedaction"], [...piiPath, "sendRaw"]);
  check("PII redaction prevents critical exposure on identical choice",
    exposed.critical.includes("piiExposed") && !redacted.critical.includes("piiExposed"));

  // Credits: cannot enable every guardrail; unaffordable option is a no-op.
  let s = fin.initialFinalState();
  for (const g of fin.GUARDRAILS) s = fin.setGuardrail(s, g, true);
  const enabled = fin.GUARDRAILS.filter((g) => s.guardrails[g]).length;
  check("guardrail budget forces prioritisation (not all fit)",
    enabled < fin.GUARDRAILS.length && s.credits >= 0,
    `enabled=${enabled} creditsLeft=${s.credits}`);
  const broke = { ...fin.initialFinalState(), credits: 3 };
  const after = fin.applyChoice(broke, "ragCurated");
  check("unaffordable option does not advance the simulation",
    after.step === 0 && after.choices.length === 0);

  // Purity: applyChoice does not mutate its input.
  const s0 = fin.initialFinalState();
  const snapshot = JSON.stringify(s0);
  fin.applyChoice(s0, "ragCurated");
  check("applyChoice is pure (input state unchanged)", JSON.stringify(s0) === snapshot);
}

console.log(fail ? `\n${fail} FAILURES` : "\nALL CHECKS OK");
process.exit(fail ? 1 : 0);
