// Logic checks for the Confusion Matrix and PCA lab engines.
// Run: node scripts/test-confusion-pca.mjs
// (compiles src/lib/labs/{confusion,pca}.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/labs/confusion.ts src/lib/labs/pca.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-cp-test",
  { stdio: "inherit" },
);
const require = createRequire(import.meta.url);
const c = require("/tmp/ai-teacher-cp-test/labs/confusion.js");
const p = require("/tmp/ai-teacher-cp-test/labs/pca.js");
let fail = 0;
const check = (name, cond, extra = "") => { console.log(cond ? "OK " : "FAIL", name, extra); if (!cond) fail++; };
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

/* ---------------- confusion matrix: hand-computed case ---------------- */
{
  const data = [
    { score: 0.9, label: 1 }, { score: 0.8, label: 1 },
    { score: 0.4, label: 1 }, { score: 0.3, label: 1 },
    { score: 0.7, label: 0 }, { score: 0.6, label: 0 },
    { score: 0.2, label: 0 }, { score: 0.1, label: 0 },
  ];
  const at5 = c.confusionAt(data, 0.5);
  check("confusion @0.5 = TP2 FP2 TN2 FN2",
    at5.tp === 2 && at5.fp === 2 && at5.tn === 2 && at5.fn === 2, JSON.stringify(at5));
  const m5 = c.metricsFrom(at5);
  check("metrics @0.5 all 0.5",
    near(m5.precision, 0.5) && near(m5.recall, 0.5) && near(m5.specificity, 0.5) &&
    near(m5.f1, 0.5) && near(m5.accuracy, 0.5));
  const at75 = c.confusionAt(data, 0.75);
  const m75 = c.metricsFrom(at75);
  check("confusion @0.75 = TP2 FP0 TN4 FN2",
    at75.tp === 2 && at75.fp === 0 && at75.tn === 4 && at75.fn === 2);
  check("metrics @0.75 prec=1 rec=0.5 f1=2/3 acc=0.75",
    near(m75.precision, 1) && near(m75.recall, 0.5) &&
    near(m75.f1, 2 / 3) && near(m75.accuracy, 0.75));
  check("totalCost = FP*costFP + FN*costFN", c.totalCost(at5, 3, 7) === 2 * 3 + 2 * 7);
  check("metrics zero-division convention (no positive predictions)",
    c.metricsFrom({ tp: 0, fp: 0, tn: 5, fn: 5 }).precision === 0);
}

/* ---------------- extreme thresholds ---------------- */
{
  const pos = c.makeScores(1000, 0.72, 0.14, 1, 42);
  const neg = c.makeScores(1000, 0.3, 0.12, 0, 43);
  const data = c.datasetAtPrevalence(pos, neg, 1000, 0.08); // 80 pos / 920 neg
  check("prevalence dataset sizes", data.filter((d) => d.label === 1).length === 80 && data.length === 1000);
  const m0 = c.metricsFrom(c.confusionAt(data, 0));
  check("threshold 0: recall=1, precision=prevalence, fpr=1",
    m0.recall === 1 && near(m0.precision, 0.08) && m0.fpr === 1,
    `prec=${m0.precision}`);
  const c1 = c.confusionAt(data, 1);
  const m1 = c.metricsFrom(c1);
  check("threshold 1: recall=0, TP=FP=0, specificity=1",
    m1.recall === 0 && c1.tp === 0 && c1.fp === 0 && m1.specificity === 1);
  check("scores stay inside (0,1)",
    data.every((d) => d.score > 0 && d.score < 1));
  check("makeScores deterministic", JSON.stringify(c.makeScores(10, 0.5, 0.1, 1, 9)) ===
    JSON.stringify(c.makeScores(10, 0.5, 0.1, 1, 9)));
}

