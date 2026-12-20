/**
 * Pure K-Means engine for the K-Means lab.
 * No React, no DOM: assign/update steps, inertia, initialisation
 * strategies (Forgy random, k-means++, a deliberately bad start that
 * falls into a local minimum) are all real computation, unit-tested
 * in Node (see scripts/test-kmeans-regression.mjs).
 */
import { mulberry32 } from "../sim";

export interface Vec { x: number; y: number }
export interface ClusterPoint extends Vec { trueLabel: number }

/* ---------- scenario: 4 true clusters in a 10 x 10 square ---------- */
export const TRUE_CENTERS: Vec[] = [
  { x: 2.2, y: 7.8 },
  { x: 7.8, y: 8.1 },
  { x: 2.6, y: 2.4 },
  { x: 7.7, y: 2.7 },
];
const CLUSTER_SDS = [0.65, 0.55, 0.75, 0.6];
export const TRUE_K = TRUE_CENTERS.length;

/**
 * A deliberately bad start for K = 4: two centroids inside the top-left
 * cluster and a single one shared by both bottom clusters. Lloyd's
 * algorithm converges from here, but to a local minimum with roughly
 * 5x the inertia of the good solution — the trap the lab is built on.
 */
export const BAD_CENTROIDS: Vec[] = [
  { x: 1.8, y: 7.5 },
  { x: 2.7, y: 8.2 },
  { x: 7.8, y: 8.1 },
  { x: 5.1, y: 2.5 },
];

/** Lab objective thresholds (calibrated on the seeded dataset). */
export const TARGET_INERTIA = 170; // good K=4 solution sits near 146
export const TRAP_INERTIA = 400;   // bad-init local minimum sits near 765

