// Logic checks for the star-reward economy (earn/buy/merge/sanitize,
// achievements, weekly missions, catalog completeness).
// Run: node scripts/test-rewards.mjs
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
execSync(
  "npx tsc src/lib/rewards.ts src/data/rewards.ts --module commonjs --target es2020 --outDir /tmp/ai-teacher-rewardtest",
  { stdio: "inherit" },
);
const req = createRequire(import.meta.url);
const R = req("/tmp/ai-teacher-rewardtest/lib/rewards.js");
const D = req("/tmp/ai-teacher-rewardtest/data/rewards.js");
let fail = 0;
const check = (name, cond, extra = "") => {
  console.log(cond ? "OK " : "FAIL", name, extra);
  if (!cond) fail++;
};
const DAY = 24 * 60 * 60 * 1000;
// Local noon, so day buckets are timezone-proof.
const t0 = new Date(2026, 11, 21, 12).getTime(); // Monday 2026-12-21
const item = (id) => D.SHOP_ITEMS_BY_ID[id];
const rich = (stars) => ({
  ...R.EMPTY_GAME,
  earned: { "chest:seed": { stars, at: t0, day: "2026-12-21" } },
});

// earn: idempotent per key, anti-farming on repeats
{
  let g = R.EMPTY_GAME;
  let r = R.earnStars(g, "lesson:adv:knn", R.EARN_RULES.lesson, t0);
  g = r.game;
  check("lesson pays 5", r.gained === 5 && R.starBalance(g) === 5);
  r = R.earnStars(g, "lesson:adv:knn", 5, t0 + DAY);
  check("same lesson next day pays 0 (anti-farming)", r.gained === 0 && r.game === g);
  r = R.earnStars(g, "lab:adv:knn", R.EARN_RULES.lab, t0);
  g = r.game;
  check("lab pays 15", r.gained === 15 && R.starBalance(g) === 20);
  check("repeating lab pays 0", R.earnStars(g, "lab:adv:knn", 15, t0).gained === 0);
  const daily1 = R.earnStars(g, "daily:2026-12-21", R.EARN_RULES.daily, t0);
  const daily2 = R.earnStars(daily1.game, "daily:2026-12-21", 10, t0 + 3600000);
  const daily3 = R.earnStars(daily1.game, "daily:2026-12-22", 10, t0 + DAY);
  check("daily once per day, again next day",
    daily1.gained === 10 && daily2.gained === 0 && daily3.gained === 10);
  check("prediction idempotent per step",
    R.earnStars(g, "prediction:knn:s1", 2, t0).gained === 2 &&
    R.earnStars(R.earnStars(g, "prediction:knn:s1", 2, t0).game, "prediction:knn:s1", 2, t0).gained === 0);
  check("invalid earn inputs pay 0",
    R.earnStars(g, "bad key!", 5, t0).gained === 0 &&
    R.earnStars(g, "lesson:x", 0, t0).gained === 0 &&
    R.earnStars(g, "lesson:x", NaN, t0).gained === 0);
}

// earn: daily cap with partial grant; exempt prefixes bypass it
{
  let g = R.EMPTY_GAME;
  for (let i = 0; i < 4; i++) g = R.earnStars(g, `lab:adv:l${i}`, 15, t0).game; // 60 = cap
  check("daily cap reached at 60", R.starBalance(g) === 60);
  const over = R.earnStars(g, "lesson:adv:extra", 5, t0);
  check("over cap pays 0", over.gained === 0 && over.game === g);
  const nextDay = R.earnStars(g, "lesson:adv:extra", 5, t0 + DAY);
  check("cap resets next day", nextDay.gained === 5);
  let g2 = R.EMPTY_GAME;
  g2 = R.earnStars(g2, "lab:adv:a", 15, t0).game;
  g2 = R.earnStars(g2, "lab:adv:b", 15, t0).game;
  g2 = R.earnStars(g2, "lab:adv:c", 15, t0).game;
  g2 = R.earnStars(g2, "lesson:adv:a", 5, t0).game;
  g2 = R.earnStars(g2, "lesson:adv:b", 5, t0).game; // 55
  const partial = R.earnStars(g2, "lab:adv:d", 15, t0);
  check("partial grant up to cap", partial.gained === 5 && R.starBalance(partial.game) === 60);
  const chest = R.earnStars(partial.game, "chest:adv-0", 30, t0);
  const mission = R.earnStars(chest.game, "mission:2026-W52:lessons", 40, t0);
  const ach = R.earnStars(mission.game, "achievement:lessons-bronze", 20, t0);
  check("chest/mission/achievement exempt from cap",
    chest.gained === 30 && mission.gained === 40 && ach.gained === 20 &&
    R.starBalance(ach.game) === 150);
  check("exempt earnings do not eat tomorrow's cap",
    R.earnStars(ach.game, "lesson:adv:tomorrow", 5, t0 + DAY).gained === 5);
}