/* ---------------- curves & AUC ---------------- */
{
  const separable = [
    { score: 0.95, label: 1 }, { score: 0.9, label: 1 },
    { score: 0.1, label: 0 }, { score: 0.05, label: 0 },
  ];
  check("ROC AUC of separable data = 1", near(c.auc(c.rocCurve(separable)), 1, 1e-9),
    `auc=${c.auc(c.rocCurve(separable))}`);
  const roc = c.rocCurve(separable);
  check("ROC endpoints (0,0) -> (1,1)",
    roc[0].x === 0 && roc[0].y === 0 && roc[roc.length - 1].x === 1 && roc[roc.length - 1].y === 1);
  const pr = c.prCurve(separable);
  check("PR starts at (recall 0, precision 1), ends at recall 1",
    pr[0].x === 0 && pr[0].y === 1 && pr[pr.length - 1].x === 1);
  check("PR recall non-decreasing as threshold drops",
    pr.every((pt, i) => i === 0 || pt.x >= pr[i - 1].x - 1e-12));
}

/* ---------------- prevalence moves precision, not recall ---------------- */
{
  const pos = c.makeScores(1000, 0.72, 0.14, 1, 20261221);
  const neg = c.makeScores(1000, 0.3, 0.12, 0, 20261222);
  const lo = c.metricsFrom(c.confusionAt(c.datasetAtPrevalence(pos, neg, 1000, 0.02), 0.5));
  const hi = c.metricsFrom(c.confusionAt(c.datasetAtPrevalence(pos, neg, 1000, 0.5), 0.5));
  check("higher prevalence -> higher precision at same threshold",
    hi.precision > lo.precision + 0.3, `lo=${lo.precision.toFixed(3)} hi=${hi.precision.toFixed(3)}`);
  check("recall roughly prevalence-independent",
    Math.abs(hi.recall - lo.recall) < 0.1, `lo=${lo.recall.toFixed(3)} hi=${hi.recall.toFixed(3)}`);
  const hist = c.histogram(c.datasetAtPrevalence(pos, neg, 1000, 0.08), 25);
  check("histogram counts sum to class sizes",
    hist.pos.reduce((s, v) => s + v, 0) === 80 && hist.neg.reduce((s, v) => s + v, 0) === 920);
  check("normalCdf(0)=0.5, normalCdf(1.96)~0.975",
    near(c.normalCdf(0), 0.5, 1e-6) && near(c.normalCdf(1.96), 0.975, 1e-3));
}

/* ---------------- lab objectives are feasible (and need asymmetry) ---------------- */
function objectiveFeasible(cfg, costFP, costFN) {
  if (!c.asymmetryOk(cfg, costFP, costFN)) return null;
  const pos = c.makeScores(1000, cfg.dist.muPos, cfg.dist.sdPos, 1, cfg.seed);
  const neg = c.makeScores(1000, cfg.dist.muNeg, cfg.dist.sdNeg, 0, cfg.seed + 1);
  const data = c.datasetAtPrevalence(pos, neg, 1000, cfg.prevalence);
  const best = c.bestThreshold(data, costFP, costFN);
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    const conf = c.confusionAt(data, t);
    const m = c.metricsFrom(conf);
    if (m.recall >= cfg.minRecall && m.precision >= cfg.minPrecision &&
        c.totalCost(conf, costFP, costFN) <= 1.25 * best.cost) return t;
  }
  return null;
}
{
  const med = c.CONFUSION_SCENARIOS.medical;
  const spam = c.CONFUSION_SCENARIOS.spam;
  const tMed = objectiveFeasible(med, med.trueCostFP, med.trueCostFN);
  check("medical objective feasible with story costs (FN=40xFP)", tMed !== null, `t=${tMed}`);
  const tSpam = objectiveFeasible(spam, spam.trueCostFP, spam.trueCostFN);
  check("spam objective feasible with story costs (FP=10xFN)", tSpam !== null, `t=${tSpam}`);
  check("medical window is left of spam window", tMed !== null && tSpam !== null && tMed < tSpam,
    `med=${tMed} spam=${tSpam}`);
  // Equal starting costs must not pass: asymmetry predicate rejects them,
  // and for medical the cost ratio alone already rules them out.
  check("equal costs fail asymmetry in both scenarios",
    !c.asymmetryOk(med, 5, 5) && !c.asymmetryOk(spam, 5, 5));
  check("asymmetry boundary feasible (FN=10xFP medical, FP=3xFN spam)",
    objectiveFeasible(med, 1, 10) !== null && objectiveFeasible(spam, 3, 1) !== null);
  const separable = [
    { score: 0.95, label: 1 }, { score: 0.9, label: 1 },
    { score: 0.1, label: 0 }, { score: 0.05, label: 0 },
  ];
  const best = c.bestThreshold(separable, 1, 1);
  check("bestThreshold finds zero cost on separable data",
    best.cost === 0 && best.threshold > 0.1 && best.threshold < 0.9, `t=${best.threshold}`);
}