function gaussian(rnd: () => number): number {
  const u = Math.max(rnd(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
}

/** Deterministic dataset: `perCluster` Gaussian points per true cluster. */
export function makeClusterData(seed = 20261221, perCluster = 45): ClusterPoint[] {
  const rnd = mulberry32(seed);
  const pts: ClusterPoint[] = [];
  TRUE_CENTERS.forEach((c, label) => {
    for (let i = 0; i < perCluster; i++) {
      pts.push({
        x: c.x + gaussian(rnd) * CLUSTER_SDS[label],
        y: c.y + gaussian(rnd) * CLUSTER_SDS[label],
        trueLabel: label,
      });
    }
  });
  return pts;
}

/* ---------- core Lloyd steps ---------- */
export const dist2 = (a: Vec, b: Vec) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

/** Assign step: every point joins its nearest centroid. */
export function assignPoints(points: Vec[], centroids: Vec[]) {
  const labels = new Array<number>(points.length);
  const sizes = new Array<number>(centroids.length).fill(0);
  let inertia = 0;
  points.forEach((p, i) => {
    let best = 0;
    let bestD = Infinity;
    centroids.forEach((c, j) => {
      const d = dist2(p, c);
      if (d < bestD) { bestD = d; best = j; }
    });
    labels[i] = best;
    sizes[best]++;
    inertia += bestD;
  });
  return { labels, inertia, sizes };
}

/** Inertia (within-cluster sum of squared distances) for given centroids. */
export function inertiaOf(points: Vec[], centroids: Vec[]): number {
  return assignPoints(points, centroids).inertia;
}

/**
 * Update step: every centroid moves to the mean of its assigned points.
 * An empty cluster keeps its previous centroid (and is reported), which
 * is exactly how a badly placed centroid can stay stuck forever.
 */
export function updateCentroids(points: Vec[], labels: number[], prev: Vec[]) {
  const sums = prev.map(() => ({ x: 0, y: 0, n: 0 }));
  points.forEach((p, i) => {
    const s = sums[labels[i]];
    s.x += p.x; s.y += p.y; s.n++;
  });
  const empty: number[] = [];
  let maxShift = 0;
  const centroids = prev.map((c, j) => {
    const s = sums[j];
    if (s.n === 0) { empty.push(j); return { ...c }; }
    const next = { x: s.x / s.n, y: s.y / s.n };
    maxShift = Math.max(maxShift, Math.hypot(next.x - c.x, next.y - c.y));
    return next;
  });
  return { centroids, sizes: sums.map((s) => s.n), empty, maxShift };
}

/** One full Lloyd iteration: assign, then update. */
export function kmeansStep(points: Vec[], centroids: Vec[]) {
  const { labels, inertia } = assignPoints(points, centroids);
  const upd = updateCentroids(points, labels, centroids);
  return {
    centroids: upd.centroids,
    labels,
    inertiaBefore: inertia,
    inertiaAfter: inertiaOf(points, upd.centroids),
    sizes: upd.sizes,
    empty: upd.empty,
    maxShift: upd.maxShift,
  };
}

/**
 * Run Lloyd's algorithm to convergence. `history` holds the inertia at
 * every assignment step (starting with the initial centroids); it is
 * mathematically non-increasing, which the tests verify.
 */
export function runKMeans(points: Vec[], initial: Vec[], maxIter = 100) {
  let centroids = initial.map((c) => ({ ...c }));
  const history: number[] = [];
  let labels: number[] = [];
  let sizes: number[] = [];
  let iterations = 0;
  let converged = false;
  for (let it = 0; it < maxIter; it++) {
    const a = assignPoints(points, centroids);
    labels = a.labels;
    sizes = a.sizes;
    history.push(a.inertia);
    const upd = updateCentroids(points, labels, centroids);
    centroids = upd.centroids;
    iterations++;
    if (upd.maxShift < 1e-9) { converged = true; break; }
  }
  const final = assignPoints(points, centroids);
  if (final.inertia < history[history.length - 1] - 1e-12) {
    history.push(final.inertia);
  }
  return {
    centroids,
    labels: final.labels,
    sizes: final.sizes,
    inertia: final.inertia,
    history,
    iterations,
    converged,
  };
}

/* ---------- initialisation strategies ---------- */
/** Forgy: K distinct data points chosen at random. */
export function initRandom(points: Vec[], k: number, seed: number): Vec[] {
  const rnd = mulberry32(seed);
  const idx = new Set<number>();
  while (idx.size < Math.min(k, points.length)) {
    idx.add(Math.floor(rnd() * points.length));
  }
  return [...idx].map((i) => ({ x: points[i].x, y: points[i].y }));
}

/**
 * k-means++: first centroid uniform at random, each next one sampled
 * with probability proportional to its squared distance from the
 * nearest already-chosen centroid. Spreads the start out, which is
 * why it so rarely falls into the bad local minimum.
 */
export function initKMeansPlusPlus(points: Vec[], k: number, seed: number): Vec[] {
  const rnd = mulberry32(seed);
  const first = points[Math.floor(rnd() * points.length)];
  const centroids: Vec[] = [{ x: first.x, y: first.y }];
  while (centroids.length < k) {
    const d2 = points.map((p) => Math.min(...centroids.map((c) => dist2(p, c))));
    const total = d2.reduce((s, v) => s + v, 0);
    if (total <= 0) break;
    let r = rnd() * total;
    let chosen = points[points.length - 1];
    for (let i = 0; i < points.length; i++) {
      r -= d2[i];
      if (r <= 0) { chosen = points[i]; break; }
    }
    centroids.push({ x: chosen.x, y: chosen.y });
  }
  return centroids;
}

/* ---------- diagnostics ---------- */
/**
 * Cluster purity against the hidden true labels: for each cluster take
 * its majority true label; purity is the share of all points that
 * belong to their cluster's majority. 1 = perfect recovery.
 */
export function purity(points: ClusterPoint[], labels: number[], k: number): number {
  const counts = Array.from({ length: k }, () =>
    new Array<number>(TRUE_K).fill(0));
  points.forEach((p, i) => { counts[labels[i]][p.trueLabel]++; });
  const majority = counts.reduce((s, row) => s + Math.max(...row), 0);
  return points.length ? majority / points.length : 0;
}

/**
 * Best converged inertia found for a given K over several k-means++
 * restarts — the data behind the elbow chart in the lab.
 */
export function bestInertiaForK(points: Vec[], k: number, restarts = 8): number {
  let best = Infinity;
  for (let s = 1; s <= restarts; s++) {
    const run = runKMeans(points, initKMeansPlusPlus(points, k, s * 7919 + k));
    best = Math.min(best, run.inertia);
  }
  return best;
}
