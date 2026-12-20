/**
 * Pure engine for the Confusion Matrix & Thresholds lab.
 * No React, no DOM: real computation, unit-tested in
 * scripts/test-confusion-pca.mjs.
 *
 * A classifier assigns every case a score in (0, 1). Predicting
 * "positive" means score >= threshold. Moving the threshold trades
 * false positives against false negatives; prevalence and the FP/FN
 * costs decide where the trade-off should sit.
 */
import { clamp, mulberry32 } from "../sim";

export interface Scored {
  score: number;
  label: 0 | 1;
}

export interface Confusion {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface Metrics {
  precision: number;
  recall: number; // = true positive rate / sensitivity
  specificity: number; // = true negative rate
  fpr: number; // false positive rate = 1 - specificity
  f1: number;
  accuracy: number;
}

/** Score distributions of the two classes (approximately Gaussian). */
export interface ClassDist {
  muNeg: number;
  sdNeg: number;
  muPos: number;
  sdPos: number;
}

/* ---------- deterministic Gaussian scores ---------- */

/** Standard normal via Box–Muller on the seeded RNG. */
function gauss(rnd: () => number): number {
  let u = 0;
  while (u === 0) u = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
}

/**
 * Draw `n` scores for one class. Scores are clamped to [0.005, 0.995]
 * so the extreme thresholds are clean: threshold 0 predicts everyone
 * positive (recall 1), threshold 1 predicts nobody positive (recall 0).
 */
export function makeScores(
  n: number,
  mu: number,
  sd: number,
  label: 0 | 1,
  seed: number,
): Scored[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, () => ({
    score: clamp(mu + sd * gauss(rnd), 0.005, 0.995),
    label,
  }));
}

/**
 * Build a dataset of `total` cases with the given prevalence from two
 * fixed pools (taking a prefix of each pool). Keeping the pools fixed
 * means changing prevalence only changes the class mix, not the scores
 * themselves — so any precision change is purely a prevalence effect.
 */
export function datasetAtPrevalence(
  poolPos: Scored[],
  poolNeg: Scored[],
  total: number,
  prevalence: number,
): Scored[] {
  const nPos = clamp(Math.round(total * prevalence), 0, poolPos.length);
  const nNeg = clamp(total - nPos, 0, poolNeg.length);
  return [...poolPos.slice(0, nPos), ...poolNeg.slice(0, nNeg)];
}

/* ---------- confusion matrix & metrics ---------- */

export function confusionAt(data: Scored[], threshold: number): Confusion {
  const c: Confusion = { tp: 0, fp: 0, tn: 0, fn: 0 };
  for (const d of data) {
    const pred = d.score >= threshold ? 1 : 0;
    if (pred === 1 && d.label === 1) c.tp++;
    else if (pred === 1) c.fp++;
    else if (d.label === 1) c.fn++;
    else c.tn++;
  }
  return c;
}

/**
 * Metrics from a confusion matrix. Zero-division convention: a rate
 * with an empty denominator is 0 (e.g. precision with no positive
 * predictions). The PR curve below uses the standard plotting
 * convention (precision 1 at recall 0) instead — see prCurve.
 */
export function metricsFrom(c: Confusion): Metrics {
  const precision = c.tp + c.fp > 0 ? c.tp / (c.tp + c.fp) : 0;
  const recall = c.tp + c.fn > 0 ? c.tp / (c.tp + c.fn) : 0;
  const specificity = c.tn + c.fp > 0 ? c.tn / (c.tn + c.fp) : 0;
  const total = c.tp + c.fp + c.tn + c.fn;
  return {
    precision,
    recall,
    specificity,
    fpr: 1 - specificity,
    f1: precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0,
    accuracy: total > 0 ? (c.tp + c.tn) / total : 0,
  };
}

export const totalCost = (c: Confusion, costFP: number, costFN: number) =>
  c.fp * costFP + c.fn * costFN;

/* ---------- curves ---------- */

export interface CurvePoint {
  threshold: number;
  x: number;
  y: number;
}

/**
 * Precision–recall curve: x = recall, y = precision, thresholds swept
 * from 1 down to 0 so recall grows 0 → 1. At threshold 1 nobody is
 * predicted positive; by the usual plotting convention that endpoint
 * is (recall 0, precision 1).
 */
export function prCurve(data: Scored[], steps = 100): CurvePoint[] {
  const pts: CurvePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const threshold = 1 - i / steps;
    const c = confusionAt(data, threshold);
    const m = metricsFrom(c);
    pts.push({
      threshold,
      x: m.recall,
      y: c.tp + c.fp === 0 ? 1 : m.precision,
    });
  }
  return pts;
}

