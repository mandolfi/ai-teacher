/**
 * Pure engine for the PCA lab. No React, no DOM: real computation,
 * unit-tested in scripts/test-confusion-pca.mjs.
 *
 * Everything is 2-D, so the eigendecomposition of the 2x2 covariance
 * matrix has a closed form — no iteration, no approximation:
 *   lambda = (a+d)/2 ± sqrt(((a-d)/2)^2 + b^2)
 * Projecting onto a unit direction u and reconstructing back gives a
 * mean squared error of exactly (total variance − variance along u),
 * which is minimised by PC1 with MSE = lambda2.
 */
import { mulberry32 } from "../sim";

export interface Vec2 {
  x: number;
  y: number;
}

export interface PcaResult {
  mean: Vec2;
  cov: { a: number; b: number; d: number }; // [[a, b], [b, d]]
  lambda1: number;
  lambda2: number;
  pc1: Vec2; // unit vector, sign fixed so pc1.x > 0 (or pc1.y > 0 if x = 0)
  pc2: Vec2; // unit vector perpendicular to pc1
  explained1: number; // lambda1 / (lambda1 + lambda2)
  explained2: number;
  totalVariance: number;
}

/* ---------- data generation ---------- */

/** Standard normal via Box–Muller on the seeded RNG. */
function gauss(rnd: () => number): number {
  let u = 0;
  while (u === 0) u = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
}

/**
 * A 2-D cloud with a chosen correlation, then rotated, then stretched
 * vertically by `scaleY` (as if feature Y were measured in smaller
 * units, so its numbers look bigger).
 *
 * Before rotation/stretch the covariance is [[1, rho], [rho, 1]]:
 * eigenvalues 1±|rho|, PC1 at +45° for rho > 0 (−45° for rho < 0), and
 * PC1 explains (1+|rho|)/2 of the variance. Rotation by theta moves
 * PC1 to theta ± 45° without changing the explained variance.
 */
export function makeCloud(
  n: number,
  correlation: number,
  rotationDeg: number,
  scaleY: number,
  seed: number,
): Vec2[] {
  const rnd = mulberry32(seed);
  const rho = Math.max(-0.99, Math.min(0.99, correlation));
  const rest = Math.sqrt(1 - rho * rho);
  const th = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(th);
  const sin = Math.sin(th);
  const pts: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const z1 = gauss(rnd);
    const z2 = gauss(rnd);
    const x = z1;
    const y = rho * z1 + rest * z2;
    pts.push({
      x: x * cos - y * sin,
      y: (x * sin + y * cos) * scaleY,
    });
  }
  return pts;
}

/** Divide each feature by its standard deviation (and centre it). */
export function standardize(points: Vec2[]): Vec2[] {
  const m = meanOf(points);
  const cov = covariance(points, m);
  const sx = Math.sqrt(cov.a) || 1;
  const sy = Math.sqrt(cov.d) || 1;
  return points.map((p) => ({ x: (p.x - m.x) / sx, y: (p.y - m.y) / sy }));
}

/* ---------- core PCA ---------- */

export function meanOf(points: Vec2[]): Vec2 {
  const n = points.length || 1;
  return {
    x: points.reduce((s, p) => s + p.x, 0) / n,
    y: points.reduce((s, p) => s + p.y, 0) / n,
  };
}

/** Population covariance (divide by n), so MSE identities are exact. */
export function covariance(points: Vec2[], mean: Vec2): { a: number; b: number; d: number } {
  const n = points.length || 1;
  let a = 0;
  let b = 0;
  let d = 0;
  for (const p of points) {
    const dx = p.x - mean.x;
    const dy = p.y - mean.y;
    a += dx * dx;
    b += dx * dy;
    d += dy * dy;
  }
  return { a: a / n, b: b / n, d: d / n };
}

