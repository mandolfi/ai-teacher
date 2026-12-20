// Content quality validation across both paths (120 lessons):
// structure, exactly 3 takeaways/steps, quiz bank (3 questions per
// lesson per language incl. the original), lab hints (27 labs x 3
// levels x 3 languages), glossary/lab link integrity, placeholder or
// TODO leftovers, anomalous lengths, duplicate ids.
// Run: node scripts/validate-content.mjs (also part of npm test)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";

execSync(
  "npx tsc src/data/concepts/index.ts src/data/base.ts src/data/labs.ts " +
    "src/data/glossary.ts src/data/lab-hints.ts " +
    "src/data/quiz-bank/ch01.ts src/data/quiz-bank/ch02.ts " +
    "src/data/quiz-bank/ch03.ts src/data/quiz-bank/ch04.ts " +
    "src/data/quiz-bank/ch05.ts src/data/quiz-bank/ch06.ts " +
    "src/data/quiz-bank/ch07.ts src/data/quiz-bank/ch08.ts " +
    "src/data/quiz-bank/ch09.ts src/data/quiz-bank/ch10.ts " +
    "src/data/quiz-bank/base.ts src/lib/extras.ts src/lib/quiz-rotation.ts " +
    "--module commonjs --target es2020 --moduleResolution node " +
    "--esModuleInterop --skipLibCheck --outDir /tmp/ai-teacher-content",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const { CONCEPTS } = req("/tmp/ai-teacher-content/data/concepts/index.js");
const base = req("/tmp/ai-teacher-content/data/base.js");
const { LABS, CONCEPT_LAB } = req("/tmp/ai-teacher-content/data/labs.js");
const { GLOSSARY } = req("/tmp/ai-teacher-content/data/glossary.js");
const { LAB_HINTS } = req("/tmp/ai-teacher-content/data/lab-hints.js");
const extras = req("/tmp/ai-teacher-content/lib/extras.js");
const rotation = req("/tmp/ai-teacher-content/lib/quiz-rotation.js");

const LANGS = ["en", "it", "de"];
let fail = 0;
const check = (name, cond, extra = "") => {
  if (!cond) { console.log("FAIL", name, extra); fail++; }
};
const badText = (v) =>
  typeof v !== "string" || v.trim().length === 0 ||
  /\b(TODO|FIXME|Lorem ipsum|placeholder)\b/i.test(v);

function checkQuiz(owner, quiz, minQ = 8) {
  check(`${owner} quiz q`, !badText(quiz?.q) && quiz.q.length >= minQ, quiz?.q);
  check(`${owner} quiz options`, Array.isArray(quiz?.options) && quiz.options.length === 3);
  if (Array.isArray(quiz?.options)) {
    check(`${owner} quiz options unique`,
      new Set(quiz.options.map((o) => o.trim().toLowerCase())).size === 3);
    quiz.options.forEach((o, i) =>
      check(`${owner} quiz option ${i}`, !badText(o)));
  }
  check(`${owner} quiz correct`, Number.isInteger(quiz?.correct) &&
    quiz.correct >= 0 && quiz.correct < 3, String(quiz?.correct));
  check(`${owner} quiz explain`, !badText(quiz?.explain) && quiz.explain.length >= 15);
}

function checkLesson(owner, text, ideaMin, ideaMax) {
  check(`${owner} title`, !badText(text?.title));
  check(`${owner} idea length`,
    !badText(text?.idea) && text.idea.length >= ideaMin && text.idea.length <= ideaMax,
    `len=${text?.idea?.length}`);
  check(`${owner} example`, !badText(text?.example) && text.example.length >= 30);
  check(`${owner} steps=3`, Array.isArray(text?.steps) && text.steps.length === 3);
  text?.steps?.forEach((s, i) => check(`${owner} step ${i}`, !badText(s) && s.length >= 15));
  check(`${owner} mistake`, !badText(text?.mistake) && text.mistake.length >= 30);
  check(`${owner} takeaways=3`,
    Array.isArray(text?.takeaways) && text.takeaways.length === 3);
  text?.takeaways?.forEach((s, i) =>
    check(`${owner} takeaway ${i}`, !badText(s) && s.length >= 10));
  checkQuiz(owner, text?.quiz);
}

// ---- Advanced: 100 concepts ----
check("100 concepts", CONCEPTS.length === 100, `got ${CONCEPTS.length}`);
const conceptIds = new Set();
for (const c of CONCEPTS) {
  check(`unique concept id ${c.id}`, !conceptIds.has(c.id));
  conceptIds.add(c.id);
  check(`${c.id} chapter 0..9`, c.chapter >= 0 && c.chapter <= 9);
  for (const lang of LANGS) checkLesson(`adv:${c.id}:${lang}`, c.text[lang], 200, 1600);
}
const perChapter = {};
for (const c of CONCEPTS) perChapter[c.chapter] = (perChapter[c.chapter] ?? 0) + 1;
for (let ch = 0; ch < 10; ch++) check(`chapter ${ch + 1} has 10`, perChapter[ch] === 10);

// ---- Base: 20 lessons ----
check("20 base lessons", base.BASE_LESSONS.length === 20,
  `got ${base.BASE_LESSONS.length}`);
const baseIds = new Set();
for (const l of base.BASE_LESSONS) {
  check(`unique base id ${l.id}`, !baseIds.has(l.id));
  baseIds.add(l.id);
  for (const lang of LANGS) checkLesson(`base:${l.id}:${lang}`, l.text[lang], 80, 700);
}

// ---- Quiz bank: +2 per lesson per language (3 total with original) ----
let extraQuestions = 0;
const banks = {};
for (let ch = 1; ch <= 10; ch++) {
  const name = `ch${String(ch).padStart(2, "0")}`;
  banks[ch - 1] = req(`/tmp/ai-teacher-content/data/quiz-bank/${name}.js`)[
    `QUIZ_CH${String(ch).padStart(2, "0")}`];
}
for (const c of CONCEPTS) {
  const entry = banks[c.chapter]?.[c.id];
  check(`quiz bank entry adv:${c.id}`, Boolean(entry));
  if (!entry) continue;
  for (const lang of LANGS) {
    check(`quiz bank adv:${c.id}:${lang} =2`,
      Array.isArray(entry[lang]) && entry[lang].length === 2);
    entry[lang]?.forEach((quiz, i) => {
      checkQuiz(`adv:${c.id}:${lang}:extra${i}`, quiz);
      extraQuestions++;
      check(`adv:${c.id}:${lang}:extra${i} differs from original`,
        quiz.q.trim().toLowerCase() !== c.text[lang].quiz.q.trim().toLowerCase());
    });
  }
}
for (let ch = 0; ch < 10; ch++) {
  for (const id of Object.keys(banks[ch])) {
    check(`quiz bank no unknown id ${id}`, conceptIds.has(id));
  }
}
const { QUIZ_BASE } = req("/tmp/ai-teacher-content/data/quiz-bank/base.js");
for (const l of base.BASE_LESSONS) {
  const entry = QUIZ_BASE[l.id];
  check(`quiz bank entry base:${l.id}`, Boolean(entry));
  if (!entry) continue;
  for (const lang of LANGS) {
    check(`quiz bank base:${l.id}:${lang} =2`,
      Array.isArray(entry[lang]) && entry[lang].length === 2);
    entry[lang]?.forEach((quiz, i) => {
      checkQuiz(`base:${l.id}:${lang}:extra${i}`, quiz);
      extraQuestions++;
      check(`base:${l.id}:${lang}:extra${i} differs from original`,
        quiz.q.trim().toLowerCase() !== l.text[lang].quiz.q.trim().toLowerCase());
    });
  }
}
for (const id of Object.keys(QUIZ_BASE)) {
  check(`quiz bank base no unknown id ${id}`, baseIds.has(id));
}
console.log(`quiz bank: ${extraQuestions} extra questions ` +
  `(120 lessons x 3 languages x 2 = 720 expected; 1080 total with originals)`);
check("720 extra questions", extraQuestions === 720, `got ${extraQuestions}`);

// ---- Lab hints: 22 advanced + 5 base, 3 levels, 3 languages ----
const labKeys = [
  ...LABS.map((l) => `lab:${l.id}`),
  ...base.BASE_LABS.map((l) => `base-lab:${l.id}`),
];
check("27 labs total", labKeys.length === 27, `got ${labKeys.length}`);
for (const key of labKeys) {
  const entry = LAB_HINTS[key];
  check(`hints exist ${key}`, Boolean(entry));
  if (!entry) continue;
  for (const lang of LANGS) {
    check(`hints ${key}:${lang} =3`,
      Array.isArray(entry[lang]) && entry[lang].length === 3);
    entry[lang]?.forEach((hint, i) =>
      check(`hint ${key}:${lang}:${i}`, !badText(hint) && hint.length >= 30,
        `len=${hint?.length}`));
  }
}
for (const key of Object.keys(LAB_HINTS)) {
  check(`hints no unknown key ${key}`, labKeys.includes(key));
}
console.log(`lab hints: ${Object.keys(LAB_HINTS).length} labs x 3 levels x 3 languages`);

// ---- Link integrity: concept->lab, glossary->lesson ----
const labIds = new Set(LABS.map((l) => l.id));
for (const [conceptId, labId] of Object.entries(CONCEPT_LAB)) {
  check(`CONCEPT_LAB concept ${conceptId}`, conceptIds.has(conceptId));
  check(`CONCEPT_LAB lab ${labId}`, labIds.has(labId));
}
for (const term of GLOSSARY) {
  for (const lang of LANGS) {
    check(`glossary ${term.id}:${lang}`,
      !badText(term.term?.[lang]) && !badText(term.definition?.[lang]));
  }
  if (term.link) {
    const [kind, id] = term.link.split(/:(.+)/).filter(Boolean);
    const known = kind === "lesson" ? conceptIds.has(id)
      : kind === "base-lesson" ? baseIds.has(id)
      : kind === "lab" ? labIds.has(id)
      : kind === "base-lab" ? base.BASE_LABS.some((l) => l.id === id)
      : false;
    check(`glossary link ${term.id} -> ${term.link}`, known);
  }
}

// ---- No placeholder/TODO in shipped content sources ----
for (const dir of ["src/data", "src/components/scenes"]) {
  for (const f of readdirSync(dir, { recursive: true })) {
    if (!String(f).endsWith(".ts") && !String(f).endsWith(".tsx")) continue;
    const src = readFileSync(`${dir}/${f}`, "utf8");
    check(`no TODO/placeholder in ${dir}/${f}`,
      !/\b(TODO|FIXME|Lorem ipsum)\b/.test(src));
  }
}

// ---- Extras: tour + hints sanitize/merge; quiz rotation ----
{
  const dirty = extras.sanitizeExtras({
    tourDoneAt: 123, hints: { "lab:knn": { level: 2, updated: 5 },
      "bad key!": { level: 9, updated: 5 }, "lab:x": { level: 99, updated: 5 } },
  });
  check("sanitize tourDoneAt", dirty.tourDoneAt === 123);
  check("sanitize hints keeps valid", dirty.hints["lab:knn"]?.level === 2);
  check("sanitize hints drops bad", !dirty.hints["bad key!"] && !dirty.hints["lab:x"]);
  const merged = extras.mergeExtras(
    { ...extras.EMPTY_EXTRAS, tourDoneAt: 100, hints: { "lab:knn": { level: 1, updated: 1 } } },
    { ...extras.EMPTY_EXTRAS, tourDoneAt: 0, hints: { "lab:knn": { level: 3, updated: 2 } } },
  );
  check("merge tour never un-sees", merged.tourDoneAt === 100);
  check("merge hints max level", merged.hints["lab:knn"].level === 3);
  const legacy = extras.sanitizeExtras({ review: {}, bookmarks: {}, activityDays: [], daily: {} });
  check("legacy extras default tour/hints",
    legacy.tourDoneAt === 0 && Object.keys(legacy.hints).length === 0);
}
{
  const seen = new Set();
  for (let d = 1; d <= 31; d++) {
    seen.add(rotation.quizIndexForDay("knn", `2026-12-${String(d).padStart(2, "0")}`, 3));
  }
  check("quiz rotation varies by day", seen.size >= 2, [...seen].join(","));
  check("quiz rotation deterministic",
    rotation.quizIndexForDay("knn", "2026-12-21", 3) ===
    rotation.quizIndexForDay("knn", "2026-12-21", 3));
  check("quiz rotation in range",
    [0, 1, 2].includes(rotation.quizIndexForDay("rag", "2027-01-01", 3)));
  check("next quiz never repeats",
    rotation.nextQuizIndex(0, 3) === 1 && rotation.nextQuizIndex(2, 3) === 0 &&
    rotation.nextQuizIndex(0, 1) === 0);
}

console.log(fail ? `\n${fail} CONTENT FAILURES` : "\nALL CONTENT CHECKS OK");
process.exit(fail ? 1 : 0);
