/**
 * Reward catalog and UI text (EN/IT/DE) for the star economy.
 * Logic (earning, buying, merging) lives in src/lib/rewards.ts.
 *
 * Price calibration — a serious study session (3 lessons + 1 lab + daily
 * challenge) earns ≈40 stars, the daily cap is 60:
 *  - small  30–60:   1–2 sessions — a first reward within days
 *  - medium 100–180: ≈3–5 sessions, about a week of regular study
 *  - large  300–500: ≈8–13 sessions, a long-term goal
 * Consumables sit in the small band on purpose: they are bought to be
 * used (a hint when stuck, protecting a streak), not saved up for.
 */
import type { Lang } from "./types";
import type { AchievementTier, MissionKind } from "../lib/rewards";

export { ACHIEVEMENT_DEFS as achievementDefs, MISSION_TIERS as missionDefs } from "../lib/rewards";

export type ShopItemKind = "theme" | "frame" | "title" | "mascot" | "consumable" | "cardpack";

export interface ShopItem {
  id: string;
  kind: ShopItemKind;
  icon: string;
  price: number;
  /** accent colour for themes/frames (UI preview + applied style) */
  accent?: string;
  /** consumable units a purchase grants (mirrors lib PURCHASE_GRANTS) */
  grants?: { hintTokens?: number; streakFreezes?: number; quizRetries?: number; cards?: number };
  name: Record<Lang, string>;
  desc: Record<Lang, string>;
}