// earn: review daily sub-cap
{
  let g = R.EMPTY_GAME;
  let paid = 0;
  for (let i = 0; i < 10; i++) {
    const r = R.earnStars(g, `review:2026-12-21:card${i}`, R.EARN_RULES.reviewCard, t0);
    g = r.game; paid += r.gained;
  }
  check("review capped at 5/day", paid === R.EARN_RULES.reviewDailyCap);
  const tomorrow = R.earnStars(g, "review:2026-12-22:card0", 1, t0 + DAY);
  check("review pays again next day", tomorrow.gained === 1);
  check("same card same day pays once",
    R.earnStars(g, "review:2026-12-21:card0", 1, t0).gained === 0);
}

// buy: insufficient, one-off owned, consumable repeat + idempotent retry
{
  const poor = R.buyItem(rich(30), item("theme-ocean"), t0);
  check("insufficient stars refused", !poor.ok && poor.reason === "insufficient-stars");
  const bought = R.buyItem(rich(100), item("theme-ocean"), t0);
  check("one-off buy deducts and owns",
    bought.ok && R.starBalance(bought.game) === 40 && bought.game.owned["theme-ocean"] === t0);
  const again = R.buyItem(bought.game, item("theme-ocean"), t0 + DAY);
  check("one-off rebuy refused", !again.ok && again.reason === "already-owned" &&
    R.starBalance(again.game) === 40);
  const pack1 = R.buyItem(rich(200), item("hint-tokens-3"), t0, "uuid-1");
  const pack2 = R.buyItem(pack1.game, item("hint-tokens-3"), t0, "uuid-2");
  check("consumable repeatable, grants stack",
    pack2.ok && R.hintTokenBalance(pack2.game) === 6 && R.starBalance(pack2.game) === 120);
  const retry = R.buyItem(pack2.game, item("hint-tokens-3"), t0, "uuid-2");
  check("same unique suffix is idempotent (no double charge)",
    retry.ok && retry.game === pack2.game && R.starBalance(retry.game) === 120);
  check("invalid item refused",
    R.buyItem(rich(100), { id: "bad id!", kind: "theme", price: 10 }, t0).reason === "invalid-item" &&
    R.buyItem(rich(100), { id: "x", kind: "theme", price: -5 }, t0).reason === "invalid-item");
}

// consumables: derived inventory, consumption never resurrects on merge
{
  let g = R.buyItem(rich(200), item("hint-tokens-3"), t0, "u1").game;
  check("hint pack grants 3", R.hintTokenBalance(g) === 3);
  const staleDevice = g; // second device synced at this point
  const used = R.consumeConsumable(g, "hint", "hint:lab:knn:step2", t0);
  g = used.game;
  check("consume decrements", used.ok && R.hintTokenBalance(g) === 2);
  const reUsed = R.consumeConsumable(g, "hint", "hint:lab:knn:step2", t0);
  check("same consumption key idempotent", reUsed.ok && R.hintTokenBalance(reUsed.game) === 2);
  const merged = R.mergeGame(g, staleDevice);
  check("merge with stale device does not resurrect token",
    R.hintTokenBalance(merged) === 2);
  let drained = g;
  drained = R.consumeConsumable(drained, "hint", "hint:a", t0).game;
  drained = R.consumeConsumable(drained, "hint", "hint:b", t0).game;
  const empty = R.consumeConsumable(drained, "hint", "hint:c", t0);
  check("empty inventory refuses", !empty.ok && empty.reason === "empty" &&
    R.hintTokenBalance(drained) === 0);
}

