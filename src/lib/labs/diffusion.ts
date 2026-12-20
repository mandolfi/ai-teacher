/**
 * Toy diffusion engine for the Diffusion Lab.
 *
 * Forward process reuses diffuse()/noiseGrid() from ../sim:
 *   x_t = √ᾱ(t)·x0 + √(1−ᾱ(t))·ε,   ᾱ(t) = cos²(t·π/2),  t ∈ [0,1]
 * (ᾱ = 1 at t=0, i.e. clean image; ᾱ = 0 at t=1, i.e. pure noise).
 *
 * Reverse process is a declared toy denoiser, run DDIM-style: at each step
 * it estimates the clean image x̂0 from the current x_t and the prompt
 * template, then re-noises that estimate to the next, smaller t using the
 * implied noise ε̂ = (x_t − √ᾱ·x̂0)/√(1−ᾱ). The estimate is
 *   x̂0 = tanh( √ᾱ/(ᾱ+0.12) · x_t  +  w · 0.55 · template )
 * i.e. a Wiener-style shrinkage of the signal still present in x_t plus
 * classifier-free-guidance-like pull w toward the prompt template, squashed
 * by tanh. Consequences the lab measures: too few steps / too little
 * guidance → the shape never forms (high MSE); guidance far too high →
 * pixels saturate at ±1 (artefacts, MSE rises again) and different seeds
 * collapse to the same image (diversity → 0).
 */
import { diffuse, noiseGrid } from "../sim";

export const GRID = 12;
/** Pixel values: shape = +1, background = −0.6 (same as the explainer). */
export const FG = 1;
export const BG = -0.6;

export interface DiffTarget {
  id: "heart" | "letterA" | "star" | "house";
  rows: string[];
}

export const TARGETS: DiffTarget[] = [
  {
    id: "heart", // identical to the explainer heart (explainer-data.ts DIFF)
    rows: [
      "..XXX..XXX..", ".XXXX..XXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.",
      "..XXXXXXXX..", "..XXXXXXXX..", "...XXXXXX...", "...XXXXXX...",
      "....XXXX....", "....XXXX....", ".....XX.....", ".....XX.....",
    ],
  },
  {
    id: "letterA",
    rows: [
      "....XXXX....", "...XXXXXX...", "..XXX..XXX..", "..XX....XX..",
      ".XX......XX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XX......XX.",
      ".XX......XX.", ".XX......XX.", ".XX......XX.", "............",
    ],
  },
  {
    id: "star",
    rows: [
      ".....XX.....", ".....XX.....", "....XXXX....", "....XXXX....",
      ".XXXXXXXXXX.", "..XXXXXXXX..", "...XXXXXX...", "..XXX..XXX..",
      "..XX....XX..", ".XX......XX.", ".XX......XX.", "............",
    ],
  },
  {
    id: "house",
    rows: [
      ".....XX.....", "....XXXX....", "...XXXXXX...", "..XXXXXXXX..",
      ".XXXXXXXXXX.", ".XX......XX.", ".XX..XX..XX.", ".XX..XX..XX.",
      ".XX..XX..XX.", ".XX..XX..XX.", ".XXXXXXXXXX.", "............",
    ],
  },
];

export const gridFromRows = (rows: string[]): number[][] =>
  rows.map((row) => [...row].map((c) => (c === "X" ? FG : BG)));

export const targetGrid = (id: DiffTarget["id"]): number[][] =>
  gridFromRows(TARGETS.find((t) => t.id === id)!.rows);

/** ᾱ(t) = cos²(t·π/2): 1 at t=0 (clean), 0 at t=1 (pure noise). */
export const alphaBar = (t: number) => Math.cos((t * Math.PI) / 2) ** 2;

/** Forward noising of a target with a seeded noise grid (sim.diffuse). */
export function forwardGrid(target: number[][], seed: number, t: number): number[][] {
  return diffuse(target, noiseGrid(GRID, seed), t);
}

export function mse(a: number[][], b: number[][]): number {
  let s = 0, n = 0;
  a.forEach((row, y) => row.forEach((v, x) => { s += (v - b[y][x]) ** 2; n++; }));
  return s / n;
}

/** Fraction of pixels blown out to (near) ±1 — the high-guidance artefact. */
export function saturation(grid: number[][]): number {
  let sat = 0, n = 0;
  grid.forEach((row) => row.forEach((v) => { if (Math.abs(v) > 0.97) sat++; n++; }));
  return sat / n;
}

/** Toy denoiser: estimate x̂0 from x_t, prompt template and guidance w. */
export function estimateX0(
  xt: number[][], t: number, template: number[][], guidance: number,
): number[][] {
  const aBar = alphaBar(t);
  const shrink = Math.sqrt(aBar) / (aBar + 0.12);
  return xt.map((row, y) =>
    row.map((v, x) => Math.tanh(shrink * v + guidance * 0.55 * template[y][x])),
  );
}

export interface ReverseResult {
  /** frames[0] = pure noise (t=1); frames[i] after i steps; last at t=0. */
  frames: number[][][];
  /** t value of each frame, decreasing 1 → 0. */
  ts: number[];
  final: number[][];
}

/**
 * Reverse diffusion from pure noise: `steps` DDIM-style steps guided toward
 * `template` (the "prompt"). Deterministic for a given seed.
 */
export function reverseDiffusion(opts: {
  template: number[][];
  seed: number;
  steps: number;
  guidance: number;
}): ReverseResult {
  const { template, seed, guidance } = opts;
  const steps = Math.max(1, Math.round(opts.steps));
  let x = noiseGrid(GRID, seed); // t = 1: pure noise
  const frames = [x];
  const ts = [1];
  for (let i = 0; i < steps; i++) {
    const tCur = 1 - i / steps;
    const tNext = 1 - (i + 1) / steps;
    const x0hat = estimateX0(x, tCur, template, guidance);
    if (tNext === 0) {
      x = x0hat;
    } else {
      const aBar = alphaBar(tCur);
      const sa = Math.sqrt(aBar), sb = Math.sqrt(1 - aBar);
      const epsHat = x.map((row, y) =>
        row.map((v, xx) => (v - sa * x0hat[y][xx]) / Math.max(sb, 1e-6)),
      );
      x = diffuse(x0hat, epsHat, tNext);
    }
    frames.push(x);
    ts.push(tNext);
  }
  return { frames, ts, final: x };
}

/**
 * Mean per-pixel standard deviation of the final image across seeds.
 * High guidance collapses this toward 0 (every seed → same template copy).
 */
export function diversity(
  template: number[][], steps: number, guidance: number,
  seeds: number[] = [1, 2, 3, 4, 5, 6],
): number {
  const finals = seeds.map(
    (seed) => reverseDiffusion({ template, seed, steps, guidance }).final,
  );
  let total = 0, n = 0;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const vs = finals.map((f) => f[y][x]);
      const mean = vs.reduce((a, b) => a + b, 0) / vs.length;
      total += Math.sqrt(vs.reduce((a, b) => a + (b - mean) ** 2, 0) / vs.length);
      n++;
    }
  }
  return total / n;
}

/** Lab objective thresholds (verified achievable for every target). */
export const GOAL = { maxMse: 0.055, minDiversity: 0.05, maxSteps: 20 };
