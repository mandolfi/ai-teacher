// Logic checks for the in-lesson mini-simulations (src/data/mini-sims.ts).
// Run: node scripts/test-mini-sims.mjs
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/data/mini-sims.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-minisims",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const { MINI_SIMS, MINI_SIMS_BY_KEY, computeSim, regimeIndex } =
  req("/tmp/ai-teacher-minisims/mini-sims.js");

let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};

const EXPECTED_KEYS = [
  ...Array.from({ length: 10 }, (_, i) => `adv-${i}`),
  ...Array.from({ length: 5 }, (_, i) => `base-${i}`),
];
const LANGS = ["en", "it", "de"];
const isL3 = (v) =>
  v && LANGS.every((l) => typeof v[l] === "string" && v[l].trim().length > 0);

// --- presenza e chiavi ---
check("15 mini-sims present", MINI_SIMS.length === 15, `got ${MINI_SIMS.length}`);
check(
  "chapter keys are adv-0..9 + base-0..4",
  JSON.stringify(MINI_SIMS.map((s) => s.chapterKey).sort()) ===
    JSON.stringify([...EXPECTED_KEYS].sort()),
  MINI_SIMS.map((s) => s.chapterKey).join(","),
);
check(
  "ids unique",
  new Set(MINI_SIMS.map((s) => s.id)).size === MINI_SIMS.length,
);
check(
  "MINI_SIMS_BY_KEY covers every key",
  EXPECTED_KEYS.every((k) => MINI_SIMS_BY_KEY[k]?.chapterKey === k),
);

for (const sim of MINI_SIMS) {
  const tag = sim.chapterKey;

  // --- testi completi in 3 lingue ---
  check(`${tag} title/intro/resultLabel in 3 languages`,
    isL3(sim.title) && isL3(sim.intro) && isL3(sim.resultLabel));
  check(`${tag} intro declares simplified model`,
    /simplified model/i.test(sim.intro.en) &&
    /modello semplificato/i.test(sim.intro.it) &&
    /vereinfachtes modell/i.test(sim.intro.de));
  check(`${tag} param label in 3 languages`, isL3(sim.param.label));
  if (sim.secondParam) {
    check(`${tag} second param label in 3 languages`, isL3(sim.secondParam.label));
  }
  if (sim.secondaryLabel) {
    check(`${tag} secondary label in 3 languages`, isL3(sim.secondaryLabel));
  }
  check(`${tag} icon present`, typeof sim.icon === "string" && sim.icon.length > 0);

  // --- parametri validi ---
  for (const [name, p] of [["param", sim.param], ["secondParam", sim.secondParam]]) {
    if (!p) continue;
    check(`${tag} ${name} min < initial < max, step > 0`,
      p.min < p.initial && p.initial < p.max && p.step > 0,
      `${p.min} < ${p.initial} < ${p.max}, step ${p.step}`);
  }

  // --- regimi: 3, ordinati, testi completi, tutti raggiungibili ---
  check(`${tag} exactly 3 regimes`, sim.regimes.length === 3);
  check(`${tag} regime thresholds ordered, last = 1`,
    sim.regimes[0].upTo > 0 &&
    sim.regimes[0].upTo < sim.regimes[1].upTo &&
    sim.regimes[1].upTo < sim.regimes[2].upTo &&
    sim.regimes[2].upTo === 1);
  check(`${tag} regime notes in 3 languages`,
    sim.regimes.every((r) => isL3(r.note)));
  check(`${tag} regimes reachable at min/mid/max`,
    regimeIndex(sim, sim.param.min) === 0 &&
    regimeIndex(sim, (sim.param.min + sim.param.max) / 2) >= 0 &&
    regimeIndex(sim, sim.param.max) === 2);

  // --- computeSim: deterministica, finita su tutto il range, non costante ---
  const second = sim.secondParam?.initial ?? 0;
  const N = 40;
  const primaries = [];
  let allFinite = true;
  let deterministic = true;
  for (let i = 0; i <= N; i++) {
    const x = sim.param.min + ((sim.param.max - sim.param.min) * i) / N;
    const a = computeSim(sim.engine, [x, second], sim.coeffs);
    const b = computeSim(sim.engine, [x, second], sim.coeffs);
    if (a.primary !== b.primary || a.secondary !== b.secondary) deterministic = false;
    if (!Number.isFinite(a.primary)) allFinite = false;
    if (a.secondary !== undefined && !Number.isFinite(a.secondary)) allFinite = false;
    primaries.push(a.primary);
  }
  // anche agli estremi del secondo parametro, se presente
  if (sim.secondParam) {
    for (const y of [sim.secondParam.min, sim.secondParam.max]) {
      for (const x of [sim.param.min, sim.param.initial, sim.param.max]) {
        const r = computeSim(sim.engine, [x, y], sim.coeffs);
        if (!Number.isFinite(r.primary) ||
            (r.secondary !== undefined && !Number.isFinite(r.secondary))) {
          allFinite = false;
        }
      }
    }
  }
  check(`${tag} computeSim deterministic`, deterministic);
  check(`${tag} computeSim finite across full range`, allFinite);
  const spread = Math.max(...primaries) - Math.min(...primaries);
  check(`${tag} result not constant across range`, spread > 1e-6,
    `min ${Math.min(...primaries).toFixed(2)} max ${Math.max(...primaries).toFixed(2)}`);

  // il risultato iniziale è finito e plausibile (non NaN, non assurdo)
  const initial = computeSim(sim.engine, [sim.param.initial, second], sim.coeffs);
  check(`${tag} initial result finite`, Number.isFinite(initial.primary),
    `primary=${initial.primary.toFixed(2)}${sim.resultUnit ?? ""}` +
    (initial.secondary !== undefined
      ? ` secondary=${initial.secondary.toFixed(2)}${sim.secondaryUnit ?? ""}` : ""));
}