/* ---------------- PCA: exact small case ---------------- */
{
  const pts = [{ x: 2, y: 0 }, { x: -2, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
  const r = p.pca(pts);
  check("PCA diag case lambda = 2, 0.5", near(r.lambda1, 2) && near(r.lambda2, 0.5),
    `l1=${r.lambda1} l2=${r.lambda2}`);
  check("PCA diag case PC1 = x axis, explained 0.8",
    near(Math.abs(r.pc1.x), 1) && near(r.pc1.y, 0) && near(r.explained1, 0.8));
  const iso = p.eig2x2({ a: 1, b: 0, d: 1 });
  check("eig2x2 isotropic: equal lambdas", near(iso.lambda1, 1) && near(iso.lambda2, 1));
  check("angleDiff unsigned: (1,0) vs (-1,0) = 0, vs (0,1) = 90",
    near(p.angleDiffDeg({ x: 1, y: 0 }, { x: -1, y: 0 }), 0, 1e-9) &&
    near(p.angleDiffDeg({ x: 1, y: 0 }, { x: 0, y: 1 }), 90, 1e-9));
}

/* ---------------- PCA recovers known correlation direction ---------------- */
{
  // rho=0.9, rotated 30deg -> PC1 at 30+45=75deg, explained (1+0.9)/2=0.95
  const pts = p.makeCloud(4000, 0.9, 30, 1, 123);
  const r = p.pca(pts);
  check("PCA recovers PC1 direction (75deg +/- 3)",
    Math.abs(p.angleDeg(r.pc1) - 75) < 3, `angle=${p.angleDeg(r.pc1).toFixed(2)}`);
  check("explained variance ~ (1+rho)/2 = 0.95",
    Math.abs(r.explained1 - 0.95) < 0.02, `expl=${r.explained1.toFixed(3)}`);
  check("explained1 + explained2 = 1", near(r.explained1 + r.explained2, 1, 1e-12));
  check("PC1 unit, PC2 perpendicular",
    near(Math.hypot(r.pc1.x, r.pc1.y), 1, 1e-12) &&
    near(r.pc1.x * r.pc2.x + r.pc1.y * r.pc2.y, 0, 1e-12));
  check("lambda1 >= lambda2 >= 0", r.lambda1 >= r.lambda2 && r.lambda2 >= 0);
  // negative correlation: PC1 at rotation - 45
  const neg = p.pca(p.makeCloud(4000, -0.9, 10, 1, 124));
  check("negative rho: PC1 at -35deg +/- 3",
    Math.abs(p.angleDeg(neg.pc1) - -35) < 3, `angle=${p.angleDeg(neg.pc1).toFixed(2)}`);
  check("makeCloud deterministic",
    JSON.stringify(p.makeCloud(5, 0.5, 0, 1, 3)) === JSON.stringify(p.makeCloud(5, 0.5, 0, 1, 3)));
}

/* ---------------- projection / reconstruction identities ---------------- */
{
  const pts = p.makeCloud(500, 0.85, 20, 1.4, 77);
  const r = p.pca(pts);
  const msePc1 = p.projectionMse(pts, r.mean, r.pc1);
  const mseX = p.projectionMse(pts, r.mean, { x: 1, y: 0 });
  const mseY = p.projectionMse(pts, r.mean, { x: 0, y: 1 });
  check("MSE(PC1) = lambda2 exactly", near(msePc1, r.lambda2, 1e-9),
    `mse=${msePc1} l2=${r.lambda2}`);
  check("MSE(PC1) <= MSE(x axis) and <= MSE(y axis)", msePc1 <= mseX && msePc1 <= mseY,
    `pc1=${msePc1.toFixed(3)} x=${mseX.toFixed(3)} y=${mseY.toFixed(3)}`);
  check("MSE(PC1) <= MSE(any manual angle)",
    [0, 30, 60, 90, -45].every((deg) =>
      msePc1 <= p.projectionMse(pts, r.mean, p.unitFromAngleDeg(deg)) + 1e-12));
  check("variance along PC1 = lambda1",
    near(p.varianceAlong(pts, r.mean, r.pc1), r.lambda1, 1e-9));
  const u = p.unitFromAngleDeg(33);
  check("MSE(u) = total variance - variance along u",
    near(p.projectionMse(pts, r.mean, u),
      r.totalVariance - p.varianceAlong(pts, r.mean, u), 1e-9));
  const recon = p.reconstruct(pts, r.mean, r.pc1);
  check("reconstructions lie on the PC1 line",
    recon.every((q) => {
      const dx = q.x - r.mean.x, dy = q.y - r.mean.y;
      return Math.abs(dx * r.pc2.x + dy * r.pc2.y) < 1e-9;
    }));
}

/* ---------------- lab scenarios: scale hijack & standardisation ---------------- */
{
  // Scenario A settings: manual angle 0 must fail, PC1 angle must pass.
  const ptsA = p.makeCloud(240, 0.92, 25, 1, 7);
  const rA = p.pca(ptsA);
  const ratioAt = (deg) =>
    p.projectionMse(ptsA, rA.mean, p.unitFromAngleDeg(deg)) / rA.lambda2;
  check("scenario A: angle 0 fails MSE ratio, PC1 angle passes",
    ratioAt(0) > 1.2 && ratioAt(Math.round(p.angleDeg(rA.pc1))) <= 1.2,
    `ratio0=${ratioAt(0).toFixed(2)} pc1=${p.angleDeg(rA.pc1).toFixed(1)}deg`);
  // Scenario B settings: stretched Y drags PC1 off 45deg; standardising fixes it.
  const ptsB = p.makeCloud(240, 0.85, 0, 2.2, 11);
  const rB = p.pca(ptsB);
  check("scenario B: stretched Y drags PC1 well past 45deg",
    p.angleDeg(rB.pc1) > 60, `angle=${p.angleDeg(rB.pc1).toFixed(1)}`);
  const std = p.standardize(ptsB);
  const rStd = p.pca(std);
  check("scenario B: standardised PC1 back within 6deg of 45, explained >= 85%",
    Math.abs(p.angleDeg(rStd.pc1) - 45) <= 6 && rStd.explained1 >= 0.85,
    `angle=${p.angleDeg(rStd.pc1).toFixed(1)} expl=${rStd.explained1.toFixed(3)}`);
  const covStd = p.covariance(std, p.meanOf(std));
  check("standardize gives unit variances", near(covStd.a, 1, 1e-9) && near(covStd.d, 1, 1e-9));
  // No correlation -> no compression.
  const circ = p.pca(p.makeCloud(2000, 0, 0, 1, 5));
  check("rho=0: PC1 explains ~50%", Math.abs(circ.explained1 - 0.5) < 0.05,
    `expl=${circ.explained1.toFixed(3)}`);
}

console.log(fail ? `\n${fail} FAILURES` : "\nALL CHECKS OK");
process.exit(fail ? 1 : 0);