// streak freeze: protect a day once, merge-safe
{
  let g = R.buyItem(rich(200), item("streak-freeze"), t0, "f1").game;
  g = R.buyItem(g, item("streak-freeze"), t0, "f2").game;
  check("two freezes in inventory", R.streakFreezeBalance(g) === 2);
  const used = R.useStreakFreeze(g, "2026-12-22", t0);
  check("freeze protects day", used.ok && used.game.protectedDays.includes("2026-12-22") &&
    R.streakFreezeBalance(used.game) === 1);
  const again = R.useStreakFreeze(used.game, "2026-12-22", t0);
  check("same day protected free", again.ok && R.streakFreezeBalance(again.game) === 1);
  const merged = R.mergeGame(used.game, g); // stale device still has 2
  check("merge keeps protection, no resurrection",
    merged.protectedDays.includes("2026-12-22") && R.streakFreezeBalance(merged) === 1);
  check("invalid day refused", R.useStreakFreeze(g, "2026-13-40", t0).reason === "invalid-day");
}

// chest: one opening per chapter, choices grant correctly
{
  const stars = R.openChest(R.EMPTY_GAME, "adv-0", "stars", t0);
  check("chest stars choice pays", stars.ok && stars.gained === R.CHEST_STARS &&
    R.starBalance(stars.game) === R.CHEST_STARS);
  const reopen = R.openChest(stars.game, "adv-0", "hint", t0 + DAY);
  check("chest cannot reopen/re-roll", !reopen.ok && reopen.reason === "already-open" &&
    R.hintTokenBalance(reopen.game) === 0);
  const hint = R.openChest(R.EMPTY_GAME, "adv-1", "hint", t0);
  const freeze = R.openChest(hint.game, "adv-2", "freeze", t0);
  const card = R.openChest(freeze.game, "adv-3", "card:card-adv-3", t0);
  check("chest hint/freeze/card grants",
    R.hintTokenBalance(card.game) === 1 && R.streakFreezeBalance(card.game) === 1 &&
    card.game.cards["card-adv-3"] === t0);
  check("invalid chest choice refused",
    R.openChest(R.EMPTY_GAME, "adv-4", "jackpot", t0).reason === "invalid-choice");
}

// equip + cards + custom rewards
{
  let g = R.buyItem(rich(200), item("theme-ocean"), t0).game;
  check("equip unowned refused", R.equipItem(g, "theme", "theme-galaxy", t0).reason === "not-owned");
  const equipped = R.equipItem(g, "theme", "theme-ocean", t0 + 1000);
  check("equip owned works", equipped.ok && equipped.game.equipped.theme === "theme-ocean");
  g = R.grantCard(equipped.game, "card-adv-0", t0);
  check("grantCard idempotent", R.grantCard(g, "card-adv-0", t0 + DAY) === g);

  const added = R.addCustomReward(rich(150), { id: "custom-1", text: "30 min gaming", price: 100 }, t0);
  check("custom reward added", added.ok && added.game.custom.length === 1);
  check("custom duplicate id refused",
    R.addCustomReward(added.game, { id: "custom-1", text: "x", price: 1 }, t0).reason === "duplicate");
  const redeemed = R.redeemCustomReward(added.game, "custom-1", t0 + DAY);
  check("custom redeem deducts once", redeemed.ok && R.starBalance(redeemed.game) === 50 &&
    redeemed.game.custom[0].redeemedAt === t0 + DAY);
  check("custom re-redeem refused",
    R.redeemCustomReward(redeemed.game, "custom-1", t0 + 2 * DAY).reason === "already-redeemed");
  const merged = R.mergeGame(redeemed.game, added.game);
  check("merge keeps redemption, single deduction",
    merged.custom[0].redeemedAt === t0 + DAY && R.starBalance(merged) === 50);
}

