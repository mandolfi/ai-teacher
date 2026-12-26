/**
 * Extra per-user state that syncs alongside progress: spaced-repetition
 * card states, bookmarks and the user's own active days (for the streak).
 * Stored in the `extras` jsonb column of ai_teacher_profiles and merged
 * so two devices never lose each other's data:
 *  - review cards: per card, the entry with the newer `updated` wins
 *  - bookmarks: union, except removals recorded as tombstones with a
 *    timestamp newer than the bookmark itself
 *  - activity days: union of YYYY-MM-DD strings (capped)
 * Pure functions only — unit-tested in scripts/test-review-stats.mjs.
 */

import {
  EMPTY_GAME, mergeGame, sanitizeGame, type GameState,
} from "./rewards";

export type { GameState };

export interface CardState {
  /** Leitner box 0..5 */
  box: number;
  /** next due date, epoch ms */
  due: number;
  /** last graded, epoch ms (merge tie-breaker) */
  updated: number;
}

export interface BookmarkState {
  /** epoch ms when bookmarked; 0 = removed (tombstone) */
  at: number;
  updated: number;
}

export interface DailyState {
  /** challenge id for that day, e.g. "review:3" or "lesson:knn" */
  id: string;
  /** units of progress made that day (cards graded, steps completed…) */
  progress: number;
  /** epoch ms when the bonus was claimed; 0 = not yet */
  doneAt: number;
  updated: number;
}

export interface HintState {
  /** highest hint level revealed, 0..3 */
  level: number;
  updated: number;
}

export interface Extras {
  review: Record<string, CardState>;
  bookmarks: Record<string, BookmarkState>;
  activityDays: string[];
  /** daily challenge state keyed by YYYY-MM-DD */
  daily: Record<string, DailyState>;
  /** epoch ms when the welcome tour was finished/skipped; 0 = not seen */
  tourDoneAt: number;
  /** lab hints revealed, keyed by step key (lab:<id> / base-lab:<id>) */
  hints: Record<string, HintState>;
  /** star economy: earnings, purchases, rewards, missions (lib/rewards) */
  game: GameState;
}

export const EMPTY_EXTRAS: Extras = {
  review: {}, bookmarks: {}, activityDays: [], daily: {},
  tourDoneAt: 0, hints: {}, game: EMPTY_GAME,
};

const MAX_CARDS = 2000;
const MAX_BOOKMARKS = 1000;
const MAX_DAYS = 400;
const MAX_DAILY = 400;
const MAX_HINTS = 200;
const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9:_./-]*$/;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function num(v: unknown, min: number, max: number): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max
    ? v
    : null;
}

/** Validate untrusted extras (client body or DB row); drops anything odd. */
export function sanitizeExtras(value: unknown): Extras {
  const out: Extras = {
    review: {}, bookmarks: {}, activityDays: [], daily: {},
    tourDoneAt: 0, hints: {}, game: EMPTY_GAME,
  };
  if (!isRecord(value)) return out;

  if (isRecord(value.review)) {
    for (const [key, raw] of Object.entries(value.review)) {
      if (Object.keys(out.review).length >= MAX_CARDS) break;
      if (key.length > 128 || !KEY_PATTERN.test(key) || !isRecord(raw)) continue;
      const box = num(raw.box, 0, 5);
      const due = num(raw.due, 0, 4102444800000); // <= year 2100
      const updated = num(raw.updated, 0, 4102444800000);
      if (box === null || due === null || updated === null) continue;
      out.review[key] = { box: Math.floor(box), due, updated };
    }
  }

  if (isRecord(value.bookmarks)) {
    for (const [key, raw] of Object.entries(value.bookmarks)) {
      if (Object.keys(out.bookmarks).length >= MAX_BOOKMARKS) break;
      if (key.length > 128 || !KEY_PATTERN.test(key) || !isRecord(raw)) continue;
      const at = num(raw.at, 0, 4102444800000);
      const updated = num(raw.updated, 0, 4102444800000);
      if (at === null || updated === null) continue;
      out.bookmarks[key] = { at, updated };
    }
  }

  if (Array.isArray(value.activityDays)) {
    const days = new Set<string>();
    for (const d of value.activityDays) {
      if (typeof d === "string" && DAY_PATTERN.test(d)) days.add(d);
    }
    out.activityDays = [...days].sort().slice(-MAX_DAYS);
  }

  if (isRecord(value.daily)) {
    const days = Object.keys(value.daily)
      .filter((d) => DAY_PATTERN.test(d))
      .sort()
      .slice(-MAX_DAILY);
    for (const day of days) {
      const raw = value.daily[day];
      if (!isRecord(raw)) continue;
      if (typeof raw.id !== "string" || raw.id.length > 128 || !KEY_PATTERN.test(raw.id)) continue;
      const progress = num(raw.progress, 0, 1000);
      const doneAt = num(raw.doneAt, 0, 4102444800000);
      const updated = num(raw.updated, 0, 4102444800000);
      if (progress === null || doneAt === null || updated === null) continue;
      out.daily[day] = { id: raw.id, progress: Math.floor(progress), doneAt, updated };
    }
  }

  const tourDoneAt = num(value.tourDoneAt, 0, 4102444800000);
  if (tourDoneAt !== null) out.tourDoneAt = tourDoneAt;

  if (isRecord(value.hints)) {
    for (const [key, raw] of Object.entries(value.hints)) {
      if (Object.keys(out.hints).length >= MAX_HINTS) break;
      if (key.length > 128 || !KEY_PATTERN.test(key) || !isRecord(raw)) continue;
      const level = num(raw.level, 0, 3);
      const updated = num(raw.updated, 0, 4102444800000);
      if (level === null || updated === null) continue;
      out.hints[key] = { level: Math.floor(level), updated };
    }
  }

  out.game = sanitizeGame(value.game);
  return out;
}

