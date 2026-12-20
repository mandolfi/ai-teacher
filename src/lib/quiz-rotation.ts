/**
 * Quiz question rotation: each lesson has 3 questions (the original one
 * plus two from the quiz bank). The question shown rotates by calendar
 * day and lesson, so revisiting a lesson on another day usually shows a
 * different question; after solving, the learner can cycle to the next
 * one manually. XP is awarded only for the first completion of the
 * lesson (enforced by the award logic), so rotation cannot farm XP.
 * Pure functions — unit-tested in scripts/test-content.mjs.
 */

/** Stable small hash (FNV-1a) of a string. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Index of the question to show first for a lesson on a given day.
 * `day` is a YYYY-MM-DD key in the user's timezone.
 */
export function quizIndexForDay(
  lessonId: string,
  day: string,
  count: number,
): number {
  if (count <= 1) return 0;
  return hashString(`${lessonId}:${day}`) % count;
}

/** Next question index when cycling manually (never repeats current). */
export function nextQuizIndex(current: number, count: number): number {
  if (count <= 1) return 0;
  return (current + 1) % count;
}