// merge: union without duplication, commutative, balance never negative
{
  let a = R.EMPTY_GAME;
  a = R.earnStars(a, "lesson:adv:knn", 5, t0).game;
  a = R.earnStars(a, "lab:adv:knn", 15, t0).game;
  let b = R.EMPTY_GAME;
  b = R.earnStars(b, "lesson:adv:knn", 5, t0 + 1000).game; // same lesson, other device
  b = R.earnStars(b, "lesson:adv:trees", 5, t0).game;
  const m = R.mergeGame(a, b);
  check("merge dedupes shared earning, unions the rest",
    Object.keys(m.earned).length === 3 && R.starBalance(m) === 25);
  check("merge commutative",
    JSON.stringify(R.mergeGame(a, b)) === JSON.stringify(R.mergeGame(b, a)));
  check("merge idempotent",
    JSON.stringify(R.mergeGame(m, m)) === JSON.stringify(m) &&
    JSON.stringify(R.mergeGame(m, a)) === JSON.stringify(m));

  // Double-spend: both devices spend the same 100 stars offline.
  const base = rich(100);
  const spendA = R.buyItem(base, item("mascot-owl"), t0).game;
  const spendB = R.buyItem(base, item("theme-focus"), t0 + 1000).game;
  const both = R.mergeGame(spendA, spendB);
  check("double-spend merge: both items kept, balance clamps at 0",
    "mascot-owl" in both.owned && "theme-focus" in both.owned &&
    R.starBalance(both) === 0);
  const later = R.earnStars(both, "chest:adv-9", 30, t0 + DAY);
  check("future earnings offset double-spend deficit (no free stars)",
    R.starBalance(later.game) === 0 &&
    R.starBalance(R.earnStars(later.game, "chest:adv-8", 100, t0 + DAY).game) === 30);

  // Equipped: newest wins; counters max; protectedDays union.
  const eqA = { ...R.EMPTY_GAME, equipped: { theme: "theme-ocean", frame: "", title: "", mascot: "", updated: t0 },
    counters: { reviewGraded: 40 }, protectedDays: ["2026-12-20"] };
  const eqB = { ...R.EMPTY_GAME, equipped: { theme: "theme-galaxy", frame: "", title: "", mascot: "", updated: t0 + DAY },
    counters: { reviewGraded: 25, quizPerfect: 3 }, protectedDays: ["2026-12-22"] };
  const eqM = R.mergeGame(eqA, eqB);
  check("merge equipped newest / counters max / days union",
    eqM.equipped.theme === "theme-galaxy" && eqM.counters.reviewGraded === 40 &&
    eqM.counters.quizPerfect === 3 && eqM.protectedDays.length === 2);
}

