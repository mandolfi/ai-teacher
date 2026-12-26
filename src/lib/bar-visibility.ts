/**
 * Hide-on-scroll state machine for the lesson top bar.
 *
 * Marco's call (2026-12-26): even the slim blue bar is useless while
 * reading a lesson, so scrolling down must make it disappear entirely
 * and scrolling back up (or returning near the top) must bring it back.
 *
 * Pure logic, no DOM, so it is unit-testable (scripts/test-bar-visibility.mjs).
 * The anchor tracks the extreme scroll position in the current direction,
 * so slow scrolls accumulate instead of needing one fast flick.
 */
export interface BarScrollState {
  hidden: boolean;
  /** Extreme scrollY seen since the last visibility change. */
  anchor: number;
}

/** Near the top of the page the bar is always visible. */
export const BAR_TOP_ZONE = 64;
/** Scroll down at least this far from the anchor to hide the bar. */
export const BAR_HIDE_AFTER = 24;
/** Scroll up at least this far from the deepest point to show it again. */
export const BAR_SHOW_AFTER = 12;

export function initialBarState(scrollY = 0): BarScrollState {
  return { hidden: false, anchor: Math.max(0, scrollY) };
}

export function nextBarState(state: BarScrollState, scrollY: number): BarScrollState {
  const y = Math.max(0, scrollY);
  if (y <= BAR_TOP_ZONE) return { hidden: false, anchor: y };
  if (!state.hidden) {
    // Both conditions: far enough from the top zone, and a real downward
    // movement since the bar last appeared (no hiding on a small nudge).
    if (y - BAR_TOP_ZONE >= BAR_HIDE_AFTER && y - state.anchor >= BAR_HIDE_AFTER) {
      return { hidden: true, anchor: y };
    }
    return { hidden: false, anchor: Math.min(state.anchor, y) };
  }
  if (state.anchor - y >= BAR_SHOW_AFTER) return { hidden: false, anchor: y };
  return { hidden: true, anchor: Math.max(state.anchor, y) };
}
