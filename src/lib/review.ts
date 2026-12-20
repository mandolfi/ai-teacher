import type { CardState } from "./extras";

/**
 * Light spaced repetition (Leitner boxes). Each completed lesson yields
 * flashcards from its 3 takeaways and its quiz. Grading "I know it"
 * promotes the card one box and schedules it further out; "not yet"
 * sends it back to box 0, due again tomorrow. New cards (never graded)
 * are due immediately.
 */

export const BOX_INTERVAL_DAYS = [1, 2, 4, 7, 14, 30] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export function gradeCard(
  prev: CardState | undefined,
  known: boolean,
  now: number,
): CardState {
  const box = known
    ? Math.min(BOX_INTERVAL_DAYS.length - 1, (prev?.box ?? 0) + 1)
    : 0;
  return { box, due: now + BOX_INTERVAL_DAYS[box] * DAY_MS, updated: now };
}

export function isDue(state: CardState | undefined, now: number): boolean {
  return !state || state.due <= now;
}

/**
 * Order a deck for a review session: due cards first (most overdue
 * first, new cards before scheduled ones), then the rest by due date.
 */
export function orderDeck<T extends { id: string }>(
  cards: T[],
  states: Record<string, CardState>,
  now: number,
): T[] {
  const rank = (card: T): [number, number] => {
    const s = states[card.id];
    if (!s) return [0, 0]; // new: first
    if (s.due <= now) return [1, s.due]; // due: most overdue first
    return [2, s.due]; // scheduled later
  };
  return [...cards].sort((a, b) => {
    const [ra, da] = rank(a);
    const [rb, db] = rank(b);
    return ra - rb || da - db || a.id.localeCompare(b.id);
  });
}

export function dueCount(
  cardIds: string[],
  states: Record<string, CardState>,
  now: number,
): number {
  return cardIds.filter((id) => isDue(states[id], now)).length;
}

/** Next due timestamp among graded cards, or null if none scheduled. */
export function nextDueAt(
  cardIds: string[],
  states: Record<string, CardState>,
  now: number,
): number | null {
  let best: number | null = null;
  for (const id of cardIds) {
    const s = states[id];
    if (s && s.due > now && (best === null || s.due < best)) best = s.due;
  }
  return best;
}