/** ROC curve: x = false positive rate, y = true positive rate (recall). */
export function rocCurve(data: Scored[], steps = 100): CurvePoint[] {
  const pts: CurvePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const threshold = 1 - i / steps;
    const m = metricsFrom(confusionAt(data, threshold));
    pts.push({ threshold, x: m.fpr, y: m.recall });
  }
  return pts;
}

/** Trapezoidal area under a curve given as (x, y) points in x order. */
export function auc(points: { x: number; y: number }[]): number {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  let area = 0;
  for (let i = 1; i < sorted.length; i++) {
    const dx = sorted[i].x - sorted[i - 1].x;
    area += (dx * (sorted[i].y + sorted[i - 1].y)) / 2;
  }
  return area;
}

/* ---------- cost-optimal threshold ---------- */

export interface BestThreshold {
  threshold: number;
  cost: number;
  confusion: Confusion;
  metrics: Metrics;
}

/**
 * Threshold minimising total cost, searched over a fine grid plus the
 * extremes 0 and 1. Ties are broken toward the higher F1, then toward
 * the threshold closer to 0.5, so the answer is stable and sensible.
 */
export function bestThreshold(
  data: Scored[],
  costFP: number,
  costFN: number,
  steps = 200,
): BestThreshold {
  let best: BestThreshold | null = null;
  for (let i = 0; i <= steps; i++) {
    const threshold = i / steps;
    const confusion = confusionAt(data, threshold);
    const cost = totalCost(confusion, costFP, costFN);
    const metrics = metricsFrom(confusion);
    if (
      best === null ||
      cost < best.cost - 1e-9 ||
      (Math.abs(cost - best.cost) <= 1e-9 &&
        (metrics.f1 > best.metrics.f1 + 1e-9 ||
          (Math.abs(metrics.f1 - best.metrics.f1) <= 1e-9 &&
            Math.abs(threshold - 0.5) < Math.abs(best.threshold - 0.5))))
    ) {
      best = { threshold, cost, confusion, metrics };
    }
  }
  return best as BestThreshold;
}

/* ---------- display helpers (still pure) ---------- */

/** Per-class histogram counts over [0, 1] with `bins` equal bins. */
export function histogram(data: Scored[], bins = 25): { neg: number[]; pos: number[] } {
  const neg = new Array(bins).fill(0);
  const pos = new Array(bins).fill(0);
  for (const d of data) {
    const b = clamp(Math.floor(d.score * bins), 0, bins - 1);
    if (d.label === 1) pos[b]++;
    else neg[b]++;
  }
  return { neg, pos };
}

/** Gaussian density, for drawing the idealised class distributions. */
export const gaussianPdf = (x: number, mu: number, sd: number) =>
  Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));

/** Standard normal CDF (Abramowitz–Stegun erf approximation). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const upper = 1 - Math.exp(-(z * z) / 2) / Math.sqrt(2 * Math.PI) * poly;
  return z >= 0 ? upper : 1 - upper;
}

/* ---------- lab scenarios (numeric config shared with tests) ---------- */

export interface ConfusionScenario {
  dist: ClassDist;
  prevalence: number;
  /** The story's true costs; the learner must encode the asymmetry. */
  trueCostFP: number;
  trueCostFN: number;
  /** Which error is the expensive one in this scenario. */
  expensiveError: "fp" | "fn";
  /** Minimum cost ratio (expensive / cheap) the settings must reflect. */
  minAsymmetry: number;
  minRecall: number;
  minPrecision: number;
  seed: number;
}

export const CONFUSION_SCENARIOS: Record<"medical" | "spam", ConfusionScenario> = {
  medical: {
    dist: { muNeg: 0.3, sdNeg: 0.12, muPos: 0.72, sdPos: 0.14 },
    prevalence: 0.08,
    trueCostFP: 1,
    trueCostFN: 40,
    expensiveError: "fn",
    minAsymmetry: 10,
    minRecall: 0.95,
    minPrecision: 0.35,
    seed: 20261221,
  },
  spam: {
    dist: { muNeg: 0.3, sdNeg: 0.15, muPos: 0.72, sdPos: 0.15 },
    prevalence: 0.4,
    trueCostFP: 10,
    trueCostFN: 1,
    expensiveError: "fp",
    minAsymmetry: 3,
    minRecall: 0.55,
    minPrecision: 0.95,
    seed: 20261222,
  },
};

/** Do the learner's cost settings reflect the scenario's asymmetry? */
export function asymmetryOk(cfg: ConfusionScenario, costFP: number, costFN: number): boolean {
  return cfg.expensiveError === "fn"
    ? costFN >= cfg.minAsymmetry * costFP
    : costFP >= cfg.minAsymmetry * costFN;
}
