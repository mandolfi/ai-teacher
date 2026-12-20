/**
 * Pure simulation engines for the interactive labs.
 * No React, no DOM: every function here is real computation that can be
 * unit-tested in Node (see scripts/test-sim.mjs). The labs render these
 * models; nothing is scripted or faked.
 */

/* ---------- deterministic RNG ---------- */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const softmax = (xs: number[]): number[] => {
  const m = Math.max(...xs);
  const ex = xs.map((x) => Math.exp(x - m));
  const s = ex.reduce((a, b) => a + b, 0);
  return ex.map((e) => e / s);
};
export const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
export const cosine = (a: number[], b: number[]) =>
  dot(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1);

/* ---------- MLP trained with real backpropagation ---------- */
export type Activation = "tanh" | "relu" | "sigmoid";
const ACT: Record<Activation, { f: (x: number) => number; d: (y: number) => number }> = {
  tanh: { f: Math.tanh, d: (y) => 1 - y * y },
  relu: { f: (x) => Math.max(0, x), d: (y) => (y > 0 ? 1 : 0) },
  sigmoid: { f: sigmoid, d: (y) => y * (1 - y) },
};

export interface Point { x: number; y: number; label: 0 | 1 }

export function makeDataset(kind: "xor" | "circles" | "spiral", n: number, seed: number, noise = 0): Point[] {
  const rnd = mulberry32(seed);
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, label: 0 | 1 = 0;
    if (kind === "xor") {
      x = rnd() * 2 - 1; y = rnd() * 2 - 1;
      label = (x > 0) !== (y > 0) ? 1 : 0;
    } else if (kind === "circles") {
      const r = Math.sqrt(rnd()) * 1.05, a = rnd() * Math.PI * 2;
      x = r * Math.cos(a); y = r * Math.sin(a);
      label = r < 0.55 ? 1 : 0;
    } else {
      const t = rnd() * 2.6 * Math.PI;
      const arm = i % 2;
      const r = 0.12 + (t / (2.6 * Math.PI)) * 0.85;
      const a = t + arm * Math.PI + (rnd() - 0.5) * 0.25;
      x = r * Math.cos(a); y = r * Math.sin(a);
      label = arm as 0 | 1;
    }
    if (noise > 0 && rnd() < noise) label = (1 - label) as 0 | 1;
    pts.push({ x, y, label });
  }
  return pts;
}

export class MLP {
  sizes: number[];
  W: number[][][]; // W[layer][neuron][input]
  b: number[][];
  act: Activation;
  epoch = 0;

  constructor(hidden: number[], act: Activation, seed = 42) {
    this.sizes = [2, ...hidden, 1];
    this.act = act;
    const rnd = mulberry32(seed);
    this.W = []; this.b = [];
    for (let l = 1; l < this.sizes.length; l++) {
      const scale = Math.sqrt(2 / this.sizes[l - 1]);
      this.W.push(Array.from({ length: this.sizes[l] }, () =>
        Array.from({ length: this.sizes[l - 1] }, () => (rnd() * 2 - 1) * scale)));
      this.b.push(new Array(this.sizes[l]).fill(0));
    }
  }

  forward(input: number[]): { acts: number[][]; out: number } {
    const acts: number[][] = [input];
    let cur = input;
    for (let l = 0; l < this.W.length; l++) {
      const isOut = l === this.W.length - 1;
      cur = this.W[l].map((w, j) => {
        const z = dot(w, cur) + this.b[l][j];
        return isOut ? sigmoid(z) : ACT[this.act].f(z);
      });
      acts.push(cur);
    }
    return { acts, out: cur[0] };
  }

  predict(x: number, y: number) { return this.forward([x, y]).out; }

  /** One full-batch gradient-descent epoch. Returns mean BCE loss. */
  trainEpoch(data: Point[], lr: number): number {
    const gW = this.W.map((layer) => layer.map((w) => w.map(() => 0)));
    const gb = this.b.map((layer) => layer.map(() => 0));
    let loss = 0;
    for (const p of data) {
      const { acts, out } = this.forward([p.x, p.y]);
      const eps = 1e-9;
      loss += -(p.label * Math.log(out + eps) + (1 - p.label) * Math.log(1 - out + eps));
      // output delta for BCE + sigmoid simplifies to (out - label)
      let delta = [out - p.label];
      for (let l = this.W.length - 1; l >= 0; l--) {
        for (let j = 0; j < this.W[l].length; j++) {
          gb[l][j] += delta[j];
          for (let i = 0; i < this.W[l][j].length; i++) gW[l][j][i] += delta[j] * acts[l][i];
        }
        if (l > 0) {
          const prev: number[] = [];
          for (let i = 0; i < this.sizes[l]; i++) {
            let s = 0;
            for (let j = 0; j < this.W[l].length; j++) s += this.W[l][j][i] * delta[j];
            prev.push(s * ACT[this.act].d(acts[l][i]));
          }
          delta = prev;
        }
      }
    }
    const n = data.length;
    for (let l = 0; l < this.W.length; l++)
      for (let j = 0; j < this.W[l].length; j++) {
        this.b[l][j] -= (lr * gb[l][j]) / n;
        for (let i = 0; i < this.W[l][j].length; i++) this.W[l][j][i] -= (lr * gW[l][j][i]) / n;
      }
    this.epoch++;
    return loss / n;
  }