/** Merge two extras states without losing data from either side. */
export function mergeExtras(a: Extras, b: Extras): Extras {
  const review: Record<string, CardState> = { ...a.review };
  for (const [key, card] of Object.entries(b.review)) {
    const cur = review[key];
    if (!cur || card.updated >= cur.updated) review[key] = card;
  }
  const bookmarks: Record<string, BookmarkState> = { ...a.bookmarks };
  for (const [key, mark] of Object.entries(b.bookmarks)) {
    const cur = bookmarks[key];
    if (!cur || mark.updated >= cur.updated) bookmarks[key] = mark;
  }
  const activityDays = [...new Set([...a.activityDays, ...b.activityDays])]
    .sort()
    .slice(-MAX_DAYS);
  // Daily: keep the furthest progress; a claimed bonus never un-claims.
  const daily: Record<string, DailyState> = { ...(a.daily ?? {}) };
  for (const [day, state] of Object.entries(b.daily ?? {})) {
    const cur = daily[day];
    if (!cur) { daily[day] = state; continue; }
    daily[day] = {
      id: state.updated >= cur.updated ? state.id : cur.id,
      progress: Math.max(cur.progress, state.progress),
      doneAt: cur.doneAt > 0 && state.doneAt > 0
        ? Math.min(cur.doneAt, state.doneAt)
        : Math.max(cur.doneAt, state.doneAt),
      updated: Math.max(cur.updated, state.updated),
    };
  }
  const trimmedDaily = Object.fromEntries(
    Object.entries(daily).sort(([x], [y]) => x.localeCompare(y)).slice(-MAX_DAILY),
  );
  const hints: Record<string, HintState> = { ...(a.hints ?? {}) };
  for (const [key, hint] of Object.entries(b.hints ?? {})) {
    const cur = hints[key];
    if (!cur) { hints[key] = hint; continue; }
    hints[key] = {
      level: Math.max(cur.level, hint.level),
      updated: Math.max(cur.updated, hint.updated),
    };
  }
  return {
    review, bookmarks, activityDays, daily: trimmedDaily,
    tourDoneAt: Math.max(a.tourDoneAt ?? 0, b.tourDoneAt ?? 0),
    hints,
    game: mergeGame(a.game ?? EMPTY_GAME, b.game ?? EMPTY_GAME),
  };
}

/** Keys currently bookmarked (tombstones excluded). */
export function activeBookmarks(extras: Extras): Set<string> {
  return new Set(
    Object.entries(extras.bookmarks)
      .filter(([, m]) => m.at > 0)
      .map(([key]) => key),
  );
}

/** Local YYYY-MM-DD for a Date (user's own timezone, no tracking). */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Return extras with today marked active (no-op if already present). */
export function markActive(extras: Extras, date: Date): Extras {
  const key = dayKey(date);
  if (extras.activityDays.includes(key)) return extras;
  return {
    ...extras,
    activityDays: [...extras.activityDays, key].sort().slice(-MAX_DAYS),
  };
}
