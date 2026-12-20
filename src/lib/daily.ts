/**
 * Daily challenge: one small goal per calendar day, chosen deterministically
 * from the date + learning path + what is actually available to the user
 * (due review cards, next incomplete lesson/lab). Completion is detected
 * from real actions in the app; the XP bonus is claimed once per day and
 * the state lives in extras.daily (see src/lib/extras.ts).
 * Pure functions only — unit-tested in scripts/test-daily-glossary.mjs.
 */
import { dayKey, type DailyState, type Extras } from "./extras";

export type DailyKind = "review" | "lesson" | "lab" | "bookmark";

export interface DailyChallenge {
  /** stable id stored in extras, e.g. "review:3" or "lesson:knn" */
  id: string;
  kind: DailyKind;
  /** units needed (cards to grade, 1 for a single step) */
  target: number;
  /** progress key to open for lesson/lab challenges, else null */
  openKey: string | null;
  bonusXp: number;
}

export const DAILY_BONUS_XP = 15;

/** Small deterministic string hash (FNV-1a). */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface DailyContext {
  path: "base" | "advanced";
  /** review cards due today (or overdue) */
  dueCards: number;
  /** progress key of the next incomplete lesson, if any */
  nextLessonKey: string | null;
  /** progress key of the next incomplete lab challenge, if any */
  nextLabKey: string | null;
}

/**
 * Pick today's challenge. Same date + path + context => same challenge,
 * on every device. Only feasible kinds are offered: review needs due
 * cards, lesson/lab need an incomplete step; bookmark is the fallback
 * when everything is done.
 */
export function dailyChallenge(date: Date, ctx: DailyContext): DailyChallenge {
  const day = dayKey(date);
  const options: DailyChallenge[] = [];
  if (ctx.dueCards > 0) {
    const target = Math.min(3, ctx.dueCards);
    options.push({
      id: `review:${target}`, kind: "review", target,
      openKey: null, bonusXp: DAILY_BONUS_XP,
    });
  }
  if (ctx.nextLessonKey) {
    options.push({
      id: ctx.nextLessonKey, kind: "lesson", target: 1,
      openKey: ctx.nextLessonKey, bonusXp: DAILY_BONUS_XP,
    });
  }
  if (ctx.nextLabKey) {
    options.push({
      id: ctx.nextLabKey, kind: "lab", target: 1,
      openKey: ctx.nextLabKey, bonusXp: DAILY_BONUS_XP,
    });
  }
  if (options.length === 0) {
    options.push({
      id: "bookmark:1", kind: "bookmark", target: 1,
      openKey: null, bonusXp: DAILY_BONUS_XP,
    });
  }
  return options[hashString(`${day}|${ctx.path}`) % options.length];
}

export type DailyAction =
  | { type: "review-graded" }
  | { type: "step-completed"; key: string }
  | { type: "bookmark-added" };

/** Does this real action count toward the challenge? */
export function actionCounts(challenge: DailyChallenge, action: DailyAction): boolean {
  switch (challenge.kind) {
    case "review": return action.type === "review-graded";
    case "lesson":
    case "lab":
      return action.type === "step-completed" && action.key === challenge.openKey;
    case "bookmark": return action.type === "bookmark-added";
  }
}

export interface DailyUpdate {
  extras: Extras;
  /** true exactly once: the action that reached the target */
  justCompleted: boolean;
}

/**
 * Apply an action to today's challenge state. No-op when the bonus was
 * already claimed today or the action does not count.
 */
export function applyDailyAction(
  extras: Extras,
  date: Date,
  challenge: DailyChallenge,
  action: DailyAction,
  now: number,
): DailyUpdate {
  const day = dayKey(date);
  const current: DailyState = extras.daily[day] ?? {
    id: challenge.id, progress: 0, doneAt: 0, updated: now,
  };
  if (current.doneAt > 0 || !actionCounts(challenge, action)) {
    return { extras, justCompleted: false };
  }
  const progress = Math.min(challenge.target, current.progress + 1);
  const reached = progress >= challenge.target;
  const next: DailyState = {
    id: challenge.id,
    progress,
    doneAt: reached ? now : 0,
    updated: now,
  };
  return {
    extras: { ...extras, daily: { ...extras.daily, [day]: next } },
    justCompleted: reached,
  };
}

/** Today's state for display: progress + whether the bonus is claimed. */
export function dailyStatus(
  extras: Extras,
  date: Date,
  challenge: DailyChallenge,
): { progress: number; target: number; done: boolean } {
  const state = extras.daily[dayKey(date)];
  if (!state) return { progress: 0, target: challenge.target, done: false };
  return {
    progress: Math.min(state.progress, challenge.target),
    target: challenge.target,
    done: state.doneAt > 0,
  };
}
