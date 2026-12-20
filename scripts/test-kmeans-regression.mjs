// Logic checks for the K-Means and Regression lab engines.
// Run: node scripts/test-kmeans-regression.mjs
// (compiles src/lib/labs/{kmeans,regression}.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/labs/kmeans.ts src/lib/labs/regression.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-kmeans-regression-test",
  { stdio: "inherit" },
);
const require = createRequire(import.meta.url);
const km = require("/tmp/ai-teacher-kmeans-regression-test/labs/kmeans.js");
const rg = require("/tmp/ai-teacher-kmeans-regression-test/labs/regression.js");
let fail = 0;
const check = (name, cond, extra = "") => { console.log(cond ? "OK " : "FAIL", name, extra); if (!cond) fail++; };
const approx = (a, b, eps) => Math.abs(a - b) <= eps;

/* ---------------- K-Means ---------------- */
const pts = km.makeClusterData();
check("dataset: 180 points, 4 true clusters of 45",
  pts.length === 180 && [0, 1, 2, 3].every((l) => pts.filter((p) => p.trueLabel === l).length === 45));
check("dataset is deterministic (seeded)",
  JSON.stringify(km.makeClusterData()) === JSON.stringify(pts));

// assign/update primitives on a hand-checkable example
{
  const toy = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 10, y: 0 }, { x: 12, y: 0 }];
  const a = km.assignPoints(toy, [{ x: 0, y: 0 }, { x: 12, y: 0 }]);
  check("assign: nearest centroid wins", JSON.stringify(a.labels) === "[0,0,1,1]");
  check("assign: inertia = 0+4+4+0 = 8", approx(a.inertia, 8, 1e-9), `got ${a.inertia}`);
  const u = km.updateCentroids(toy, a.labels, [{ x: 0, y: 0 }, { x: 12, y: 0 }]);
  check("update: centroids move to cluster means (1,0) and (11,0)",
    approx(u.centroids[0].x, 1, 1e-9) && approx(u.centroids[1].x, 11, 1e-9));
  check("inertiaOf matches assign inertia",
    approx(km.inertiaOf(toy, [{ x: 1, y: 0 }, { x: 11, y: 0 }]), 4, 1e-9));
  // empty cluster keeps its centroid and is reported
  const e = km.updateCentroids(toy, [0, 0, 0, 0], [{ x: 6, y: 0 }, { x: 99, y: 99 }]);
  check("update: empty cluster reported, centroid unmoved",
    e.empty.length === 1 && e.empty[0] === 1 && e.centroids[1].x === 99);
}

// convergence + monotone inertia from several starts
for (const [name, init] of [
  ["bad init", km.BAD_CENTROIDS],
  ["true centers", km.TRUE_CENTERS],
  ["k-means++ seed 7", km.initKMeansPlusPlus(pts, 4, 7)],
  ["random seed 7", km.initRandom(pts, 4, 7)],
]) {
  const run = km.runKMeans(pts, init);
  const monotone = run.history.every((v, i) => i === 0 || v <= run.history[i - 1] + 1e-9);
  check(`kmeans (${name}) converges, inertia monotone non-increasing`,
    run.converged && monotone,
    `iters=${run.iterations} history=${run.history.map((v) => v.toFixed(0)).join(">")}`);
  check(`kmeans (${name}) final inertia <= initial`,
    run.inertia <= run.history[0] + 1e-9, `inertia=${run.inertia.toFixed(1)}`);
}

// the trap: bad init converges to a local minimum far above the good solution
{
  const bad = km.runKMeans(pts, km.BAD_CENTROIDS);
  const good = km.runKMeans(pts, km.TRUE_CENTERS);
  check("bad init is trapped: inertia >= TRAP_INERTIA (400)",
    bad.inertia >= km.TRAP_INERTIA, `inertia=${bad.inertia.toFixed(1)} sizes=${bad.sizes}`);
  check("good solution beats target: inertia <= TARGET_INERTIA (170)",
    good.inertia <= km.TARGET_INERTIA, `inertia=${good.inertia.toFixed(1)}`);
  check("trap is >3x worse than good solution", bad.inertia > 3 * good.inertia,
    `ratio=${(bad.inertia / good.inertia).toFixed(2)}`);
  check("good solution recovers the true clusters (purity ~1)",
    km.purity(pts, good.labels, 4) > 0.98, `purity=${km.purity(pts, good.labels, 4).toFixed(3)}`);
  check("trap merges two clusters (purity ~0.75, one cluster of ~90)",
    approx(km.purity(pts, bad.labels, 4), 0.75, 0.02) && Math.max(...bad.sizes) >= 85,
    `purity=${km.purity(pts, bad.labels, 4).toFixed(3)} sizes=${bad.sizes}`);
  // it really is a local minimum: one more Lloyd step changes nothing
  const step = km.kmeansStep(pts, bad.centroids);
  check("trap is a fixed point (extra step: no shift, same inertia)",
    step.maxShift < 1e-9 && approx(step.inertiaAfter, bad.inertia, 1e-6));
}

