/**
 * Pure RNN / LSTM engine for the RnnLab.
 * No React, no DOM: a real vanilla RNN  h_t = tanh(Wx·x_t + Wh·h_{t−1})
 * and a simplified but numerically coherent LSTM cell
 *   c_t = f·c_{t−1} + i·tanh(G·x_t),   h_t = tanh(c_t)   (output gate = 1)
 * with user-controlled forget/input gates f and i.
 *
 * "Signal contribution" is measured, not asserted: the same sequence is run
 * twice, once with the initial SIGNAL token and once with it replaced by a
 * NEUTRAL token; the contribution at step t is ‖h_t(signal) − h_t(neutral)‖.
 * Unit-tested in scripts/test-tree-rnn.mjs.
 */
import { mulberry32, dot } from "../sim";

export type TokenId = "signal" | "neutral" | "A" | "B" | "C" | "D";
export const NOISE_TOKENS: TokenId[] = ["A", "B", "C", "D"];

/** 2-D token embeddings: channel 0 carries the signal, channel 1 the noise. */
export const TOKEN_EMBEDDINGS: Record<TokenId, [number, number]> = {
  signal: [1, 0],
  neutral: [0, 0],
  A: [0.15, 1],
  B: [-0.12, -1],
  C: [0.1, 0.6],
  D: [-0.15, -0.5],
};

export const HIDDEN_DIM = 4;
/** Input weights Wx (4×2). */
export const WX: number[][] = [
  [1.2, 0.2],
  [0.1, 0.9],
  [-0.3, 0.6],
  [0.2, -0.7],
];
/** Recurrent weights Wh (4×4) at scale 1; the lab scales this matrix. */
export const WH: number[][] = [
  [0.8, 0.15, 0, 0.1],
  [-0.1, 0.75, 0.2, 0],
  [0.05, -0.15, 0.7, 0.1],
  [0, 0.1, -0.1, 0.65],
];
/** LSTM candidate gain: g_t = tanh(CANDIDATE_GAIN · Wx·x_t). */
export const CANDIDATE_GAIN = 1.6;

/** SIGNAL followed by `noiseSteps` seeded noise tokens. */
export function makeSequence(noiseSteps: number, seed: number): TokenId[] {
  const rnd = mulberry32(seed);
  const seq: TokenId[] = ["signal"];
  for (let i = 0; i < noiseSteps; i++) {
    seq.push(NOISE_TOKENS[Math.floor(rnd() * NOISE_TOKENS.length)]);
  }
  return seq;
}

const zeros = () => new Array(HIDDEN_DIM).fill(0) as number[];

export interface VanillaTrace {
  /** h_t after each token */
  h: number[][];
  /** pre-activation Wx·x_t + Wh·h_{t−1} at each step */
  pre: number[][];
  /** the two additive parts of `pre`, for showing the arithmetic */
  inputPart: number[][];
  recurrentPart: number[][];
}

export function runVanilla(tokens: TokenId[], whScale: number): VanillaTrace {
  let h = zeros();
  const trace: VanillaTrace = { h: [], pre: [], inputPart: [], recurrentPart: [] };
  for (const tok of tokens) {
    const x = TOKEN_EMBEDDINGS[tok];
    const inputPart = WX.map((row) => dot(row, x));
    const recurrentPart = WH.map((row) => whScale * dot(row, h));
    const pre = inputPart.map((v, i) => v + recurrentPart[i]);
    h = pre.map(Math.tanh);
    trace.h.push([...h]);
    trace.pre.push(pre);
    trace.inputPart.push(inputPart);
    trace.recurrentPart.push(recurrentPart);
  }
  return trace;
}

export interface LstmTrace {
  h: number[][];
  /** cell state c_t after each token */
  c: number[][];
  /** candidate g_t = tanh(GAIN · Wx·x_t) at each step */
  candidate: number[][];
  forget: number;
  input: number;
}

export function runLstm(tokens: TokenId[], forget: number, input: number): LstmTrace {
  let c = zeros();
  const trace: LstmTrace = { h: [], c: [], candidate: [], forget, input };
  for (const tok of tokens) {
    const x = TOKEN_EMBEDDINGS[tok];
    const g = WX.map((row) => Math.tanh(CANDIDATE_GAIN * dot(row, x)));
    c = c.map((cv, i) => forget * cv + input * g[i]);
    trace.candidate.push(g);
    trace.c.push([...c]);
    trace.h.push(c.map(Math.tanh));
  }
  return trace;
}

/**
 * Contribution of the first token to h_t, measured against a shadow run in
 * which that token is replaced by NEUTRAL: ‖h_t − h_t^shadow‖ per step.
 */
export function contributionTrace(
  tokens: TokenId[], run: (toks: TokenId[]) => number[][],
): number[] {
  const withSignal = run(tokens);
  const shadow = run(["neutral", ...tokens.slice(1)]);
  return withSignal.map((h, t) =>
    Math.hypot(...h.map((v, i) => v - shadow[t][i])),
  );
}

export const vanillaContribution = (tokens: TokenId[], whScale: number) =>
  contributionTrace(tokens, (toks) => runVanilla(toks, whScale).h);

export const lstmContribution = (tokens: TokenId[], forget: number, input: number) =>
  contributionTrace(tokens, (toks) => runLstm(toks, forget, input).h);
