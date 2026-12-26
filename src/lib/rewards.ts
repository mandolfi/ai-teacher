/**
 * Star rewards ("gamification with real prizes") — pure logic only.
 *
 * The whole GameState lives inside the synced `extras` jsonb (Neon) and is
 * merged across devices with mergeGame(), so every field is built from
 * uniquely-keyed events whose union is lossless and idempotent:
 *  - earned:      one entry per earn key; the same key never pays twice,
 *                 on any device, ever (anti-farming by construction).
 *  - purchases:   one-off items keyed by itemId, consumables/custom
 *                 rewards keyed by `itemId#<unique>`.
 *  - consumed:    one entry per consumable use, keyed by a unique (ideally
 *                 deterministic, e.g. "hint:lab:knn:step2" or
 *                 "freeze:2026-12-26") key. Hint-token / streak-freeze /
 *                 retry inventories are DERIVED (grants from purchases and
 *                 chests minus `consumed`), never stored as counters:
 *                 a max-merged counter would resurrect tokens spent on
 *                 another device, a union of consumption events cannot.
 *  - cards/chests/missions/achievements/owned/protectedDays: unions.
 *  - equipped:    the most recently changed selection wins as a whole.
 *  - custom:      union by id; a redemption never un-redeems.
 *  - counters:    cumulative stats, max wins (two devices incrementing the
 *                 same counter offline keep the larger total; these only
 *                 feed achievement thresholds, never the star balance).
 *
 * Double-spend note: if two offline devices spend the same stars on
 * different items, mergeGame unions both purchases (nothing is revoked)
 * and starBalance() clamps at 0; future earnings first offset the deficit.
 * The balance therefore never goes negative and earnings never duplicate.
 *
 * Earn-key conventions (callers must use stable keys):
 *  lesson:<path>:<lessonId>   lab:<path>:<labId>   daily:<YYYY-MM-DD>
 *  review:<YYYY-MM-DD>:<cardId>   prediction:<labId>:<stepId>
 *  chest:<chapterKey>  mission:<weekKey>:<kind>  achievement:<id>
 * Keys starting with chest:/mission:/achievement: are exempt from the
 * daily cap; review: keys are additionally capped per day (reviewDailyCap).
 *
 * Unit-tested in scripts/test-rewards.mjs.
 */

export interface EarnEvent {
  stars: number;
  /** epoch ms */
  at: number;
  /** local YYYY-MM-DD the stars were earned on (daily-cap bucket) */
  day: string;
}

export interface Purchase {
  cost: number;
  /** epoch ms */
  at: number;
}

export interface CustomReward {
  id: string;
  text: string;
  price: number;
  createdAt: number;
  /** epoch ms; 0 = not redeemed yet */
  redeemedAt: number;
}

export type ConsumableKind = "hint" | "freeze" | "retry";

export interface GameState {
  earned: Record<string, EarnEvent>;
  /** key = itemId for one-off items, `itemId#<unique>` for consumables */
  purchases: Record<string, Purchase>;
  /** one-off itemId -> epoch ms when bought */
  owned: Record<string, number>;
  equipped: { theme: string; frame: string; title: string; mascot: string; updated: number };
  /** unique consumption key -> what was spent; inventory is derived */
  consumed: Record<string, { kind: ConsumableKind; at: number }>;
  /** cardId -> epoch ms when obtained */
  cards: Record<string, number>;
  /** chapterKey -> chosen chest prize ("stars" | "hint" | "freeze" |
   *  "retry" | "card:<cardId>") */
  chests: Record<string, { choice: string; at: number }>;
  /** missionKey ("<weekKey>:<kind>") -> claimed at (epoch ms) */
  missions: Record<string, number>;
  /** achievementId -> claimed at (epoch ms) */
  achievements: Record<string, number>;
  custom: CustomReward[];
  /** cumulative stats, e.g. reviewGraded, quizPerfect, predictions */
  counters: Record<string, number>;
  /** YYYY-MM-DD days protected by a streak freeze */
  protectedDays: string[];
}

export const EMPTY_GAME: GameState = {
  earned: {},
  purchases: {},
  owned: {},
  equipped: { theme: "", frame: "", title: "", mascot: "", updated: 0 },
  consumed: {},
  cards: {},
  chests: {},
  missions: {},
  achievements: {},
  custom: [],
  counters: {},
  protectedDays: [],
};

/** Star economy. A serious session (3 lessons + 1 lab + daily) ≈ 40 stars. */
export const EARN_RULES = {
  lesson: 5,
  lab: 15,
  daily: 10,
  reviewCard: 1,
  reviewDailyCap: 5,
  prediction: 2,
  dailyCap: 60,
} as const;