  accuracy(data: Point[]): number {
    let ok = 0;
    for (const p of data) if ((this.predict(p.x, p.y) >= 0.5 ? 1 : 0) === p.label) ok++;
    return ok / data.length;
  }
}

/* ---------- gradient descent on a quadratic valley ---------- */
/** f(x,y) = 0.5*(x^2 + K*y^2). Curvature differs per axis -> narrow valley. */
export const GD_K = 10;
export const gdLoss = (x: number, y: number) => 0.5 * (x * x + GD_K * y * y);
export const gdGrad = (x: number, y: number): [number, number] => [x, GD_K * y];
/** Stable iff lr < 2/K = 0.2 for the steep axis. */
export function gdStep(x: number, y: number, lr: number): [number, number] {
  const [gx, gy] = gdGrad(x, y);
  return [x - lr * gx, y - lr * gy];
}

/* ---------- KNN ---------- */
export interface KnnPoint { a: number; b: number; label: 0 | 1 }
export function knnClassify(
  train: KnnPoint[], q: { a: number; b: number }, k: number,
  opts: { scale: boolean; metric: "euclidean" | "manhattan"; weighted: boolean },
) {
  const as = train.map((p) => p.a), bs = train.map((p) => p.b);
  const range = (v: number[]) => Math.max(...v) - Math.min(...v) || 1;
  const ra = opts.scale ? range(as) : 1;
  const rb = opts.scale ? range(bs) : 1;
  const dists = train.map((p, i) => {
    const da = (p.a - q.a) / ra, db = (p.b - q.b) / rb;
    const d = opts.metric === "euclidean" ? Math.hypot(da, db) : Math.abs(da) + Math.abs(db);
    return { i, d, label: p.label };
  }).sort((u, v) => u.d - v.d);
  const neighbors = dists.slice(0, k);
  let vote0 = 0, vote1 = 0;
  for (const nb of neighbors) {
    const w = opts.weighted ? 1 / (nb.d + 1e-6) : 1;
    if (nb.label === 1) vote1 += w; else vote0 += w;
  }
  const total = vote0 + vote1 || 1;
  return {
    label: (vote1 >= vote0 ? 1 : 0) as 0 | 1,
    share1: vote1 / total,
    neighbors,
  };
}

/* ---------- convolution (cross-correlation, as CNNs do) ---------- */
export function convolve(img: number[][], kernel: number[][]): number[][] {
  const h = img.length, w = img[0].length, kh = kernel.length, kw = kernel[0].length;
  const ph = Math.floor(kh / 2), pw = Math.floor(kw / 2);
  const out: number[][] = [];
  for (let y = 0; y < h; y++) {
    const row: number[] = [];
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let ky = 0; ky < kh; ky++)
        for (let kx = 0; kx < kw; kx++) {
          const iy = y + ky - ph, ix = x + kx - pw;
          const v = iy >= 0 && iy < h && ix >= 0 && ix < w ? img[iy][ix] : 0;
          s += v * kernel[ky][kx];
        }
      row.push(s);
    }
    out.push(row);
  }
  return out;
}

/* ---------- attention with real Q/K/V projections ---------- */
export function attention(
  embeddings: number[][], Wq: number[][], Wk: number[][], Wv: number[][],
  causal: boolean,
) {
  const proj = (W: number[][]) => embeddings.map((e) => W.map((row) => dot(row, e)));
  const Q = proj(Wq), K = proj(Wk), V = proj(Wv);
  const d = Q[0].length;
  const scores = Q.map((q, i) =>
    K.map((k, j) => (causal && j > i ? -Infinity : dot(q, k) / Math.sqrt(d))));
  const weights = scores.map((row) => softmax(row.map((s) => (s === -Infinity ? -1e9 : s))));
  const outputs = weights.map((row) =>
    V[0].map((_, dim) => row.reduce((s, w, j) => s + w * V[j][dim], 0)));
  return { Q, K, V, scores, weights, outputs };
}

/* ---------- diffusion: forward noising + toy denoising ---------- */
/** Deterministic per-pixel noise in [-1,1] so steps are reproducible. */
export function noiseGrid(size: number, seed: number): number[][] {
  const rnd = mulberry32(seed);
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => rnd() * 2 - 1));
}
/** x_t = sqrt(alphaBar)*x0 + sqrt(1-alphaBar)*noise, alphaBar from 1 -> ~0. */
export function diffuse(x0: number[][], noise: number[][], t: number): number[][] {
  const alphaBar = Math.cos((t * Math.PI) / 2) ** 2; // 1 at t=0, 0 at t=1
  const a = Math.sqrt(alphaBar), b = Math.sqrt(1 - alphaBar);
  return x0.map((row, y) => row.map((v, x) => a * v + b * noise[y][x]));
}
