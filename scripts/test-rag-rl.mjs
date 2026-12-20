// Logic checks for the RAG and RL lab engines. Run: node scripts/test-rag-rl.mjs
// (compiles src/lib/labs/rag.ts + rl.ts to a temp dir first)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { rmSync } from "node:fs";
rmSync("/tmp/ai-teacher-rag-rl-test", { recursive: true, force: true });
execSync(
  "npx tsc src/lib/labs/rag.ts src/lib/labs/rl.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-rag-rl-test",
  { stdio: "inherit" },
);
const require = createRequire(import.meta.url);
const rag = require("/tmp/ai-teacher-rag-rl-test/labs/rag.js");
const rl = require("/tmp/ai-teacher-rag-rl-test/labs/rl.js");
let fail = 0;
const check = (name, cond, extra = "") => { console.log(cond ? "OK " : "FAIL", name, extra); if (!cond) fail++; };

/* ---------------- RAG: chunking ---------------- */
{
  const words25 = Array.from({ length: 25 }, (_, i) => `w${i}`).join(" ");
  const docs = [{ id: "d", title: "D", text: words25 }];
  const noOverlap = rag.chunkCorpus(docs, 10, 0);
  check("chunking 25 words / size 10 / overlap 0 -> 3 chunks",
    noOverlap.length === 3 && noOverlap.map((c) => c.words.length).join(",") === "10,10,5",
    `sizes=${noOverlap.map((c) => c.words.length).join(",")}`);
  const overlapped = rag.chunkCorpus(docs, 10, 5);
  check("chunking 25 words / size 10 / overlap 5 -> 4 chunks, stride 5",
    overlapped.length === 4 && overlapped.map((c) => c.startWord).join(",") === "0,5,10,15",
    `starts=${overlapped.map((c) => c.startWord).join(",")}`);
  check("overlap words really repeat across the boundary",
    overlapped[0].words.slice(5).join(" ") === overlapped[1].words.slice(0, 5).join(" "));
  const clamped = rag.chunkCorpus(docs, 10, 99);
  check("overlap >= chunk size is clamped (stride >= 1)", clamped.length === 16,
    `chunks=${clamped.length}`);
  check("chunk ids are 1-based and sequential",
    overlapped.every((c, i) => c.id === i + 1));
  check("tokenize keeps times as one token",
    JSON.stringify(rag.tokenize("Opens at 8:30!")) === JSON.stringify(["opens", "at", "8:30"]));
}

/* ---------------- RAG: TF-IDF retrieval + objective ---------------- */
{
  // A known-good configuration per language (found by scanning the space):
  const solution = { en: [20, 6, 3], it: [24, 6, 3], de: [18, 6, 3] };
  for (const lang of ["en", "it", "de"]) {
    const [chunkSize, overlap, k] = solution[lang];
    const r = rag.evaluateConfig(rag.RAG_CORPUS[lang], lang, { chunkSize, overlap, k, budget: 80 });
    check(`RAG ${lang} solution config ${chunkSize}/${overlap}/${k} passes (all correct, <=80 tokens)`,
      r.pass, r.results.map((x) => `${x.question.id}:${x.correct ? "OK" : "X"}(${x.contextTokens}t)`).join(" "));
    // Retrieval puts the right document first for the single-fact questions.
    const expectedTopDoc = ["library", "museum", "pool"];
    const topDocsOk = r.results.slice(0, 3).every((x, i) => x.ranked[0].chunk.docId === expectedTopDoc[i]);
    check(`RAG ${lang} TF-IDF top-1 chunk is the right document`, topDocsOk,
      r.results.slice(0, 3).map((x) => `${x.ranked[0].chunk.docId}@${x.ranked[0].score.toFixed(2)}`).join(" "));
    // The grounding chunk out-scores every chunk of a wrong document.
    const q1 = r.results[0];
    const goldScore = Math.max(...q1.ranked.filter((x) => x.chunk.docId === "library").map((x) => x.score));
    const wrongScore = Math.max(...q1.ranked.filter((x) => x.chunk.docId !== "library").map((x) => x.score));
    check(`RAG ${lang} gold chunk cosine > best wrong-document cosine`, goldScore > wrongScore,
      `gold=${goldScore.toFixed(3)} wrong=${wrongScore.toFixed(3)}`);
    // Multi-fact question: both documents must be inside the top-k context.
    const combinedDocs = new Set(r.results[3].context.map((x) => x.chunk.docId));
    check(`RAG ${lang} combined question context contains library + museum`,
      combinedDocs.has("library") && combinedDocs.has("museum") && r.results[3].total === 27,
      `docs=${[...combinedDocs].join(",")} total=${r.results[3].total}`);
  }
  // Exact-text query retrieves its own chunk with cosine ~1.
  const chunks = rag.chunkCorpus(rag.RAG_CORPUS.en.docs, 20, 5);
  const index = rag.buildIndex(chunks, "en");
  const self = rag.retrieve(chunks, index, chunks[3].text, "en");
  check("RAG query = chunk text -> that chunk first, cosine ~1",
    self[0].chunk.id === chunks[3].id && self[0].score > 0.99, `cos=${self[0].score.toFixed(3)}`);
}

