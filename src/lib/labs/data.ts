/**
 * Data Lab engine: build a fraud-detection dataset under a credit budget,
 * train a real logistic regression on the data you built, tune the decision
 * threshold on validation according to the metric you chose, then deploy on
 * next quarter's shifted traffic (new merchants, new accounts).
 *
 * Pure and deterministic (fixed seeds): every consequence is computed from
 * the generated data, never scripted. Unit-tested in scripts/test-data-final.mjs.
 *
 * Key mechanics, all emergent from the generation process:
 * - Fraud is rare (~2.5%): accuracy is trivially gamed, recall is not.
 * - Collected positives / negatives / synthetic / deployment-like samples are
 *   training enrichment; validation and the internal test stay representative
 *   of live traffic, so their prevalence is honest.
 * - `chargeback` is target leakage: present in historical data, absent at
 *   decision time in deployment. `accountId` is memorisation: the account's
 *   fraud rate in train, 0 for the new accounts seen in deployment.
 * - Deployment traffic is distribution-shifted (new merchants look riskier,
 *   fraud velocity is weaker); a deployment-like training sample counteracts it.
 * - Labels are noisy (missed fraud labelled legitimate, some false fraud
 *   labels); annotation levels reduce the flip rates.
 * - Near-duplicates exist in the historical pool; a random split leaks them
 *   (and the same accounts) across train/validation.
 */
import { clamp, mulberry32, sigmoid } from "../sim";

export type FeatureId =
  | "velocity" | "device" | "merchant" | "amountRel" | "ip"
  | "rawAmount" | "hour" | "chargeback" | "accountId";

export const ALL_FEATURES: FeatureId[] = [
  "velocity", "device", "merchant", "amountRel", "ip",
  "rawAmount", "hour", "chargeback", "accountId",
];
export const LEAKAGE_FEATURES: FeatureId[] = ["chargeback", "accountId"];

export type Balance = "none" | "weights" | "oversample" | "undersample";
export type SplitStrategy = "random" | "stratified" | "time" | "timeGroup";
export type MetricChoice = "accuracy" | "f1default" | "precision" | "pr" | "f1tuned";

export interface DataConfig {
  /** Levels 0..3 of extra confirmed fraud cases collected for training. */
  positives: number;
  /** Levels 0..3 of extra ordinary legitimate transactions. */
  negatives: number;
  /** 0/1: sample from new merchants / next-quarter conditions. */
  deployment: number;
  /** Levels 0..3 of synthetic fraud examples. */
  synthetic: number;
  /** 0 single annotation, 1 double, 2 double + adjudication. */
  annotation: 0 | 1 | 2;
  dedup: boolean;
  features: FeatureId[];
  balance: Balance;
  split: SplitStrategy;
  /** Percent of the historical pool used for training (40..85). */
  trainPct: number;
  /** Percent used for validation (5..40); the rest is the internal test. */
  valPct: number;
  metric: MetricChoice;
}

export const DATA_BUDGET = 100;
export const PASS = { f1: 0.55, precision: 0.45, recall: 0.58, score: 80 };
/** Precision the analyst team can staff: the PR metric targets this on validation. */
export const PR_TARGET_PRECISION = 0.6;

export const DEFAULT_DATA_CONFIG: DataConfig = {
  positives: 0, negatives: 0, deployment: 0, synthetic: 0,
  annotation: 0, dedup: false,
  features: ["velocity", "device", "merchant", "amountRel"],
  balance: "none", split: "random", trainPct: 70, valPct: 15,
  metric: "f1default",
};

export function configCost(c: DataConfig): number {
  return (
    c.positives * 14 +
    c.negatives * 8 +
    (c.deployment ? 24 : 0) +
    c.synthetic * 8 +
    [0, 12, 24][c.annotation] +
    (c.dedup ? 10 : 0)
  );
}

/* ---------------- data generation ---------------- */

/** Class-conditional Gaussian signals. d = fraud mean shift (sd 1);
 *  sl/sf = extra mean shift under deployment distribution shift. */
const SIGNAL: Record<string, { d: number; sl: number; sf: number }> = {
  velocity: { d: 1.9, sl: 0.05, sf: -0.25 },
  device: { d: 1.5, sl: 0.1, sf: -0.15 },
  merchant: { d: 1.1, sl: 0.3, sf: -0.1 },
  amountRel: { d: 1.3, sl: 0.15, sf: -0.1 },
  ip: { d: 0.85, sl: 0.15, sf: -0.1 },
  rawAmount: { d: 0.35, sl: 0.1, sf: 0 },
  hour: { d: 0.2, sl: 0, sf: 0 },
};
const SIGNAL_FEATURES = Object.keys(SIGNAL);
/** Label flip rates [fraud labelled legitimate, legitimate labelled fraud]. */
const LABEL_NOISE: [number, number][] = [[0.22, 0.012], [0.1, 0.005], [0.04, 0.002]];

