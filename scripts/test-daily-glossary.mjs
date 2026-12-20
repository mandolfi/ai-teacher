// Logic checks for the daily challenge, account export, glossary data
// integrity and generated metadata freshness.
// Run: node scripts/test-daily-glossary.mjs
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/extras.ts src/lib/daily.ts src/lib/account-export.ts " +
    "src/data/glossary.ts src/data/concepts-meta.ts src/data/base-meta.ts " +
    "src/data/concepts/index.ts src/data/base.ts " +
    "--module commonjs --target es2020 --moduleResolution node " +
    "--esModuleInterop --skipLibCheck --outDir /tmp/ai-teacher-dailytest",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const extras = req("/tmp/ai-teacher-dailytest/lib/extras.js");
const daily = req("/tmp/ai-teacher-dailytest/lib/daily.js");
const account = req("/tmp/ai-teacher-dailytest/lib/account-export.js");
const { GLOSSARY } = req("/tmp/ai-teacher-dailytest/data/glossary.js");
const meta = req("/tmp/ai-teacher-dailytest/data/concepts-meta.js");
const baseMeta = req("/tmp/ai-teacher-dailytest/data/base-meta.js");
const { CONCEPTS } = req("/tmp/ai-teacher-dailytest/data/concepts/index.js");
const base = req("/tmp/ai-teacher-dailytest/data/base.js");

let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};

const day = new Date(2026, 11, 21, 10, 0, 0);
const ctx = {
  path: "advanced", dueCards: 5,
  nextLessonKey: "lesson:knn", nextLabKey: null,
};

// dailyChallenge: deterministic, feasible kinds only
{
  const a = daily.dailyChallenge(day, ctx);
  const b = daily.dailyChallenge(new Date(2026, 11, 21, 23, 59), ctx);
  check("same day+path+context -> same challenge", a.id === b.id, a.id);
  check("bonus xp set", a.bonusXp === daily.DAILY_BONUS_XP);
  const noReview = daily.dailyChallenge(day, { ...ctx, dueCards: 0 });
  check("no due cards -> never review", noReview.kind !== "review", noReview.id);
  const reviewOnly = daily.dailyChallenge(day, {
    path: "base", dueCards: 2, nextLessonKey: null, nextLabKey: null,
  });
  check("review target capped by due cards",
    reviewOnly.kind === "review" && reviewOnly.target === 2, reviewOnly.id);
  const allDone = daily.dailyChallenge(day, {
    path: "advanced", dueCards: 0, nextLessonKey: null, nextLabKey: null,
  });
  check("everything done -> bookmark fallback", allDone.kind === "bookmark");
  const kinds = new Set();
  for (let d = 1; d <= 31; d++) {
    kinds.add(daily.dailyChallenge(new Date(2026, 11, d), {
      path: "advanced", dueCards: 9,
      nextLessonKey: "lesson:knn", nextLabKey: "lab:knn",
    }).kind);
  }
  check("challenge rotates across days", kinds.size >= 2, [...kinds].join(","));
}

// applyDailyAction: progress, single completion, wrong actions ignored
{
  const challenge = { id: "review:3", kind: "review", target: 3, openKey: null, bonusXp: 15 };
  let e = extras.EMPTY_EXTRAS;
  let r = daily.applyDailyAction(e, day, challenge, { type: "bookmark-added" }, 1000);
  check("wrong action does not count", r.extras === e && !r.justCompleted);
  r = daily.applyDailyAction(e, day, challenge, { type: "review-graded" }, 1000);
  e = r.extras;
  check("progress 1/3", daily.dailyStatus(e, day, challenge).progress === 1);
  r = daily.applyDailyAction(e, day, challenge, { type: "review-graded" }, 2000);
  e = r.extras;
  r = daily.applyDailyAction(e, day, challenge, { type: "review-graded" }, 3000);
  e = r.extras;
  check("third card completes exactly once", r.justCompleted);
  check("status done", daily.dailyStatus(e, day, challenge).done);
  r = daily.applyDailyAction(e, day, challenge, { type: "review-graded" }, 4000);
  check("no double completion same day", !r.justCompleted && r.extras === e);

  const lesson = { id: "lesson:knn", kind: "lesson", target: 1, openKey: "lesson:knn", bonusXp: 15 };
  r = daily.applyDailyAction(extras.EMPTY_EXTRAS, day, lesson,
    { type: "step-completed", key: "lesson:cnn" }, 1000);
  check("other lesson does not count", !r.justCompleted);
  r = daily.applyDailyAction(extras.EMPTY_EXTRAS, day, lesson,
    { type: "step-completed", key: "lesson:knn" }, 1000);
  check("target lesson completes", r.justCompleted);
}