/* ---------------- RAG: hallucination failure modes ---------------- */
{
  for (const lang of ["en", "it", "de"]) {
    const d = rag.evaluateConfig(rag.RAG_CORPUS[lang], lang,
      { chunkSize: 12, overlap: 0, k: 4, budget: 80 });
    const lifted = d.results.flatMap((x) => x.facts)
      .filter((f) => !f.grounded && f.wrongValueChunkId !== null);
    check(`RAG ${lang} default config (12/0/4) hallucinates with a lifted wrong value`,
      !d.pass && lifted.length >= 1,
      lifted.map((f) => `${f.valueUsed}<-C${f.wrongValueChunkId}`).join(" "));
  }
  const k1 = rag.evaluateConfig(rag.RAG_CORPUS.en, "en",
    { chunkSize: 20, overlap: 5, k: 1, budget: 80 });
  check("RAG k=1 can never answer the two-document question", !k1.results[3].correct);
  const fat = rag.evaluateConfig(rag.RAG_CORPUS.en, "en",
    { chunkSize: 40, overlap: 0, k: 3, budget: 80 });
  check("RAG huge chunks blow the token budget",
    fat.results.every((x) => x.contextTokens > 80) && !fat.pass,
    fat.results.map((x) => x.contextTokens).join(","));
}

/* ---------------- RL: environment + update math ---------------- */
{
  const spec = rl.DEFAULT_GRID;
  const bump = rl.envStep(spec, 0, 0, rl.DEFAULT_REWARDS); // up, off the board
  check("RL walking off the board stays in place, step reward",
    bump.next === 0 && bump.bumpedWall && bump.reward === rl.DEFAULT_REWARDS.step && !bump.done);
  const wall = rl.envStep(spec, 2, 1, rl.DEFAULT_REWARDS); // (0,2) -> right into wall (0,3)
  check("RL walking into a wall stays in place", wall.next === 2 && wall.bumpedWall);
  const goal = rl.envStep(spec, 4, 1, rl.DEFAULT_REWARDS); // (0,4) -> goal (0,5)
  check("RL reaching the goal ends the episode with the goal reward",
    goal.next === spec.goal && goal.done && goal.reachedGoal && goal.reward === 10);
  const trap = rl.envStep(spec, 10, 1, rl.DEFAULT_REWARDS); // (1,4) -> trap (1,5)
  check("RL falling into a trap ends the episode with the penalty",
    trap.next === 11 && trap.done && trap.hitTrap && trap.reward === -10);

  const q = rl.createQ(spec);
  q[7] = [2, 0, -1, 0.5];
  const td = rl.qUpdate(q, 0, 1, 10, 7, false, 0.5, 0.9);
  check("RL Q-update: Q += alpha*(r + gamma*maxQ' - Q)",
    Math.abs(q[0][1] - 0.5 * (10 + 0.9 * 2)) < 1e-9 && Math.abs(td - 11.8) < 1e-9,
    `Q=${q[0][1]}`);
  const q2 = rl.createQ(spec);
  q2[7] = [99, 99, 99, 99];
  rl.qUpdate(q2, 0, 1, 10, 7, true, 0.5, 0.9);
  check("RL terminal update bootstraps from 0", q2[0][1] === 5, `Q=${q2[0][1]}`);
}

