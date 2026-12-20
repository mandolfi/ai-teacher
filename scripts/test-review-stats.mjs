// Logic checks for spaced repetition, extras merge/sanitize and stats.
// Run: node scripts/test-review-stats.mjs
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/extras.ts src/lib/review.ts src/lib/stats.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-reviewtest",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const extras = req("/tmp/ai-teacher-reviewtest/extras.js");
const review = req("/tmp/ai-teacher-reviewtest/review.js");
const stats = req("/tmp/ai-teacher-reviewtest/stats.js");
let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};
const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 20, 12);

// gradeCard: promotion, cap, reset
{
  const c1 = review.gradeCard(undefined, true, now);
  check("new known card -> box 1, due in 2d", c1.box === 1 && c1.due === now + 2 * DAY);
  const c2 = review.gradeCard(c1, true, now);
  check("known again -> box 2, due in 4d", c2.box === 2 && c2.due === now + 4 * DAY);
  let c = c2;
  for (let i = 0; i < 10; i++) c = review.gradeCard(c, true, now);
  check("box capped at 5, due in 30d", c.box === 5 && c.due === now + 30 * DAY);
  const missed = review.gradeCard(c, false, now);
  check("missed -> box 0, due tomorrow", missed.box === 0 && missed.due === now + DAY);
}

// isDue / dueCount / nextDueAt / orderDeck
{
  const states = {
    a: { box: 1, due: now - DAY, updated: now - 3 * DAY },
    b: { box: 2, due: now + 5 * DAY, updated: now },
    c: { box: 0, due: now - 2 * DAY, updated: now - 3 * DAY },
  };
  check("new card is due", review.isDue(undefined, now));
  check("future card not due", !review.isDue(states.b, now));
  check("dueCount counts new+overdue", review.dueCount(["a", "b", "c", "new"], states, now) === 3);
  check("nextDueAt picks earliest future", review.nextDueAt(["a", "b"], states, now) === now + 5 * DAY);
  const ordered = review.orderDeck(
    [{ id: "b" }, { id: "a" }, { id: "new" }, { id: "c" }], states, now,
  ).map((c) => c.id);
  check("deck order new > most overdue > due > future",
    JSON.stringify(ordered) === JSON.stringify(["new", "c", "a", "b"]), ordered.join(","));
}

// sanitizeExtras drops junk, keeps valid
{
  const clean = extras.sanitizeExtras({
    review: {
      "adv:knn:t0": { box: 2, due: now, updated: now },
      "bad key!": { box: 1, due: now, updated: now },
      "adv:x:t0": { box: 99, due: now, updated: now },
      "adv:y:t0": "nope",
    },
    bookmarks: { "lesson:knn": { at: now, updated: now }, "lab:rag": { at: 0, updated: now } },
    activityDays: ["2026-12-20", "2026-12-20", "junk", "2026-12-19"],
  });
  check("sanitize keeps 1 valid card", Object.keys(clean.review).length === 1);
  check("sanitize keeps bookmarks incl tombstone", Object.keys(clean.bookmarks).length === 2);
  check("sanitize dedups/sorts days",
    JSON.stringify(clean.activityDays) === JSON.stringify(["2026-12-19", "2026-12-20"]));
  check("sanitize garbage -> empty",
    JSON.stringify(extras.sanitizeExtras(null)) ===
    JSON.stringify({ review: {}, bookmarks: {}, activityDays: [], daily: {}, tourDoneAt: 0, hints: {} }));
}

// mergeExtras: newer wins, tombstone beats older bookmark, days union
{
  const a = {
    review: { k: { box: 1, due: now, updated: now } },
    bookmarks: { "lesson:knn": { at: now, updated: now } },
    activityDays: ["2026-12-19"],
  };
  const b = {
    review: { k: { box: 0, due: now + DAY, updated: now + DAY }, j: { box: 3, due: now, updated: now } },
    bookmarks: { "lesson:knn": { at: 0, updated: now + DAY } },
    activityDays: ["2026-12-20"],
  };
  const m = extras.mergeExtras(a, b);
  check("merge review newer wins", m.review.k.box === 0 && m.review.j.box === 3);
  check("merge tombstone wins", extras.activeBookmarks(m).size === 0);
  check("merge days union", m.activityDays.length === 2);
  const m2 = extras.mergeExtras(b, a);
  check("merge is order-independent for newer entries",
    m2.review.k.box === 0 && extras.activeBookmarks(m2).size === 0);
}

// markActive / dayKey
{
  const e = extras.markActive(extras.EMPTY_EXTRAS, new Date(2026, 11, 20));
  check("markActive adds local day", e.activityDays[0] === "2026-12-20");
  check("markActive idempotent", extras.markActive(e, new Date(2026, 11, 20)) === e);
}

// stats: levels, chapters, streak
{
  check("level thresholds", stats.levelForXp(0) === 1 && stats.levelForXp(299) === 1 &&
    stats.levelForXp(300) === 2 && stats.levelForXp(3050) === 11);
  check("xp to next level", stats.xpToNextLevel(0) === 300 && stats.xpToNextLevel(250) === 50);
  const cs = stats.chapterStats([["a", "b"], ["c"]], new Set(["a", "c"]));
  check("chapter stats", cs[0].pct === 50 && cs[1].pct === 100 && cs[0].done === 1);
  const today = new Date(2026, 11, 20);
  check("streak incl today",
    stats.streakDays(["2026-12-18", "2026-12-19", "2026-12-20"], today) === 3);
  check("streak survives before today's activity",
    stats.streakDays(["2026-12-18", "2026-12-19"], today) === 2);
  check("streak broken", stats.streakDays(["2026-12-17"], today) === 0);
  check("streak across month boundary",
    stats.streakDays(["2026-11-29", "2026-11-30", "2026-12-01"], new Date(2026, 11, 1)) === 3);
}

console.log(fail === 0 ? "ALL REVIEW/STATS CHECKS OK" : `${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
