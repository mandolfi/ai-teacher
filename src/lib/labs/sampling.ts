/**
 * Pure engine for the Sampling Lab: how a language model turns logits into
 * the next token. No React, no DOM — unit-tested by
 * scripts/test-overfitting-sampling.mjs.
 *
 * Two declared toy models share the same decoding settings
 * (temperature / top-k / top-p):
 *
 *  1. A fixed prompt, "The cat sat on the ___", with a hand-set logit for
 *     every candidate continuation. This is the distribution the lab's
 *     objective is measured on.
 *  2. A tiny Markov chain over 10 words for free generation. Its argmax
 *     path is the loop "the cat sat on the cat sat on ...", so greedy /
 *     low-temperature decoding visibly repeats itself, exactly like real
 *     LLMs do.
 */
import { softmax } from "../sim";

/* ---------------- model 1: fixed prompt distribution ---------------- */

export interface Candidate {
  token: string;
  logit: number;
  /** Semantically wrong continuation ("junk" probability mass). */
  junk?: boolean;
}

export const PROMPT = "The cat sat on the";

/** Declared logits for the next token after PROMPT, best first. */
export const CANDIDATES: Candidate[] = [
  { token: "mat", logit: 3.2 },
  { token: "floor", logit: 2.6 },
  { token: "roof", logit: 1.8 },
  { token: "chair", logit: 1.4 },
  { token: "table", logit: 0.9 },
  { token: "dog", logit: 0.2 },
  { token: "banana", logit: -0.6, junk: true },
  { token: "quantum", logit: -1.4, junk: true },
];

/** Index of the "correct" (most plausible) continuation: "mat". */
export const CORRECT_INDEX = 0;

/* ---------------- decoding: temperature, top-k, top-p ---------------- */

export interface SamplingParams {
  /** 0.1 (near-greedy) .. 2 (very flat). Divides the logits. */
  temperature: number;
  /** Keep only the k most probable tokens. >= vocab size means off. */
  topK: number;
  /** Keep the smallest set of tokens whose cumulative probability reaches
   *  topP (the token that crosses the threshold is kept). 1 means off. */
  topP: number;
}

export interface SamplingDistribution {
  /** Final probabilities, same order as the input logits; sums to 1. */
  probs: number[];
  /** kept[i] is false when top-k / top-p cut token i (prob exactly 0). */
  kept: boolean[];
  /** Probabilities after temperature only, before truncation. */
  rawProbs: number[];
}

/**
 * Temperature first (softmax of logit / T), then top-k and top-p truncate
 * the tail (a token must survive both), then renormalise the survivors.
 */
export function samplingDistribution(
  logits: number[],
  params: SamplingParams,
): SamplingDistribution {
  const temperature = Math.max(0.01, params.temperature);
  const rawProbs = softmax(logits.map((l) => l / temperature));
  const order = logits.map((_, i) => i).sort((a, b) => rawProbs[b] - rawProbs[a]);

  const kept = new Array(logits.length).fill(true);
  if (params.topK < logits.length) {
    order.forEach((idx, rank) => {
      if (rank >= Math.max(1, params.topK)) kept[idx] = false;
    });
  }
  if (params.topP < 1) {
    let cumulative = 0;
    for (const idx of order) {
      if (cumulative >= params.topP) kept[idx] = false;
      else cumulative += rawProbs[idx];
    }
  }

  const keptMass = rawProbs.reduce((s, p, i) => s + (kept[i] ? p : 0), 0) || 1;
  const probs = rawProbs.map((p, i) => (kept[i] ? p / keptMass : 0));
  return { probs, kept, rawProbs };
}

/** Shannon entropy in bits. 0 = certain, log2(vocab) = uniform. */
export function entropyBits(probs: number[]): number {
  let h = 0;
  for (const p of probs) if (p > 0) h -= p * Math.log2(p);
  return h;
}

/** Draw one index from a probability distribution. */
export function sampleIndex(probs: number[], rnd: () => number): number {
  const r = rnd();
  let cumulative = 0;
  for (let i = 0; i < probs.length; i++) {
    cumulative += probs[i];
    if (r < cumulative) return i;
  }
  return probs.length - 1;
}

/** Draw n samples, returning per-token counts. */
export function sampleCounts(probs: number[], n: number, rnd: () => number): number[] {
  const counts = new Array(probs.length).fill(0);
  for (let i = 0; i < n; i++) counts[sampleIndex(probs, rnd)]++;
  return counts;
}

export function empiricalEntropyBits(counts: number[]): number {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  return entropyBits(counts.map((c) => c / total));
}

/* ---------------- model 2: Markov chain for generation ---------------- */

export const MARKOV_VOCAB = [
  "the", "cat", "sat", "on", "mat", ".", "dog", "slept", "ran", "banana",
] as const;

/**
 * Declared transition logits: MARKOV_LOGITS[prev] is the logit vector over
 * MARKOV_VOCAB for the next word. Unlisted continuations get -2.
 * Argmax path: the -> cat -> sat -> on -> the -> ... (a loop).
 */
const TRANSITIONS: Record<string, Record<string, number>> = {
  the: { cat: 3.0, dog: 2.2, mat: 1.6, banana: -0.5 },
  cat: { sat: 3.0, slept: 2.4, ran: 1.8 },
  dog: { ran: 2.8, slept: 2.2, sat: 1.5 },
  sat: { on: 3.2, ".": 0.8 },
  slept: { ".": 3.0, on: 1.0 },
  ran: { ".": 2.6, on: 1.8 },
  on: { the: 3.0, mat: 1.2 },
  mat: { ".": 3.2, on: 0.5 },
  banana: { ".": 2.0, sat: 0.5 },
  ".": { the: 3.4, dog: 0.6 },
};

export const MARKOV_LOGITS: number[][] = MARKOV_VOCAB.map((prev) =>
  MARKOV_VOCAB.map((next) => TRANSITIONS[prev]?.[next] ?? -2),
);

/** Sample the next word index given the previous word index. */
export function nextMarkovToken(
  prevIndex: number,
  params: SamplingParams,
  rnd: () => number,
): number {
  const { probs } = samplingDistribution(MARKOV_LOGITS[prevIndex], params);
  return sampleIndex(probs, rnd);
}

/** Repetition statistics for a generated sequence of token indices. */
export function sequenceStats(seq: number[]): {
  length: number;
  distinct: number;
  distinctRatio: number;
  maxRepeat: number;
} {
  const counts = new Map<number, number>();
  for (const t of seq) counts.set(t, (counts.get(t) ?? 0) + 1);
  const maxRepeat = counts.size ? Math.max(...counts.values()) : 0;
  return {
    length: seq.length,
    distinct: counts.size,
    distinctRatio: seq.length ? counts.size / seq.length : 0,
    maxRepeat,
  };
}