/* ---------------- RL: epsilon-greedy ---------------- */
{
  const { mulberry32 } = require("/tmp/ai-teacher-rag-rl-test/sim.js");
  const q = rl.createQ(rl.DEFAULT_GRID);
  q[0] = [0.1, 5, 0.2, -1]; // best action = 1 (right)
  const rnd = mulberry32(1);
  let greedyOk = true;
  for (let i = 0; i < 200; i++) {
    const c = rl.chooseAction(q, 0, 0, rnd);
    if (c.action !== 1 || c.explored) greedyOk = false;
  }
  check("RL epsilon=0 always follows the greedy policy", greedyOk);
  let exploredOk = true;
  for (let i = 0; i < 200; i++) {
    if (!rl.chooseAction(q, 0, 1, rnd).explored) exploredOk = false;
  }
  check("RL epsilon=1 always explores", exploredOk);
  const untrained = rl.greedyPath(rl.DEFAULT_GRID, rl.createQ(rl.DEFAULT_GRID), 30);
  check("RL untrained greedy policy does not reach the goal", !untrained.reached);
}

/* ---------------- RL: convergence ---------------- */
{
  // Simple open 4x4 grid: Q-learning must find the exact shortest path.
  const simple = { rows: 4, cols: 4, walls: [], traps: [], goal: 3, starts: [12] };
  const q = rl.createQ(simple);
  rl.trainEpisodes(simple, q,
    { alpha: 0.5, gamma: 0.95, epsilon: 0.25, rewards: rl.DEFAULT_REWARDS }, 500, 42);
  const path = rl.greedyPath(simple, q, 12);
  check("RL Q-learning converges to the optimal path on a simple grid",
    path.reached && path.steps === rl.optimalSteps(simple, 12),
    `steps=${path.steps} optimal=${rl.optimalSteps(simple, 12)}`);

  // The lab's default grid: BFS optima and full policy convergence.
  const spec = rl.DEFAULT_GRID;
  const optima = spec.starts.map((s) => rl.optimalSteps(spec, s));
  check("RL default grid BFS optima are 10/9/7/8",
    JSON.stringify(optima) === JSON.stringify([10, 9, 7, 8]), optima.join("/"));
  const qd = rl.createQ(spec);
  const episodes = rl.trainEpisodes(spec, qd,
    { alpha: 0.5, gamma: 0.95, epsilon: 0.25, rewards: rl.DEFAULT_REWARDS }, 300, 42);
  const ev = rl.evaluatePolicy(spec, qd, 2);
  check("RL default grid: greedy policy passes from every start after 300 episodes",
    ev.pass, `steps=${ev.perStart.map((p) => p.greedy.steps).join("/")}`);
  check("RL default grid: greedy routes are exactly optimal",
    ev.perStart.every((p) => p.greedy.steps === p.optimal),
    `steps=${ev.perStart.map((p) => p.greedy.steps).join("/")}`);
  const avg = (xs) => xs.reduce((s, v) => s + v, 0) / xs.length;
  check("RL episode reward improves with training",
    avg(episodes.slice(-50).map((e) => e.totalReward)) >
    avg(episodes.slice(0, 50).map((e) => e.totalReward)),
    `first50=${avg(episodes.slice(0, 50).map((e) => e.totalReward)).toFixed(2)} last50=${avg(episodes.slice(-50).map((e) => e.totalReward)).toFixed(2)}`);

  // Determinism under a fixed seed.
  const qa = rl.createQ(spec), qb = rl.createQ(spec);
  const params = { alpha: 0.5, gamma: 0.95, epsilon: 0.25, rewards: rl.DEFAULT_REWARDS };
  const ra = rl.trainEpisodes(spec, qa, params, 50, 7).map((e) => e.totalReward);
  const rb = rl.trainEpisodes(spec, qb, params, 50, 7).map((e) => e.totalReward);
  check("RL training is deterministic for a fixed seed",
    JSON.stringify(ra) === JSON.stringify(rb));
}

console.log(fail ? `\n${fail} FAILURES` : "\nALL RAG+RL CHECKS OK");
process.exit(fail ? 1 : 0);
