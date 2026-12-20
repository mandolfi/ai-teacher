/**
 * Pure fairness / bias engine (no React, no DOM).
 *
 * Declared synthetic model — every number in the lab comes from here:
 * - Applicants belong to group "A" or "B". True qualification (would repay
 *   the loan) depends on a latent ability drawn from the SAME distribution
 *   for both groups, so the true base rates are (nearly) equal by design.
 * - The bank does not see ability. It sees observed features: income score
 *   and credit-history score, both shifted down for group B (less access
 *   to banking history / documented income — measurement bias), plus a
 *   postcode feature that is strongly correlated with group membership
 *   (a proxy feature).
 * - The trained model is a logistic score:
 *     z = w0 + wInc*income + wHist*history - wProxy*proxy - penalty*[group B]
 *   The group penalty is what a model trained on historically biased
 *   approvals learns. Interventions change the score honestly:
 *   - rebalancing the training data (reweighting group B) shrinks the
 *     learned penalty and the proxy weight towards 0;
 *   - removing the proxy feature sets wProxy = 0 outright;
 *   - per-group thresholds change only the decision rule, not the score.
 * - Metrics are computed from the actual confusion counts per group:
 *   selection rate, TPR, FPR, precision, accuracy; disparities are
 *   |selectionA - selectionB| (demographic parity difference) and
 *   |TPRA - TPRB| (equal opportunity gap).
 */
import { clamp, mulberry32, sigmoid } from "../sim";

export type GroupId = "A" | "B";

export interface Applicant {
  group: GroupId;
  /** true outcome: 1 = would repay */
  label: 0 | 1;
  /** observed features, roughly standardised */
  income: number;
  history: number;
  /** postcode risk feature, strongly correlated with group */
  proxy: number;
}

function gaussian(rnd: () => number): number {
  // Box–Muller
  const u = Math.max(rnd(), 1e-9), v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Model constants of the declared data-generating process. */
export const DGP = {
  shareB: 0.35,
  /** observed-feature shift for group B (measurement/access bias) */
  incomeShiftB: -0.45,
  historyShiftB: -0.55,
  /** proxy feature means per group */
  proxyMeanA: -0.8,
  proxyMeanB: 0.9,
  proxySd: 0.7,
};

export function generateApplicants(n: number, seed: number): Applicant[] {
  const rnd = mulberry32(seed);
  const out: Applicant[] = [];
  for (let i = 0; i < n; i++) {
    const group: GroupId = rnd() < DGP.shareB ? "B" : "A";
    const ability = gaussian(rnd);
    // Same rule for both groups: qualification depends only on ability.
    const label = (rnd() < sigmoid(1.6 * ability) ? 1 : 0) as 0 | 1;
    out.push({
      group,
      label,
      income: 0.8 * ability + 0.6 * gaussian(rnd) + (group === "B" ? DGP.incomeShiftB : 0),
      history: 0.8 * ability + 0.6 * gaussian(rnd) + (group === "B" ? DGP.historyShiftB : 0),
      proxy: (group === "B" ? DGP.proxyMeanB : DGP.proxyMeanA) + DGP.proxySd * gaussian(rnd),
    });
  }
  return out;
}

/** Weights of the model as trained on historically biased approvals. */
export const MODEL = {
  intercept: 0,
  wIncome: 0.9,
  wHistory: 0.9,
  /** learned weight on the proxy feature (subtracted) */
  wProxy: 0.55,
  /** learned extra penalty applied to group B */
  groupPenalty: 0.7,
};

export interface ScoreOptions {
  /** 0..1 — how strongly the training data was rebalanced for group B */
  rebalance: number;
  /** drop the proxy feature from the model */
  removeProxy: boolean;
}

/** Effective model weights under the chosen interventions. */
export function effectiveWeights(opts: ScoreOptions) {
  const keep = 1 - clamp(opts.rebalance, 0, 1);
  return {
    intercept: MODEL.intercept,
    wIncome: MODEL.wIncome,
    wHistory: MODEL.wHistory,
    wProxy: opts.removeProxy ? 0 : MODEL.wProxy * keep,
    groupPenalty: MODEL.groupPenalty * keep,
  };
}

export function scoreApplicant(a: Applicant, opts: ScoreOptions): number {
  const w = effectiveWeights(opts);
  const z = w.intercept + w.wIncome * a.income + w.wHistory * a.history
    - w.wProxy * a.proxy - (a.group === "B" ? w.groupPenalty : 0);
  return sigmoid(z);
}

export interface ScoredItem {
  group: GroupId;
  label: 0 | 1;
  score: number;
}

export interface GroupMetrics {
  group: GroupId;
  n: number;
  baseRate: number;
  tp: number; fp: number; fn: number; tn: number;
  selectionRate: number;
  tpr: number;
  fpr: number;
  precision: number;
  accuracy: number;
}

export interface FairnessResult {
  perGroup: Record<GroupId, GroupMetrics>;
  accuracy: number;
  selectionRate: number;
  /** |selectionRateA - selectionRateB| */
  demographicParityDiff: number;
  /** |tprA - tprB| */
  equalOpportunityGap: number;
  /** |fprA - fprB| */
  fprGap: number;
}

const div = (a: number, b: number) => (b === 0 ? 0 : a / b);

export function groupMetrics(items: ScoredItem[], group: GroupId, threshold: number): GroupMetrics {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const it of items) {
    if (it.group !== group) continue;
    const approved = it.score >= threshold;
    if (approved && it.label === 1) tp++;
    else if (approved) fp++;
    else if (it.label === 1) fn++;
    else tn++;
  }
  const n = tp + fp + fn + tn;
  return {
    group, n,
    baseRate: div(tp + fn, n),
    tp, fp, fn, tn,
    selectionRate: div(tp + fp, n),
    tpr: div(tp, tp + fn),
    fpr: div(fp, fp + tn),
    precision: div(tp, tp + fp),
    accuracy: div(tp + tn, n),
  };
}

