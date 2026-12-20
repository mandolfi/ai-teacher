// Coverage validation for step-by-step scenes: every one of the 100
// concepts must have a scene (8 flagship bespoke in Explainer.tsx +
// data-driven scenes in src/components/scenes/chXX.ts), 4-7 steps,
// captions in EN/IT/DE, valid viz kinds. Run: node scripts/validate-scenes.mjs
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";

const FLAGSHIP = new Set([
  "backpropagation", "gradient-descent", "cnn", "attention-mechanism",
  "transformers", "tokenization", "embeddings", "diffusion-models",
]);
const VIZ_KINDS = new Set([
  "flow", "cycle", "bars", "curve", "scatter", "matrix", "sequence",
  "compare", "tree", "table", "grid", "formula", "timeline", "network",
  "stack", "gauge",
]);

// concept ids from the lesson data files
const conceptIds = [];
for (const f of readdirSync("src/data/concepts").filter((f) => /^ch\d+\.ts$/.test(f)).sort()) {
  const src = readFileSync(`src/data/concepts/${f}`, "utf8");
  for (const m of src.matchAll(/^\s+id: "([^"]+)"/gm)) conceptIds.push(m[1]);
}

execSync(
  "npx tsc src/components/scenes/ch01.ts src/components/scenes/ch02.ts " +
  "src/components/scenes/ch03.ts src/components/scenes/ch04.ts " +
  "src/components/scenes/ch05.ts src/components/scenes/ch06.ts " +
  "src/components/scenes/ch07.ts src/components/scenes/ch08.ts " +
  "src/components/scenes/ch09.ts src/components/scenes/ch10.ts " +
  "--module commonjs --target es2020 --outDir /tmp/ai-teacher-scenes",
  { stdio: "inherit" },
);
const require = createRequire(import.meta.url);
const scenes = {};
const families = {};
for (let ch = 1; ch <= 10; ch++) {
  const mod = require(`/tmp/ai-teacher-scenes/components/scenes/ch${String(ch).padStart(2, "0")}.js`);
  for (const [id, scene] of Object.entries(mod.SCENES)) {
    if (scenes[id]) { console.log("FAIL duplicate scene", id); process.exit(1); }
    scenes[id] = scene;
  }
}

let fail = 0;
const check = (name, cond, extra = "") => {
  if (!cond) { console.log("FAIL", name, extra); fail++; }
};

check("100 concepts", conceptIds.length === 100, `got ${conceptIds.length}`);
for (const id of conceptIds) {
  if (FLAGSHIP.has(id)) continue;
  const scene = scenes[id];
  check(`scene exists: ${id}`, !!scene);
  if (!scene) continue;
  check(`${id} steps 4-7`, scene.steps.length >= 4 && scene.steps.length <= 7,
    `got ${scene.steps.length}`);
  scene.steps.forEach((step, i) => {
    for (const lang of ["en", "it", "de"]) {
      check(`${id} step ${i + 1} caption ${lang}`,
        typeof step.caption?.[lang] === "string" && step.caption[lang].length > 40);
    }
    check(`${id} step ${i + 1} viz kind`, VIZ_KINDS.has(step.viz?.kind), step.viz?.kind);
    families[step.viz.kind] = (families[step.viz.kind] ?? 0) + 1;
  });
}
for (const id of Object.keys(scenes)) {
  check(`no unknown scene id: ${id}`, conceptIds.includes(id));
  check(`flagship not duplicated: ${id}`, !FLAGSHIP.has(id));
}

const covered = conceptIds.filter((id) => FLAGSHIP.has(id) || scenes[id]).length;
console.log(`coverage: ${covered}/100 concepts (${FLAGSHIP.size} flagship + ${Object.keys(scenes).length} data scenes)`);
console.log("viz families:", JSON.stringify(families));
console.log(fail ? `\n${fail} FAILURES` : "\nALL SCENE CHECKS OK");
process.exit(fail ? 1 : 0);
