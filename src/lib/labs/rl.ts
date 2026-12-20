/**
 * Pure reinforcement-learning engine for the RL gridworld lab.
 * No React, no DOM: the environment dynamics, epsilon-greedy action
 * selection, the Q-learning update and greedy-policy evaluation are all
 * real computation, unit-tested in Node (see scripts/test-rag-rl.mjs).
 *
 * Grid cells are flat indices (row * cols + col). Actions:
 * 0 = up, 1 = right, 2 = down, 3 = left. Walking into a wall or off the
 * board leaves the agent in place (and still costs the step reward).
 * Reaching the goal or falling into a trap ends the episode.
 */

import { mulberry32 } from "../sim";

export type Action = 0 | 1 | 2 | 3;
export const ACTIONS: Action[] = [0, 1, 2, 3];
export const ACTION_DELTAS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];

export interface GridSpec {
  rows: number;
  cols: number;
  walls: number[];
  traps: number[];
  goal: number;
  /** Episode start cells (chosen at random each episode) + evaluation starts. */
  starts: number[];
}

export interface Rewards {
  goal: number;
  trap: number;
  step: number;
}

export const DEFAULT_REWARDS: Rewards = { goal: 10, trap: -10, step: -0.1 };

/**
 * 6×6 board. The direct-looking routes are blocked by walls and the cell
 * above the goal's column is a trap, so the optimal policy has to detour
 * through the middle corridor. BFS optima from the four starts are
 * 10 / 9 / 7 / 8 steps (checked in the tests).
 */
export const DEFAULT_GRID: GridSpec = {
  rows: 6,
  cols: 6,
  walls: [3, 7, 9, 13, 21, 26, 34],
  traps: [11, 22, 24],
  goal: 5,
  starts: [30, 0, 35, 18],
};

export const cellRow = (spec: GridSpec, cell: number) => Math.floor(cell / spec.cols);
export const cellCol = (spec: GridSpec, cell: number) => cell % spec.cols;
export const cellAt = (spec: GridSpec, row: number, col: number) => row * spec.cols + col;

/* ---------------- environment ---------------- */

export interface StepResult {
  next: number;
  reward: number;
  done: boolean;
  reachedGoal: boolean;
  hitTrap: boolean;
  bumpedWall: boolean;
}

export function envStep(
  spec: GridSpec, state: number, action: Action, rewards: Rewards,
): StepResult {
  const [dr, dc] = ACTION_DELTAS[action];
  const r = cellRow(spec, state) + dr;
  const c = cellCol(spec, state) + dc;
  let next = state;
  let bumpedWall = false;
  if (r < 0 || r >= spec.rows || c < 0 || c >= spec.cols) {
    bumpedWall = true;
  } else {
    const target = cellAt(spec, r, c);
    if (spec.walls.includes(target)) bumpedWall = true;
    else next = target;
  }
  if (next === spec.goal) {
    return { next, reward: rewards.goal, done: true, reachedGoal: true, hitTrap: false, bumpedWall };
  }
  if (spec.traps.includes(next)) {
    return { next, reward: rewards.trap, done: true, reachedGoal: false, hitTrap: true, bumpedWall };
  }
  return { next, reward: rewards.step, done: false, reachedGoal: false, hitTrap: false, bumpedWall };
}

/* ---------------- Q-learning ---------------- */

/** Q[state][action], all zeros: the agent starts knowing nothing. */
export function createQ(spec: GridSpec): number[][] {
  return Array.from({ length: spec.rows * spec.cols }, () => [0, 0, 0, 0]);
}

/** Greedy action; ties break towards the lowest action index. */
export function greedyAction(q: number[][], state: number): Action {
  let best: Action = 0;
  for (const a of ACTIONS) if (q[state][a] > q[state][best]) best = a;
  return best;
}

/**
 * Epsilon-greedy: with probability epsilon pick a uniformly random action
 * (exploration), otherwise exploit the current Q estimates. epsilon = 0
 * is purely greedy and never touches the RNG.
 */
export function chooseAction(
  q: number[][], state: number, epsilon: number, rnd: () => number,
): { action: Action; explored: boolean } {
  if (epsilon > 0 && rnd() < epsilon) {
    return { action: Math.floor(rnd() * 4) as Action, explored: true };
  }
  return { action: greedyAction(q, state), explored: false };
}

/**
 * One Q-learning update, in place:
 *   Q(s,a) += alpha * (r + gamma * max_a' Q(s',a') - Q(s,a))
 * Terminal transitions bootstrap from 0 (there is no next state).
 * Returns the TD error.
 */
export function qUpdate(
  q: number[][], state: number, action: Action, reward: number,
  next: number, done: boolean, alpha: number, gamma: number,
): number {
  const target = reward + (done ? 0 : gamma * Math.max(...q[next]));
  const tdError = target - q[state][action];
  q[state][action] += alpha * tdError;
  return tdError;
}