/** Metrics under (possibly per-group) thresholds. Approve iff score >= threshold. */
export function evaluateFairness(
  items: ScoredItem[], thresholds: Record<GroupId, number>,
): FairnessResult {
  const a = groupMetrics(items, "A", thresholds.A);
  const b = groupMetrics(items, "B", thresholds.B);
  const n = a.n + b.n;
  return {
    perGroup: { A: a, B: b },
    accuracy: div(a.tp + a.tn + b.tp + b.tn, n),
    selectionRate: div(a.tp + a.fp + b.tp + b.fp, n),
    demographicParityDiff: Math.abs(a.selectionRate - b.selectionRate),
    equalOpportunityGap: Math.abs(a.tpr - b.tpr),
    fprGap: Math.abs(a.fpr - b.fpr),
  };
}

/**
 * Threshold that approves (approximately) `targetRate` of one group:
 * the score of the k-th highest applicant, k = round(targetRate * n).
 * With distinct scores the realised selection rate is exactly k/n;
 * ties at the threshold can approve a few extra applicants.
 */
export function thresholdForSelectionRate(
  items: ScoredItem[], group: GroupId, targetRate: number,
): number {
  const scores = items.filter((i) => i.group === group)
    .map((i) => i.score).sort((x, y) => y - x);
  if (scores.length === 0) return 1;
  const k = clamp(Math.round(targetRate * scores.length), 0, scores.length);
  if (k === 0) return 1 + 1e-9; // approve nobody
  return scores[k - 1];
}

export interface TradeoffPoint {
  threshold: number;
  accuracy: number;
  demographicParityDiff: number;
  equalOpportunityGap: number;
}

/** Sweep a single global threshold: the accuracy/fairness trade-off curve. */
export function tradeoffCurve(items: ScoredItem[], steps = 41): TradeoffPoint[] {
  const pts: TradeoffPoint[] = [];
  for (let i = 0; i < steps; i++) {
    const threshold = 0.05 + (0.9 * i) / (steps - 1);
    const r = evaluateFairness(items, { A: threshold, B: threshold });
    pts.push({
      threshold,
      accuracy: r.accuracy,
      demographicParityDiff: r.demographicParityDiff,
      equalOpportunityGap: r.equalOpportunityGap,
    });
  }
  return pts;
}

/** Score histogram bins per group, for display. */
export function scoreHistogram(items: ScoredItem[], bins = 10) {
  const counts: Record<GroupId, number[]> = {
    A: new Array(bins).fill(0),
    B: new Array(bins).fill(0),
  };
  const totals: Record<GroupId, number> = { A: 0, B: 0 };
  for (const it of items) {
    const bin = Math.min(bins - 1, Math.floor(clamp(it.score, 0, 1) * bins));
    counts[it.group][bin]++;
    totals[it.group]++;
  }
  return { counts, totals, bins };
}
