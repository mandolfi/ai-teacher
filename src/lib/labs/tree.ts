/**
 * Pure decision-tree engine for the TreeLab.
 * No React, no DOM: real CART-style split search (Gini / entropy impurity,
 * information gain over every midpoint threshold), step-by-step leaf
 * splitting, full greedy growth and cost-complexity-flavoured pruning.
 * Unit-tested in scripts/test-tree-rnn.mjs.
 */
import { mulberry32 } from "../sim";

/* ------------------------------------------------------------------ */
/* Dataset: will the student pass the exam?                            */
/*   f[0] = hours studied per week (0–10)                              */
/*   f[1] = hours of sleep per night (4–10)                            */
/* Hidden rule (axis-aligned, so a tree can find it): pass if          */
/* (study ≥ 4.5 and sleep ≥ 5.5) or study ≥ 8, with label noise.      */
/* ------------------------------------------------------------------ */
export interface TreePoint { f: [number, number]; y: 0 | 1 }

export const FEATURE_RANGES: [number, number][] = [[0, 10], [4, 10]];

export function makeTreeDataset(n: number, seed: number, noise = 0.08): TreePoint[] {
  const rnd = mulberry32(seed);
  const pts: TreePoint[] = [];
  for (let i = 0; i < n; i++) {
    const study = rnd() * 10;
    const sleep = 4 + rnd() * 6;
    let y: 0 | 1 = (study >= 4.5 && sleep >= 5.5) || study >= 8 ? 1 : 0;
    if (rnd() < noise) y = (1 - y) as 0 | 1;
    pts.push({ f: [study, sleep], y });
  }
  return pts;
}

/* ---------------- impurity ---------------- */
export type Criterion = "gini" | "entropy";

/** Impurity of a node with n0 negatives and n1 positives. Gini ∈ [0, 0.5], entropy ∈ [0, 1] bit. */
export function impurityFromCounts(n0: number, n1: number, criterion: Criterion): number {
  const n = n0 + n1;
  if (n === 0 || n0 === 0 || n1 === 0) return 0;
  const p = n1 / n, q = n0 / n;
  return criterion === "gini" ? 2 * p * q : -(p * Math.log2(p) + q * Math.log2(q));
}

export function countsOf(points: TreePoint[], indices: number[]): { n0: number; n1: number } {
  let n1 = 0;
  for (const i of indices) if (points[i].y === 1) n1++;
  return { n0: indices.length - n1, n1 };
}

/* ---------------- split candidates ---------------- */
export interface SplitCandidate {
  feature: 0 | 1;
  threshold: number;
  /** impurity(parent) − weighted impurity(children) */
  gain: number;
  parentImpurity: number;
  weightedImpurity: number;
  leftCount: number; rightCount: number;
  leftPos: number; rightPos: number;
  leftImpurity: number; rightImpurity: number;
}

/**
 * Every candidate split of a node: for each feature, every midpoint between
 * consecutive distinct values (respecting minSamples on both sides), scored
 * by information gain. Returned sorted by gain, best first.
 */
export function candidateSplits(
  points: TreePoint[], indices: number[], criterion: Criterion, minSamples: number,
): SplitCandidate[] {
  const { n0, n1 } = countsOf(points, indices);
  const parentImpurity = impurityFromCounts(n0, n1, criterion);
  const total = indices.length;
  const out: SplitCandidate[] = [];
  if (total < 2 * minSamples || parentImpurity === 0) return out;
  for (const feature of [0, 1] as const) {
    const sorted = [...indices].sort((a, b) => points[a].f[feature] - points[b].f[feature]);
    let leftPos = 0;
    for (let k = 0; k < sorted.length - 1; k++) {
      if (points[sorted[k]].y === 1) leftPos++;
      const vHere = points[sorted[k]].f[feature];
      const vNext = points[sorted[k + 1]].f[feature];
      if (vNext === vHere) continue;
      const leftCount = k + 1, rightCount = total - leftCount;
      if (leftCount < minSamples || rightCount < minSamples) continue;
      const rightPos = n1 - leftPos;
      const leftImpurity = impurityFromCounts(leftCount - leftPos, leftPos, criterion);
      const rightImpurity = impurityFromCounts(rightCount - rightPos, rightPos, criterion);
      const weightedImpurity =
        (leftCount * leftImpurity + rightCount * rightImpurity) / total;
      out.push({
        feature,
        threshold: (vHere + vNext) / 2,
        gain: parentImpurity - weightedImpurity,
        parentImpurity,
        weightedImpurity,
        leftCount, rightCount, leftPos, rightPos,
        leftImpurity, rightImpurity,
      });
    }
  }
  out.sort((a, b) => b.gain - a.gain);
  return out;
}

