/**
 * Pure engine for the Overfitting Lab: real polynomial regression.
 * No React, no DOM — unit-tested by scripts/test-overfitting-sampling.mjs.
 *
 * Data comes from a known "true" sine-like function plus Gaussian noise.
 * The fit is ridge regression solved exactly through the normal equations
 * with Gaussian elimination (partial pivoting):
 *
 *   minimise  (1/n) * sum_i (y_i - p(x_i))^2  +  lambda * sum_{j>=1} w_j^2
 *
 * i.e. solve (X^T X / n + lambda * D) w = X^T y / n, where D is the identity
 * except D[0][0] = 0 (the intercept is never penalised). Because the data
 * term is averaged over n, lambda means the same thing for every dataset
 * size.
 *
 * The polynomial is expressed in the Chebyshev basis T_j(x) instead of the
 * monomials x^j. Same span, same fitted curve when lambda = 0, but the
 * coefficients stay comparable in size (monomial coefficients of a sine
 * reach into the hundreds, which would make any single lambda either
 * invisible or destructive), so ridge penalisation behaves sensibly.
 * x lives in [-1, 1], the natural Chebyshev domain.
 */
import { mulberry32 } from "../sim";

export interface RegPoint {
  x: number;
  y: number;
}

/** The hidden ground truth the data is sampled from. */
export const trueFunction = (x: number): number => Math.sin(2 * Math.PI * x);

/** Standard-normal draw (Box–Muller) from a uniform RNG. */
export function gaussian(rnd: () => number): number {
  let u = 0;
  while (u === 0) u = rnd();
  const v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * n points, x ~ U(-1, 1), y = f(x) + noise * N(0, 1), fully determined by
 * the seed. Generating a large set and slicing it gives nested datasets:
 * increasing n in the lab adds points instead of replacing them, and
 * rescaling `noise` keeps the same x positions and noise draws.
 */
export function makeRegressionData(n: number, noise: number, seed: number): RegPoint[] {
  const rnd = mulberry32(seed);
  const pts: RegPoint[] = [];
  for (let i = 0; i < n; i++) {
    const x = rnd() * 2 - 1;
    pts.push({ x, y: trueFunction(x) + noise * gaussian(rnd) });
  }
  return pts;
}

/** Solve A w = b by Gaussian elimination with partial pivoting. */
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++)
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    if (Math.abs(M[pivot][col]) < 1e-14) continue; // singular column: w stays 0
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const d = M[col][col];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col] / d;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
    }
  }
  return M.map((row, i) => (Math.abs(row[i]) < 1e-14 ? 0 : row[n] / row[i]));
}

/** Chebyshev basis values [T_0(x), ..., T_{m-1}(x)] via the recurrence
 *  T_0 = 1, T_1 = x, T_{j+1} = 2x T_j - T_{j-1}. |T_j(x)| <= 1 on [-1, 1]. */
export function chebyshevBasis(x: number, m: number): number[] {
  const T = new Array(m).fill(0);
  if (m > 0) T[0] = 1;
  if (m > 1) T[1] = x;
  for (let j = 2; j < m; j++) T[j] = 2 * x * T[j - 1] - T[j - 2];
  return T;
}

/**
 * Ridge polynomial fit. Returns Chebyshev coefficients [w0, ..., w_degree]
 * for p(x) = w0 T_0(x) + w1 T_1(x) + ... + w_degree T_degree(x).
 */
export function fitPolynomial(points: RegPoint[], degree: number, lambda: number): number[] {
  const m = degree + 1;
  const n = Math.max(1, points.length);
  const A: number[][] = Array.from({ length: m }, () => new Array(m).fill(0));
  const b: number[] = new Array(m).fill(0);
  for (const p of points) {
    const basis = chebyshevBasis(p.x, m);
    for (let i = 0; i < m; i++) {
      b[i] += (basis[i] * p.y) / n;
      for (let j = 0; j < m; j++) A[i][j] += (basis[i] * basis[j]) / n;
    }
  }
  for (let j = 1; j < m; j++) A[j][j] += lambda; // intercept unpenalised
  return solveLinear(A, b);
}

/** Evaluate a polynomial given by its Chebyshev coefficients. */
export function predictPolynomial(coeffs: number[], x: number): number {
  const basis = chebyshevBasis(x, coeffs.length);
  let s = 0;
  for (let j = 0; j < coeffs.length; j++) s += coeffs[j] * basis[j];
  return s;
}

export function mse(coeffs: number[], points: RegPoint[]): number {
  if (points.length === 0) return 0;
  let s = 0;
  for (const p of points) {
    const d = predictPolynomial(coeffs, p.x) - p.y;
    s += d * d;
  }
  return s / points.length;
}

export interface FitEvaluation {
  coeffs: number[];
  trainMse: number;
  valMse: number;
  /** valMse - trainMse: the generalisation gap. */
  gap: number;
}

export function evaluateFit(
  train: RegPoint[],
  validation: RegPoint[],
  degree: number,
  lambda: number,
): FitEvaluation {
  const coeffs = fitPolynomial(train, degree, lambda);
  const trainMse = mse(coeffs, train);
  const valMse = mse(coeffs, validation);
  return { coeffs, trainMse, valMse, gap: valMse - trainMse };
}
