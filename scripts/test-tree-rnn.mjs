// Logic checks for the decision-tree and RNN/LSTM lab engines.
// Run: node scripts/test-tree-rnn.mjs
// (compiles src/lib/labs/*.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/labs/tree.ts src/lib/labs/rnn.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-tree-rnn-test",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const tree = req("/tmp/ai-teacher-tree-rnn-test/labs/tree.js");
const rnn = req("/tmp/ai-teacher-tree-rnn-test/labs/rnn.js");
let fail = 0;
const check = (name, cond, extra = "") => { console.log(cond ? "OK " : "FAIL", name, extra); if (!cond) fail++; };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

/* ---------- impurity on known examples ---------- */
{
  // pure node, balanced node, 3:1 node
  check("gini pure = 0", tree.impurityFromCounts(0, 5, "gini") === 0);
  check("gini 50/50 = 0.5", near(tree.impurityFromCounts(5, 5, "gini"), 0.5));
  check("gini 3:1 = 0.375", near(tree.impurityFromCounts(3, 1, "gini"), 0.375));
  check("entropy 50/50 = 1 bit", near(tree.impurityFromCounts(5, 5, "entropy"), 1));
  check("entropy 3:1 = 0.8113", near(tree.impurityFromCounts(3, 1, "entropy"), 0.8112781244591328));
  check("entropy pure = 0", tree.impurityFromCounts(7, 0, "entropy") === 0);
}

/* ---------- information gain + best split on a hand-built example ---------- */
{
  // feature 0 separates perfectly at 5; feature 1 is pure noise
  const pts = [
    { f: [1, 5], y: 0 }, { f: [2, 6], y: 0 }, { f: [3, 5], y: 0 }, { f: [4, 6], y: 0 },
    { f: [6, 5], y: 1 }, { f: [7, 6], y: 1 }, { f: [8, 5], y: 1 }, { f: [9, 6], y: 1 },
  ];
  const idx = pts.map((_, i) => i);
  const cands = tree.candidateSplits(pts, idx, "gini", 1);
  const best = cands[0];
  check("best split is feature 0", best.feature === 0);
  check("best threshold = 5 (midpoint of 4 and 6)", near(best.threshold, 5));
  check("perfect split gain = parent gini 0.5", near(best.gain, 0.5), `gain=${best.gain}`);
  check("perfect split children pure", best.leftImpurity === 0 && best.rightImpurity === 0);
  check("candidates sorted by gain desc", cands.every((c, i) => i === 0 || cands[i - 1].gain >= c.gain));
  // entropy gain of the same perfect split = 1 bit
  const bestE = tree.candidateSplits(pts, idx, "entropy", 1)[0];
  check("entropy perfect-split gain = 1", near(bestE.gain, 1));
  // minSamples is respected
  const candsMin = tree.candidateSplits(pts, idx, "gini", 3);
  check("minSamples=3 respected", candsMin.every((c) => c.leftCount >= 3 && c.rightCount >= 3));
  // a mediocre split's gain, computed by hand: threshold 2.5 on feature 0
  // left: 2 neg (gini 0); right: 2 neg + 4 pos (gini 2*(1/3)*(2/3)=4/9)
  // weighted = (6/8)*(4/9) = 1/3; gain = 0.5 - 1/3 = 1/6
  const mediocre = cands.find((c) => c.feature === 0 && near(c.threshold, 2.5));
  check("hand-computed gain at th=2.5 is 1/6", !!mediocre && near(mediocre.gain, 1 / 6),
    mediocre ? `gain=${mediocre.gain}` : "candidate missing");
  // diverse shortlist: no two same-feature thresholds within the gap
  const div = tree.diverseCandidates(cands, 4, 3);
  check("diverse candidates respect gap", div.every((c, i) =>
    div.slice(0, i).every((p) => p.feature !== c.feature || Math.abs(p.threshold - c.threshold) >= 3)));
}

