/**
 * Pure linear-regression engine for the Regression lab.
 * No React, no DOM: OLS and ridge are closed-form, metrics are exact,
 * and the optional 1-D logistic model is trained with real gradient
 * descent. Unit-tested in Node (scripts/test-kmeans-regression.mjs).
 */
import { mulberry32 } from "../sim";

export interface RegPoint { x: number; y: number }
export interface LinearModel { intercept: number; slope: number }

/* ---------- scenario: study hours -> exam score ---------- */
export const TRUE_INTERCEPT = 25;
export const TRUE_SLOPE = 5;
export const PASS_THRESHOLD = 60; // score >= 60 counts as "passed"
/** One extreme point: many hours, impossibly high score. It drags OLS. */
export const OUTLIER: RegPoint = { x: 9.5, y: 110 };

/** Lab objective thresholds (calibrated on the seeded dataset). */
export const RIDGE_IMPROVEMENT = 0.12; // val-MSE must drop >= 12% vs lambda=0
export const TARGET_VAL_MSE = 16;      // clean fit sits near 14.5
export const MIN_ACTIVE_POINTS = 22;

function gaussian(rnd: () => number): number {
  const u = Math.max(rnd(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
}

/**
 * Deterministic dataset. Training points follow y = 25 + 5x + noise
 * (sigma = 4) with the outlier appended last; the validation set is
 * drawn from the same clean rule and is never fitted on.
 */
export function makeRegressionData(seed = 777) {
  const rnd = mulberry32(seed);
  const train: RegPoint[] = [];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const x = 0.3 + 9.4 * (i / (n - 1)) + (rnd() - 0.5) * 0.5;
    train.push({
      x: Math.round(x * 100) / 100,
      y: Math.round((TRUE_INTERCEPT + TRUE_SLOPE * x + gaussian(rnd) * 4) * 10) / 10,
    });
  }
  const outlierIndex = train.length;
  train.push({ ...OUTLIER });

  const vrnd = mulberry32(seed + 1);
  const validation: RegPoint[] = [];
  for (let i = 0; i < 40; i++) {
    const x = vrnd() * 10;
    validation.push({
      x,
      y: TRUE_INTERCEPT + TRUE_SLOPE * x + gaussian(vrnd) * 4,
    });
  }
  return { train, outlierIndex, validation };
}

/* ---------- closed-form fits ---------- */
/**
 * Ridge regression with an unpenalised intercept. Centring x first
 * gives the exact closed form slope = Sxy / (Sxx + lambda); lambda = 0
 * is ordinary least squares. Larger lambda shrinks the slope towards
 * zero (the line flattens towards the mean of y).
 */
export function fitRidge(points: RegPoint[], lambda: number): LinearModel {
  if (points.length === 0) return { intercept: 0, slope: 0 };
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const p of points) {
    sxy += (p.x - meanX) * (p.y - meanY);
    sxx += (p.x - meanX) ** 2;
  }
  const slope = sxx + lambda > 0 ? sxy / (sxx + lambda) : 0;
  return { intercept: meanY - slope * meanX, slope };
}

export const fitOLS = (points: RegPoint[]): LinearModel => fitRidge(points, 0);

export const predict = (model: LinearModel, x: number) =>
  model.intercept + model.slope * x;

export const residuals = (points: RegPoint[], model: LinearModel) =>
  points.map((p) => p.y - predict(model, p.x));

export function mse(points: RegPoint[], model: LinearModel): number {
  if (points.length === 0) return 0;
  return residuals(points, model).reduce((s, r) => s + r * r, 0) / points.length;
}

export function r2(points: RegPoint[], model: LinearModel): number {
  if (points.length === 0) return 0;
  const meanY = points.reduce((s, p) => s + p.y, 0) / points.length;
  const ssTot = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
  if (ssTot === 0) return 0;
  const ssRes = residuals(points, model).reduce((s, r) => s + r * r, 0);
  return 1 - ssRes / ssTot;
}

export const metrics = (points: RegPoint[], model: LinearModel) => ({
  mse: mse(points, model),
  rmse: Math.sqrt(mse(points, model)),
  r2: r2(points, model),
});

/** Validation MSE as a function of lambda — the U-curve in the lab. */
export function ridgeValidationCurve(
  train: RegPoint[], validation: RegPoint[], lambdas: number[],
) {
  return lambdas.map((lambda) => {
    const model = fitRidge(train, lambda);
    return { lambda, slope: model.slope, valMse: mse(validation, model) };
  });
}

/* ---------- optional: 1-D logistic regression (pass / fail) ---------- */
export interface LogisticModel {
  weight: number;
  bias: number;
  meanX: number;
  sdX: number;
  accuracy: number;
}

export const logisticProb = (m: LogisticModel, x: number) =>
  1 / (1 + Math.exp(-(m.weight * ((x - m.meanX) / m.sdX) + m.bias)));

/**
 * Logistic regression on x alone, label = (y >= threshold), trained by
 * full-batch gradient descent on standardised x with a whisper of L2
 * so separable data cannot send the weight to infinity.
 */
export function fitLogistic1D(
  points: RegPoint[], threshold = PASS_THRESHOLD, epochs = 600, lr = 0.5,
): LogisticModel {
  const n = Math.max(points.length, 1);
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const sdX = Math.sqrt(
    points.reduce((s, p) => s + (p.x - meanX) ** 2, 0) / n,
  ) || 1;
  let w = 0;
  let b = 0;
  for (let epoch = 0; epoch < epochs; epoch++) {
    let gw = 0;
    let gb = 0;
    for (const p of points) {
      const z = (p.x - meanX) / sdX;
      const prob = 1 / (1 + Math.exp(-(w * z + b)));
      const err = prob - (p.y >= threshold ? 1 : 0);
      gw += err * z;
      gb += err;
    }
    w -= lr * (gw / n + 1e-3 * w);
    b -= lr * (gb / n);
  }
  const model: LogisticModel = { weight: w, bias: b, meanX, sdX, accuracy: 0 };
  const correct = points.filter(
    (p) => (logisticProb(model, p.x) >= 0.5) === (p.y >= threshold),
  ).length;
  model.accuracy = points.length ? correct / points.length : 0;
  return model;
}
