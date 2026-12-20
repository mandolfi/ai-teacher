// Logic checks for the Tokenizer & Embeddings and Diffusion lab engines.
// Run: node scripts/test-tokenizer-diffusion.mjs
// (compiles src/lib/labs/*.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/labs/tokenizer.ts src/lib/labs/diffusion.ts" +
    " --module commonjs --target es2020 --skipLibCheck" +
    " --outDir /tmp/ai-teacher-labtest",
  { stdio: "inherit" },
);
const require = createRequire(import.meta.url);
const T = require("/tmp/ai-teacher-labtest/lib/labs/tokenizer.js");
const D = require("/tmp/ai-teacher-labtest/lib/labs/diffusion.js");
const sim = require("/tmp/ai-teacher-labtest/lib/sim.js");
let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};
const displays = (s) => T.tokenize(s).map((t) => t.display);

/* ---------- tokenizer: determinism + round-trip ---------- */
{
  const a = T.tokenize("The cat sleeps on the mat");
  const b = T.tokenize("The cat sleeps on the mat");
  check("tokenize deterministic", JSON.stringify(a) === JSON.stringify(b));
  const samples = [
    ...T.SENTENCE_SETS.flatMap((s) => [s.en, s.it, s.de]),
    ...T.FORMULATIONS,
    "Hello,  WORLD! 42 €",
    "ciao 🚀 mondo",
    "  Mehr   Leerzeichen\tund\nZeilen  ",
    "",
  ];
  check(
    "round-trip join(tokens) = normalised text",
    samples.every((s) => T.detokenize(T.tokenize(s)) === T.normalizeText(s)),
  );
  check("normalisation lower-cases + collapses space",
    T.normalizeText("  The   CAT ") === "the cat");
}

/* ---------- tokenizer: known counts + language cost ---------- */
{
  const counts = T.SENTENCE_SETS.map((s) => [s.en, s.it, s.de].map(T.countTokens));
  check("cat sentence counts EN6 IT12 DE12",
    JSON.stringify(counts[0]) === "[6,12,12]", counts[0].join("/"));
  check("tokenization sentence counts EN7 IT8 DE7",
    JSON.stringify(counts[1]) === "[7,8,7]", counts[1].join("/"));
  check("English never dearest, cheapest overall (vocab bias)",
    counts.every(([en, it, de]) => en <= it && en <= de) &&
    counts.reduce((a, c) => a + c[0], 0) < counts.reduce((a, c) => a + c[1], 0) &&
    counts.reduce((a, c) => a + c[0], 0) < counts.reduce((a, c) => a + c[2], 0),
    counts.map((c) => c.join("/")).join(" "));
  // splits/IDs coherent with explainer-data.ts TOK examples
  check("EN explainer split",
    displays("tokenization is unbelievable!").join("|") ===
      "token|ization|␣is|␣un|believ|able|!");
  const ids = Object.fromEntries(T.tokenize("tokenization is unbelievable!")
    .map((t) => [t.display, t.id]));
  check("explainer IDs kept (token/ization/believ/able/!)",
    ids.token === 3621 && ids.ization === 2087 && ids.believ === 11984 &&
    ids.able === 429 && ids["!"] === 13);
  check("IT explainer pieces (izzazione/cred/ibile)",
    ["izzazione", "cred", "ibile"].every((p) =>
      displays("la tokenizzazione è incredibile!").includes(p)));
  check("DE explainer pieces (isierung/glaub/lich)",
    ["isierung", "glaub", "lich"].every((p) =>
      displays("tokenisierung ist unglaublich!").includes(p)));
}

/* ---------- tokenizer: budget challenge ---------- */
{
  const checks = T.FORMULATIONS.map((f) => T.checkFormulation(f));
  check("formulation token counts 13/6/2/4/4",
    JSON.stringify(checks.map((c) => c.tokens)) === "[13,6,2,4,4]",
    checks.map((c) => c.tokens).join("/"));
  check("exactly one formulation passes budget+meaning",
    checks.filter((c) => c.ok).length === 1 && checks[4].ok);
  check("terse option loses 'tomorrow'",
    checks[2].withinBudget && checks[2].missing.includes("tomorrow"));
  check("pronoun option loses 'report'",
    checks[3].withinBudget && checks[3].missing.includes("report"));
  check("polite options over budget",
    !checks[0].withinBudget && !checks[1].withinBudget);
}