/* ---------- growing, accuracy, overfitting on the lab dataset (fixed seeds) ---------- */
{
  const train = tree.makeTreeDataset(120, 42);
  const test = tree.makeTreeDataset(500, 987);
  const root = tree.makeRoot(train, "gini");
  check("stump has 1 leaf", tree.countLeaves(root) === 1);

  // objective configuration: depth ≤ 3, minSamples 5 -> ≤ 8 leaves, test ≥ 85%
  const shallow = tree.growTree(train, root, { criterion: "gini", maxDepth: 3, minSamples: 5, minGain: 0 });
  const shallowTest = tree.accuracy(shallow, test);
  check("shallow tree ≤ 8 leaves", tree.countLeaves(shallow) <= 8, `leaves=${tree.countLeaves(shallow)}`);
  check("shallow tree test acc ≥ 0.85 (lab objective)", shallowTest >= 0.85, `test=${shallowTest.toFixed(3)}`);

  // deep tree overfits: memorises train, generalises worse
  const deep = tree.growTree(train, tree.makeRoot(train, "gini"),
    { criterion: "gini", maxDepth: 9, minSamples: 1, minGain: 0 });
  const deepTrain = tree.accuracy(deep, train), deepTest = tree.accuracy(deep, test);
  check("deep tree train acc = 1 (memorised)", deepTrain === 1, `train=${deepTrain.toFixed(3)} leaves=${tree.countLeaves(deep)}`);
  check("deep tree overfits: train > test", deepTrain > deepTest,
    `train=${deepTrain.toFixed(3)} test=${deepTest.toFixed(3)}`);
  check("deep tree test worse than shallow tree test", deepTest < shallowTest,
    `deep=${deepTest.toFixed(3)} shallow=${shallowTest.toFixed(3)}`);

  // train accuracy is monotone non-decreasing as the depth cap grows
  let prev = -1, monotone = true;
  for (let d = 0; d <= 7; d++) {
    const t = tree.growTree(train, tree.makeRoot(train, "gini"),
      { criterion: "gini", maxDepth: d, minSamples: 1, minGain: 0 });
    const a = tree.accuracy(t, train);
    if (a < prev - 1e-12) monotone = false;
    prev = a;
  }
  check("train acc monotone in maxDepth", monotone);

  // step-by-step: splitLeaf with the best candidate grows leaves by exactly 1
  const step1 = tree.bestLeafSplit(train, root, { criterion: "gini", maxDepth: 3, minSamples: 5, minGain: 0 });
  const after1 = tree.splitLeaf(train, root, step1.leafId, step1.candidate, "gini");
  check("one manual split -> 2 leaves", tree.countLeaves(after1) === 2);
  check("original tree untouched (immutable split)", tree.countLeaves(root) === 1);

  // pruning shrinks the deep tree and does not hurt test accuracy here
  const pruned = tree.pruneTree(deep, 0.01);
  check("pruning reduces leaves", tree.countLeaves(pruned) < tree.countLeaves(deep),
    `${tree.countLeaves(deep)} -> ${tree.countLeaves(pruned)} leaves`);
  check("pruned test acc ≥ deep test acc", tree.accuracy(pruned, test) >= deepTest,
    `pruned=${tree.accuracy(pruned, test).toFixed(3)} deep=${deepTest.toFixed(3)}`);
  check("prune alpha=0 keeps useful splits", tree.countLeaves(tree.pruneTree(shallow, 0)) === tree.countLeaves(shallow));

  // minGain pre-pruning stops growth entirely when set huge
  const stopped = tree.growTree(train, tree.makeRoot(train, "gini"),
    { criterion: "gini", maxDepth: 9, minSamples: 1, minGain: 10 });
  check("huge minGain -> stump", tree.countLeaves(stopped) === 1);

  // entropy criterion also reaches the objective region
  const ent = tree.growTree(train, tree.makeRoot(train, "entropy"),
    { criterion: "entropy", maxDepth: 3, minSamples: 5, minGain: 0 });
  check("entropy tree test acc ≥ 0.85", tree.accuracy(ent, test) >= 0.85,
    `test=${tree.accuracy(ent, test).toFixed(3)} leaves=${tree.countLeaves(ent)}`);

  // node bounds: root covers the whole feature space
  const b = tree.nodeBounds(shallow, shallow.id);
  check("root bounds = feature ranges", JSON.stringify(b) === JSON.stringify({ lo: [0, 4], hi: [10, 10] }));
}

/* ---------- RNN: hidden state arithmetic ---------- */
{
  const seq = rnn.makeSequence(12, 42);
  check("sequence = signal + 12 noise", seq.length === 13 && seq[0] === "signal");
  check("sequence deterministic", JSON.stringify(rnn.makeSequence(12, 42)) === JSON.stringify(seq));

  // h_0 for the signal token, by hand: tanh(Wx · [1,0]) = tanh(first column of Wx)
  const tr = rnn.runVanilla(seq, 1);
  const expected0 = rnn.WX.map((row) => Math.tanh(row[0]));
  check("h0 = tanh(Wx·signal)", tr.h[0].every((v, i) => near(v, expected0[i], 1e-12)),
    `h0=${tr.h[0].map((v) => v.toFixed(3)).join(",")}`);
  // pre-activation decomposition adds up at every step
  check("pre = inputPart + recurrentPart", tr.pre.every((pre, t) =>
    pre.every((v, i) => near(v, tr.inputPart[t][i] + tr.recurrentPart[t][i], 1e-12))));
  check("h stays in (-1,1)", tr.h.flat().every((v) => v > -1 && v < 1));
}