// extras daily sanitize/merge
{
  const clean = extras.sanitizeExtras({
    daily: {
      "2026-12-21": { id: "review:3", progress: 2, doneAt: 0, updated: 5 },
      "junk": { id: "review:3", progress: 2, doneAt: 0, updated: 5 },
      "2026-12-20": { id: "bad id!", progress: 2, doneAt: 0, updated: 5 },
    },
  });
  check("sanitize keeps only valid daily entries",
    Object.keys(clean.daily).join() === "2026-12-21");
  const a = { ...extras.EMPTY_EXTRAS, daily: { "2026-12-21": { id: "review:3", progress: 3, doneAt: 100, updated: 100 } } };
  const b = { ...extras.EMPTY_EXTRAS, daily: { "2026-12-21": { id: "review:3", progress: 1, doneAt: 0, updated: 200 } } };
  const merged = extras.mergeExtras(a, b);
  check("merge keeps furthest progress and claimed bonus",
    merged.daily["2026-12-21"].progress === 3 && merged.daily["2026-12-21"].doneAt === 100);
  const legacy = extras.mergeExtras(
    { review: {}, bookmarks: {}, activityDays: [] },
    { review: {}, bookmarks: {}, activityDays: [] },
  );
  check("merge tolerates legacy extras without daily", legacy.daily !== undefined);
}

// account export builder
{
  const data = account.buildAccountExport({
    user: { id: "u1", name: "Marco", email: "m@example.com" },
    profile: { path: "advanced", lang: "it" },
    completed: ["lesson:knn", "lesson:knn", 42, "lab:knn"],
    xp: { "lesson:knn": 30, "lab:knn": 40, junk: "x" },
    extras: {
      review: { "adv:knn:t0": { box: 1, due: 10, updated: 5 } },
      bookmarks: { "lesson:cnn": { at: 7, updated: 7 }, "lab:rag": { at: 0, updated: 9 } },
      activityDays: ["2026-12-20"],
      daily: { "2026-12-20": { id: "review:3", progress: 3, doneAt: 5, updated: 5 } },
    },
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: null,
  }, new Date(Date.UTC(2026, 11, 21)));
  check("export app/version", data.app === "ai-teacher" && data.exportVersion === 1);
  check("export dedups/sorts completed",
    JSON.stringify(data.progress.completedSteps) === JSON.stringify(["lab:knn", "lesson:knn"]));
  check("export total xp", data.progress.totalXp === 70);
  check("export bookmarks exclude tombstones",
    JSON.stringify(data.bookmarks) === JSON.stringify(["lesson:cnn"]));
  check("export keeps review/daily/activity",
    Object.keys(data.reviewCards).length === 1 &&
    data.dailyChallenges["2026-12-20"].progress === 3 &&
    data.activityDays.length === 1);
  check("delete confirmation strict",
    account.isDeleteConfirmed("DELETE") && account.isDeleteConfirmed(" delete ") &&
    !account.isDeleteConfirmed("yes") && !account.isDeleteConfirmed(null));
}

// glossary integrity
{
  check("glossary has 48-60 terms", GLOSSARY.length >= 48 && GLOSSARY.length <= 60,
    String(GLOSSARY.length));
  const ids = new Set(GLOSSARY.map((g) => g.id));
  check("glossary ids unique", ids.size === GLOSSARY.length);
  const conceptIds = new Set(CONCEPTS.map((c) => c.id));
  const baseIds = new Set(base.BASE_LESSONS.map((l) => l.id));
  const badLinks = GLOSSARY.filter((g) => {
    if (g.link.startsWith("lesson:")) return !conceptIds.has(g.link.slice(7));
    if (g.link.startsWith("base-lesson:")) return !baseIds.has(g.link.slice(12));
    return true;
  });
  check("glossary links point at real lessons", badLinks.length === 0,
    badLinks.map((g) => g.id).join(","));
  const incomplete = GLOSSARY.filter((g) =>
    ["en", "it", "de"].some((l) =>
      !g.term[l]?.trim() || !g.definition[l]?.trim()));
  check("glossary complete in EN/IT/DE", incomplete.length === 0,
    incomplete.map((g) => g.id).join(","));
  const sorted = [...GLOSSARY].sort((a, b) => a.term.en.localeCompare(b.term.en, "en"));
  check("glossary sorted by English term",
    GLOSSARY.every((g, i) => g.id === sorted[i].id));
  check("glossary covers both paths",
    GLOSSARY.some((g) => g.path === "both" || g.path === "base") &&
    GLOSSARY.some((g) => g.path === "advanced"));
}

// generated metadata matches full content
{
  check("concept meta count", meta.CONCEPT_META.length === CONCEPTS.length);
  const stale = CONCEPTS.filter((c, i) => {
    const m = meta.CONCEPT_META[i];
    return !m || m.id !== c.id || m.chapter !== c.chapter ||
      m.title.en !== c.text.en.title || m.title.it !== c.text.it.title ||
      m.title.de !== c.text.de.title;
  });
  check("concept meta fresh (run scripts/gen-meta.mjs if this fails)",
    stale.length === 0, stale.map((c) => c.id).join(","));
  check("PATH = 100 lessons + 22 labs", meta.PATH.length === 122,
    String(meta.PATH.length));
  check("base meta counts",
    baseMeta.BASE_LESSON_META.length === base.BASE_LESSONS.length &&
    baseMeta.BASE_LAB_META.length === base.BASE_LABS.length &&
    baseMeta.BASE_PATH.length === base.BASE_PATH.length);
  const baseStale = base.BASE_LESSONS.filter((l, i) =>
    baseMeta.BASE_LESSON_META[i]?.id !== l.id ||
    baseMeta.BASE_LESSON_META[i]?.title.en !== l.text.en.title);
  check("base meta fresh", baseStale.length === 0);
}

console.log(fail === 0 ? "\nALL DAILY/GLOSSARY CHECKS OK" : `\n${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