// sanitize: garbage in, clean state out
{
  check("sanitize null -> empty",
    JSON.stringify(R.sanitizeGame(null)) === JSON.stringify(R.EMPTY_GAME));
  check("sanitize array/string/number -> empty",
    JSON.stringify(R.sanitizeGame([1, 2])) === JSON.stringify(R.EMPTY_GAME) &&
    JSON.stringify(R.sanitizeGame("junk")) === JSON.stringify(R.EMPTY_GAME));
  const dirty = R.sanitizeGame({
    earned: {
      "lesson:adv:knn": { stars: 5, at: t0, day: "2026-12-21" },
      "bad key!": { stars: 5, at: t0, day: "2026-12-21" },
      "lesson:nan": { stars: NaN, at: t0, day: "2026-12-21" },
      "lesson:inf": { stars: Infinity, at: t0, day: "2026-12-21" },
      "lesson:huge": { stars: 999999, at: t0, day: "2026-12-21" },
      "lesson:badday": { stars: 5, at: t0, day: "2026-02-30" },
      "lesson:neg": { stars: -5, at: t0, day: "2026-12-21" },
    },
    purchases: { "theme-ocean": { cost: 60, at: t0 }, "x#y": { cost: "60", at: t0 } },
    owned: { "theme-ocean": t0, junk: "yes", zero: 0 },
    equipped: { theme: "theme-ocean", frame: 42, title: "bad key!", mascot: "", updated: "soon" },
    consumed: { "hint:a": { kind: "hint", at: t0 }, "hint:b": { kind: "gold", at: t0 } },
    cards: { "card-adv-0": t0 },
    chests: { "adv-0": { choice: "stars", at: t0 }, "adv-1": { choice: "jackpot", at: t0 } },
    missions: { "2026-W52:lessons": t0 },
    achievements: { "lessons-bronze": t0 },
    custom: [
      { id: "c1", text: "  Movie night  ", price: 200, createdAt: t0, redeemedAt: 0 },
      { id: "c2", text: "", price: 10, createdAt: t0, redeemedAt: 0 },
      { id: "bad id", text: "x", price: 10, createdAt: t0, redeemedAt: 0 },
    ],
    counters: { reviewGraded: 12.9, evil: -1, nan: NaN },
    protectedDays: ["2026-12-22", "2026-12-22", "junk", "2026-02-30"],
    hintTokens: 999, // legacy counter field must be ignored
  });
  check("sanitize keeps valid, drops junk",
    Object.keys(dirty.earned).length === 1 && R.starBalance(dirty) === 0 &&
    Object.keys(dirty.purchases).length === 1 &&
    Object.keys(dirty.owned).length === 1 &&
    dirty.equipped.theme === "theme-ocean" && dirty.equipped.frame === "" &&
    dirty.equipped.title === "" && dirty.equipped.updated === 0 &&
    Object.keys(dirty.consumed).length === 1 &&
    Object.keys(dirty.chests).length === 1 &&
    dirty.custom.length === 1 && dirty.custom[0].text === "Movie night" &&
    dirty.counters.reviewGraded === 12 && !("evil" in dirty.counters) &&
    JSON.stringify(dirty.protectedDays) === JSON.stringify(["2026-12-22"]) &&
    !("hintTokens" in dirty));
  const roundTrip = R.sanitizeGame(JSON.parse(JSON.stringify(dirty)));
  check("sanitize is stable on clean state",
    JSON.stringify(roundTrip) === JSON.stringify(dirty));
}

// nextReward: nearest unowned permanent reward
{
  const at0 = R.nextReward(R.EMPTY_GAME, D.SHOP_ITEMS);
  check("nextReward at 0 stars is cheapest permanent (title 40, missing 40)",
    at0.item.id === "title-explorer" && at0.missing === 40);
  const at45 = R.nextReward(rich(45), D.SHOP_ITEMS);
  check("nextReward skips affordable, points at next goal",
    at45.item.id === "frame-star" && at45.missing === 5);
  const ownsCheap = R.buyItem(rich(100), item("title-explorer"), t0).game; // balance 60
  const next = R.nextReward(ownsCheap, D.SHOP_ITEMS);
  check("nextReward excludes owned/consumables, aims above balance",
    next.item.price === 100 && next.missing === 40,
    `${next.item.id} missing ${next.missing}`);
  let whale = rich(100000);
  for (const it of D.SHOP_ITEMS) {
    if (["theme", "frame", "title", "mascot"].includes(it.kind)) {
      whale = R.buyItem(whale, it, t0).game;
    }
  }
  check("nextReward null when all permanent owned",
    R.nextReward(whale, D.SHOP_ITEMS) === null);
}

// achievements: thresholds, tiers, claim once
{
  const none = R.evaluateAchievements(
    { lessons: 0, labs: 0, reviewGraded: 0, streak: 0, quizPerfect: 0, predictions: 0 });
  check("no achievements at zero", none.length === 0);
  const some = R.evaluateAchievements(
    { lessons: 25, labs: 3, reviewGraded: 99, streak: 7, quizPerfect: 0, predictions: 10 });
  const ids = some.map((d) => d.id).sort();
  check("achievement thresholds exact (99 review < silver 100)",
    JSON.stringify(ids) === JSON.stringify(
      ["labs-bronze", "lessons-bronze", "lessons-silver", "predictions-bronze",
       "reviewGraded-bronze", "streak-bronze", "streak-silver"].sort()),
    ids.join(","));
  check("18 achievement defs, 6 metrics x 3 tiers, rewards increasing",
    R.ACHIEVEMENT_DEFS.length === 18 &&
    ["lessons", "labs", "reviewGraded", "streak", "quizPerfect", "predictions"].every((metric) => {
      const tiers = R.ACHIEVEMENT_DEFS.filter((d) => d.metric === metric);
      return tiers.length === 3 &&
        tiers[0].threshold < tiers[1].threshold && tiers[1].threshold < tiers[2].threshold &&
        tiers[0].reward < tiers[1].reward && tiers[1].reward < tiers[2].reward;
    }));
  const def = R.ACHIEVEMENT_DEFS.find((d) => d.id === "lessons-bronze");
  const claimed = R.claimAchievement(R.EMPTY_GAME, def, t0);
  const reclaimed = R.claimAchievement(claimed.game, def, t0 + DAY);
  check("achievement claim pays once, cap-exempt",
    claimed.gained === def.reward && reclaimed.gained === 0 &&
    R.starBalance(reclaimed.game) === def.reward);
  check("garbage metrics unlock nothing",
    R.evaluateAchievements({ lessons: NaN }).length === 0);
}

