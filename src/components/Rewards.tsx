"use client";

import { useMemo, useState } from "react";
import type { Lang } from "../data/types";
import {
  ACHIEVEMENT_TEXT, CHAPTER_CARDS, REWARD_TEXT, SHOP_ITEMS,
  type ShopItem,
} from "../data/rewards";
import {
  ACHIEVEMENT_DEFS, CHEST_STARS, addCustomReward, buyItem, claimAchievement,
  claimMission, equipItem, evaluateAchievements, grantCard,
  hintTokenBalance, missionProgress, nextReward, openChest,
  quizRetryBalance, redeemCustomReward, starBalance, streakFreezeBalance,
  useStreakFreeze, weekKey, weeklyMissions,
  type AchievementMetrics, type EquipSlot, type GameState,
} from "../lib/rewards";
import { dayKey } from "../lib/extras";

export interface ChestChapter {
  key: string; // e.g. "adv-0" / "base-2"
  label: string;
  cardId: string;
}

const fill = (tpl: string, n: number, target?: number) =>
  tpl.replace("{n}", String(n)).replace("{target}", String(target ?? ""));

const EXTRA = {
  en: {
    back: "← Back to the map", freezeUse: "Protect today with a freeze",
    freezeUsed: "Today is protected 🧊", chooseCard: "Choose your missing card",
    allCards: "You own every card!", newCard: (name: string) => `New card: ${name} 🎉`,
    customMin: "Minimum price: 50 stars (about a week of study for a real reward).",
    metricNow: (n: number, target: number) => `${n} / ${target}`,
  },
  it: {
    back: "← Torna alla mappa", freezeUse: "Proteggi oggi con un congelamento",
    freezeUsed: "Oggi è protetto 🧊", chooseCard: "Scegli la carta che ti manca",
    allCards: "Hai tutte le carte!", newCard: (name: string) => `Nuova carta: ${name} 🎉`,
    customMin: "Prezzo minimo: 50 stelle (circa una settimana di studio per un premio vero).",
    metricNow: (n: number, target: number) => `${n} / ${target}`,
  },
  de: {
    back: "← Zurück zur Karte", freezeUse: "Heute mit Frostschutz schützen",
    freezeUsed: "Heute ist geschützt 🧊", chooseCard: "Wähle deine fehlende Karte",
    allCards: "Du hast alle Karten!", newCard: (name: string) => `Neue Karte: ${name} 🎉`,
    customMin: "Mindestpreis: 50 Sterne (etwa eine Woche Lernen für eine echte Belohnung).",
    metricNow: (n: number, target: number) => `${n} / ${target}`,
  },
} as const;