export const SHOP_ITEMS: ShopItem[] = [
  // ---- themes (one-off, equipped) ----
  {
    id: "theme-ocean", kind: "theme", icon: "🌊", price: 60, accent: "#0ea5e9",
    name: { en: "Ocean Theme", it: "Tema Oceano", de: "Ozean-Design" },
    desc: {
      en: "Calm blue colours across the whole app.",
      it: "Colori blu rilassanti in tutta l'app.",
      de: "Ruhige Blautöne in der ganzen App.",
    },
  },
  {
    id: "theme-sunset", kind: "theme", icon: "🌅", price: 120, accent: "#f97316",
    name: { en: "Sunset Theme", it: "Tema Tramonto", de: "Sonnenuntergang-Design" },
    desc: {
      en: "Warm orange and pink, like the end of a good study day.",
      it: "Arancio e rosa caldi, come la fine di una buona giornata di studio.",
      de: "Warmes Orange und Rosa, wie am Ende eines guten Lerntags.",
    },
  },
  {
    id: "theme-forest", kind: "theme", icon: "🌲", price: 120, accent: "#16a34a",
    name: { en: "Forest Theme", it: "Tema Foresta", de: "Wald-Design" },
    desc: {
      en: "Deep greens for focused, quiet learning.",
      it: "Verdi profondi per studiare concentrati e in tranquillità.",
      de: "Tiefes Grün für ruhiges, konzentriertes Lernen.",
    },
  },
  {
    id: "theme-focus", kind: "theme", icon: "🎯", price: 100, accent: "#334155",
    name: { en: "Focus Theme", it: "Tema Concentrazione", de: "Fokus-Design" },
    desc: {
      en: "High-contrast, distraction-free colours that are easy on the eyes.",
      it: "Colori ad alto contrasto e senza distrazioni, riposanti per gli occhi.",
      de: "Kontrastreiche, ablenkungsfreie Farben, die die Augen schonen.",
    },
  },
  {
    id: "theme-galaxy", kind: "theme", icon: "🌌", price: 300, accent: "#7c3aed",
    name: { en: "Galaxy Theme", it: "Tema Galassia", de: "Galaxie-Design" },
    desc: {
      en: "A starry deep-space look — the theme of true explorers.",
      it: "Un look spaziale pieno di stelle: il tema dei veri esploratori.",
      de: "Ein sternenklarer Weltraum-Look – das Design echter Entdecker.",
    },
  },
  // ---- avatar frames (one-off, equipped) ----
  {
    id: "frame-star", kind: "frame", icon: "⭐", price: 50, accent: "#eab308",
    name: { en: "Star Frame", it: "Cornice Stella", de: "Sternenrahmen" },
    desc: {
      en: "A golden star ring around your avatar.",
      it: "Un anello dorato di stelle intorno al tuo avatar.",
      de: "Ein goldener Sternenring um dein Profilbild.",
    },
  },
  {
    id: "frame-neon", kind: "frame", icon: "💠", price: 150, accent: "#06b6d4",
    name: { en: "Neon Frame", it: "Cornice Neon", de: "Neonrahmen" },
    desc: {
      en: "A glowing neon ring that stands out everywhere.",
      it: "Un anello neon luminoso che si nota ovunque.",
      de: "Ein leuchtender Neonring, der überall auffällt.",
    },
  },
  {
    id: "frame-gold", kind: "frame", icon: "👑", price: 400, accent: "#f59e0b",
    name: { en: "Golden Crown Frame", it: "Cornice Corona d'Oro", de: "Goldener Kronenrahmen" },
    desc: {
      en: "The royal frame. Only long-term learners wear it.",
      it: "La cornice reale. La indossa solo chi studia a lungo.",
      de: "Der königliche Rahmen. Nur Langzeit-Lernende tragen ihn.",
    },
  },
  // ---- titles (one-off, equipped; the name is the title itself) ----
  {
    id: "title-explorer", kind: "title", icon: "🧭", price: 40,
    name: { en: "AI Explorer", it: "Esploratore AI", de: "KI-Entdecker" },
    desc: {
      en: "Show this title under your name.",
      it: "Mostra questo titolo sotto il tuo nome.",
      de: "Zeige diesen Titel unter deinem Namen.",
    },
  },
  {
    id: "title-builder", kind: "title", icon: "🏗️", price: 150,
    name: { en: "Model Builder", it: "Costruttore di Modelli", de: "Modellbauer" },
    desc: {
      en: "For learners who build, not just read.",
      it: "Per chi costruisce, non legge soltanto.",
      de: "Für Lernende, die bauen statt nur zu lesen.",
    },
  },
  {
    id: "title-ai-master", kind: "title", icon: "🎓", price: 500,
    name: { en: "AI Master", it: "Maestro dell'AI", de: "KI-Meister" },
    desc: {
      en: "The highest title in AI Teacher. Earned, never given.",
      it: "Il titolo più alto di AI Teacher. Si conquista, non si regala.",
      de: "Der höchste Titel in AI Teacher. Verdient, nie geschenkt.",
    },
  },
  // ---- mascots (one-off, equipped) ----
  {
    id: "mascot-owl", kind: "mascot", icon: "🦉", price: 100,
    name: { en: "Owl Mascot", it: "Mascotte Gufo", de: "Eulen-Maskottchen" },
    desc: {
      en: "A wise owl cheers you on while you learn.",
      it: "Un gufo saggio ti incoraggia mentre impari.",
      de: "Eine weise Eule feuert dich beim Lernen an.",
    },
  },
  {
    id: "mascot-robot", kind: "mascot", icon: "🤖", price: 180,
    name: { en: "Robot Mascot", it: "Mascotte Robot", de: "Roboter-Maskottchen" },
    desc: {
      en: "Your own little robot study buddy.",
      it: "Il tuo piccolo robot compagno di studio.",
      de: "Dein eigener kleiner Roboter-Lernpartner.",
    },
  },
  {
    id: "mascot-dragon", kind: "mascot", icon: "🐉", price: 450,
    name: { en: "Dragon Mascot", it: "Mascotte Drago", de: "Drachen-Maskottchen" },
    desc: {
      en: "A legendary dragon joins your journey.",
      it: "Un drago leggendario si unisce al tuo viaggio.",
      de: "Ein legendärer Drache begleitet deine Reise.",
    },
  },
  // ---- consumables (repeatable; inventory derived in lib) ----
  {
    id: "hint-tokens-3", kind: "consumable", icon: "💡", price: 40, grants: { hintTokens: 3 },
    name: { en: "Hint Tokens ×3", it: "Gettoni Suggerimento ×3", de: "Tipp-Münzen ×3" },
    desc: {
      en: "Reveal an extra hint step in a lab when you are stuck.",
      it: "Svela un suggerimento extra in un laboratorio quando sei bloccato.",
      de: "Decke einen zusätzlichen Tipp in einem Labor auf, wenn du festhängst.",
    },
  },
  {
    id: "streak-freeze", kind: "consumable", icon: "🧊", price: 60, grants: { streakFreezes: 1 },
    name: { en: "Streak Freeze", it: "Congelamento Serie", de: "Serien-Frostschutz" },
    desc: {
      en: "Protects your streak for one day you cannot study.",
      it: "Protegge la tua serie per un giorno in cui non puoi studiare.",
      de: "Schützt deine Serie an einem Tag, an dem du nicht lernen kannst.",
    },
  },
  {
    id: "quiz-retry", kind: "consumable", icon: "🔄", price: 50, grants: { quizRetries: 1 },
    name: { en: "Quiz Retry", it: "Seconda Chance Quiz", de: "Quiz-Wiederholung" },
    desc: {
      en: "Retry a missed quiz question once, keeping your first-try bonus chance.",
      it: "Riprova una domanda di quiz sbagliata, mantenendo la chance del bonus al primo colpo.",
      de: "Wiederhole eine falsche Quizfrage einmal und behalte die Chance auf den Erstversuch-Bonus.",
    },
  },
  // ---- collectible chapter cards (repeatable) ----
  {
    id: "card-pack", kind: "cardpack", icon: "🃏", price: 100, grants: { cards: 1 },
    name: { en: "Chapter Card Pack", it: "Pacchetto Carta Capitolo", de: "Kapitelkarten-Paket" },
    desc: {
      en: "One surprise chapter card for your collection.",
      it: "Una carta capitolo a sorpresa per la tua collezione.",
      de: "Eine Überraschungs-Kapitelkarte für deine Sammlung.",
    },
  },
  {
    id: "golden-card-pack", kind: "cardpack", icon: "🌟", price: 180, grants: { cards: 1 },
    name: { en: "Golden Card Pack", it: "Pacchetto Carta d'Oro", de: "Goldenes Kartenpaket" },
    desc: {
      en: "Choose the chapter: a card you are still missing, guaranteed.",
      it: "Scegli tu il capitolo: una carta che ti manca ancora, garantita.",
      de: "Du wählst das Kapitel: eine Karte, die dir noch fehlt, garantiert.",
    },
  },
];