/**
 * Pick a short, diverse shortlist from the ranked candidates: skip a
 * candidate if an already-picked one uses the same feature with a threshold
 * within `minGap` (in feature units), so the list shows real alternatives
 * instead of six near-identical thresholds.
 */
export function diverseCandidates(
  candidates: SplitCandidate[], max: number, minGap = 0.6,
): SplitCandidate[] {
  const picked: SplitCandidate[] = [];
  for (const c of candidates) {
    if (picked.length >= max) break;
    const tooClose = picked.some(
      (p) => p.feature === c.feature && Math.abs(p.threshold - c.threshold) < minGap,
    );
    if (!tooClose) picked.push(c);
  }
  return picked;
}

/* ---------------- tree structure ---------------- */
export interface TreeNode {
  id: number;
  depth: number;
  /** indices into the training array that reach this node */
  indices: number[];
  count: number;
  pos: number;
  prediction: 0 | 1;
  impurity: number;
  feature?: 0 | 1;
  threshold?: number;
  gain?: number;
  left?: TreeNode;
  right?: TreeNode;
}

let nextId = 1;
function makeNode(
  points: TreePoint[], indices: number[], depth: number, criterion: Criterion,
): TreeNode {
  const { n0, n1 } = countsOf(points, indices);
  return {
    id: nextId++,
    depth,
    indices,
    count: indices.length,
    pos: n1,
    prediction: n1 >= n0 ? 1 : 0,
    impurity: impurityFromCounts(n0, n1, criterion),
  };
}

export function makeRoot(points: TreePoint[], criterion: Criterion): TreeNode {
  return makeNode(points, points.map((_, i) => i), 0, criterion);
}

export const isLeaf = (node: TreeNode) => node.feature === undefined;

export function leavesOf(node: TreeNode): TreeNode[] {
  return isLeaf(node) ? [node] : [...leavesOf(node.left!), ...leavesOf(node.right!)];
}
export const countLeaves = (node: TreeNode) => leavesOf(node).length;
export function treeDepth(node: TreeNode): number {
  return isLeaf(node) ? node.depth : Math.max(treeDepth(node.left!), treeDepth(node.right!));
}

function splitNode(
  points: TreePoint[], node: TreeNode, cand: SplitCandidate, criterion: Criterion,
): TreeNode {
  const leftIdx = node.indices.filter((i) => points[i].f[cand.feature] <= cand.threshold);
  const rightIdx = node.indices.filter((i) => points[i].f[cand.feature] > cand.threshold);
  return {
    ...node,
    feature: cand.feature,
    threshold: cand.threshold,
    gain: cand.gain,
    left: makeNode(points, leftIdx, node.depth + 1, criterion),
    right: makeNode(points, rightIdx, node.depth + 1, criterion),
  };
}

/** Return a new tree with the given leaf split by the given candidate. */
export function splitLeaf(
  points: TreePoint[], root: TreeNode, leafId: number,
  cand: SplitCandidate, criterion: Criterion,
): TreeNode {
  if (root.id === leafId) return isLeaf(root) ? splitNode(points, root, cand, criterion) : root;
  if (isLeaf(root)) return root;
  return {
    ...root,
    left: splitLeaf(points, root.left!, leafId, cand, criterion),
    right: splitLeaf(points, root.right!, leafId, cand, criterion),
  };
}

export interface GrowOptions {
  criterion: Criterion;
  maxDepth: number;
  minSamples: number;
  /** pre-pruning: refuse splits whose gain is below this */
  minGain: number;
}

/**
 * The single most valuable next split in the whole tree: the leaf whose best
 * candidate gives the largest total impurity reduction
 * (gain × leaf share of the training set). Null when no leaf may split.
 */