/** Closed-form eigendecomposition of a symmetric 2x2 matrix. */
export function eig2x2(cov: { a: number; b: number; d: number }): {
  lambda1: number;
  lambda2: number;
  pc1: Vec2;
  pc2: Vec2;
} {
  const { a, b, d } = cov;
  const mid = (a + d) / 2;
  const r = Math.sqrt(((a - d) / 2) ** 2 + b * b);
  const lambda1 = mid + r;
  const lambda2 = Math.max(0, mid - r);

  let pc1: Vec2;
  if (Math.abs(b) > 1e-12) {
    // Two algebraically equivalent eigenvectors; take the larger one
    // for numerical stability.
    const v1 = { x: lambda1 - d, y: b };
    const v2 = { x: b, y: lambda1 - a };
    const n1 = Math.hypot(v1.x, v1.y);
    const n2 = Math.hypot(v2.x, v2.y);
    const v = n1 >= n2 ? v1 : v2;
    const n = Math.max(n1, n2) || 1;
    pc1 = { x: v.x / n, y: v.y / n };
  } else {
    // Already diagonal: PC1 is the axis with the larger variance.
    pc1 = a >= d ? { x: 1, y: 0 } : { x: 0, y: 1 };
  }
  // Deterministic sign: directions are unsigned, so fix a convention.
  if (pc1.x < 0 || (pc1.x === 0 && pc1.y < 0)) {
    pc1 = { x: -pc1.x, y: -pc1.y };
  }
  return { lambda1, lambda2, pc1, pc2: { x: -pc1.y, y: pc1.x } };
}

export function pca(points: Vec2[]): PcaResult {
  const mean = meanOf(points);
  const cov = covariance(points, mean);
  const { lambda1, lambda2, pc1, pc2 } = eig2x2(cov);
  const totalVariance = lambda1 + lambda2;
  return {
    mean,
    cov,
    lambda1,
    lambda2,
    pc1,
    pc2,
    explained1: totalVariance > 0 ? lambda1 / totalVariance : 0.5,
    explained2: totalVariance > 0 ? lambda2 / totalVariance : 0.5,
    totalVariance,
  };
}

/* ---------- projection & reconstruction ---------- */

export const unitFromAngleDeg = (deg: number): Vec2 => {
  const th = (deg * Math.PI) / 180;
  return { x: Math.cos(th), y: Math.sin(th) };
};

/** Angle of a direction in degrees, in (−90, 90] since u ≡ −u. */
export function angleDeg(u: Vec2): number {
  let deg = (Math.atan2(u.y, u.x) * 180) / Math.PI;
  if (deg > 90) deg -= 180;
  if (deg <= -90) deg += 180;
  return deg;
}

/** Smallest angle between two unsigned directions, in [0, 90]. */
export function angleDiffDeg(u: Vec2, v: Vec2): number {
  const dot = Math.abs(u.x * v.x + u.y * v.y);
  return (Math.acos(Math.min(1, dot)) * 180) / Math.PI;
}

/** 1-D coordinates of the points along direction `u` (relative to mean). */
export function projectScores(points: Vec2[], mean: Vec2, u: Vec2): number[] {
  return points.map((p) => (p.x - mean.x) * u.x + (p.y - mean.y) * u.y);
}

/** Reconstruct 2-D points from their 1-D projection onto `u`. */
export function reconstruct(points: Vec2[], mean: Vec2, u: Vec2): Vec2[] {
  return projectScores(points, mean, u).map((s) => ({
    x: mean.x + s * u.x,
    y: mean.y + s * u.y,
  }));
}

/** Mean squared Euclidean distance between points and reconstructions. */
export function mse(points: Vec2[], recon: Vec2[]): number {
  if (points.length === 0) return 0;
  let s = 0;
  for (let i = 0; i < points.length; i++) {
    s += (points[i].x - recon[i].x) ** 2 + (points[i].y - recon[i].y) ** 2;
  }
  return s / points.length;
}

/** MSE of projecting onto `u` and reconstructing. PC1 minimises this. */
export const projectionMse = (points: Vec2[], mean: Vec2, u: Vec2) =>
  mse(points, reconstruct(points, mean, u));

/** Variance of the 1-D scores along `u` (= variance kept by projecting). */
export function varianceAlong(points: Vec2[], mean: Vec2, u: Vec2): number {
  const scores = projectScores(points, mean, u);
  const m = scores.reduce((s, v) => s + v, 0) / (scores.length || 1);
  return scores.reduce((s, v) => s + (v - m) ** 2, 0) / (scores.length || 1);
}