export const SHOP_ITEMS_BY_ID: Record<string, ShopItem> = Object.fromEntries(
  SHOP_ITEMS.map((item) => [item.id, item]),
);

/* --------------------------- collectible cards --------------------------- */

export interface ChapterCard {
  id: string;
  icon: string;
  path: "advanced" | "base";
  chapter: number;
  name: Record<Lang, string>;
}

/** 10 Advanced chapters + 5 Base chapters, names matching the course. */
export const CHAPTER_CARDS: ChapterCard[] = [
  { id: "card-adv-0", icon: "🌱", path: "advanced", chapter: 0, name: { en: "Foundations & Data", it: "Fondamenti e Dati", de: "Grundlagen & Daten" } },
  { id: "card-adv-1", icon: "🎓", path: "advanced", chapter: 1, name: { en: "Learning Paradigms", it: "Paradigmi di Apprendimento", de: "Lernparadigmen" } },
  { id: "card-adv-2", icon: "🌳", path: "advanced", chapter: 2, name: { en: "Classic ML Algorithms", it: "Algoritmi ML Classici", de: "Klassische ML-Algorithmen" } },
  { id: "card-adv-3", icon: "🧠", path: "advanced", chapter: 3, name: { en: "Neural Network Basics", it: "Basi delle Reti Neurali", de: "Grundlagen neuronaler Netze" } },
  { id: "card-adv-4", icon: "🏗️", path: "advanced", chapter: 4, name: { en: "Deep Architectures", it: "Architetture Deep", de: "Tiefe Architekturen" } },
  { id: "card-adv-5", icon: "💬", path: "advanced", chapter: 5, name: { en: "Language Models", it: "Modelli di Linguaggio", de: "Sprachmodelle" } },
  { id: "card-adv-6", icon: "🤖", path: "advanced", chapter: 6, name: { en: "Agents & Tools", it: "Agenti e Strumenti", de: "Agenten & Tools" } },
  { id: "card-adv-7", icon: "📚", path: "advanced", chapter: 7, name: { en: "Memory, Retrieval & Evaluation", it: "Memoria, Retrieval e Valutazione", de: "Gedächtnis, Retrieval & Evaluation" } },
  { id: "card-adv-8", icon: "👁️", path: "advanced", chapter: 8, name: { en: "Perception & Applications", it: "Percezione e Applicazioni", de: "Wahrnehmung & Anwendungen" } },
  { id: "card-adv-9", icon: "🛡️", path: "advanced", chapter: 9, name: { en: "Safety, Ethics & Deployment", it: "Sicurezza, Etica e Deployment", de: "Sicherheit, Ethik & Deployment" } },
  { id: "card-base-0", icon: "🤖", path: "base", chapter: 0, name: { en: "What AI is — and data", it: "Cos'è l'AI — e i dati", de: "Was KI ist — und Daten" } },
  { id: "card-base-1", icon: "🏋️", path: "base", chapter: 1, name: { en: "How machines learn", it: "Come imparano le macchine", de: "Wie Maschinen lernen" } },
  { id: "card-base-2", icon: "🧩", path: "base", chapter: 2, name: { en: "Simple algorithms", it: "Algoritmi semplici", de: "Einfache Algorithmen" } },
  { id: "card-base-3", icon: "🎨", path: "base", chapter: 3, name: { en: "Neural networks & generative AI", it: "Reti neurali e AI generativa", de: "Neuronale Netze & generative KI" } },
  { id: "card-base-4", icon: "🛡️", path: "base", chapter: 4, name: { en: "Using AI well", it: "Usare l'AI bene", de: "KI gut nutzen" } },
];