// initialisation strategies: k-means++ escapes far more often than random
{
  let kppOk = 0, rndOk = 0;
  for (let s = 1; s <= 40; s++) {
    if (km.runKMeans(pts, km.initKMeansPlusPlus(pts, 4, s)).inertia <= km.TARGET_INERTIA) kppOk++;
    if (km.runKMeans(pts, km.initRandom(pts, 4, s)).inertia <= km.TARGET_INERTIA) rndOk++;
  }
  check("k-means++ reaches target in >=90% of 40 seeds", kppOk >= 36, `${kppOk}/40`);
  check("random init reaches target much less often than k-means++", rndOk < kppOk - 5,
    `random=${rndOk}/40 kpp=${kppOk}/40`);
  check("initRandom returns k distinct data points",
    km.initRandom(pts, 5, 3).length === 5);
  check("initKMeansPlusPlus returns k centroids",
    km.initKMeansPlusPlus(pts, 6, 3).length === 6);
}

// elbow: inertia drops steeply until K=4, then flattens
{
  const elbow = [2, 3, 4, 5, 6].map((k) => km.bestInertiaForK(pts, k));
  check("elbow inertia strictly decreases with K",
    elbow.every((v, i) => i === 0 || v < elbow[i - 1]),
    elbow.map((v) => v.toFixed(0)).join(" > "));
  check("elbow bend at K=4 (drop 3->4 dwarfs drop 4->5)",
    elbow[1] - elbow[2] > 5 * (elbow[2] - elbow[3]),
    `3->4: ${(elbow[1] - elbow[2]).toFixed(0)}, 4->5: ${(elbow[2] - elbow[3]).toFixed(0)}`);
}

/* ---------------- Regression ---------------- */
// OLS recovers known coefficients exactly on noiseless data
{
  const exact = [0, 1, 2, 3, 4, 5].map((x) => ({ x, y: 3 + 2 * x }));
  const m = rg.fitOLS(exact);
  check("OLS recovers intercept=3, slope=2 on exact data",
    approx(m.intercept, 3, 1e-9) && approx(m.slope, 2, 1e-9),
    `a=${m.intercept} b=${m.slope}`);
  check("OLS exact fit: MSE=0, R2=1",
    approx(rg.mse(exact, m), 0, 1e-12) && approx(rg.r2(exact, m), 1, 1e-12));
  const neg = [0, 2, 4, 6].map((x) => ({ x, y: 10 - 1.5 * x }));
  const m2 = rg.fitOLS(neg);
  check("OLS recovers negative slope", approx(m2.intercept, 10, 1e-9) && approx(m2.slope, -1.5, 1e-9));
}

// MSE / R2 hand-checked
{
  const data = [{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 4 }];
  const model = { intercept: 1, slope: 1.5 }; // preds 1, 2.5, 4 -> resid 0, .5, 0
  check("MSE hand-check: (0 + 0.25 + 0)/3", approx(rg.mse(data, model), 0.25 / 3, 1e-12),
    `got ${rg.mse(data, model)}`);
  // mean y = 8/3, ssTot = (5/3)^2+(1/3)^2+(4/3)^2 = 42/9, ssRes = 0.25
  check("R2 hand-check: 1 - 0.25/(42/9)", approx(rg.r2(data, model), 1 - 0.25 / (42 / 9), 1e-12),
    `got ${rg.r2(data, model)}`);
  check("residuals hand-check",
    JSON.stringify(rg.residuals(data, model)) === "[0,0.5,0]");
  check("predict hand-check", rg.predict(model, 4) === 7);
}

// ridge: lambda=0 is OLS; large lambda shrinks slope towards 0 monotonically
{
  const { train } = rg.makeRegressionData();
  const ols = rg.fitOLS(train);
  const ridge0 = rg.fitRidge(train, 0);
  check("ridge lambda=0 equals OLS",
    approx(ridge0.slope, ols.slope, 1e-12) && approx(ridge0.intercept, ols.intercept, 1e-12));
  const slopes = [0, 5, 20, 60, 200, 2000].map((l) => rg.fitRidge(train, l).slope);
  check("ridge slope shrinks monotonically as lambda grows",
    slopes.every((v, i) => i === 0 || v < slopes[i - 1]),
    slopes.map((v) => v.toFixed(2)).join(" > "));
  check("ridge huge lambda: slope ~0, intercept ~mean(y)",
    Math.abs(rg.fitRidge(train, 1e7).slope) < 1e-3 &&
    approx(rg.fitRidge(train, 1e7).intercept,
      train.reduce((s, p) => s + p.y, 0) / train.length, 0.01));
  // closed form: slope(lambda) = Sxy/(Sxx+lambda) exactly
  const n = train.length;
  const mx = train.reduce((s, p) => s + p.x, 0) / n;
  const my = train.reduce((s, p) => s + p.y, 0) / n;
  const sxy = train.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0);
  const sxx = train.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  check("ridge closed form slope = Sxy/(Sxx+lambda)",
    approx(rg.fitRidge(train, 37).slope, sxy / (sxx + 37), 1e-12));
}