// --- comportamento didattico atteso su alcuni motori chiave ---
{
  const by = MINI_SIMS_BY_KEY;
  const at = (key, x, y) => {
    const s = by[key];
    return computeSim(s.engine, [x, y ?? s.secondParam?.initial ?? 0], s.coeffs);
  };
  // rumore etichette: accuratezza cala
  check("adv-0 accuracy falls with label noise",
    at("adv-0", 0).primary > at("adv-0", 25).primary &&
    at("adv-0", 25).primary > at("adv-0", 50).primary);
  // più dati: errore cala con rendimenti decrescenti
  check("adv-1 error falls, doubling gain shrinks",
    at("adv-1", 0.5).primary > at("adv-1", 5).primary &&
    at("adv-1", 0.5).secondary > at("adv-1", 5).secondary);
  // KNN: ottimo interno
  check("adv-2 KNN accuracy has an interior optimum",
    at("adv-2", 9).primary > at("adv-2", 1).primary &&
    at("adv-2", 9).primary > at("adv-2", 51).primary);
  // learning rate: lento -> veloce -> divergenza (cap)
  check("adv-3 learning rate: slow, fast, then diverges",
    at("adv-3", 0.01).primary > at("adv-3", 0.15).primary &&
    at("adv-3", 0.5).primary >= at("adv-3", 0.01).primary);
  // temperatura: entropia sale, top-token scende
  check("adv-5 entropy rises and top-token falls with temperature",
    at("adv-5", 0).primary < at("adv-5", 1).primary &&
    at("adv-5", 0).secondary > at("adv-5", 1).secondary &&
    at("adv-5", 0).secondary === 100);
  // agenti: successo satura, costo lineare
  check("adv-6 agent success saturates, cost grows",
    at("adv-6", 40).primary - at("adv-6", 20).primary <
      at("adv-6", 20).primary - at("adv-6", 2).primary &&
    at("adv-6", 40).secondary > at("adv-6", 10).secondary);
  // RAG: ottimo interno del chunk, top-k aiuta ma costa contesto
  check("adv-7 RAG chunk optimum + top-k tradeoff",
    at("adv-7", 500, 4).primary > at("adv-7", 100, 4).primary &&
    at("adv-7", 500, 4).primary > at("adv-7", 2000, 4).primary &&
    at("adv-7", 500, 10).primary > at("adv-7", 500, 1).primary &&
    at("adv-7", 500, 10).secondary > at("adv-7", 500, 1).secondary);
  // detection: precision sale, recall scende con la soglia
  check("adv-8 precision up / recall down with threshold",
    at("adv-8", 0.9).primary > at("adv-8", 0.1).primary &&
    at("adv-8", 0.9).secondary < at("adv-8", 0.1).secondary);
  // moderazione: i due errori si scambiano
  check("adv-9 moderation errors trade off",
    at("adv-9", 0.1).primary > at("adv-9", 0.9).primary &&
    at("adv-9", 0.1).secondary < at("adv-9", 0.9).secondary);
  // base: overfitting dopo troppi giri
  check("base-1 errors fall then rise (overfitting)",
    at("base-1", 1).primary > at("base-1", 20).primary &&
    at("base-1", 50).primary > at("base-1", 20).primary);
  // base prompt: dettagli aiutano
  check("base-4 prompt details improve quality",
    at("base-4", 0).primary < at("base-4", 5).primary);

  // motore sconosciuto: errore esplicito, non NaN silenzioso
  let threw = false;
  try { computeSim("nope", [1], {}); } catch { threw = true; }
  check("computeSim throws on unknown engine", threw);
}

console.log(fail === 0 ? "ALL MINI-SIM CHECKS OK" : `${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