/* ------------------------------ UI text ---------------------------------- */
/* Templates use {n} / {target} placeholders, replaced by the UI. */

export interface RewardText {
  shopTitle: string;
  shopSub: string;
  stars: string;
  balance: string;
  buy: string;
  owned: string;
  equip: string;
  equipped: string;
  unequip: string;
  notEnoughStars: string;
  alreadyOwned: string;
  nextReward: string;
  missingStars: string; // {n}
  canAffordNow: string;
  inventoryTitle: string;
  hintTokens: string; // {n}
  streakFreezes: string; // {n}
  quizRetries: string; // {n}
  chestTitle: string;
  chestSub: string;
  chestChoose: string;
  chestChoiceStars: string; // {n}
  chestChoiceHint: string;
  chestChoiceFreeze: string;
  chestChoiceCard: string;
  chestOpened: string;
  missionsTitle: string;
  missionsSub: string;
  missionClaim: string;
  missionClaimed: string;
  missionProgress: string; // {n} / {target}
  missionKinds: Record<MissionKind, string>; // {target}
  achievementsTitle: string;
  achievementsSub: string;
  achievementClaim: string;
  achievementClaimed: string;
  achievementLocked: string;
  tiers: Record<AchievementTier, string>;
  customTitle: string;
  customSub: string;
  customPlaceholder: string;
  customPrice: string;
  customAdd: string;
  customRedeem: string;
  customRedeemed: string;
  cardsTitle: string;
  cardsOwned: string; // {n} / {target}
  cardNew: string;
  earnRules: string;
}