export interface Example {
  id: string;
  /** Ground truth (never shown to the model; deployment is scored on this). */
  y: 0 | 1;
  /** Observed label after annotation noise (what training/validation see). */
  label: 0 | 1;
  account: string;
  time: number;
  f: Record<FeatureId, number>;
  synthetic?: boolean;
  duplicate?: boolean;
}

function gauss(rnd: () => number): number {
  let u = 0, v = 0;
  while (!u) u = rnd();
  while (!v) v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const NEG_ACCOUNTS = Array.from({ length: 2500 }, (_, i) => `n${i}`);
const POS_ACCOUNTS = Array.from({ length: 70 }, (_, i) => `p${i}`); // fraud rings repeat

function makeExample(
  rnd: () => number, id: string, y: 0 | 1, shiftAmt: number, account: string,
): Example {
  const f = {} as Record<FeatureId, number>;
  for (const k of SIGNAL_FEATURES) {
    const p = SIGNAL[k];
    const mean = (y ? p.d : 0) + shiftAmt * (y ? p.sf : p.sl);
    f[k as FeatureId] = mean + gauss(rnd);
  }
  // Chargeback exists only after the fact: in deployment it is always 0
  // at the moment the model must decide.
  f.chargeback = shiftAmt >= 1 ? 0 : rnd() < (y ? 0.97 : 0.005) ? 1 : 0;
  f.accountId = 0; // filled after the split, from train accounts only
  return { id, y, label: y, account, time: rnd(), f };
}

function stream(
  seed: number, n: number, y: 0 | 1, shiftAmt: number, prefix: string, accounts: string[],
): Example[] {
  const rnd = mulberry32(seed);
  const out: Example[] = [];
  for (let i = 0; i < n; i++) {
    out.push(makeExample(rnd, `${prefix}${i}`, y, shiftAmt, accounts[Math.floor(rnd() * accounts.length)]));
  }
  return out;
}

export interface Dataset {
  train: Example[];
  val: Example[];
  test: Example[];
  duplicateCount: number;
  labelNoise: [number, number];
}

/**
 * Build the dataset for a configuration. Historical pool (base) is split
 * train/val/test; enrichment (collected / synthetic / deployment-like)
 * goes to training only, keeping validation representative of live traffic.
 */
export function buildDataset(c: DataConfig): Dataset {
  let base: Example[] = [
    ...stream(11, 4000, 0, 0, "bn", NEG_ACCOUNTS),
    ...stream(12, 100, 1, 0, "bp", POS_ACCOUNTS),
  ];
  const enrich: Example[] = [];
  if (c.positives > 0) enrich.push(...stream(13, c.positives * 60, 1, 0, "xp", POS_ACCOUNTS));
  if (c.negatives > 0) enrich.push(...stream(14, c.negatives * 800, 0, 0, "xn", NEG_ACCOUNTS));
  if (c.deployment > 0) {
    enrich.push(...stream(15, 2000, 0, 1, "dn", NEG_ACCOUNTS.map((a) => `${a}d`)));
    enrich.push(...stream(16, 60, 1, 1, "dp", POS_ACCOUNTS.map((a) => `${a}d`)));
  }
  if (c.synthetic > 0) {
    const rnd = mulberry32(17);
    for (let i = 0; i < c.synthetic * 30; i++) {
      const e = makeExample(rnd, `sy${i}`, 1, 0, POS_ACCOUNTS[i % POS_ACCOUNTS.length]);
      // Synthetic fraud copies the patterns already present, with generator
      // noise on top: useful when positives are scarce, never as good as real.
      for (const k of SIGNAL_FEATURES) e.f[k as FeatureId] += gauss(rnd) * 1.3;
      e.synthetic = true;
      enrich.push(e);
    }
  }

  // Near-duplicates in the historical pool (same account/time/features).
  const dupRnd = mulberry32(23);
  const dups: Example[] = [];
  for (const e of base) {
    if (dupRnd() < 0.18) {
      dups.push({ ...e, id: `${e.id}~dup`, f: { ...e.f }, duplicate: true });
    }
  }
  const duplicateCount = c.dedup ? 0 : dups.length;
  if (!c.dedup) base = [...base, ...dups];

  // Annotation noise + slow drift of historical data toward deployment.
  const noise = LABEL_NOISE[c.annotation];
  const flipRnd = mulberry32(29);
  for (const e of [...base, ...enrich]) {
    e.label = flipRnd() < (e.y ? noise[0] : noise[1]) ? ((1 - e.y) as 0 | 1) : e.y;
    if (!e.id.startsWith("d")) {
      for (const k of SIGNAL_FEATURES) {
        const p = SIGNAL[k];
        e.f[k as FeatureId] += e.time * 0.6 * (e.y ? p.sf : p.sl);
      }
    }
  }

  const { train: baseTrain, val, test } = splitPool(base, c);
  const train = [...baseTrain, ...enrich];

  // accountId feature = account fraud rate observed in train (memorisation).
  // Accounts never seen in train (grouped split, deployment) get 0.
  const agg = new Map<string, [number, number]>();
  for (const e of train) {
    const a = agg.get(e.account) ?? [0, 0];
    a[0] += e.label; a[1]++;
    agg.set(e.account, a);
  }
  for (const e of [...train, ...val, ...test]) {
    const a = agg.get(e.account);
    e.f.accountId = a ? a[0] / a[1] : 0;
  }
  return { train, val, test, duplicateCount, labelNoise: noise };
}

function splitPool(pool: Example[], c: DataConfig) {
  const trainPct = clamp(c.trainPct, 30, 90) / 100;
  const valPct = clamp(c.valPct, 3, 60) / 100;
  const rnd = mulberry32(777);
  const shuffled = pool
    .map((e) => [rnd(), e] as [number, Example])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
  const cut = (arr: Example[]) => {
    const n = arr.length;
    return {
      train: arr.slice(0, Math.floor(n * trainPct)),
      val: arr.slice(Math.floor(n * trainPct), Math.floor(n * (trainPct + valPct))),
      test: arr.slice(Math.floor(n * (trainPct + valPct))),
    };
  };
  if (c.split === "random") return cut(shuffled);
  if (c.split === "stratified") {
    const a = cut(shuffled.filter((e) => e.label === 0));
    const b = cut(shuffled.filter((e) => e.label === 1));
    return {
      train: [...a.train, ...b.train],
      val: [...a.val, ...b.val],
      test: [...a.test, ...b.test],
    };
  }
  const byTime = [...pool].sort((x, y) => x.time - y.time);
  const parts = cut(byTime);
  if (c.split === "timeGroup") {
    // No account may appear on both sides: drop train examples whose
    // account also occurs later. Honest, and it costs training data.
    const later = new Set([...parts.val, ...parts.test].map((e) => e.account));
    parts.train = parts.train.filter((e) => !later.has(e.account));
  }
  return parts;
}

let deploymentCache: Example[] | null = null;
/** Next quarter: shifted distribution, new accounts, clean ground truth. */
export function deploymentSet(): Example[] {
  if (deploymentCache) return deploymentCache;
  const neg = stream(101, 6000, 0, 1, "DN", Array.from({ length: 3000 }, (_, i) => `dn${i}`));
  const pos = stream(102, 150, 1, 1, "DP", Array.from({ length: 150 }, (_, i) => `dp${i}`));
  deploymentCache = [...neg, ...pos];
  return deploymentCache;
}

/* ---------------- model: logistic regression, really trained ---------------- */

export interface Model {
  features: FeatureId[];
  weights: Record<string, number>;
  bias: number;
  means: Record<string, number>;
  sds: Record<string, number>;
}

export function trainModel(train: Example[], features: FeatureId[], balance: Balance): Model {
  let data = [...train];
  const pos = data.filter((e) => e.label === 1);
  const neg = data.filter((e) => e.label === 0);
  let wPos = 1, wNeg = 1;
  if (balance === "weights") {
    wPos = data.length / (2 * Math.max(1, pos.length));
    wNeg = data.length / (2 * Math.max(1, neg.length));
  } else if (balance === "oversample" && pos.length > 0) {
    const rnd = mulberry32(5);
    let pc = pos.length;
    while (pc < neg.length) { data.push(pos[Math.floor(rnd() * pos.length)]); pc++; }
  } else if (balance === "undersample" && pos.length > 0) {
    const rnd = mulberry32(6);
    const sh = [...neg].sort(() => rnd() - 0.5);
    data = [...pos, ...sh.slice(0, pos.length * 3)];
  }

  const means: Record<string, number> = {};
  const sds: Record<string, number> = {};
  for (const k of features) {
    const m = data.reduce((s, e) => s + e.f[k], 0) / data.length;
    means[k] = m;
    sds[k] = Math.sqrt(data.reduce((s, e) => s + (e.f[k] - m) ** 2, 0) / data.length) || 1;
  }
  const d = features.length;
  const X = new Float64Array(data.length * d);
  const Y = new Float64Array(data.length);
  const W = new Float64Array(data.length);
  data.forEach((e, i) => {
    features.forEach((k, j) => { X[i * d + j] = (e.f[k] - means[k]) / sds[k]; });
    Y[i] = e.label;
    W[i] = e.label ? wPos : wNeg;
  });
  const wSum = W.reduce((a, b) => a + b, 0) || 1;
  const w = new Float64Array(d);
  const gw = new Float64Array(d);
  let bias = 0;
  const EPOCHS = 500, LR = 0.9, L2 = 0.002;
  for (let epoch = 0; epoch < EPOCHS; epoch++) {
    gw.fill(0);
    let gb = 0;
    for (let i = 0; i < data.length; i++) {
      let z = bias;
      for (let j = 0; j < d; j++) z += w[j] * X[i * d + j];
      const err = (sigmoid(z) - Y[i]) * W[i];
      gb += err;
      for (let j = 0; j < d; j++) gw[j] += err * X[i * d + j];
    }
    bias -= (LR * gb) / wSum;
    for (let j = 0; j < d; j++) w[j] -= LR * (gw[j] / wSum + L2 * w[j]);
  }
  const weights: Record<string, number> = {};
  features.forEach((k, j) => { weights[k] = w[j]; });
  return { features, weights, bias, means, sds };
}

export function predictScore(m: Model, e: Example): number {
  let z = m.bias;
  for (const k of m.features) z += m.weights[k] * ((e.f[k] - m.means[k]) / m.sds[k]);
  return sigmoid(z);
}

/* ---------------- metrics & threshold choice ---------------- */

export interface Metrics {
  tp: number; fp: number; fn: number; tn: number;
  precision: number; recall: number; f1: number; accuracy: number;
}

export function confusionMetrics(ys: number[], scores: number[], threshold: number): Metrics {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (let i = 0; i < ys.length; i++) {
    const p = scores[i] >= threshold ? 1 : 0;
    if (p && ys[i]) tp++; else if (p) fp++; else if (ys[i]) fn++; else tn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  return {
    tp, fp, fn, tn, precision, recall,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
    accuracy: ys.length ? (tp + tn) / ys.length : 0,
  };
}

function evaluate(set: Example[], m: Model, threshold: number, useObserved: boolean): Metrics {
  return confusionMetrics(
    set.map((e) => (useObserved ? e.label : e.y)),
    set.map((e) => predictScore(m, e)),
    threshold,
  );
}

/**
 * Choose the decision threshold on validation, according to the metric the
 * learner picked. This is where the metric choice becomes a real consequence:
 * accuracy pushes the threshold up until almost nothing is flagged, precision
 * alone flags almost nothing, the PR metric targets staffable precision.
 */
export function chooseThreshold(val: Example[], m: Model, metric: MetricChoice): number {
  if (metric === "f1default" || val.length === 0) return 0.5;
  const scored = val
    .map((e) => ({ y: e.label, s: predictScore(m, e) }))
    .sort((a, b) => b.s - a.s);
  const totalPos = scored.filter((x) => x.y === 1).length;
  let tp = 0, fp = 0;
  let best = 0.5, bestVal = -Infinity;
  for (let i = 0; i < scored.length; i++) {
    if (scored[i].y) tp++; else fp++;
    if (i + 1 < scored.length && scored[i + 1].s === scored[i].s) continue;
    const fn = totalPos - tp;
    const tn = scored.length - tp - fp - fn;
    const precision = tp + fp ? tp / (tp + fp) : 0;
    const recall = totalPos ? tp / totalPos : 0;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    let v: number;
    switch (metric) {
      case "accuracy": v = (tp + tn) / scored.length; break;
      case "precision": v = tp >= 3 ? precision + recall * 0.001 : -1; break;
      case "pr": v = precision >= PR_TARGET_PRECISION ? 2 + recall : f1; break;
      default: v = f1;
    }
    if (v > bestVal) { bestVal = v; best = scored[i].s; }
  }
  return best;
}

/* ---------------- full run ---------------- */

export interface DatasetStats {
  trainPos: number; trainNeg: number;
  valPos: number; valNeg: number;
  testPos: number; testNeg: number;
  duplicateCount: number;
  leakageRisk: "low" | "medium" | "high";
  leakageReasons: string[];
}

export function datasetStats(c: DataConfig, ds: Dataset): DatasetStats {
  const count = (set: Example[]) => ({
    pos: set.filter((e) => e.label === 1).length,
    neg: set.filter((e) => e.label === 0).length,
  });
  const tr = count(ds.train), va = count(ds.val), te = count(ds.test);
  const reasons: string[] = [];
  let risk = 0;
  if (c.features.includes("chargeback")) { risk += 2; reasons.push("chargeback"); }
  if (c.features.includes("accountId")) {
    risk += c.split === "timeGroup" ? 1 : 2;
    reasons.push("accountId");
  }
  if (!c.dedup && (c.split === "random" || c.split === "stratified")) {
    risk += 1; reasons.push("duplicatesAcrossSplit");
  }
  if (c.split === "random" || c.split === "stratified") {
    risk += 1; reasons.push("sameAccountsAcrossSplit");
  }
  return {
    trainPos: tr.pos, trainNeg: tr.neg,
    valPos: va.pos, valNeg: va.neg,
    testPos: te.pos, testNeg: te.neg,
    duplicateCount: ds.duplicateCount,
    leakageRisk: risk >= 2 ? "high" : risk === 1 ? "medium" : "low",
    leakageReasons: reasons,
  };
}

export interface DataRun {
  cost: number;
  overBudget: boolean;
  stats: DatasetStats;
  threshold: number;
  val: Metrics;
  test: Metrics;
  deployment: Metrics;
  leakageFeatures: FeatureId[];
  score: number;
  passed: boolean;
  checks: { f1: boolean; precision: boolean; recall: boolean; noLeakage: boolean; budget: boolean };
  diagnosis: string[];
  weights: Record<string, number>;
}

export function scoreRun(
  deployment: Metrics, cost: number, leakage: boolean,
): number {
  const raw =
    0.6 * Math.min(deployment.f1 / 0.55, 1) +
    0.2 * Math.min(deployment.precision / 0.55, 1) +
    0.15 * Math.min(deployment.recall / 0.75, 1) +
    0.05 * clamp((DATA_BUDGET - cost) / DATA_BUDGET, 0, 1);
  return Math.max(0, Math.round(100 * raw) - (leakage ? 20 : 0));
}

export function runDataLab(c: DataConfig): DataRun {
  const ds = buildDataset(c);
  const stats = datasetStats(c, ds);
  const features = c.features.length ? c.features : (["velocity"] as FeatureId[]);
  const model = trainModel(ds.train, features, c.balance);
  const threshold = chooseThreshold(ds.val, model, c.metric);
  const val = evaluate(ds.val, model, threshold, true);
  const test = evaluate(ds.test, model, threshold, true);
  const deployment = evaluate(deploymentSet(), model, threshold, false);
  const cost = configCost(c);
  const leakageFeatures = LEAKAGE_FEATURES.filter((f) => c.features.includes(f));
  const score = scoreRun(deployment, cost, leakageFeatures.length > 0);
  const checks = {
    f1: deployment.f1 >= PASS.f1,
    precision: deployment.precision >= PASS.precision,
    recall: deployment.recall >= PASS.recall,
    noLeakage: leakageFeatures.length === 0,
    budget: cost <= DATA_BUDGET,
  };
  const passed = Object.values(checks).every(Boolean) && score >= PASS.score;

  const diagnosis: string[] = [];
  if (leakageFeatures.includes("chargeback")) diagnosis.push("leakageChargeback");
  if (leakageFeatures.includes("accountId")) diagnosis.push("leakageAccount");
  if (val.f1 - deployment.f1 > 0.15) diagnosis.push("valDeployGap");
  if (!checks.recall && c.metric === "accuracy") diagnosis.push("accuracyMetric");
  if (!checks.recall && c.metric === "precision") diagnosis.push("precisionMetric");
  if (!checks.recall && c.metric === "f1default" && c.balance === "none") diagnosis.push("defaultThreshold");
  if (stats.trainPos < 120) diagnosis.push("fewPositives");
  if (c.annotation === 0) diagnosis.push("labelNoise");
  if (!c.dedup) diagnosis.push("duplicatesKept");
  if (!c.deployment) diagnosis.push("noDeploymentSample");
  if (c.synthetic > 0 && c.positives === 0) diagnosis.push("syntheticOnly");
  if (stats.valPos < 10) diagnosis.push("valTooSmall");
  if (cost > DATA_BUDGET) diagnosis.push("overBudget");
  if (passed) diagnosis.push("passed");

  return {
    cost, overBudget: cost > DATA_BUDGET, stats, threshold,
    val, test, deployment, leakageFeatures, score, passed, checks,
    diagnosis, weights: model.weights,
  };
}