/* ---------- embeddings: cosines, neighbours, analogy ---------- */
{
  const cat = T.embWord("cat").vec, car = T.embWord("car").vec;
  check("cosine(self) = 1", Math.abs(T.cosine(cat, cat) - 1) < 1e-9);
  check("cosine(cat, car) ≈ 0", Math.abs(T.cosine(cat, car)) < 0.05,
    T.cosine(cat, car).toFixed(3));
  const nearCat = T.neighbours("cat");
  check("nearest neighbour of cat is dog (cos > 0.97)",
    nearCat[0].key === "dog" && nearCat[0].cos > 0.97,
    `${nearCat[0].key} ${nearCat[0].cos.toFixed(3)}`);
  check("neighbours sorted by cosine",
    nearCat.every((n, i) => i === 0 || nearCat[i - 1].cos >= n.cos));
  const ana = T.analogy("king", "man", "woman");
  check("analogy king-man+woman → queen first",
    ana.ranking[0].key === "queen" && ana.ranking[0].cos > 0.85,
    ana.ranking.slice(0, 3).map((r) => `${r.key} ${r.cos.toFixed(3)}`).join(", "));
  check("analogy runner-up is princess",
    ana.ranking[1].key === "princess");
}

/* ---------- diffusion: forward process extremes ---------- */
{
  const heart = D.targetGrid("heart");
  check("alphaBar(0)=1, alphaBar(1)=0",
    D.alphaBar(0) === 1 && Math.abs(D.alphaBar(1)) < 1e-12);
  check("alphaBar decreasing",
    [0, 0.25, 0.5, 0.75, 1].every((t, i, arr) =>
      i === 0 || D.alphaBar(arr[i - 1]) > D.alphaBar(t)));
  check("forward t=0 is x0",
    JSON.stringify(D.forwardGrid(heart, 7, 0)) === JSON.stringify(heart));
  check("forward t=1 is pure noise",
    D.mse(D.forwardGrid(heart, 7, 1), sim.noiseGrid(D.GRID, 7)) < 1e-12);
  const mid = D.mse(D.forwardGrid(heart, 7, 0.5), heart);
  const late = D.mse(D.forwardGrid(heart, 7, 0.95), heart);
  check("forward MSE grows with t", late > mid, `${mid.toFixed(3)} -> ${late.toFixed(3)}`);
}

/* ---------- diffusion: reverse process ---------- */
{
  const heart = D.targetGrid("heart");
  const run = (steps, guidance, seed = 7, template = heart) =>
    D.reverseDiffusion({ template, seed, steps, guidance });
  check("reverse frames/ts shape",
    run(10, 1.2).frames.length === 11 &&
    run(10, 1.2).ts[0] === 1 && run(10, 1.2).ts[10] === 0);
  check("reverse deterministic per seed",
    JSON.stringify(run(12, 1.2, 3).final) === JSON.stringify(run(12, 1.2, 3).final));
  const mse4 = D.mse(run(4, 1.2).final, heart);
  const mse20 = D.mse(run(20, 1.2).final, heart);
  check("more steps reduce MSE (4 -> 20 @ w=1.2)", mse20 < mse4,
    `${mse4.toFixed(4)} -> ${mse20.toFixed(4)}`);
  const mseW0 = D.mse(run(20, 0).final, heart);
  check("no guidance: shape does not form", mseW0 > 0.5 && mseW0 > mse20,
    `w0=${mseW0.toFixed(3)} w1.2=${mse20.toFixed(3)}`);
  const satHigh = D.saturation(run(20, 3).final);
  const divMid = D.diversity(heart, 20, 1.2);
  const divHigh = D.diversity(heart, 20, 3);
  check("excess guidance saturates pixels", satHigh > 0.3, pct(satHigh));
  check("excess guidance kills diversity",
    divHigh < D.GOAL.minDiversity && divHigh < divMid,
    `w1.2=${divMid.toFixed(3)} w3=${divHigh.toFixed(3)}`);
  check("different seeds differ at moderate guidance", divMid > 0.05);
  // objective achievable for every target within the step cap
  for (const tg of D.TARGETS) {
    const g = D.targetGrid(tg.id);
    const r = D.reverseDiffusion({ template: g, seed: 7, steps: 16, guidance: 1.4 });
    const m = D.mse(r.final, g);
    const dv = D.diversity(g, 16, 1.4);
    check(`goal achievable: ${tg.id} (16 steps, w=1.4)`,
      m <= D.GOAL.maxMse && dv >= D.GOAL.minDiversity && 16 <= D.GOAL.maxSteps,
      `mse=${m.toFixed(4)} div=${dv.toFixed(3)}`);
  }
  // wrong prompt generates the wrong shape
  const star = D.targetGrid("star");
  const wrong = D.reverseDiffusion({ template: star, seed: 7, steps: 20, guidance: 1.4 });
  check("wrong prompt: far from target, close to prompt",
    D.mse(wrong.final, heart) > 0.5 && D.mse(wrong.final, star) <= D.GOAL.maxMse,
    `vs heart=${D.mse(wrong.final, heart).toFixed(3)} vs star=${D.mse(wrong.final, star).toFixed(3)}`);
}
function pct(v) { return `${Math.round(v * 100)}%`; }

console.log(fail ? `\n${fail} FAILURES` : "\nALL CHECKS OK");
process.exit(fail ? 1 : 0);