export default function Rewards({
  lang, game, metrics, chestChapters, activityDays, updateGame, onBack,
}: {
  lang: Lang;
  game: GameState;
  metrics: AchievementMetrics;
  chestChapters: ChestChapter[];
  activityDays: string[];
  updateGame: (fn: (game: GameState) => GameState) => void;
  onBack: () => void;
}) {
  const t = REWARD_TEXT[lang];
  const x = EXTRA[lang];
  const balance = starBalance(game);
  const next = nextReward(game, SHOP_ITEMS);
  const [notice, setNotice] = useState<string | null>(null);
  const [goldenCard, setGoldenCard] = useState<string>("");
  const [customText, setCustomText] = useState("");
  const [customPrice, setCustomPrice] = useState(100);

  const missingCards = CHAPTER_CARDS.filter((c) => !(c.id in game.cards));
  const missions = useMemo(() => weeklyMissions(weekKey(new Date())), []);
  const unlocked = useMemo(
    () => new Set(evaluateAchievements(metrics).map((d) => d.id)),
    [metrics],
  );
  const today = dayKey(new Date());
  const todayProtected = game.protectedDays.includes(today);
  const freezes = streakFreezeBalance(game);

  const buy = (item: ShopItem) => {
    const now = Date.now();
    let grantedCard: string | null = null;
    updateGame((g) => {
      const res = buyItem(g, item, now, `${now}-${Math.floor(Math.random() * 1e9)}`);
      if (!res.ok) {
        setNotice(res.reason === "already-owned" ? t.alreadyOwned : t.notEnoughStars);
        return g;
      }
      let nextGame = res.game;
      if (item.kind === "cardpack") {
        const missing = CHAPTER_CARDS.filter((c) => !(c.id in nextGame.cards));
        if (missing.length > 0) {
          const pick = item.id === "golden-card-pack" && goldenCard
            ? missing.find((c) => c.id === goldenCard) ?? missing[0]
            : missing[Math.floor(Math.random() * missing.length)];
          grantedCard = pick.name[lang];
          nextGame = grantCard(nextGame, pick.id, now);
        }
      }
      return nextGame;
    });
    if (grantedCard) setNotice(x.newCard(grantedCard));
  };

  const equip = (item: ShopItem) => {
    const slot = item.kind as EquipSlot;
    const isEquipped = game.equipped[slot] === item.id;
    updateGame((g) => equipItem(g, slot, isEquipped ? "" : item.id, Date.now()).game);
  };

  const openChapterChest = (chest: ChestChapter, choice: string) => {
    updateGame((g) => openChest(g, chest.key, choice, Date.now()).game);
  };

  const addCustom = () => {
    const text = customText.trim();
    if (!text || customPrice < 50) return;
    const now = Date.now();
    updateGame((g) => addCustomReward(
      g, { id: `custom-${now}`, text, price: customPrice }, now).game);
    setCustomText("");
  };

  const unopenedChests = chestChapters.filter((c) => !(c.key in game.chests));

  return (
    <main className="step-view">
      <button type="button" className="btn ghost" onClick={onBack}>{x.back}</button>
      <h1>⭐ {t.shopTitle}</h1>
      <p className="challenge-intro">{t.shopSub}</p>
      <p className="hint">{t.earnRules}</p>

      <section className="next-reward" aria-label={t.nextReward}>
        <strong>⭐ {balance} {t.stars}</strong>
        {next ? (
          <>
            <span>
              {t.nextReward}: {next.item.icon} <strong>{next.item.name[lang]}</strong>
              {" · "}
              {next.missing > 0
                ? fill(t.missingStars, next.missing)
                : t.canAffordNow}
            </span>
            <span className="meter" aria-hidden="true">
              <span className="good" style={{
                display: "block", height: "100%", borderRadius: 999,
                width: `${Math.min(100, Math.round((balance / next.item.price) * 100))}%`,
                background: "linear-gradient(90deg,var(--accent2),var(--gold))",
              }} />
            </span>
          </>
        ) : (
          <span>{t.owned} ✓</span>
        )}
      </section>

      {notice && <p className="feedback neutral" role="status">{notice}</p>}

      <h2>{t.inventoryTitle}</h2>
      <div className="stat-row">
        <span className="stat"><strong>{fill(t.hintTokens, hintTokenBalance(game))}</strong></span>
        <span className="stat"><strong>{fill(t.streakFreezes, freezes)}</strong></span>
        <span className="stat"><strong>{fill(t.quizRetries, quizRetryBalance(game))}</strong></span>
      </div>
      {freezes > 0 && !todayProtected && !activityDays.includes(today) && (
        <button type="button" className="btn small"
          onClick={() => updateGame((g) => useStreakFreeze(g, today, Date.now()).game)}>
          🧊 {x.freezeUse}
        </button>
      )}
      {todayProtected && <p className="hint">{x.freezeUsed}</p>}

      {unopenedChests.map((chest) => (
        <section key={chest.key} className="chest-card" aria-label={t.chestTitle}>
          <strong>🎁 {t.chestTitle} · {chest.label}</strong>
          <p style={{ margin: "6px 0 0" }}>{t.chestSub} {t.chestChoose}:</p>
          <div className="chest-choices">
            <button type="button" className="btn primary"
              onClick={() => openChapterChest(chest, "stars")}>
              ⭐ {fill(t.chestChoiceStars, CHEST_STARS)}
            </button>
            <button type="button" className="btn"
              onClick={() => openChapterChest(chest, "hint")}>
              💡 {t.chestChoiceHint}
            </button>
            <button type="button" className="btn"
              onClick={() => openChapterChest(chest, "freeze")}>
              🧊 {t.chestChoiceFreeze}
            </button>
            <button type="button" className="btn"
              onClick={() => openChapterChest(chest, `card:${chest.cardId}`)}>
              🃏 {t.chestChoiceCard}
            </button>
          </div>
        </section>
      ))}

      <h2>{t.missionsTitle}</h2>
      <p className="hint">{t.missionsSub}</p>
      {missions.map((mission) => {
        const progress = Math.min(missionProgress(game, mission), mission.target);
        const claimed = mission.id in game.missions;
        const complete = progress >= mission.target;
        return (
          <div key={mission.id} className="mission-row">
            <span style={{ flex: "1 1 220px" }}>
              <strong>{fill(t.missionKinds[mission.kind], mission.target, mission.target)
                .replace("{target}", String(mission.target))}</strong>
              <br />
              <span className="hint">
                {fill(t.missionProgress, progress, mission.target)} · +{mission.reward} ⭐
              </span>
            </span>
            <span className="meter" aria-hidden="true">
              <span style={{
                display: "block", height: "100%", borderRadius: 999,
                width: `${Math.round((progress / mission.target) * 100)}%`,
                background: "linear-gradient(90deg,var(--accent),var(--pink))",
              }} />
            </span>
            {claimed
              ? <span>✅ {t.missionClaimed}</span>
              : (
                <button type="button" className="btn small primary" disabled={!complete}
                  onClick={() => updateGame((g) => claimMission(g, mission, Date.now()).game)}>
                  {t.missionClaim} +{mission.reward} ⭐
                </button>
              )}
          </div>
        );
      })}

      <h2>{t.achievementsTitle}</h2>
      <p className="hint">{t.achievementsSub}</p>
      {ACHIEVEMENT_DEFS.map((def) => {
        const text = ACHIEVEMENT_TEXT[def.id];
        const claimed = def.id in game.achievements;
        const isUnlocked = unlocked.has(def.id);
        const value = metrics[def.metric];
        return (
          <div key={def.id} className="achievement-row">
            <span style={{ flex: "1 1 240px" }}>
              <span className={`tier tier-${def.tier}`}>{t.tiers[def.tier]}</span>{" "}
              <strong>{text?.name[lang] ?? def.id}</strong>
              <br />
              <span className="hint">
                {(text?.desc[lang] ?? "").replace("{target}", String(def.threshold))}
                {" · "}{x.metricNow(Math.min(value, def.threshold), def.threshold)}
                {" · "}+{def.reward} ⭐
              </span>
            </span>
            {claimed
              ? <span>✅ {t.achievementClaimed}</span>
              : isUnlocked
                ? (
                  <button type="button" className="btn small primary"
                    onClick={() => updateGame((g) => claimAchievement(g, def, Date.now()).game)}>
                    {t.achievementClaim} +{def.reward} ⭐
                  </button>
                )
                : <span className="hint">🔒 {t.achievementLocked}</span>}
          </div>
        );
      })}

      <h2>{t.shopTitle}</h2>
      <div className="shop-grid">
        {SHOP_ITEMS.map((item) => {
          const oneOff = ["theme", "frame", "title", "mascot"].includes(item.kind);
          const owned = item.id in game.owned;
          const equipped = oneOff && game.equipped[item.kind as EquipSlot] === item.id;
          const afford = balance >= item.price;
          const noCardsLeft = item.kind === "cardpack" && missingCards.length === 0;
          return (
            <article key={item.id}
              className={`shop-item ${owned ? "owned" : ""} ${equipped ? "equipped" : ""}`}>
              <span className="shop-icon" aria-hidden="true">{item.icon}</span>
              <strong>{item.name[lang]}</strong>
              <span className="hint">{item.desc[lang]}</span>
              <span className="shop-price">⭐ {item.price} {t.stars}</span>
              {item.id === "golden-card-pack" && missingCards.length > 0 && (
                <label className="control">
                  <span className="control-label">{x.chooseCard}</span>
                  <select value={goldenCard} onChange={(e) => setGoldenCard(e.target.value)}>
                    <option value="">—</option>
                    {missingCards.map((c) => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name[lang]}</option>
                    ))}
                  </select>
                </label>
              )}
              {noCardsLeft && <span className="hint">{x.allCards}</span>}
              {owned && oneOff ? (
                <button type="button" className={`btn small ${equipped ? "" : "primary"}`}
                  onClick={() => equip(item)}>
                  {equipped ? `✅ ${t.equipped} · ${t.unequip}` : t.equip}
                </button>
              ) : (
                <button type="button" className="btn small primary"
                  disabled={!afford || noCardsLeft}
                  title={!afford ? t.notEnoughStars : undefined}
                  onClick={() => buy(item)}>
                  {t.buy} · ⭐ {item.price}
                </button>
              )}
              {!afford && !owned && <span className="hint">{t.notEnoughStars}</span>}
            </article>
          );
        })}
      </div>

      <h2>{t.customTitle}</h2>
      <p className="hint">{t.customSub} {x.customMin}</p>
      {game.custom.map((reward) => (
        <div key={reward.id} className="custom-reward">
          <strong style={{ flex: "1 1 200px" }}>🎁 {reward.text}</strong>
          <span className="shop-price">⭐ {reward.price}</span>
          {reward.redeemedAt > 0
            ? <span>✅ {t.customRedeemed}</span>
            : (
              <button type="button" className="btn small primary"
                disabled={balance < reward.price}
                onClick={() => updateGame((g) => redeemCustomReward(g, reward.id, Date.now()).game)}>
                {t.customRedeem}
              </button>
            )}
        </div>
      ))}
      <form className="custom-form" onSubmit={(e) => { e.preventDefault(); addCustom(); }}>
        <input type="text" value={customText} maxLength={120}
          placeholder={t.customPlaceholder} aria-label={t.customPlaceholder}
          onChange={(e) => setCustomText(e.target.value)} />
        <input type="number" value={customPrice} min={50} max={5000} step={10}
          aria-label={t.customPrice}
          onChange={(e) => setCustomPrice(Number(e.target.value))} />
        <button type="submit" className="btn primary"
          disabled={!customText.trim() || customPrice < 50}>
          {t.customAdd}
        </button>
      </form>

      <h2>{t.cardsTitle}</h2>
      <p className="hint">
        {fill(t.cardsOwned, Object.keys(game.cards).length, CHAPTER_CARDS.length)}
      </p>
      <div className="card-collection">
        {CHAPTER_CARDS.map((card) => {
          const ownedCard = card.id in game.cards;
          return (
            <div key={card.id} className={`collect-card ${ownedCard ? "" : "locked"}`}>
              <span className="shop-icon" aria-hidden="true">{ownedCard ? card.icon : "❓"}</span>
              <strong>{card.name[lang]}</strong>
            </div>
          );
        })}
      </div>
    </main>
  );
}
