import { dayKey } from "./extras";

/** Pure statistics helpers for the profile view. */

export const XP_PER_LEVEL = 300;

export function levelForXp(xp: number): number {
  return 1 + Math.floor(Math.max(0, xp) / XP_PER_LEVEL);
}

/** 0..1 progress inside the current level. */
export function levelProgress(xp: number): number {
  const within = Math.max(0, xp) % XP_PER_LEVEL;
  return within / XP_PER_LEVEL;
}

export function xpToNextLevel(xp: number): number {
  return XP_PER_LEVEL - (Math.max(0, xp) % XP_PER_LEVEL);
}

export interface ChapterStat {
  chapter: number;
  done: number;
  total: number;
  pct: number;
}

/** Completion per chapter from step keys grouped by chapter. */
export function chapterStats(
  stepsByChapter: string[][],
  completed: ReadonlySet<string>,
): ChapterStat[] {
  return stepsByChapter.map((keys, chapter) => {
    const done = keys.filter((k) => completed.has(k)).length;
    return {
      chapter,
      done,
      total: keys.length,
      pct: keys.length === 0 ? 100 : Math.round((done / keys.length) * 100),
    };
  });
}

/**
 * Current streak of consecutive active days ending today (or yesterday,
 * so the streak is not lost before today's first activity).
 */
export function streakDays(activityDays: string[], today: Date, protectedDays: string[] = []): number {
  const days = new Set([...activityDays, ...protectedDays]);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(dayKey(cursor))) return 0;
  }
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function totalActiveDays(activityDays: string[]): number {
  return new Set(activityDays).size;
}