/** Shop item ids whose purchases grant consumable inventory (see data). */
export const HINT_TOKEN_ITEM_ID = "hint-tokens-3";
export const HINT_TOKENS_PER_PACK = 3;
export const STREAK_FREEZE_ITEM_ID = "streak-freeze";
export const QUIZ_RETRY_ITEM_ID = "quiz-retry";
export const CARD_PACK_ITEM_ID = "card-pack";
export const GOLDEN_CARD_PACK_ITEM_ID = "golden-card-pack";

/** Consumable units granted per purchase of each item id. */
const PURCHASE_GRANTS: Record<string, Partial<Record<ConsumableKind, number>>> = {
  [HINT_TOKEN_ITEM_ID]: { hint: HINT_TOKENS_PER_PACK },
  [STREAK_FREEZE_ITEM_ID]: { freeze: 1 },
  [QUIZ_RETRY_ITEM_ID]: { retry: 1 },
};

/** Default stars paid by a chest when the player picks the star prize. */
export const CHEST_STARS = 30;

const MAX_EARNED = 5000;
const MAX_PURCHASES = 2000;
const MAX_OWNED = 500;
const MAX_CONSUMED = 2000;
const MAX_CARDS = 100;
const MAX_CHESTS = 100;
const MAX_MISSIONS = 1000;
const MAX_ACHIEVEMENTS = 200;
const MAX_COUNTERS = 100;
const MAX_CUSTOM = 50;
const MAX_PROTECTED_DAYS = 400;
const MAX_EPOCH = 4102444800000; // year 2100
const MAX_STARS_PER_EVENT = 1000;
const MAX_COST = 100000;

const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9:_./#-]*$/;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CHEST_CHOICE_PATTERN = /^(stars|hint|freeze|retry|card:[A-Za-z0-9][A-Za-z0-9:_./-]*)$/;
const WEEK_PATTERN = /^(\d{4})-W(\d{2})$/;
const CAP_EXEMPT_PREFIXES = ["chest:", "mission:", "achievement:"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function intIn(v: unknown, min: number, max: number): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max
    ? Math.floor(v)
    : null;
}

function validKey(key: string): boolean {
  return key.length > 0 && key.length <= 128 && KEY_PATTERN.test(key);
}