export const REWARD_TEXT: Record<Lang, RewardText> = {
  en: {
    shopTitle: "Star Shop",
    shopSub: "Earn stars by learning, spend them on real rewards.",
    stars: "stars",
    balance: "Your stars",
    buy: "Buy",
    owned: "Owned",
    equip: "Equip",
    equipped: "Equipped",
    unequip: "Use default",
    notEnoughStars: "Not enough stars yet",
    alreadyOwned: "You already own this",
    nextReward: "Next reward",
    missingStars: "{n} stars to go",
    canAffordNow: "You can afford it now!",
    inventoryTitle: "Your items",
    hintTokens: "Hint tokens: {n}",
    streakFreezes: "Streak freezes: {n}",
    quizRetries: "Quiz retries: {n}",
    chestTitle: "Chapter Chest",
    chestSub: "You finished a chapter! Choose your prize.",
    chestChoose: "Choose your prize",
    chestChoiceStars: "{n} stars",
    chestChoiceHint: "1 hint token",
    chestChoiceFreeze: "1 streak freeze",
    chestChoiceCard: "This chapter's card",
    chestOpened: "Chest opened",
    missionsTitle: "Weekly Missions",
    missionsSub: "Three new missions every week.",
    missionClaim: "Claim",
    missionClaimed: "Claimed",
    missionProgress: "{n} / {target}",
    missionKinds: {
      lessons: "Complete {target} lessons",
      labs: "Finish {target} labs",
      review: "Review {target} cards",
      activeDays: "Study on {target} different days",
      predictions: "Make {target} lesson predictions",
    },
    achievementsTitle: "Achievements",
    achievementsSub: "Bronze, silver and gold milestones — each pays stars.",
    achievementClaim: "Claim",
    achievementClaimed: "Claimed",
    achievementLocked: "Not yet",
    tiers: { bronze: "Bronze", silver: "Silver", gold: "Gold" },
    customTitle: "My Rewards",
    customSub: "Set your own reward and its star price.",
    customPlaceholder: "e.g. 30 minutes of gaming",
    customPrice: "Price in stars",
    customAdd: "Add reward",
    customRedeem: "Redeem",
    customRedeemed: "Redeemed",
    cardsTitle: "Card Collection",
    cardsOwned: "{n} / {target} cards",
    cardNew: "New card!",
    earnRules: "Lessons +5 ⭐ · Labs +15 ⭐ · Daily challenge +10 ⭐ · Review +1 ⭐ per card",
  },
  it: {
    shopTitle: "Negozio delle Stelle",
    shopSub: "Guadagna stelle studiando e spendile in premi veri.",
    stars: "stelle",
    balance: "Le tue stelle",
    buy: "Compra",
    owned: "Comprato",
    equip: "Usa",
    equipped: "In uso",
    unequip: "Usa quello base",
    notEnoughStars: "Non hai ancora abbastanza stelle",
    alreadyOwned: "Ce l'hai già",
    nextReward: "Prossimo premio",
    missingStars: "Mancano {n} stelle",
    canAffordNow: "Puoi comprarlo ora!",
    inventoryTitle: "I tuoi oggetti",
    hintTokens: "Gettoni suggerimento: {n}",
    streakFreezes: "Congelamenti serie: {n}",
    quizRetries: "Seconde chance quiz: {n}",
    chestTitle: "Forziere del Capitolo",
    chestSub: "Hai finito un capitolo! Scegli il tuo premio.",
    chestChoose: "Scegli il premio",
    chestChoiceStars: "{n} stelle",
    chestChoiceHint: "1 gettone suggerimento",
    chestChoiceFreeze: "1 congelamento serie",
    chestChoiceCard: "La carta di questo capitolo",
    chestOpened: "Forziere aperto",
    missionsTitle: "Missioni Settimanali",
    missionsSub: "Tre nuove missioni ogni settimana.",
    missionClaim: "Riscuoti",
    missionClaimed: "Riscossa",
    missionProgress: "{n} / {target}",
    missionKinds: {
      lessons: "Completa {target} lezioni",
      labs: "Finisci {target} laboratori",
      review: "Ripassa {target} carte",
      activeDays: "Studia in {target} giorni diversi",
      predictions: "Fai {target} previsioni nelle lezioni",
    },
    achievementsTitle: "Traguardi",
    achievementsSub: "Tappe bronzo, argento e oro: ognuna paga stelle.",
    achievementClaim: "Riscuoti",
    achievementClaimed: "Riscosso",
    achievementLocked: "Non ancora",
    tiers: { bronze: "Bronzo", silver: "Argento", gold: "Oro" },
    customTitle: "I Miei Premi",
    customSub: "Imposta un premio tuo e il suo prezzo in stelle.",
    customPlaceholder: "es. 30 minuti di videogiochi",
    customPrice: "Prezzo in stelle",
    customAdd: "Aggiungi premio",
    customRedeem: "Riscatta",
    customRedeemed: "Riscattato",
    cardsTitle: "Collezione di Carte",
    cardsOwned: "{n} / {target} carte",
    cardNew: "Nuova carta!",
    earnRules: "Lezioni +5 ⭐ · Laboratori +15 ⭐ · Sfida giornaliera +10 ⭐ · Ripasso +1 ⭐ a carta",
  },
  de: {
    shopTitle: "Sternen-Shop",
    shopSub: "Verdiene Sterne beim Lernen und gib sie für echte Belohnungen aus.",
    stars: "Sterne",
    balance: "Deine Sterne",
    buy: "Kaufen",
    owned: "Gekauft",
    equip: "Verwenden",
    equipped: "Aktiv",
    unequip: "Standard verwenden",
    notEnoughStars: "Noch nicht genug Sterne",
    alreadyOwned: "Das hast du schon",
    nextReward: "Nächste Belohnung",
    missingStars: "Noch {n} Sterne",
    canAffordNow: "Du kannst es dir jetzt leisten!",
    inventoryTitle: "Deine Gegenstände",
    hintTokens: "Tipp-Münzen: {n}",
    streakFreezes: "Serien-Frostschutz: {n}",
    quizRetries: "Quiz-Wiederholungen: {n}",
    chestTitle: "Kapitel-Truhe",
    chestSub: "Du hast ein Kapitel geschafft! Wähle deinen Preis.",
    chestChoose: "Wähle deinen Preis",
    chestChoiceStars: "{n} Sterne",
    chestChoiceHint: "1 Tipp-Münze",
    chestChoiceFreeze: "1 Serien-Frostschutz",
    chestChoiceCard: "Die Karte dieses Kapitels",
    chestOpened: "Truhe geöffnet",
    missionsTitle: "Wochenmissionen",
    missionsSub: "Jede Woche drei neue Missionen.",
    missionClaim: "Abholen",
    missionClaimed: "Abgeholt",
    missionProgress: "{n} / {target}",
    missionKinds: {
      lessons: "Schließe {target} Lektionen ab",
      labs: "Beende {target} Labore",
      review: "Wiederhole {target} Karten",
      activeDays: "Lerne an {target} verschiedenen Tagen",
      predictions: "Mache {target} Vorhersagen in Lektionen",
    },
    achievementsTitle: "Erfolge",
    achievementsSub: "Bronze-, Silber- und Gold-Meilensteine – jeder zahlt Sterne.",
    achievementClaim: "Abholen",
    achievementClaimed: "Abgeholt",
    achievementLocked: "Noch nicht",
    tiers: { bronze: "Bronze", silver: "Silber", gold: "Gold" },
    customTitle: "Meine Belohnungen",
    customSub: "Lege deine eigene Belohnung und ihren Sternenpreis fest.",
    customPlaceholder: "z. B. 30 Minuten Spielen",
    customPrice: "Preis in Sternen",
    customAdd: "Belohnung hinzufügen",
    customRedeem: "Einlösen",
    customRedeemed: "Eingelöst",
    cardsTitle: "Kartensammlung",
    cardsOwned: "{n} / {target} Karten",
    cardNew: "Neue Karte!",
    earnRules: "Lektionen +5 ⭐ · Labore +15 ⭐ · Tages-Challenge +10 ⭐ · Wiederholung +1 ⭐ pro Karte",
  },
};