// scenario calibration: outlier drags OLS, ridge helps, excluding wins
{
  const { train, outlierIndex, validation } = rg.makeRegressionData();
  const clean = train.filter((_, i) => i !== outlierIndex);
  check("dataset: 29 train (incl. outlier), 40 validation",
    train.length === 29 && validation.length === 40);
  const olsOut = rg.fitOLS(train);
  const olsClean = rg.fitOLS(clean);
  check("outlier inflates the OLS slope", olsOut.slope > olsClean.slope + 0.4,
    `with=${olsOut.slope.toFixed(2)} without=${olsClean.slope.toFixed(2)} true=${rg.TRUE_SLOPE}`);
  check("clean OLS recovers true coefficients approx (25 + 5x)",
    approx(olsClean.intercept, rg.TRUE_INTERCEPT, 1.5) &&
    approx(olsClean.slope, rg.TRUE_SLOPE, 0.3),
    `a=${olsClean.intercept.toFixed(2)} b=${olsClean.slope.toFixed(2)}`);
  const valOut = rg.mse(validation, olsOut);
  const valClean = rg.mse(validation, olsClean);
  check("clean fit beats outlier fit on validation", valClean < valOut,
    `clean=${valClean.toFixed(1)} with-outlier=${valOut.toFixed(1)}`);
  check("part B reachable: clean OLS val MSE <= TARGET_VAL_MSE (16)",
    valClean <= rg.TARGET_VAL_MSE, `valMSE=${valClean.toFixed(1)}`);
  check("initial state does not already satisfy part B (val MSE > 16)",
    valOut > rg.TARGET_VAL_MSE, `valMSE=${valOut.toFixed(1)}`);
  // part A reachable: some lambda >= 10 cuts val MSE by >= 12% with outlier in
  const curve = rg.ridgeValidationCurve(train, validation,
    Array.from({ length: 31 }, (_, i) => i * 4));
  const best = curve.reduce((b, c) => (c.valMse < b.valMse ? c : b), curve[0]);
  check("part A reachable: best ridge val MSE >=12% below lambda=0",
    best.lambda >= 10 && 1 - best.valMse / valOut >= rg.RIDGE_IMPROVEMENT,
    `best lambda=${best.lambda} valMSE=${best.valMse.toFixed(1)} vs ${valOut.toFixed(1)} ` +
    `(${(100 * (1 - best.valMse / valOut)).toFixed(1)}% better)`);
  check("ridge U-curve: very large lambda is worse than lambda=0 on validation",
    rg.mse(validation, rg.fitRidge(train, 120)) > valOut,
    `lambda=120 valMSE=${rg.mse(validation, rg.fitRidge(train, 120)).toFixed(1)}`);
  check("ridge still cannot beat excluding the outlier",
    best.valMse > valClean, `best ridge=${best.valMse.toFixed(1)} clean=${valClean.toFixed(1)}`);
  check("validation R2 of clean fit is high (>0.9)",
    rg.r2(validation, olsClean) > 0.9, `R2=${rg.r2(validation, olsClean).toFixed(3)}`);
}

// logistic view: real GD fit, sensible probabilities
{
  const { train, outlierIndex } = rg.makeRegressionData();
  const clean = train.filter((_, i) => i !== outlierIndex);
  const log = rg.fitLogistic1D(clean);
  check("logistic accuracy on clean data > 0.85", log.accuracy > 0.85,
    `acc=${log.accuracy.toFixed(3)}`);
  check("logistic P(pass) increases with hours",
    rg.logisticProb(log, 9) > rg.logisticProb(log, 5) &&
    rg.logisticProb(log, 5) > rg.logisticProb(log, 1),
    `p(1)=${rg.logisticProb(log, 1).toFixed(3)} p(5)=${rg.logisticProb(log, 5).toFixed(3)} p(9)=${rg.logisticProb(log, 9).toFixed(3)}`);
  check("logistic probabilities stay in (0,1)",
    [0, 5, 10].every((x) => rg.logisticProb(log, x) > 0 && rg.logisticProb(log, x) < 1));
}

console.log(fail ? `\n${fail} FAILURES` : "\nALL CHECKS OK");
process.exit(fail ? 1 : 0);