/* ---------- RNN: signal contribution decays (near-)geometrically ---------- */
{
  const seq = rnn.makeSequence(12, 42);
  const contrib = rnn.vanillaContribution(seq, 1);
  check("contribution starts large", contrib[0] > 0.8, `c0=${contrib[0].toFixed(3)}`);
  check("contribution decays monotonically-ish (each step ≤ previous)",
    contrib.every((v, i) => i === 0 || v <= contrib[i - 1] + 1e-12),
    contrib.map((v) => v.toFixed(3)).join(" "));
  check("contribution after 12 noise steps < 0.05 (vanilla forgets)",
    contrib[12] < 0.05, `c12=${contrib[12].toFixed(4)}`);
  // geometric decay: per-step ratios stay in a band below 1 once past the first steps
  const ratios = contrib.slice(2).map((v, i) => v / contrib[i + 1]);
  check("decay ratios all < 0.95 (geometric-style decay)", ratios.every((r) => r < 0.95),
    `ratios=${ratios.map((r) => r.toFixed(2)).join(" ")}`);
  // longer sequence -> even less signal
  const contrib20 = rnn.vanillaContribution(rnn.makeSequence(20, 42), 1);
  check("20 noise steps: contribution < 0.01", contrib20[20] < 0.01, `c20=${contrib20[20].toFixed(5)}`);
  // stronger recurrence retains more (but still far below the lab objective 0.25)
  const contribStrong = rnn.vanillaContribution(seq, 1.25);
  check("whScale 1.25 retains more than scale 1", contribStrong[12] > contrib[12],
    `${contrib[12].toFixed(3)} -> ${contribStrong[12].toFixed(3)}`);
}

/* ---------- LSTM: gates conserve the signal ---------- */
{
  const seq = rnn.makeSequence(12, 42);
  const vanillaFinal = rnn.vanillaContribution(seq, 1)[12];

  const lstmGood = rnn.lstmContribution(seq, 0.97, 0.8);
  check("LSTM f=0.97 i=0.8 keeps contribution ≥ 0.25 after 12 steps (lab objective)",
    lstmGood[12] >= 0.25, `c12=${lstmGood[12].toFixed(3)}`);
  check("LSTM forget≈1 conserves far better than vanilla",
    lstmGood[12] > 10 * vanillaFinal, `lstm=${lstmGood[12].toFixed(3)} vanilla=${vanillaFinal.toFixed(4)}`);

  // default-ish gates fail: forget gate too open to noise / too closed to memory
  const lstmBad = rnn.lstmContribution(seq, 0.7, 0.5);
  check("LSTM f=0.7 i=0.5 forgets (< 0.25)", lstmBad[12] < 0.25, `c12=${lstmBad[12].toFixed(4)}`);

  // forget = 1 and input = 0 after writing would freeze c exactly:
  // with f=1, i=0 the cell never changes from 0, so instead verify the
  // recurrence directly: c_t - f*c_{t-1} = i*g_t at every step.
  const f = 0.95, inp = 0.6;
  const tr = rnn.runLstm(seq, f, inp);
  let recurrenceOk = true;
  for (let t = 0; t < seq.length; t++) {
    const prevC = t === 0 ? [0, 0, 0, 0] : tr.c[t - 1];
    for (let i = 0; i < 4; i++) {
      if (!near(tr.c[t][i], f * prevC[i] + inp * tr.candidate[t][i], 1e-12)) recurrenceOk = false;
      if (!near(tr.h[t][i], Math.tanh(tr.c[t][i]), 1e-12)) recurrenceOk = false;
    }
  }
  check("LSTM recurrence c_t = f·c_{t-1} + i·g_t, h_t = tanh(c_t)", recurrenceOk);

  // higher forget gate (same input gate) -> strictly more signal retained
  const fLow = rnn.lstmContribution(seq, 0.85, 0.6)[12];
  const fHigh = rnn.lstmContribution(seq, 0.98, 0.6)[12];
  check("higher forget gate retains more signal", fHigh > fLow,
    `f=0.85: ${fLow.toFixed(3)}  f=0.98: ${fHigh.toFixed(3)}`);

  // input gate 0 -> signal never written -> zero contribution
  const neverWritten = rnn.lstmContribution(seq, 0.99, 0);
  check("input gate 0 -> contribution exactly 0", neverWritten.every((v) => v === 0));
}

console.log(fail ? `\n${fail} FAILURES` : "\nALL CHECKS OK");
process.exit(fail ? 1 : 0);
