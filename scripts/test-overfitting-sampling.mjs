// Logic checks for the Overfitting and Sampling lab engines.
// Run: node scripts/test-overfitting-sampling.mjs
// (compiles src/lib/labs/{overfitting,sampling}.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/labs/overfitting.ts src/lib/labs/sampling.ts " +
    "--module commonjs --target es2020 --outDir /tmp/ai-teacher-labs-test",
  { stdio: "inherit" },
);
const require = createRequire(import.meta.url);
const O = require("/tmp/ai-teacher-labs-test/labs/overfitting.js");
const S = require("/tmp/ai-teacher-labs-test/labs/sampling.js");
const { mulberry32 } = require("/tmp/ai-teacher-labs-test/sim.js");
let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};
const approx = (a, b, tol) => Math.abs(a - b) <= tol;

/* ---------------- overfitting engine ---------------- */
{
  // Chebyshev basis: T_j(cos θ) = cos(jθ)
  const theta = 0.7, x = Math.cos(theta);
  const T = O.chebyshevBasis(x, 8);
  check("Chebyshev T_j(cos θ) = cos(jθ)",
    T.every((v, j) => approx(v, Math.cos(j * theta), 1e-12)));
}
{
  // polyfit recovers known coefficients from noiseless data
  const truth = [0.5, -1.2, 0.3, 0, 0.25, -0.1];
  const pts = Array.from({ length: 60 }, (_, i) => {
    const x = -1 + (2 * i) / 59;
    const y = O.chebyshevBasis(x, truth.length)
      .reduce((s, b, j) => s + b * truth[j], 0);
    return { x, y };
  });
  const w = O.fitPolynomial(pts, 5, 0);
  check("polyfit recovers coefficients (λ=0)",
    w.every((v, j) => approx(v, truth[j], 1e-8)),
    `max err=${Math.max(...w.map((v, j) => Math.abs(v - truth[j]))).toExponential(2)}`);
  check("predictPolynomial reproduces the curve",
    approx(O.predictPolynomial(w, 0.37),
      O.chebyshevBasis(0.37, truth.length)
        .reduce((s, b, j) => s + b * truth[j], 0), 1e-8));
  // ridge shrinks coefficients toward zero
  const wRidge = O.fitPolynomial(pts, 5, 0.5);
  const norm = (v) => Math.sqrt(v.reduce((s, c) => s + c * c, 0));
  check("ridge λ>0 shrinks ‖w‖", norm(wRidge) < norm(w),
    `‖w‖ ${norm(w).toFixed(3)} -> ${norm(wRidge).toFixed(3)}`);
}
{
  // the lab's default scenario: degree 12 overfits, degree 7 generalises
  const pool = O.makeRegressionData(80, 0.35, 12345);
  const val = O.makeRegressionData(160, 0.35, 999);
  const train20 = pool.slice(0, 20);
  const over = O.evaluateFit(train20, val, 12, 0);
  const good = O.evaluateFit(train20, val, 7, 0);
  check("degree 12 memorises: train MSE < degree 7 train MSE",
    over.trainMse < good.trainMse,
    `train12=${over.trainMse.toFixed(3)} train7=${good.trainMse.toFixed(3)}`);
  check("degree 12 validation MSE >> degree 7 on noisy data (seeded)",
    over.valMse > 5 * good.valMse,
    `val12=${over.valMse.toFixed(3)} val7=${good.valMse.toFixed(3)}`);
  check("objective step 1 reachable: gap >= 0.40 at degree 12, λ=0, n=20",
    over.gap >= 0.4, `gap=${over.gap.toFixed(3)}`);
  check("objective step 2 reachable: degree 7 val MSE <= 0.25, gap <= 0.15",
    good.valMse <= 0.25 && good.gap <= 0.15,
    `val=${good.valMse.toFixed(3)} gap=${good.gap.toFixed(3)}`);
  const cured = O.evaluateFit(pool.slice(0, 25), val, 12, 0.03);
  check("objective step 2 via λ: degree 12 + λ=0.03, n=25",
    cured.valMse <= 0.25 && cured.gap <= 0.15,
    `val=${cured.valMse.toFixed(3)} gap=${cured.gap.toFixed(3)}`);
  const under = O.evaluateFit(train20, val, 2, 0);
  check("degree 2 underfits: val MSE > 0.5", under.valMse > 0.5,
    `val=${under.valMse.toFixed(3)}`);
  // determinism / nesting of the data generator
  const again = O.makeRegressionData(80, 0.35, 12345);
  check("makeRegressionData is deterministic per seed",
    JSON.stringify(again) === JSON.stringify(pool));
}