export interface EpisodeResult {
  start: number;
  /** Cells visited, starting cell first. */
  path: number[];
  steps: number;
  totalReward: number;
  reachedGoal: boolean;
  hitTrap: boolean;
  /** How many actions were random exploration picks. */
  exploredActions: number;
}

export interface TrainParams {
  alpha: number;
  gamma: number;
  epsilon: number;
  rewards: Rewards;
  maxSteps?: number;
}

/** Run one full episode from a random start cell, updating Q in place. */
export function runEpisode(
  spec: GridSpec, q: number[][], params: TrainParams, rnd: () => number,
  visits?: number[],
): EpisodeResult {
  const start = spec.starts[Math.floor(rnd() * spec.starts.length)];
  return runEpisodeFrom(spec, q, start, params, rnd, visits);
}

export function runEpisodeFrom(
  spec: GridSpec, q: number[][], start: number, params: TrainParams,
  rnd: () => number, visits?: number[],
): EpisodeResult {
  const maxSteps = params.maxSteps ?? 100;
  let state = start;
  const path = [state];
  let totalReward = 0;
  let exploredActions = 0;
  let reachedGoal = false;
  let hitTrap = false;
  if (visits) visits[state]++;
  for (let step = 0; step < maxSteps; step++) {
    const { action, explored } = chooseAction(q, state, params.epsilon, rnd);
    if (explored) exploredActions++;
    const res = envStep(spec, state, action, params.rewards);
    qUpdate(q, state, action, res.reward, res.next, res.done, params.alpha, params.gamma);
    totalReward += res.reward;
    state = res.next;
    path.push(state);
    if (visits) visits[state]++;
    if (res.done) {
      reachedGoal = res.reachedGoal;
      hitTrap = res.hitTrap;
      break;
    }
  }
  return {
    start, path, steps: path.length - 1, totalReward,
    reachedGoal, hitTrap, exploredActions,
  };
}

/** Train for `episodes` episodes with a seeded RNG; returns episode rewards. */
export function trainEpisodes(
  spec: GridSpec, q: number[][], params: TrainParams, episodes: number,
  seed: number, visits?: number[],
): EpisodeResult[] {
  const rnd = mulberry32(seed);
  const out: EpisodeResult[] = [];
  for (let i = 0; i < episodes; i++) out.push(runEpisode(spec, q, params, rnd, visits));
  return out;
}

/* ---------------- policy evaluation ---------------- */

/** Shortest path length (BFS, traps and walls impassable); Infinity if none. */
export function optimalSteps(spec: GridSpec, start: number): number {
  if (start === spec.goal) return 0;
  const blocked = new Set([...spec.walls, ...spec.traps]);
  const dist = new Map<number, number>([[start, 0]]);
  const queue = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const d = dist.get(cur)!;
    for (const a of ACTIONS) {
      const [dr, dc] = ACTION_DELTAS[a];
      const r = cellRow(spec, cur) + dr;
      const c = cellCol(spec, cur) + dc;
      if (r < 0 || r >= spec.rows || c < 0 || c >= spec.cols) continue;
      const nxt = cellAt(spec, r, c);
      if (blocked.has(nxt) || dist.has(nxt)) continue;
      if (nxt === spec.goal) return d + 1;
      dist.set(nxt, d + 1);
      queue.push(nxt);
    }
  }
  return Infinity;
}

export interface GreedyPath {
  path: number[];
  reached: boolean;
  hitTrap: boolean;
  /** Steps taken; path.length - 1. */
  steps: number;
}

/** Follow the greedy policy (epsilon = 0) from `start`; loops are cut off. */
export function greedyPath(
  spec: GridSpec, q: number[][], start: number, maxSteps = 60,
): GreedyPath {
  const path = [start];
  const seen = new Set([start]);
  let state = start;
  for (let step = 0; step < maxSteps; step++) {
    const action = greedyAction(q, state);
    const res = envStep(spec, state, action, DEFAULT_REWARDS);
    state = res.next;
    path.push(state);
    if (res.reachedGoal) return { path, reached: true, hitTrap: false, steps: path.length - 1 };
    if (res.hitTrap) return { path, reached: false, hitTrap: true, steps: path.length - 1 };
    if (seen.has(state) && res.bumpedWall) {
      return { path, reached: false, hitTrap: false, steps: path.length - 1 };
    }
    seen.add(state);
  }
  return { path, reached: false, hitTrap: false, steps: path.length - 1 };
}

export interface PolicyEval {
  perStart: { start: number; optimal: number; greedy: GreedyPath }[];
  /** Greedy policy reaches the goal from every start within optimal + slack. */
  pass: boolean;
  slack: number;
}

export function evaluatePolicy(spec: GridSpec, q: number[][], slack = 2): PolicyEval {
  const perStart = spec.starts.map((start) => ({
    start,
    optimal: optimalSteps(spec, start),
    greedy: greedyPath(spec, q, start),
  }));
  return {
    perStart,
    slack,
    pass: perStart.every((p) => p.greedy.reached && p.greedy.steps <= p.optimal + slack),
  };
}