export function bestLeafSplit(
  points: TreePoint[], root: TreeNode, opts: GrowOptions,
): { leafId: number; candidate: SplitCandidate } | null {
  let best: { leafId: number; candidate: SplitCandidate; score: number } | null = null;
  for (const leaf of leavesOf(root)) {
    if (leaf.depth >= opts.maxDepth) continue;
    const cands = candidateSplits(points, leaf.indices, opts.criterion, opts.minSamples);
    if (!cands.length) continue;
    const candidate = cands[0];
    if (candidate.gain < opts.minGain || candidate.gain <= 1e-12) continue;
    const score = candidate.gain * (leaf.count / root.count);
    if (!best || score > best.score) best = { leafId: leaf.id, candidate, score };
  }
  return best ? { leafId: best.leafId, candidate: best.candidate } : null;
}

/** Greedily split best leaves until the caps (depth / min samples / min gain) stop growth. */
export function growTree(points: TreePoint[], root: TreeNode, opts: GrowOptions): TreeNode {
  let tree = root;
  for (;;) {
    const next = bestLeafSplit(points, tree, opts);
    if (!next) return tree;
    tree = splitLeaf(points, tree, next.leafId, next.candidate, opts.criterion);
  }
}

/**
 * Cost-complexity post-pruning (as in CART): a subtree is collapsed into a
 * leaf when keeping it is not worth its extra leaves, i.e. when
 *   R(node as leaf) − R(subtree) ≤ alpha · (leaves(subtree) − 1)
 * where R(T) = Σ_leaves (leaf.count / N) · leaf.impurity is the
 * sample-weighted impurity over the whole training set.
 * Larger alpha → smaller tree. Alpha = 0 only removes useless splits.
 * On the lab dataset useful alphas are roughly 0.002–0.02.
 */
export function pruneTree(root: TreeNode, alpha: number): TreeNode {
  const total = root.count;
  const weightedImpurity = (node: TreeNode) =>
    leavesOf(node).reduce((s, leaf) => s + (leaf.count / total) * leaf.impurity, 0);
  const rec = (node: TreeNode): TreeNode => {
    if (isLeaf(node)) return node;
    const pruned: TreeNode = { ...node, left: rec(node.left!), right: rec(node.right!) };
    const asLeaf = (pruned.count / total) * pruned.impurity;
    const gain = asLeaf - weightedImpurity(pruned);
    if (gain <= alpha * (countLeaves(pruned) - 1)) {
      const { feature, threshold, gain: g, left, right, ...leaf } = pruned;
      void feature; void threshold; void g; void left; void right;
      return leaf;
    }
    return pruned;
  };
  return rec(root);
}

/* ---------------- prediction ---------------- */
export function leafFor(root: TreeNode, f: [number, number]): TreeNode {
  let node = root;
  while (!isLeaf(node)) {
    node = f[node.feature!] <= node.threshold! ? node.left! : node.right!;
  }
  return node;
}
export const predict = (root: TreeNode, f: [number, number]): 0 | 1 =>
  leafFor(root, f).prediction;
/** Share of positives in the leaf the point lands in — the tree's "confidence". */
export const predictProba = (root: TreeNode, f: [number, number]): number => {
  const leaf = leafFor(root, f);
  return leaf.count ? leaf.pos / leaf.count : 0.5;
};
export function accuracy(root: TreeNode, points: TreePoint[]): number {
  if (!points.length) return 0;
  let ok = 0;
  for (const p of points) if (predict(root, p.f) === p.y) ok++;
  return ok / points.length;
}

/** Axis-aligned rectangle a node covers, from the split conditions on its path. */
export function nodeBounds(
  root: TreeNode, nodeId: number,
): { lo: [number, number]; hi: [number, number] } | null {
  const lo: [number, number] = [FEATURE_RANGES[0][0], FEATURE_RANGES[1][0]];
  const hi: [number, number] = [FEATURE_RANGES[0][1], FEATURE_RANGES[1][1]];
  let node = root;
  for (;;) {
    if (node.id === nodeId) return { lo, hi };
    if (isLeaf(node)) return null;
    // decide which side contains the target by searching both subtrees
    const inLeft = containsId(node.left!, nodeId);
    if (!inLeft && !containsId(node.right!, nodeId)) return null;
    if (inLeft) hi[node.feature!] = Math.min(hi[node.feature!], node.threshold!);
    else lo[node.feature!] = Math.max(lo[node.feature!], node.threshold!);
    node = inLeft ? node.left! : node.right!;
  }
}
function containsId(node: TreeNode, id: number): boolean {
  return node.id === id ||
    (!isLeaf(node) && (containsId(node.left!, id) || containsId(node.right!, id)));
}