/* ---------------- sampling engine ---------------- */
const logits = S.CANDIDATES.map((c) => c.logit);
{
  const cold = S.samplingDistribution(logits, { temperature: 0.3, topK: 8, topP: 1 });
  const mid = S.samplingDistribution(logits, { temperature: 1, topK: 8, topP: 1 });
  const hot = S.samplingDistribution(logits, { temperature: 2, topK: 8, topP: 1 });
  const sum = (p) => p.reduce((a, b) => a + b, 0);
  check("softmax with temperature sums to 1 at T=0.3/1/2",
    [cold, mid, hot].every((d) => approx(sum(d.probs), 1, 1e-12)));
  check("higher temperature flattens: P(mat) falls, entropy rises",
    cold.probs[0] > mid.probs[0] && mid.probs[0] > hot.probs[0] &&
    S.entropyBits(cold.probs) < S.entropyBits(mid.probs) &&
    S.entropyBits(mid.probs) < S.entropyBits(hot.probs),
    `P(mat) ${cold.probs[0].toFixed(3)}>${mid.probs[0].toFixed(3)}>${hot.probs[0].toFixed(3)}`);
  check("entropy of uniform over 8 tokens = 3 bits, degenerate = 0",
    approx(S.entropyBits(new Array(8).fill(1 / 8)), 3, 1e-12) &&
    S.entropyBits([1, 0, 0]) === 0);
}
{
  // top-p truncation: T=1, p=0.95 keeps the 5 tokens reaching 95% mass
  const d = S.samplingDistribution(logits, { temperature: 1, topK: 8, topP: 0.95 });
  const keptIdx = d.kept.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
  check("top-p=0.95 at T=1 keeps exactly the top 5 tokens",
    JSON.stringify(keptIdx) === JSON.stringify([0, 1, 2, 3, 4]),
    `kept=${keptIdx.join(",")}`);
  check("top-p cut tokens get probability exactly 0, survivors renormalise",
    d.probs[5] === 0 && d.probs[6] === 0 && d.probs[7] === 0 &&
    approx(d.probs.reduce((a, b) => a + b, 0), 1, 1e-12));
  const rawKeptMass = keptIdx.reduce((s, i) => s + d.rawProbs[i], 0);
  check("kept set is the smallest reaching cumulative p",
    rawKeptMass >= 0.95 && rawKeptMass - d.rawProbs[4] < 0.95,
    `kept mass=${rawKeptMass.toFixed(3)}`);
  // top-k, and top-k ∩ top-p
  const k3 = S.samplingDistribution(logits, { temperature: 1, topK: 3, topP: 1 });
  check("top-k=3 keeps exactly 3 tokens",
    k3.kept.filter(Boolean).length === 3 && k3.probs[3] === 0);
  const both = S.samplingDistribution(logits, { temperature: 1, topK: 3, topP: 0.99 });
  check("top-k and top-p intersect (stricter wins)",
    both.kept.filter(Boolean).length === 3);
  // the lab objective configuration is inside all target bands
  const junk = d.probs[6] + d.probs[7];
  check("objective config T=1/top-p=0.95 in target bands",
    S.entropyBits(d.probs) >= 1.7 && S.entropyBits(d.probs) <= 2.2 &&
    d.probs[0] >= 0.35 && d.probs[0] <= 0.5 && junk <= 0.02,
    `H=${S.entropyBits(d.probs).toFixed(2)} P(mat)=${d.probs[0].toFixed(3)} junk=${junk.toFixed(3)}`);
}
{
  // empirical frequencies track theory on many seeded samples
  const d = S.samplingDistribution(logits, { temperature: 1.15, topK: 5, topP: 1 });
  const counts = S.sampleCounts(d.probs, 20000, mulberry32(2026));
  const emp = counts.map((c) => c / 20000);
  check("empirical frequencies within 0.02 of theory (20k seeded samples)",
    emp.every((f, i) => approx(f, d.probs[i], 0.02)),
    `max dev=${Math.max(...emp.map((f, i) => Math.abs(f - d.probs[i]))).toFixed(4)}`);
  check("cut tokens are never sampled",
    counts.slice(5).every((c) => c === 0));
  check("empirical entropy close to theoretical",
    approx(S.empiricalEntropyBits(counts), S.entropyBits(d.probs), 0.05),
    `emp=${S.empiricalEntropyBits(counts).toFixed(3)} theo=${S.entropyBits(d.probs).toFixed(3)}`);
  // the lab's 1,000-sample verification passes for the objective config
  const target = S.samplingDistribution(logits, { temperature: 1, topK: 8, topP: 0.95 });
  const c1000 = S.sampleCounts(target.probs, 1000, mulberry32(4242));
  check("1,000-sample verification: empirical P(mat) within 0.06",
    approx(c1000[0] / 1000, target.probs[0], 0.06),
    `emp=${(c1000[0] / 1000).toFixed(3)} theo=${target.probs[0].toFixed(3)}`);
}
{
  // Markov generator: greedy decoding loops "the cat sat on the ..."
  const greedy = { temperature: 0.1, topK: 1, topP: 1 };
  const seq = [0];
  const rnd = mulberry32(777);
  for (let i = 0; i < 11; i++)
    seq.push(S.nextMarkovToken(seq[seq.length - 1], greedy, rnd));
  const words = seq.map((i) => S.MARKOV_VOCAB[i]).join(" ");
  check("greedy Markov generation repeats the loop",
    words === "the cat sat on the cat sat on the cat sat on", words);
  const stats = S.sequenceStats(seq);
  check("sequenceStats counts distinct/repeats",
    stats.length === 12 && stats.distinct === 4 && stats.maxRepeat === 3,
    JSON.stringify(stats));
}

console.log(fail ? `\n${fail} FAILURES` : "\nALL CHECKS OK");
process.exit(fail ? 1 : 0);