function validDay(day: string): boolean {
  if (!DAY_PATTERN.test(day)) return false;
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Local YYYY-MM-DD for an epoch-ms timestamp (user's own timezone). */
export function dayKeyOf(epochMs: number): string {
  const date = new Date(epochMs);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Record with keys in sorted order, so merged/sanitized states are
 *  byte-stable regardless of which device produced them. */
function sortedRecord<T>(rec: Record<string, T>): Record<string, T> {
  return Object.fromEntries(
    Object.entries(rec).sort(([ka], [kb]) => ka.localeCompare(kb)),
  );
}

/** Keep the `max` newest entries (by `at`, key as tie-breaker). */
function capByAt<T extends { at: number }>(rec: Record<string, T>, max: number): Record<string, T> {
  const entries = Object.entries(rec);
  if (entries.length <= max) return sortedRecord(rec);
  entries.sort(([ka, a], [kb, b]) => b.at - a.at || ka.localeCompare(kb));
  return sortedRecord(Object.fromEntries(entries.slice(0, max)));
}

function capByKey<T>(rec: Record<string, T>, max: number): Record<string, T> {
  const entries = Object.entries(rec);
  entries.sort(([ka], [kb]) => ka.localeCompare(kb));
  return Object.fromEntries(entries.slice(0, max));
}

/** Validate untrusted game state (client body or DB row); drops anything odd. */
export function sanitizeGame(value: unknown): GameState {
  const out: GameState = {
    earned: {}, purchases: {}, owned: {},
    equipped: { theme: "", frame: "", title: "", mascot: "", updated: 0 },
    consumed: {}, cards: {}, chests: {}, missions: {}, achievements: {},
    custom: [], counters: {}, protectedDays: [],
  };
  if (!isRecord(value)) return out;

  if (isRecord(value.earned)) {
    for (const [key, raw] of Object.entries(value.earned)) {
      if (!validKey(key) || !isRecord(raw)) continue;
      const stars = intIn(raw.stars, 1, MAX_STARS_PER_EVENT);
      const at = intIn(raw.at, 0, MAX_EPOCH);
      if (stars === null || at === null) continue;
      if (typeof raw.day !== "string" || !validDay(raw.day)) continue;
      out.earned[key] = { stars, at, day: raw.day };
    }
    out.earned = capByAt(out.earned, MAX_EARNED);
  }

  if (isRecord(value.purchases)) {
    for (const [key, raw] of Object.entries(value.purchases)) {
      if (!validKey(key) || !isRecord(raw)) continue;
      const cost = intIn(raw.cost, 0, MAX_COST);
      const at = intIn(raw.at, 0, MAX_EPOCH);
      if (cost === null || at === null) continue;
      out.purchases[key] = { cost, at };
    }
    out.purchases = capByAt(out.purchases, MAX_PURCHASES);
  }

  const epochRecord = (raw: unknown, max: number): Record<string, number> => {
    const rec: Record<string, number> = {};
    if (!isRecord(raw)) return rec;
    for (const [key, v] of Object.entries(raw)) {
      if (!validKey(key)) continue;
      const at = intIn(v, 0, MAX_EPOCH);
      if (at === null || at === 0) continue;
      rec[key] = at;
    }
    return capByKey(rec, max);
  };
  out.owned = epochRecord(value.owned, MAX_OWNED);
  out.cards = epochRecord(value.cards, MAX_CARDS);
  out.missions = epochRecord(value.missions, MAX_MISSIONS);
  out.achievements = epochRecord(value.achievements, MAX_ACHIEVEMENTS);

  if (isRecord(value.equipped)) {
    const slot = (v: unknown): string =>
      typeof v === "string" && (v === "" || validKey(v)) ? v : "";
    out.equipped = {
      theme: slot(value.equipped.theme),
      frame: slot(value.equipped.frame),
      title: slot(value.equipped.title),
      mascot: slot(value.equipped.mascot),
      updated: intIn(value.equipped.updated, 0, MAX_EPOCH) ?? 0,
    };
  }

  if (isRecord(value.consumed)) {
    for (const [key, raw] of Object.entries(value.consumed)) {
      if (!validKey(key) || !isRecord(raw)) continue;
      if (raw.kind !== "hint" && raw.kind !== "freeze" && raw.kind !== "retry") continue;
      const at = intIn(raw.at, 0, MAX_EPOCH);
      if (at === null) continue;
      out.consumed[key] = { kind: raw.kind, at };
    }
    out.consumed = capByAt(out.consumed, MAX_CONSUMED);
  }

  if (isRecord(value.chests)) {
    for (const [key, raw] of Object.entries(value.chests)) {
      if (!validKey(key) || !isRecord(raw)) continue;
      if (typeof raw.choice !== "string" || !CHEST_CHOICE_PATTERN.test(raw.choice)) continue;
      const at = intIn(raw.at, 0, MAX_EPOCH);
      if (at === null) continue;
      out.chests[key] = { choice: raw.choice, at };
    }
    out.chests = capByKey(out.chests, MAX_CHESTS);
  }

  if (Array.isArray(value.custom)) {
    const byId = new Map<string, CustomReward>();
    for (const raw of value.custom) {
      if (!isRecord(raw)) continue;
      if (typeof raw.id !== "string" || !validKey(raw.id)) continue;
      if (typeof raw.text !== "string") continue;
      const text = raw.text.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 120);
      if (!text) continue;
      const price = intIn(raw.price, 1, MAX_COST);
      const createdAt = intIn(raw.createdAt, 0, MAX_EPOCH);
      const redeemedAt = intIn(raw.redeemedAt, 0, MAX_EPOCH);
      if (price === null || createdAt === null || redeemedAt === null) continue;
      const prev = byId.get(raw.id);
      if (!prev || createdAt < prev.createdAt) {
        byId.set(raw.id, {
          id: raw.id, text, price, createdAt,
          redeemedAt: Math.max(redeemedAt, prev?.redeemedAt ?? 0),
        });
      } else {
        prev.redeemedAt = Math.max(prev.redeemedAt, redeemedAt);
      }
    }
    out.custom = [...byId.values()]
      .sort((x, y) => x.createdAt - y.createdAt || x.id.localeCompare(y.id))
      .slice(0, MAX_CUSTOM);
  }

  if (isRecord(value.counters)) {
    for (const [key, v] of Object.entries(value.counters)) {
      if (!validKey(key)) continue;
      const n = intIn(v, 0, 1000000);
      if (n === null) continue;
      out.counters[key] = n;
    }
    out.counters = capByKey(out.counters, MAX_COUNTERS);
  }

  if (Array.isArray(value.protectedDays)) {
    const days = new Set<string>();
    for (const d of value.protectedDays) {
      if (typeof d === "string" && validDay(d)) days.add(d);
    }
    out.protectedDays = [...days].sort().slice(-MAX_PROTECTED_DAYS);
  }

  return out;
}

/**
 * Merge two game states without losing or duplicating anything.
 * Commutative and idempotent for states produced by these functions.
 */
export function mergeGame(a: GameState, b: GameState): GameState {
  // Earned: union; a conflicting key keeps the larger grant (e.g. one
  // device paid it partially under the daily cap), earliest timestamp.
  const earned: Record<string, EarnEvent> = { ...a.earned };
  for (const [key, ev] of Object.entries(b.earned)) {
    const cur = earned[key];
    if (!cur) { earned[key] = ev; continue; }
    const winner = ev.stars > cur.stars ? ev : cur;
    const earliest = ev.at < cur.at ? ev : cur;
    earned[key] = { stars: winner.stars, at: earliest.at, day: earliest.day };
  }

  // Purchases: union; a conflicting key keeps the larger cost (never
  // refund by merging), earliest timestamp.
  const purchases: Record<string, Purchase> = { ...a.purchases };
  for (const [key, p] of Object.entries(b.purchases)) {
    const cur = purchases[key];
    purchases[key] = cur
      ? { cost: Math.max(cur.cost, p.cost), at: Math.min(cur.at, p.at) }
      : p;
  }

  const mergeEpochs = (
    x: Record<string, number>, y: Record<string, number>, max: number,
  ): Record<string, number> => {
    const rec: Record<string, number> = { ...x };
    for (const [key, at] of Object.entries(y)) {
      rec[key] = key in rec ? Math.min(rec[key], at) : at;
    }
    return capByKey(rec, max);
  };

  // Equipped: newest selection wins whole; ties break deterministically.
  let equipped = a.equipped;
  if (b.equipped.updated > a.equipped.updated) equipped = b.equipped;
  else if (b.equipped.updated === a.equipped.updated &&
    JSON.stringify(b.equipped) > JSON.stringify(a.equipped)) equipped = b.equipped;

  const consumed: GameState["consumed"] = { ...a.consumed };
  for (const [key, c] of Object.entries(b.consumed)) {
    const cur = consumed[key];
    if (!cur || c.at < cur.at) consumed[key] = c;
  }

  // Chests: first opening wins (a chest can never be re-rolled by sync).
  const chests: GameState["chests"] = { ...a.chests };
  for (const [key, chest] of Object.entries(b.chests)) {
    const cur = chests[key];
    if (!cur || chest.at < cur.at ||
      (chest.at === cur.at && chest.choice < cur.choice)) chests[key] = chest;
  }

  const customById = new Map<string, CustomReward>();
  for (const reward of [...a.custom, ...b.custom]) {
    const cur = customById.get(reward.id);
    if (!cur) { customById.set(reward.id, { ...reward }); continue; }
    const base = reward.createdAt < cur.createdAt ||
      (reward.createdAt === cur.createdAt &&
        (reward.text < cur.text ||
          (reward.text === cur.text && reward.price < cur.price)))
      ? reward : cur;
    customById.set(reward.id, {
      ...base,
      redeemedAt: Math.max(cur.redeemedAt, reward.redeemedAt),
    });
  }
  const custom = [...customById.values()]
    .sort((x, y) => x.createdAt - y.createdAt || x.id.localeCompare(y.id))
    .slice(0, MAX_CUSTOM);

  const counters: Record<string, number> = { ...a.counters };
  for (const [key, n] of Object.entries(b.counters)) {
    counters[key] = Math.max(counters[key] ?? 0, n);
  }

  return {
    earned: capByAt(earned, MAX_EARNED),
    purchases: capByAt(purchases, MAX_PURCHASES),
    owned: mergeEpochs(a.owned, b.owned, MAX_OWNED),
    equipped: { ...equipped },
    consumed: capByAt(consumed, MAX_CONSUMED),
    cards: mergeEpochs(a.cards, b.cards, MAX_CARDS),
    chests: capByKey(chests, MAX_CHESTS),
    missions: mergeEpochs(a.missions, b.missions, MAX_MISSIONS),
    achievements: mergeEpochs(a.achievements, b.achievements, MAX_ACHIEVEMENTS),
    custom,
    counters: capByKey(counters, MAX_COUNTERS),
    protectedDays: [...new Set([...a.protectedDays, ...b.protectedDays])]
      .sort().slice(-MAX_PROTECTED_DAYS),
  };
}

export function totalEarned(game: GameState): number {
  return Object.values(game.earned).reduce((sum, ev) => sum + ev.stars, 0);
}

export function totalSpent(game: GameState): number {
  return Object.values(game.purchases).reduce((sum, p) => sum + p.cost, 0);
}

/** Spendable stars; never negative (see double-spend note above). */
export function starBalance(game: GameState): number {
  return Math.max(0, totalEarned(game) - totalSpent(game));
}

/**
 * Grant stars for a stable earn key. Idempotent: a key that already paid
 * (here or on another device, once merged) pays 0. Non-exempt keys are
 * limited by the daily cap for the local day of `now` (partial grants up
 * to the cap are allowed); review: keys also respect reviewDailyCap.
 * Returns the unchanged game reference when nothing was gained.
 */
export function earnStars(
  game: GameState, key: string, stars: number, now: number,
): { game: GameState; gained: number } {
  if (!validKey(key) || !Number.isFinite(now) || now < 0) return { game, gained: 0 };
  if (key in game.earned) return { game, gained: 0 };
  const requested = Math.min(MAX_STARS_PER_EVENT, Math.floor(stars));
  if (!Number.isFinite(requested) || requested <= 0) return { game, gained: 0 };

  const day = dayKeyOf(now);
  let granted = requested;
  if (!CAP_EXEMPT_PREFIXES.some((prefix) => key.startsWith(prefix))) {
    let todayTotal = 0;
    let todayReview = 0;
    for (const [k, ev] of Object.entries(game.earned)) {
      if (ev.day !== day) continue;
      if (CAP_EXEMPT_PREFIXES.some((prefix) => k.startsWith(prefix))) continue;
      todayTotal += ev.stars;
      if (k.startsWith("review:")) todayReview += ev.stars;
    }
    granted = Math.min(granted, EARN_RULES.dailyCap - todayTotal);
    if (key.startsWith("review:")) {
      granted = Math.min(granted, EARN_RULES.reviewDailyCap - todayReview);
    }
  }
  if (granted <= 0) return { game, gained: 0 };
  return {
    game: { ...game, earned: { ...game.earned, [key]: { stars: granted, at: Math.floor(now), day } } },
    gained: granted,
  };
}

/** Minimal shape buyItem/nextReward need; the data catalog satisfies it. */
export interface PurchasableItem {
  id: string;
  kind: string;
  price: number;
}

const ONE_OFF_KINDS = new Set(["theme", "frame", "title", "mascot"]);
export type BuyReason = "insufficient-stars" | "already-owned" | "invalid-item";

/**
 * Buy a shop item. One-off kinds (theme/frame/title/mascot) can be bought
 * once and land in `owned`; consumables and card packs are repeatable and
 * recorded under `itemId#<uniqueSuffix>` — pass a caller-generated unique
 * suffix (e.g. crypto.randomUUID()) so retries of the same purchase are
 * idempotent instead of double-charging. Without a suffix one is derived
 * from `now` and the existing purchase count.
 */
export function buyItem(
  game: GameState, item: PurchasableItem, now: number, uniqueSuffix?: string,
): { game: GameState; ok: boolean; reason?: BuyReason } {
  if (!item || !validKey(item.id) || item.id.includes("#") ||
    !Number.isFinite(item.price) || item.price <= 0 || item.price > MAX_COST ||
    !Number.isFinite(now) || now < 0) {
    return { game, ok: false, reason: "invalid-item" };
  }
  const price = Math.floor(item.price);
  const at = Math.floor(now);
  const oneOff = ONE_OFF_KINDS.has(item.kind);

  if (oneOff) {
    if (item.id in game.owned || item.id in game.purchases) {
      return { game, ok: false, reason: "already-owned" };
    }
    if (starBalance(game) < price) return { game, ok: false, reason: "insufficient-stars" };
    return {
      game: {
        ...game,
        purchases: { ...game.purchases, [item.id]: { cost: price, at } },
        owned: { ...game.owned, [item.id]: at },
      },
      ok: true,
    };
  }

  const suffix = uniqueSuffix && validKey(uniqueSuffix)
    ? uniqueSuffix
    : `${at}-${Object.keys(game.purchases).filter((k) => k.startsWith(`${item.id}#`)).length}`;
  const key = `${item.id}#${suffix}`;
  if (key in game.purchases) return { game, ok: true }; // idempotent retry
  if (starBalance(game) < price) return { game, ok: false, reason: "insufficient-stars" };
  return {
    game: { ...game, purchases: { ...game.purchases, [key]: { cost: price, at } } },
    ok: true,
  };
}

/** Derived consumable inventory: purchase grants + chest prizes − uses. */
export function consumableBalance(game: GameState, kind: ConsumableKind): number {
  let granted = 0;
  for (const key of Object.keys(game.purchases)) {
    const itemId = key.split("#")[0];
    granted += PURCHASE_GRANTS[itemId]?.[kind] ?? 0;
  }
  for (const chest of Object.values(game.chests)) {
    if (chest.choice === kind) granted += 1;
  }
  let used = 0;
  for (const c of Object.values(game.consumed)) {
    if (c.kind === kind) used += 1;
  }
  return Math.max(0, granted - used);
}

export function hintTokenBalance(game: GameState): number {
  return consumableBalance(game, "hint");
}

export function streakFreezeBalance(game: GameState): number {
  return consumableBalance(game, "freeze");
}

export function quizRetryBalance(game: GameState): number {
  return consumableBalance(game, "retry");
}

/**
 * Spend one consumable unit. `uniqueKey` identifies this specific use —
 * prefer a deterministic key ("hint:lab:knn:step2") so the same use on
 * two devices, or a retried tap, is recorded once. Reusing a key is an
 * idempotent no-op success.
 */
export function consumeConsumable(
  game: GameState, kind: ConsumableKind, uniqueKey: string, now: number,
): { game: GameState; ok: boolean; reason?: "empty" | "invalid-key" } {
  if (!validKey(uniqueKey) || !Number.isFinite(now) || now < 0) {
    return { game, ok: false, reason: "invalid-key" };
  }
  if (uniqueKey in game.consumed) return { game, ok: true };
  if (consumableBalance(game, kind) <= 0) return { game, ok: false, reason: "empty" };
  return {
    game: {
      ...game,
      consumed: { ...game.consumed, [uniqueKey]: { kind, at: Math.floor(now) } },
    },
    ok: true,
  };
}

/**
 * Protect `day` (YYYY-MM-DD) with a streak freeze. Deterministic
 * consumption key, so protecting the same day twice — or on two devices —
 * spends at most one freeze. Already-protected days are a free no-op.
 */
export function useStreakFreeze(
  game: GameState, day: string, now: number,
): { game: GameState; ok: boolean; reason?: "empty" | "invalid-day" } {
  if (!validDay(day)) return { game, ok: false, reason: "invalid-day" };
  if (game.protectedDays.includes(day)) return { game, ok: true };
  const spent = consumeConsumable(game, "freeze", `freeze:${day}`, now);
  if (!spent.ok) return { game, ok: false, reason: "empty" };
  return {
    game: {
      ...spent.game,
      protectedDays: [...spent.game.protectedDays, day].sort().slice(-MAX_PROTECTED_DAYS),
    },
    ok: true,
  };
}

export type EquipSlot = "theme" | "frame" | "title" | "mascot";

/** Equip an owned one-off item (or "" for the default look). */
export function equipItem(
  game: GameState, slot: EquipSlot, itemId: string, now: number,
): { game: GameState; ok: boolean; reason?: "not-owned" } {
  if (itemId !== "" && !(itemId in game.owned)) {
    return { game, ok: false, reason: "not-owned" };
  }
  return {
    game: { ...game, equipped: { ...game.equipped, [slot]: itemId, updated: Math.floor(now) } },
    ok: true,
  };
}

/** Record a collected chapter card (idempotent, keeps first obtained). */
export function grantCard(game: GameState, cardId: string, now: number): GameState {
  if (!validKey(cardId) || cardId in game.cards) return game;
  return { ...game, cards: { ...game.cards, [cardId]: Math.floor(now) } };
}

/**
 * Open a chapter chest with the player's chosen prize. One chest per
 * chapterKey, forever: reopening (or merging another device's opening)
 * keeps the first choice. "stars" pays CHEST_STARS (or opts.stars) via an
 * exempt earn event; "card:<cardId>" grants that card; "hint"/"freeze"/
 * "retry" add one consumable unit via the derived inventory.
 */
export function openChest(
  game: GameState, chapterKey: string, choice: string, now: number,
  opts?: { stars?: number },
): { game: GameState; ok: boolean; gained: number; reason?: "already-open" | "invalid-choice" } {
  if (!validKey(chapterKey) || !CHEST_CHOICE_PATTERN.test(choice)) {
    return { game, ok: false, gained: 0, reason: "invalid-choice" };
  }
  if (chapterKey in game.chests) return { game, ok: false, gained: 0, reason: "already-open" };
  let next: GameState = {
    ...game,
    chests: { ...game.chests, [chapterKey]: { choice, at: Math.floor(now) } },
  };
  let gained = 0;
  if (choice === "stars") {
    const paid = earnStars(next, `chest:${chapterKey}`, opts?.stars ?? CHEST_STARS, now);
    next = paid.game;
    gained = paid.gained;
  } else if (choice.startsWith("card:")) {
    next = grantCard(next, choice.slice("card:".length), now);
  }
  return { game: next, ok: true, gained };
}

/** Add a user-defined reward (e.g. set by a parent); ids are unique. */
export function addCustomReward(
  game: GameState, reward: { id: string; text: string; price: number }, now: number,
): { game: GameState; ok: boolean; reason?: "duplicate" | "invalid" | "full" } {
  const text = typeof reward?.text === "string"
    ? reward.text.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 120) : "";
  if (!reward || !validKey(reward.id) || !text ||
    !Number.isFinite(reward.price) || reward.price <= 0 || reward.price > MAX_COST) {
    return { game, ok: false, reason: "invalid" };
  }
  if (game.custom.some((r) => r.id === reward.id)) return { game, ok: false, reason: "duplicate" };
  if (game.custom.length >= MAX_CUSTOM) return { game, ok: false, reason: "full" };
  return {
    game: {
      ...game,
      custom: [...game.custom, {
        id: reward.id, text, price: Math.floor(reward.price),
        createdAt: Math.floor(now), redeemedAt: 0,
      }],
    },
    ok: true,
  };
}

/**
 * Redeem a custom reward: deducts its price once (purchase key
 * `custom:<id>`, so two devices redeeming offline still pay once) and
 * stamps redeemedAt.
 */
export function redeemCustomReward(
  game: GameState, id: string, now: number,
): { game: GameState; ok: boolean; reason?: "not-found" | "already-redeemed" | "insufficient-stars" } {
  const reward = game.custom.find((r) => r.id === id);
  if (!reward) return { game, ok: false, reason: "not-found" };
  if (reward.redeemedAt > 0 || `custom:${id}` in game.purchases) {
    return { game, ok: false, reason: "already-redeemed" };
  }
  if (starBalance(game) < reward.price) {
    return { game, ok: false, reason: "insufficient-stars" };
  }
  const at = Math.floor(now);
  return {
    game: {
      ...game,
      purchases: { ...game.purchases, [`custom:${id}`]: { cost: reward.price, at } },
      custom: game.custom.map((r) => (r.id === id ? { ...r, redeemedAt: at } : r)),
    },
    ok: true,
  };
}

/** Increment a cumulative stat counter (achievement metrics). */
export function bumpCounter(game: GameState, key: string, by = 1): GameState {
  if (!validKey(key) || !Number.isFinite(by) || by <= 0) return game;
  return {
    ...game,
    counters: { ...game.counters, [key]: (game.counters[key] ?? 0) + Math.floor(by) },
  };
}

/**
 * The next permanent reward to aim for: the cheapest unowned one-off item
 * still above the current balance (missing = stars to go), or — when the
 * balance already covers every unowned item — the cheapest unowned one
 * with missing 0. Consumables/card packs are excluded (always rebuyable,
 * so they would always win). Null when everything permanent is owned.
 */
export function nextReward<T extends PurchasableItem>(
  game: GameState, catalog: readonly T[],
): { item: T; missing: number } | null {
  const candidates = catalog
    .filter((item) => ONE_OFF_KINDS.has(item.kind) && !(item.id in game.owned))
    .sort((x, y) => x.price - y.price || x.id.localeCompare(y.id));
  if (candidates.length === 0) return null;
  const balance = starBalance(game);
  const above = candidates.find((item) => item.price > balance);
  if (above) return { item: above, missing: above.price - balance };
  return { item: candidates[0], missing: 0 };
}

/* ------------------------------ achievements ------------------------------ */

export interface AchievementMetrics {
  lessons: number;
  labs: number;
  reviewGraded: number;
  streak: number;
  quizPerfect: number;
  predictions: number;
}

export type AchievementTier = "bronze" | "silver" | "gold";
export type AchievementMetric = keyof AchievementMetrics;

export interface AchievementDef {
  id: string;
  metric: AchievementMetric;
  tier: AchievementTier;
  threshold: number;
  /** stars paid on claim (exempt from the daily cap) */
  reward: number;
}

const ACHIEVEMENT_TABLE: [AchievementMetric, [number, number, number], [number, number, number]][] = [
  // metric,          thresholds (bronze/silver/gold), rewards
  ["lessons",         [5, 25, 75],     [20, 60, 150]],
  ["labs",            [3, 15, 40],     [30, 80, 200]],
  ["reviewGraded",    [20, 100, 400],  [15, 50, 150]],
  ["streak",          [3, 7, 30],      [15, 50, 200]],
  ["quizPerfect",     [5, 25, 75],     [20, 60, 150]],
  ["predictions",     [10, 50, 150],   [15, 50, 150]],
];

export const ACHIEVEMENT_DEFS: AchievementDef[] = ACHIEVEMENT_TABLE.flatMap(
  ([metric, thresholds, rewards]) =>
    (["bronze", "silver", "gold"] as AchievementTier[]).map((tier, i) => ({
      id: `${metric}-${tier}`,
      metric,
      tier,
      threshold: thresholds[i],
      reward: rewards[i],
    })),
);

/** Alias matching the data-module naming. */
export const achievementDefs = ACHIEVEMENT_DEFS;

/** Every achievement whose threshold the metrics meet (claimable or not). */
export function evaluateAchievements(metrics: AchievementMetrics): AchievementDef[] {
  return ACHIEVEMENT_DEFS.filter((def) => {
    const value = metrics?.[def.metric];
    return typeof value === "number" && Number.isFinite(value) && value >= def.threshold;
  });
}

/**
 * Claim an unlocked achievement: pays its reward once via an exempt earn
 * event and records the claim. Re-claiming is a no-op.
 */
export function claimAchievement(
  game: GameState, def: AchievementDef, now: number,
): { game: GameState; gained: number } {
  if (!def || !validKey(def.id) || def.id in game.achievements) return { game, gained: 0 };
  const paid = earnStars(game, `achievement:${def.id}`, def.reward, now);
  return {
    game: {
      ...paid.game,
      achievements: { ...paid.game.achievements, [def.id]: Math.floor(now) },
    },
    gained: paid.gained,
  };
}

/* ---------------------------- weekly missions ----------------------------- */

/** ISO-8601 week key, e.g. "2026-W52", for the local calendar date. */
export function weekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7; // Mon=1 … Sun=7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum); // Thursday of this week
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/** Monday..Sunday (YYYY-MM-DD) of an ISO week key, or null if malformed. */
export function isoWeekRange(key: string): { start: string; end: string } | null {
  const match = WEEK_PATTERN.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (week < 1 || week > 53) return null;
  // Jan 4 is always in ISO week 1; back up to that week's Monday.
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1) + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  // Reject week 53 in years that only have 52 ISO weeks.
  if (weekKey(new Date(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate())) !== key) {
    return null;
  }
  return { start: fmt(monday), end: fmt(sunday) };
}