// weekKey + weekly missions: ISO correctness, determinism, progress, claim
{
  check("weekKey known dates",
    R.weekKey(new Date(2026, 11, 26)) === "2026-W52" &&
    R.weekKey(new Date(2021, 0, 1)) === "2020-W53" &&
    R.weekKey(new Date(2019, 11, 30)) === "2020-W01" &&
    R.weekKey(new Date(2026, 0, 1)) === "2026-W01");
  const range = R.isoWeekRange("2026-W52");
  check("isoWeekRange Mon..Sun",
    range.start === "2026-12-21" && range.end === "2026-12-27",
    JSON.stringify(range));
  check("isoWeekRange rejects malformed / nonexistent week 53",
    R.isoWeekRange("junk") === null && R.isoWeekRange("2026-W54") === null &&
    R.isoWeekRange("2021-W53") === null && R.isoWeekRange("2020-W53") !== null);

  const m1 = R.weeklyMissions("2026-W52");
  const m2 = R.weeklyMissions("2026-W52");
  check("weeklyMissions deterministic, 3 distinct kinds",
    JSON.stringify(m1) === JSON.stringify(m2) && m1.length === 3 &&
    new Set(m1.map((m) => m.kind)).size === 3 &&
    m1.every((m) => m.id === `2026-W52:${m.kind}` && m.target > 0 && m.reward > 0));
  const weeks = ["2026-W01", "2026-W02", "2026-W03", "2026-W04", "2026-W05", "2026-W06"]
    .map((w) => JSON.stringify(R.weeklyMissions(w).map((m) => `${m.kind}:${m.target}`)));
  check("missions vary across weeks", new Set(weeks).size > 1);
  check("weeklyMissions malformed key -> []", R.weeklyMissions("nope").length === 0);

  // Progress from earn events in-week; claim pays once.
  const lessonMission = { id: "2026-W52:lessons", kind: "lessons", target: 3, reward: 25 };
  let g = R.EMPTY_GAME;
  g = R.earnStars(g, "lesson:adv:a", 5, t0).game;
  g = R.earnStars(g, "lesson:adv:b", 5, t0 + DAY).game;
  g = R.earnStars(g, "lesson:adv:old", 5, t0 - 7 * DAY).game; // previous week
  check("missionProgress counts in-week lessons only",
    R.missionProgress(g, lessonMission) === 2);
  check("incomplete mission cannot claim", R.claimMission(g, lessonMission, t0).gained === 0);
  g = R.earnStars(g, "lesson:adv:c", 5, t0 + 2 * DAY).game;
  const claimed = R.claimMission(g, lessonMission, t0 + 2 * DAY);
  check("completed mission claims once",
    claimed.gained === 25 &&
    R.claimMission(claimed.game, lessonMission, t0 + 3 * DAY).gained === 0);
  const activeMission = { id: "2026-W52:activeDays", kind: "activeDays", target: 3, reward: 20 };
  check("activeDays progress = distinct study days (claim day not counted)",
    R.missionProgress(claimed.game, activeMission) === 3);
}