/* ------------------------- achievement text ------------------------------ */
/* Keyed by achievement id from lib ACHIEVEMENT_DEFS; {target} = threshold. */

export interface AchievementText {
  name: Record<Lang, string>;
  desc: Record<Lang, string>;
}

export const ACHIEVEMENT_TEXT: Record<string, AchievementText> = {
  "lessons-bronze": {
    name: { en: "First Steps", it: "Primi Passi", de: "Erste Schritte" },
    desc: { en: "Complete {target} lessons", it: "Completa {target} lezioni", de: "Schließe {target} Lektionen ab" },
  },
  "lessons-silver": {
    name: { en: "Steady Learner", it: "Studente Costante", de: "Fleißiger Lerner" },
    desc: { en: "Complete {target} lessons", it: "Completa {target} lezioni", de: "Schließe {target} Lektionen ab" },
  },
  "lessons-gold": {
    name: { en: "Course Conqueror", it: "Conquistatore del Corso", de: "Kursbezwinger" },
    desc: { en: "Complete {target} lessons", it: "Completa {target} lezioni", de: "Schließe {target} Lektionen ab" },
  },
  "labs-bronze": {
    name: { en: "Hands On", it: "Mani in Pasta", de: "Anpacker" },
    desc: { en: "Finish {target} labs", it: "Finisci {target} laboratori", de: "Beende {target} Labore" },
  },
  "labs-silver": {
    name: { en: "Lab Regular", it: "Habitué del Laboratorio", de: "Labor-Stammgast" },
    desc: { en: "Finish {target} labs", it: "Finisci {target} laboratori", de: "Beende {target} Labore" },
  },
  "labs-gold": {
    name: { en: "Lab Master", it: "Maestro di Laboratorio", de: "Labor-Meister" },
    desc: { en: "Finish {target} labs", it: "Finisci {target} laboratori", de: "Beende {target} Labore" },
  },
  "reviewGraded-bronze": {
    name: { en: "Memory Warm-Up", it: "Riscaldamento Memoria", de: "Gedächtnis-Aufwärmen" },
    desc: { en: "Review {target} cards", it: "Ripassa {target} carte", de: "Wiederhole {target} Karten" },
  },
  "reviewGraded-silver": {
    name: { en: "Sharp Memory", it: "Memoria di Ferro", de: "Scharfes Gedächtnis" },
    desc: { en: "Review {target} cards", it: "Ripassa {target} carte", de: "Wiederhole {target} Karten" },
  },
  "reviewGraded-gold": {
    name: { en: "Unforgettable", it: "Indimenticabile", de: "Unvergesslich" },
    desc: { en: "Review {target} cards", it: "Ripassa {target} carte", de: "Wiederhole {target} Karten" },
  },
  "streak-bronze": {
    name: { en: "On a Roll", it: "In Serie", de: "Im Lauf" },
    desc: { en: "Reach a {target}-day streak", it: "Raggiungi una serie di {target} giorni", de: "Erreiche eine Serie von {target} Tagen" },
  },
  "streak-silver": {
    name: { en: "One Full Week", it: "Una Settimana Intera", de: "Eine ganze Woche" },
    desc: { en: "Reach a {target}-day streak", it: "Raggiungi una serie di {target} giorni", de: "Erreiche eine Serie von {target} Tagen" },
  },
  "streak-gold": {
    name: { en: "Unstoppable Month", it: "Mese Inarrestabile", de: "Unaufhaltsamer Monat" },
    desc: { en: "Reach a {target}-day streak", it: "Raggiungi una serie di {target} giorni", de: "Erreiche eine Serie von {target} Tagen" },
  },
  "quizPerfect-bronze": {
    name: { en: "Quiz Starter", it: "Quiz Iniziale", de: "Quiz-Starter" },
    desc: { en: "Ace {target} quizzes first try", it: "Azzecca {target} quiz al primo colpo", de: "Bestehe {target} Quizze im ersten Versuch" },
  },
  "quizPerfect-silver": {
    name: { en: "Quiz Pro", it: "Professionista dei Quiz", de: "Quiz-Profi" },
    desc: { en: "Ace {target} quizzes first try", it: "Azzecca {target} quiz al primo colpo", de: "Bestehe {target} Quizze im ersten Versuch" },
  },
  "quizPerfect-gold": {
    name: { en: "Quiz Legend", it: "Leggenda dei Quiz", de: "Quiz-Legende" },
    desc: { en: "Ace {target} quizzes first try", it: "Azzecca {target} quiz al primo colpo", de: "Bestehe {target} Quizze im ersten Versuch" },
  },
  "predictions-bronze": {
    name: { en: "Guessing Game", it: "Gioco di Previsioni", de: "Ratespiel" },
    desc: { en: "Make {target} lesson predictions", it: "Fai {target} previsioni nelle lezioni", de: "Mache {target} Vorhersagen in Lektionen" },
  },
  "predictions-silver": {
    name: { en: "Pattern Spotter", it: "Cacciatore di Schemi", de: "Muster-Entdecker" },
    desc: { en: "Make {target} lesson predictions", it: "Fai {target} previsioni nelle lezioni", de: "Mache {target} Vorhersagen in Lektionen" },
  },
  "predictions-gold": {
    name: { en: "Oracle", it: "Oracolo", de: "Orakel" },
    desc: { en: "Make {target} lesson predictions", it: "Fai {target} previsioni nelle lezioni", de: "Mache {target} Vorhersagen in Lektionen" },
  },
};