export type MissionKind = "lessons" | "labs" | "review" | "activeDays" | "predictions";

export interface MissionDef {
  /** "<weekKey>:<kind>" — also the claim/earn key suffix */
  id: string;
  kind: MissionKind;
  target: number;
  /** stars paid on claim (exempt from the daily cap) */
  reward: number;
}

/** Per-kind difficulty tiers: [target, reward] x3. */
export const MISSION_TIERS: Record<MissionKind, [number, number][]> = {
  lessons: [[3, 25], [5, 40], [8, 60]],
  labs: [[1, 20], [2, 35], [3, 50]],
  review: [[10, 15], [20, 30], [35, 45]],
  activeDays: [[3, 20], [4, 30], [5, 45]],
  predictions: [[5, 15], [10, 25], [15, 40]],
};

/** Alias matching the data-module naming. */
export const missionDefs = MISSION_TIERS;

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * The 3 missions of a week: deterministic in the week key (same on every
 * device, no server needed), 3 distinct kinds. Malformed keys yield [].
 */
export function weeklyMissions(key: string): MissionDef[] {
  if (!isoWeekRange(key)) return [];
  let state = hashSeed(key);
  const rand = () => { // mulberry32
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const kinds = Object.keys(MISSION_TIERS) as MissionKind[];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  return kinds.slice(0, 3).map((kind) => {
    const tiers = MISSION_TIERS[kind];
    const [target, reward] = tiers[Math.floor(rand() * tiers.length)];
    return { id: `${key}:${kind}`, kind, target, reward };
  });
}

const MISSION_PREFIXES: Record<Exclude<MissionKind, "activeDays">, string> = {
  lessons: "lesson:",
  labs: "lab:",
  review: "review:",
  predictions: "prediction:",
};

/**
 * Progress toward a weekly mission, derived from earn events in that ISO
 * week — merge-safe, no separate counters to sync. Counts distinct earn
 * keys of the matching kind (activeDays: distinct days with any
 * non-exempt earning, so claiming a prize never counts as studying).
 */
export function missionProgress(game: GameState, mission: MissionDef): number {
  const key = mission?.id?.slice(0, 8); // "YYYY-Www"
  const range = key ? isoWeekRange(key) : null;
  if (!range) return 0;
  const inWeek = (day: string) => day >= range.start && day <= range.end;
  if (mission.kind === "activeDays") {
    const days = new Set<string>();
    for (const [k, ev] of Object.entries(game.earned)) {
      if (!inWeek(ev.day)) continue;
      if (CAP_EXEMPT_PREFIXES.some((prefix) => k.startsWith(prefix))) continue;
      days.add(ev.day);
    }
    return days.size;
  }
  const prefix = MISSION_PREFIXES[mission.kind];
  let count = 0;
  for (const [k, ev] of Object.entries(game.earned)) {
    if (k.startsWith(prefix) && inWeek(ev.day)) count++;
  }
  return count;
}

/**
 * Claim a completed weekly mission: pays its reward once via an exempt
 * earn event and records the claim. Incomplete or already-claimed
 * missions pay 0.
 */
export function claimMission(
  game: GameState, mission: MissionDef, now: number,
): { game: GameState; gained: number } {
  if (!mission || !validKey(mission.id) || mission.id in game.missions) {
    return { game, gained: 0 };
  }
  if (missionProgress(game, mission) < mission.target) return { game, gained: 0 };
  const paid = earnStars(game, `mission:${mission.id}`, mission.reward, now);
  return {
    game: { ...paid.game, missions: { ...paid.game.missions, [mission.id]: Math.floor(now) } },
    gained: paid.gained,
  };
}