// catalog: completeness, languages, price bands, grants match lib
{
  const items = D.SHOP_ITEMS;
  const byKind = (kind) => items.filter((i) => i.kind === kind);
  check("catalog >= 18 items", items.length >= 18, `${items.length} items`);
  check("catalog composition 4+ themes/3 frames/3 titles/3 mascots/consumables/cardpacks",
    byKind("theme").length >= 4 && byKind("frame").length === 3 &&
    byKind("title").length === 3 && byKind("mascot").length === 3 &&
    byKind("consumable").length >= 3 && byKind("cardpack").length >= 1);
  check("required consumables present",
    ["hint-tokens-3", "streak-freeze", "card-pack"].every((id) => item(id)));
  check("unique item ids", new Set(items.map((i) => i.id)).size === items.length);
  const inBand = (p) => (p >= 30 && p <= 60) || (p >= 100 && p <= 180) || (p >= 300 && p <= 500);
  check("all prices in small/medium/large bands", items.every((i) => inBand(i.price)),
    items.map((i) => `${i.id}:${i.price}`).join(" "));
  check("every band populated",
    items.some((i) => i.price <= 60) && items.some((i) => i.price >= 100 && i.price <= 180) &&
    items.some((i) => i.price >= 300));
  const langs = ["en", "it", "de"];
  check("all items named/described in EN/IT/DE with icon",
    items.every((i) => i.icon && langs.every((l) =>
      i.name[l]?.trim().length > 0 && i.desc[l]?.trim().length > 0)));
  // Grants declared in data must match what lib actually credits.
  const hintBuy = R.buyItem(rich(1000), item("hint-tokens-3"), t0, "g1").game;
  const freezeBuy = R.buyItem(rich(1000), item("streak-freeze"), t0, "g2").game;
  const retryBuy = R.buyItem(rich(1000), item("quiz-retry"), t0, "g3").game;
  check("data grants match lib inventory credit",
    R.hintTokenBalance(hintBuy) === item("hint-tokens-3").grants.hintTokens &&
    R.streakFreezeBalance(freezeBuy) === item("streak-freeze").grants.streakFreezes &&
    R.quizRetryBalance(retryBuy) === item("quiz-retry").grants.quizRetries);

  check("15 chapter cards (10 advanced + 5 base), unique, 3 languages",
    D.CHAPTER_CARDS.length === 15 &&
    D.CHAPTER_CARDS.filter((c) => c.path === "advanced").length === 10 &&
    D.CHAPTER_CARDS.filter((c) => c.path === "base").length === 5 &&
    new Set(D.CHAPTER_CARDS.map((c) => c.id)).size === 15 &&
    D.CHAPTER_CARDS.every((c) => c.icon && langs.every((l) => c.name[l]?.trim().length > 0)));

  const textKeys = (obj, prefix = "") => Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "string" ? [`${prefix}${k}`] : textKeys(v, `${prefix}${k}.`));
  const enKeys = textKeys(D.REWARD_TEXT.en).sort();
  check("REWARD_TEXT same keys + non-empty in EN/IT/DE",
    langs.every((l) => JSON.stringify(textKeys(D.REWARD_TEXT[l]).sort()) === JSON.stringify(enKeys)) &&
    langs.every((l) => enKeys.every((path) => {
      const value = path.split(".").reduce((o, k) => o[k], D.REWARD_TEXT[l]);
      return typeof value === "string" && value.trim().length > 0;
    })), `${enKeys.length} keys`);
  check("mission kind text covers all mission kinds",
    Object.keys(R.MISSION_TIERS).every((kind) =>
      langs.every((l) => D.REWARD_TEXT[l].missionKinds[kind]?.includes("{target}"))));
  check("achievement text for every def in EN/IT/DE",
    R.ACHIEVEMENT_DEFS.every((def) => {
      const text = D.ACHIEVEMENT_TEXT[def.id];
      return text && langs.every((l) =>
        text.name[l]?.trim().length > 0 && text.desc[l]?.includes("{target}"));
    }));
  check("data re-exports achievementDefs/missionDefs",
    D.achievementDefs.length === 18 && Object.keys(D.missionDefs).length === 5);
}

console.log(fail === 0 ? "ALL REWARD CHECKS OK" : `${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
