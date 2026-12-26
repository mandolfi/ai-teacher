"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import type { Concept, Lang, PathStep } from "../data/types";
import { CONCEPT_META, CONCEPT_META_BY_ID, PATH, stepKey } from "../data/concepts-meta";
import { loadConcept } from "../lib/load-concept";
import { loadQuizBank } from "../lib/load-quiz-bank";
import { nextQuizIndex, quizIndexForDay } from "../lib/quiz-rotation";
import Tour from "./Tour";
import LabHints from "./LabHints";
import Narrator from "./Narrator";
import { applyDailyAction, dailyChallenge, dailyStatus, type DailyAction } from "../lib/daily";
import { dueCount } from "../lib/review";
import { CONCEPT_LAB, LABS, LAB_BY_ID } from "../data/labs";
import { LANGS, UI } from "../data/i18n";
import type { LabProps } from "./labs/shared";
import { authClient } from "../lib/auth/client";
import {
  activeBookmarks, dayKey, EMPTY_EXTRAS, markActive, mergeExtras, sanitizeExtras,
  type Extras,
} from "../lib/extras";
import { gradeCard } from "../lib/review";
import { BASE_LAB_META, BASE_LESSON_META, BASE_PATH, baseStepKey } from "../data/base-meta";
import Predict from "./Predict";
import MiniSim from "./MiniSim";
import {
  EARN_RULES, bumpCounter, consumeConsumable, earnStars,
  hintTokenBalance, nextReward, quizRetryBalance, starBalance,
  type GameState,
} from "../lib/rewards";
import { SHOP_ITEMS, SHOP_ITEMS_BY_ID, REWARD_TEXT } from "../data/rewards";
import { streakDays } from "../lib/stats";
import { useHideOnScroll } from "./useHideOnScroll";

/**
 * Labs ARE the chapter-end challenges. Every lab, the flagship explainer
 * and the scene player are code-split (dynamic import) so the initial
 * bundle stays lean; they load when a lesson/challenge is opened.
 */
const loading = () => <p className="hint" style={{ padding: 24 }}>…</p>;
const dyn = (loader: () => Promise<{ default: ComponentType<LabProps> }>) =>
  dynamic(loader, { ssr: false, loading });

const LAB_COMPONENTS: Record<string, ComponentType<LabProps>> = {
  data: dyn(() => import("./labs/DataLab")),
  overfitting: dyn(() => import("./labs/OverfittingLab")),
  rl: dyn(() => import("./labs/RlLab")),
  knn: dyn(() => import("./labs/KnnLab")),
  kmeans: dyn(() => import("./labs/KMeansLab")),
  tree: dyn(() => import("./labs/TreeLab")),
  regression: dyn(() => import("./labs/RegressionLab")),
  pca: dyn(() => import("./labs/PcaLab")),
  gradient: dyn(() => import("./labs/GradientLab")),
  neural: dyn(() => import("./labs/NeuralLab")),
  rnn: dyn(() => import("./labs/RnnLab")),
  diffusion: dyn(() => import("./labs/DiffusionLab")),
  attention: dyn(() => import("./labs/AttentionLab")),
  sampling: dyn(() => import("./labs/SamplingLab")),
  tokenizer: dyn(() => import("./labs/TokenizerLab")),
  agent: dyn(() => import("./labs/AgentLab")),
  multiagent: dyn(() => import("./labs/MultiAgentLab")),
  rag: dyn(() => import("./labs/RagLab")),
  confusion: dyn(() => import("./labs/ConfusionLab")),
  cnn: dyn(() => import("./labs/CnnLab")),
  fairness: dyn(() => import("./labs/FairnessLab")),
  final: dyn(() => import("./labs/FinalLab")),
};

const Explainer = dynamic(() => import("./Explainer"), { ssr: false, loading });
const Review = dynamic(() => import("./Review"), { ssr: false, loading });
const Glossary = dynamic(() => import("./Glossary"), { ssr: false, loading });
const Profile = dynamic(() => import("./Profile"), { ssr: false, loading });
const Search = dynamic(() => import("./Search"), { ssr: false, loading });
const ChapterSheet = dynamic(() => import("./ChapterSheet"), { ssr: false, loading });
const Rewards = dynamic(() => import("./Rewards"), { ssr: false, loading });

const EXTRA_TEXT = {
  en: { review: "Review", profile: "Profile & stats", bookmark: "Bookmark", bookmarked: "Bookmarked",
    all: "All", done: "Done", todo: "To do", marked: "Bookmarked", glossary: "Glossary",
    daily: "Daily challenge", dailyDone: "Done for today", dailyBonus: "bonus",
    dailyReview: (n: number) => `Grade ${n} review cards`,
    dailyLesson: (title: string) => `Complete the lesson: ${title}`,
    dailyLab: (title: string) => `Complete the lab challenge: ${title}`,
    dailyBookmark: "Bookmark a lesson or lab you want to revisit",
    dailyGo: "Go", loadingLesson: "Loading lesson…",
    anotherQ: "Another question", questionOf: (i: number, n: number) => `Question ${i} of ${n} (rotates daily)`,
    sheet: "🖨️ Printable sheet", rewards: "Rewards" },
  it: { review: "Ripasso", profile: "Profilo e statistiche", bookmark: "Segnalibro", bookmarked: "Salvato",
    all: "Tutto", done: "Completate", todo: "Da fare", marked: "Segnalibri", glossary: "Glossario",
    daily: "Sfida del giorno", dailyDone: "Fatta per oggi", dailyBonus: "bonus",
    dailyReview: (n: number) => `Valuta ${n} flashcard di ripasso`,
    dailyLesson: (title: string) => `Completa la lezione: ${title}`,
    dailyLab: (title: string) => `Completa la challenge-laboratorio: ${title}`,
    dailyBookmark: "Salva un segnalibro su una lezione o un laboratorio da rivedere",
    dailyGo: "Vai", loadingLesson: "Carico la lezione…",
    anotherQ: "Un'altra domanda", questionOf: (i: number, n: number) => `Domanda ${i} di ${n} (ruota ogni giorno)`,
    sheet: "🖨️ Scheda stampabile", rewards: "Premi" },
  de: { review: "Wiederholung", profile: "Profil & Statistiken", bookmark: "Lesezeichen", bookmarked: "Gespeichert",
    all: "Alle", done: "Fertig", todo: "Offen", marked: "Lesezeichen", glossary: "Glossar",
    daily: "Tagesaufgabe", dailyDone: "Für heute erledigt", dailyBonus: "Bonus",
    dailyReview: (n: number) => `Bewerte ${n} Wiederholungskarten`,
    dailyLesson: (title: string) => `Schließe die Lektion ab: ${title}`,
    dailyLab: (title: string) => `Schließe die Labor-Herausforderung ab: ${title}`,
    dailyBookmark: "Setze ein Lesezeichen bei einer Lektion oder einem Labor",
    dailyGo: "Los", loadingLesson: "Lektion wird geladen…",
    anotherQ: "Andere Frage", questionOf: (i: number, n: number) => `Frage ${i} von ${n} (rotiert täglich)`,
    sheet: "🖨️ Druckbares Blatt", rewards: "Belohnungen" },
} as const;
const BasePath = dynamic(() => import("./BasePath"), { ssr: false, loading });

export type PathChoice = "base" | "advanced";
const CHOOSER = {
  en: { title: "Choose your path", sub: "You can switch later from your profile. Progress is saved on your account and syncs across devices.",
    base: "Base path", baseDesc: "20 simple lessons for middle-school students, easy lab challenges at the end of each chapter.",
    adv: "Advanced path", advDesc: "100 concepts for final-year students, 22 hands-on lab challenges: agents, MCP, RAG and more.",
    choose: "Start this path", loading: "Loading your account…", profile: "Profile", logout: "Log out",
    synced: "Progress saved on your account", syncing: "Saving…", offline: "Saved on this device (account sync unavailable)",
    switchPath: "Path", baseShort: "Base", advShort: "Advanced" },
  it: { title: "Scegli il tuo percorso", sub: "Puoi cambiare in seguito dal profilo. I progressi sono salvati sul tuo account e sincronizzati tra dispositivi.",
    base: "Percorso Base", baseDesc: "20 lezioni semplici per ragazzi delle medie, challenge-laboratorio facili a fine capitolo.",
    adv: "Percorso Avanzato", advDesc: "100 concetti per studenti dell'ultimo anno, 22 challenge-laboratorio pratiche: agenti, MCP, RAG e altro.",
    choose: "Inizia questo percorso", loading: "Carico il tuo account…", profile: "Profilo", logout: "Esci",
    synced: "Progressi salvati sul tuo account", syncing: "Salvataggio…", offline: "Salvati su questo dispositivo (sync account non disponibile)",
    switchPath: "Percorso", baseShort: "Base", advShort: "Avanzato" },
  de: { title: "Wähle deinen Weg", sub: "Du kannst später im Profil wechseln. Fortschritt wird in deinem Konto gespeichert und geräteübergreifend synchronisiert.",
    base: "Basis-Weg", baseDesc: "20 einfache Lektionen für Schüler der Mittelstufe, leichte Labor-Herausforderungen am Kapitelende.",
    adv: "Fortgeschrittenen-Weg", advDesc: "100 Konzepte für Schüler im Abschlussjahr, 22 praktische Labor-Herausforderungen: Agenten, MCP, RAG und mehr.",
    choose: "Diesen Weg starten", loading: "Konto wird geladen…", profile: "Profil", logout: "Abmelden",
    synced: "Fortschritt in deinem Konto gespeichert", syncing: "Speichern…", offline: "Auf diesem Gerät gespeichert (Konto-Sync nicht verfügbar)",
    switchPath: "Weg", baseShort: "Basis", advShort: "Fortgeschritten" },
} as const;
const ScenePlayer = dynamic(() => import("./scenes/ScenePlayer"), { ssr: false, loading });
const FLAGSHIP = new Set([
  "backpropagation", "gradient-descent", "cnn", "attention-mechanism",
  "transformers", "tokenization", "embeddings", "diffusion-models",
]);

const STORAGE_KEY = "ai-teacher-v1";
const LESSON_XP = 20;
const FIRST_TRY_BONUS = 10;

interface SavedState {
  lang: Lang;
  completed: string[];
  xp: Record<string, number>;
  path?: PathChoice | null;
  extras?: Extras;
}

/** Old questionnaire-challenge keys -> new lab-challenge keys. */
const KEY_MIGRATION: Record<string, string> = {
  "challenge:data-lab": "lab:data",
  "challenge:knn": "lab:knn",
  "challenge:tree": "lab:tree",
  "challenge:neural": "lab:neural",
  "challenge:agent": "lab:agent",
  "challenge:final": "lab:final",
};

function migrate(saved: SavedState): SavedState {
  const completed = new Set<string>();
  const xp: Record<string, number> = {};
  for (const key of saved.completed) completed.add(KEY_MIGRATION[key] ?? key);
  for (const [key, value] of Object.entries(saved.xp ?? {})) {
    const k = KEY_MIGRATION[key] ?? key;
    xp[k] = Math.max(xp[k] ?? 0, value);
  }
  return { lang: saved.lang, completed: [...completed], xp, path: saved.path ?? null,
    extras: sanitizeExtras(saved.extras) };
}

function loadSaved(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedState;
      if (parsed && Array.isArray(parsed.completed)) return migrate(parsed);
    }
  } catch { /* ignore */ }
  return { lang: "en", completed: [], xp: {}, path: null, extras: EMPTY_EXTRAS };
}

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [completed, setCompleted] = useState<string[]>([]);
  const [xpMap, setXpMap] = useState<Record<string, number>>({});
  const [exploreAll, setExploreAll] = useState(false);
  const [view, setView] = useState<
    { type: "map" } | { type: "step"; index: number } | { type: "review" }
    | { type: "profile" } | { type: "glossary" } | { type: "shop" }
    | { type: "sheet"; path: "base" | "advanced"; chapter: number }
  >({ type: "map" });
  const [showTour, setShowTour] = useState(false);
  const [extras, setExtras] = useState<Extras>(EMPTY_EXTRAS);
  const [filter, setFilter] = useState<"all" | "done" | "todo" | "marked">("all");
  const [baseOpenIndex, setBaseOpenIndex] = useState<number | null>(null);
  const [baseStepOpen, setBaseStepOpen] = useState(false);
  const onBaseStepOpenChange = useCallback((open: boolean) => setBaseStepOpen(open), []);
  const [query, setQuery] = useState("");
  const [confetti, setConfetti] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [pathChoice, setPathChoice] = useState<PathChoice | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [user, setUser] = useState<{ name?: string | null; email?: string | null } | null>(null);
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "synced" | "offline">("idle");
  const syncReady = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  // Lesson view (Advanced step, or an open Base lesson): the blue bar
  // disappears on scroll down and returns on scroll up / near the top.
  // Outside lessons the bar behaves exactly as before.
  const inLesson = profileLoaded && pathChoice !== null && (
    view.type === "step"
    || (pathChoice === "base" && view.type === "map" && baseStepOpen)
  );
  const { hidden: barHidden, show: showBar } = useHideOnScroll(inLesson);
  useEffect(() => {
    // A hidden bar must not stay keyboard-focusable while invisible.
    if (headerRef.current) {
      (headerRef.current as HTMLElement & { inert: boolean }).inert = barHidden;
    }
  }, [barHidden]);

  useEffect(() => {
    const saved = loadSaved();
    setLang(saved.lang ?? "en");
    setCompleted(saved.completed);
    setXpMap(saved.xp ?? {});
    setPathChoice(saved.path ?? null);
    setExtras(saved.extras ?? EMPTY_EXTRAS);
    setHydrated(true);
    // First login: merge any localStorage progress into the Neon account
    // (union of completed steps, max XP per step), then keep syncing.
    (async () => {
      try {
        const res = await fetch("/api/progress", { credentials: "same-origin" });
        if (res.status === 401) { window.location.assign("/login"); return; }
        if (!res.ok) throw new Error("progress unavailable");
        const data = await res.json();
        const mergedCompleted = [...new Set([...(data.completed ?? []), ...saved.completed])];
        const mergedXp: Record<string, number> = { ...(data.xp ?? {}) };
        for (const [k, v] of Object.entries(saved.xp ?? {})) mergedXp[k] = Math.max(mergedXp[k] ?? 0, v as number);
        const chosenPath: PathChoice | null = data.profile?.path ?? saved.path ?? null;
        const chosenLang: Lang = data.profile?.lang ?? saved.lang ?? "en";
        const mergedExtras = mergeExtras(
          sanitizeExtras(data.extras), saved.extras ?? EMPTY_EXTRAS);
        setExtras(mergedExtras);
        setCompleted(mergedCompleted);
        setXpMap(mergedXp);
        setPathChoice(chosenPath);
        setLang(chosenLang);
        setUser(data.user ?? null);
        const post = await fetch("/api/progress", {
          method: "POST", credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ path: chosenPath, lang: chosenLang, completed: mergedCompleted, xp: mergedXp, extras: mergedExtras }),
        });
        setSyncState(post.ok ? "synced" : "offline");
      } catch {
        setSyncState("offline");
      } finally {
        syncReady.current = true;
        setProfileLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const state: SavedState = { lang, completed, xp: xpMap, path: pathChoice, extras };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
    document.documentElement.lang = lang;
  }, [lang, completed, xpMap, pathChoice, extras, hydrated]);

  useEffect(() => {
    if (!profileLoaded || !syncReady.current) return;
    setSyncState("syncing");
    const id = setTimeout(() => {
      fetch("/api/progress", {
        method: "POST", credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: pathChoice, lang, completed, xp: xpMap, extras }),
      }).then((r) => setSyncState(r.ok ? "synced" : "offline"))
        .catch(() => setSyncState("offline"));
    }, 700);
    return () => clearTimeout(id);
  }, [lang, completed, xpMap, pathChoice, extras, profileLoaded]);

  const t = UI[lang];
  const completedSet = useMemo(() => new Set(completed), [completed]);
  const totalXp = useMemo(() => Object.entries(xpMap)
    .filter(([k]) => pathChoice === "base" ? k.startsWith("base-") : !k.startsWith("base-"))
    .reduce((a, [, b]) => a + b, 0), [xpMap, pathChoice]);
  const level = 1 + Math.floor(totalXp / 300);
  const firstIncomplete = PATH.findIndex((s) => !completedSet.has(stepKey(s)));
  const pathDone = PATH.filter((s) => completedSet.has(stepKey(s))).length;
  const progressPct = Math.round((pathDone / PATH.length) * 100);

  const isUnlocked = (index: number) =>
    exploreAll || completedSet.has(stepKey(PATH[index])) ||
    index <= (firstIncomplete === -1 ? PATH.length : firstIncomplete);

  const awardKey = (key: string, xp: number) => {
    setExtras((e) => markActive(e, new Date()));
    if (completedSet.has(key)) return;
    dailyAction({ type: "step-completed", key });
    const isLab = key.startsWith("lab:") || key.startsWith("base-lab:");
    earn(isLab ? `lab:${key}` : `lesson:${key}`,
      isLab ? EARN_RULES.lab : EARN_RULES.lesson);
    setCompleted((c) => [...c, key]);
    setXpMap((m) => ({ ...m, [key]: Math.max(m[key] ?? 0, xp) }));
    setConfetti(Date.now());
    setTimeout(() => setConfetti(0), 2200);
  };
  const award = (step: PathStep, xp: number) => awardKey(stepKey(step), xp);

  const bookmarks = useMemo(() => activeBookmarks(extras), [extras]);

  // Daily challenge: deterministic for date+path, feasible for this user.
  const daily = useMemo(() => {
    const cardIds: string[] = [];
    for (const key of completed) {
      if (key.startsWith("lesson:")) {
        const id = key.slice(7);
        cardIds.push(`adv:${id}:t0`, `adv:${id}:t1`, `adv:${id}:t2`, `adv:${id}:quiz`);
      } else if (key.startsWith("base-lesson:")) {
        const id = key.slice(12);
        cardIds.push(`base:${id}:t0`, `base:${id}:t1`, `base:${id}:t2`, `base:${id}:quiz`);
      }
    }
    const nextAdv = PATH.find((s) => !completedSet.has(stepKey(s)));
    const nextBase = BASE_PATH.find((s) => !completedSet.has(baseStepKey(s)));
    const next = pathChoice === "base" ? nextBase : nextAdv;
    const nextKey = next
      ? pathChoice === "base"
        ? baseStepKey(next as (typeof BASE_PATH)[number])
        : stepKey(next as PathStep)
      : null;
    return dailyChallenge(new Date(), {
      path: pathChoice ?? "advanced",
      dueCards: dueCount(cardIds, extras.review, Date.now()),
      nextLessonKey: next && next.kind === "lesson" ? nextKey : null,
      nextLabKey: next && next.kind === "lab" ? nextKey : null,
    });
  }, [completed, completedSet, extras.review, pathChoice]);
  const dailyState = dailyStatus(extras, new Date(), daily);

  const earnStarsInDaily = (key: string) => {
    setExtras((e) => ({
      ...e,
      game: earnStars(e.game, key, EARN_RULES.daily, Date.now()).game,
    }));
  };

  const dailyAction = (action: DailyAction) => {
    setExtras((e) => {
      const { extras: next, justCompleted } = applyDailyAction(
        e, new Date(), daily, action, Date.now());
      if (justCompleted) {
        const day = new Date();
        const key = `daily:${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
        setXpMap((m) => ({ ...m, [key]: Math.max(m[key] ?? 0, daily.bonusXp) }));
        earnStarsInDaily(key);
        setConfetti(Date.now());
        setTimeout(() => setConfetti(0), 2200);
      }
      return markActive(next, new Date());
    });
  };

  const toggleBookmark = (key: string) => {
    if (!bookmarks.has(key)) dailyAction({ type: "bookmark-added" });
    const now = Date.now();
    setExtras((e) => ({
      ...e,
      bookmarks: {
        ...e.bookmarks,
        [key]: bookmarks.has(key) ? { at: 0, updated: now } : { at: now, updated: now },
      },
    }));
  };

  const revealHint = (key: string, level: number) => {
    setExtras((e) => ({
      ...e,
      hints: { ...e.hints, [key]: { level, updated: Date.now() } },
    }));
  };

  const updateGame = (fn: (game: GameState) => GameState) => {
    setExtras((e) => ({ ...e, game: fn(e.game) }));
  };

  const earn = (key: string, stars: number) => {
    updateGame((g) => earnStars(g, key, stars, Date.now()).game);
  };

  // Retroactive stars for progress made before the star economy existed:
  // one idempotent earn event per already-completed step.
  useEffect(() => {
    if (!profileLoaded || completed.length === 0) return;
    setExtras((e) => {
      let game = e.game;
      let changed = false;
      for (const key of completed) {
        const isLab = key.startsWith("lab:") || key.startsWith("base-lab:");
        const earnKey = isLab ? `lab:${key}` : `lesson:${key}`;
        if (!(earnKey in game.earned)) {
          // Backdate spread over past days so the daily cap does not eat
          // retroactive earnings: one event per day going backwards.
          const idx = Object.keys(game.earned).length;
          const when = Date.now() - (idx + 1) * 86400000;
          const res = earnStars(game, earnKey,
            isLab ? EARN_RULES.lab : EARN_RULES.lesson, when);
          if (res.gained > 0) { game = res.game; changed = true; }
        }
      }
      return changed ? { ...e, game } : e;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoaded]);

  const closeTour = () => {
    setShowTour(false);
    setExtras((e) => e.tourDoneAt > 0 ? e : { ...e, tourDoneAt: Date.now() });
  };

  const gradeReview = (cardId: string, known: boolean) => {
    dailyAction({ type: "review-graded" });
    const todayKey = dayKey(new Date());
    setExtras((e) => {
      const gradedToday = Object.keys(e.game.earned)
        .filter((k) => k.startsWith(`review:${todayKey}:`)).length;
      let game = bumpCounter(e.game, "reviewGraded");
      game = earnStars(game, `review:${todayKey}:${gradedToday + 1}`,
        EARN_RULES.reviewCard, Date.now()).game;
      return { ...e, game };
    });
    setExtras((e) => markActive({
      ...e,
      review: { ...e.review, [cardId]: gradeCard(e.review[cardId], known, Date.now()) },
    }, new Date()));
  };

  const predictionsDone = useMemo(() => new Set(
    Object.keys(extras.game.earned)
      .filter((k) => k.startsWith("prediction:"))
      .map((k) => k.slice("prediction:".length)),
  ), [extras.game.earned]);

  const onPredict = (key: string, correctFirstTry: boolean) => {
    setExtras((e) => {
      let game = bumpCounter(e.game, "predictions");
      game = earnStars(game, `prediction:${key}`,
        EARN_RULES.prediction, Date.now()).game;
      if (correctFirstTry) game = bumpCounter(game, "predictionsCorrect");
      return markActive({ ...e, game }, new Date());
    });
  };

  const onQuizPerfect = () => {
    updateGame((g) => bumpCounter(g, "quizPerfect"));
  };

  const useHintToken = (key: string) => {
    setExtras((e) => {
      const spent = consumeConsumable(e.game, "hint", `hint-token:${key}`, Date.now());
      if (!spent.ok) return e;
      return {
        ...e,
        game: spent.game,
        hints: { ...e.hints, [key]: { level: 3, updated: Date.now() } },
      };
    });
  };

  const useQuizRetry = (key: string): boolean => {
    if (quizRetryBalance(extras.game) <= 0) return false;
    updateGame((g) =>
      consumeConsumable(g, "retry", `retry:${key}:${Date.now()}`, Date.now()).game);
    return true;
  };

  /** Open any step by key (search results, bookmarks), switching path if needed. */
  const openKey = (key: string) => {
    if (key.startsWith("base-")) {
      const index = BASE_PATH.findIndex((s) => baseStepKey(s) === key);
      setPathChoice("base");
      setBaseOpenIndex(index >= 0 ? index : null);
      setView({ type: "map" });
      return;
    }
    const index = PATH.findIndex((s) => stepKey(s) === key);
    if (index >= 0) {
      setPathChoice("advanced");
      setExploreAll(true);
      openStep(index);
    }
  };

  const resetCurrentPath = () => {
    const isBaseKey = (k: string) => k.startsWith("base-");
    const keep = (k: string) => pathChoice === "base" ? !isBaseKey(k) : isBaseKey(k);
    setCompleted((c) => c.filter(keep));
    setXpMap((m) => Object.fromEntries(Object.entries(m).filter(([k]) => keep(k))));
    fetch("/api/progress", {
      method: "POST", credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ resetPath: pathChoice ?? "advanced" }),
    }).catch(() => { /* local reset already applied */ });
  };

  const logout = async () => {
    try { await authClient.signOut(); } catch { /* still leave */ }
    window.location.assign("/");
  };

  const openStep = (index: number) => {
    setView({ type: "step", index });
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth" }));
  };

  const openLabChallenge = (labId: string) => {
    const index = PATH.findIndex((s) => s.kind === "lab" && s.labId === labId);
    if (index >= 0) openStep(index);
  };

  const stars = starBalance(extras.game);
  const next = nextReward(extras.game, SHOP_ITEMS);
  const metrics = {
    lessons: completed.filter((k) => k.startsWith("lesson:") || k.startsWith("base-lesson:")).length,
    labs: completed.filter((k) => k.startsWith("lab:") || k.startsWith("base-lab:")).length,
    reviewGraded: extras.game.counters.reviewGraded ?? 0,
    streak: streakDays(extras.activityDays, new Date(), extras.game.protectedDays),
    quizPerfect: extras.game.counters.quizPerfect ?? 0,
    predictions: extras.game.counters.predictions ?? 0,
  };
  const chestChapters = [
    ...Array.from({ length: 10 }, (_, chapter) => {
      const keys = PATH.filter((step) => (step.kind === "lesson"
          ? CONCEPT_META_BY_ID[step.conceptId].chapter
          : LAB_BY_ID[step.labId].chapter) === chapter).map(stepKey);
      return keys.length > 0 && keys.every((k) => completedSet.has(k))
        ? { key: `adv-${chapter}`, label: `${t.chapter} ${chapter + 1} · ${t.chapters[chapter]}`,
            cardId: `card-adv-${chapter}` }
        : null;
    }),
    ...Array.from({ length: 5 }, (_, chapter) => {
      const keys = BASE_PATH
        .filter((step) => (step.kind === "lesson"
          ? BASE_LESSON_META.find((l) => l.id === step.id)!.chapter
          : BASE_LAB_META.find((l) => l.id === step.id)!.chapter) === chapter)
        .map(baseStepKey);
      return keys.length > 0 && keys.every((k) => completedSet.has(k))
        ? { key: `base-${chapter}`,
            label: `${t.chapter} ${chapter + 1} · ${CHOOSER[lang].baseShort}`,
            cardId: `card-base-${chapter}` }
        : null;
    }),
  ].filter((c): c is NonNullable<typeof c> => c !== null);
  const unopenedChest = chestChapters.some((c) => !(c.key in extras.game.chests));
  const equippedTheme = extras.game.equipped.theme.replace(/^theme-/, "");
  const equippedMascot = SHOP_ITEMS_BY_ID[extras.game.equipped.mascot];
  const equippedTitle = SHOP_ITEMS_BY_ID[extras.game.equipped.title];
  const equippedFrame = extras.game.equipped.frame;

  const badges = [
    { id: "first", icon: "🌱", earned: completed.some((k) => k.startsWith("lesson:")) },
    { id: "explorer", icon: "🗂️", earned: completedSet.has("lab:data") },
    { id: "builder", icon: "🧠", earned: completedSet.has("lab:neural") },
    { id: "architect", icon: "🤖", earned: completedSet.has("lab:agent") },
    { id: "champion", icon: "🏆", earned: pathDone >= PATH.length },
  ] as const;

  const stepTitle = (step: PathStep): string =>
    step.kind === "lesson"
      ? CONCEPT_META_BY_ID[step.conceptId].title[lang]
      : LAB_BY_ID[step.labId].title[lang];

  const stepChapter = (step: PathStep): number =>
    step.kind === "lesson"
      ? CONCEPT_META_BY_ID[step.conceptId].chapter
      : LAB_BY_ID[step.labId].chapter;

  const matches = (step: PathStep) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    if (step.kind === "lab") return stepTitle(step).toLowerCase().includes(q) || step.labId.includes(q);
    const c = CONCEPT_META_BY_ID[step.conceptId];
    return (
      c.id.includes(q) ||
      c.title.en.toLowerCase().includes(q) ||
      c.title[lang].toLowerCase().includes(q)
    );
  };

  const nextRewardCard = (
    <button type="button" className="next-reward" style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
      onClick={() => setView({ type: "shop" })}>
      <strong>⭐ {stars}</strong>
      {next ? (
        <>
          <span>
            {REWARD_TEXT[lang].nextReward}: {next.item.icon}{" "}
            <strong>{next.item.name[lang]}</strong>
            {" · "}
            {next.missing > 0
              ? REWARD_TEXT[lang].missingStars.replace("{n}", String(next.missing))
              : REWARD_TEXT[lang].canAffordNow}
            {unopenedChest ? " · 🎁" : ""}
          </span>
          <span className="meter" aria-hidden="true">
            <span style={{
              display: "block", height: "100%", borderRadius: 999,
              width: `${Math.min(100, Math.round((stars / next.item.price) * 100))}%`,
              background: "linear-gradient(90deg,var(--accent2),var(--gold))",
            }} />
          </span>
        </>
      ) : <span>🏆 {REWARD_TEXT[lang].owned}</span>}
    </button>
  );

  return (
    <div className={`app${inLesson ? " in-lesson" : ""}${barHidden ? " bar-hidden" : ""}`}
      ref={topRef} data-theme={equippedTheme || undefined}
      data-bar-hidden={barHidden || undefined}>
      {confetti > 0 && (
        <div className="confetti" key={confetti} aria-hidden="true">
          {Array.from({ length: 42 }).map((_, i) => (
            <span key={i} style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${(i % 9) * 0.09}s`,
              background: ["#6c5ce7", "#00b894", "#fdcb6e", "#fd79a8", "#0984e3"][i % 5],
            }} />
          ))}
        </div>
      )}

      <header className="topbar" ref={headerRef}
        aria-hidden={barHidden || undefined} onFocus={showBar}>
        <div className="brand">
          <span className="avatar-frame" data-frame={equippedFrame || undefined} aria-hidden="true">
            {equippedMascot?.icon ?? "🎓"}
          </span>{" "}
          AI Teacher
          {equippedTitle && (
            <small style={{ display: "block", fontSize: ".72rem", color: "var(--gold)" }}>
              {equippedTitle.icon} {equippedTitle.name[lang]}
            </small>
          )}
        </div>
        <div className="lesson-progress" aria-hidden="true">
          <div style={{ width: `${progressPct}%` }} />
        </div>
        <span className="slim-stars">⭐ {stars}</span>
        <div className="hud">
          <button type="button" className="hud-item" style={{ border: 0, cursor: "pointer" }}
            onClick={() => setView({ type: "shop" })}
            aria-label={EXTRA_TEXT[lang].rewards}>
            ⭐ {stars}{unopenedChest ? " 🎁" : ""}
          </button>
          <span className="hud-item">✨ {totalXp} {t.xp}</span>
          <span className="hud-item">🏅 {t.level} {level}</span>
          <span className="hud-item hide-mobile">{pathDone}/{PATH.length}</span>
        </div>
        <nav className="lang-switch" aria-label="Language">
          {LANGS.map((l) => (
            <button key={l.code} className={lang === l.code ? "active" : ""} onClick={() => setLang(l.code)}>
              {l.label}
            </button>
          ))}
        </nav>
        {profileLoaded && pathChoice && (
          <div className="profile-bar">
            <span className="hud-item hide-mobile" title={user?.email ?? undefined}>
              👤 {user?.name || user?.email || CHOOSER[lang].profile}
            </span>
            <label className="path-switch">
              <span>{CHOOSER[lang].switchPath}</span>
              <select value={pathChoice} onChange={(e) => { setPathChoice(e.target.value as PathChoice); setView({ type: "map" }); }}>
                <option value="base">{CHOOSER[lang].baseShort}</option>
                <option value="advanced">{CHOOSER[lang].advShort}</option>
              </select>
            </label>
            <button className="btn small ghost light" onClick={logout}>{CHOOSER[lang].logout}</button>
          </div>
        )}
      </header>
      {profileLoaded && (
        <p className="sync-line" aria-live="polite">
          {syncState === "syncing" ? `☁️ ${CHOOSER[lang].syncing}`
            : syncState === "offline" ? `💾 ${CHOOSER[lang].offline}`
            : `☁️ ${CHOOSER[lang].synced}`}
        </p>
      )}

      {profileLoaded && pathChoice && (showTour ||
        (extras.tourDoneAt === 0 && completed.length === 0)) && (
        <Tour lang={lang} onClose={closeTour} />
      )}

      {!profileLoaded ? (
        <main className="step-view"><p className="hint">{CHOOSER[lang].loading}</p></main>
      ) : pathChoice === null ? (
        <main className="step-view chooser">
          <h1>{CHOOSER[lang].title}</h1>
          <p className="challenge-intro">{CHOOSER[lang].sub}</p>
          <div className="chooser-grid">
            <button className="chooser-card" onClick={() => setPathChoice("base")}>
              <span className="chooser-icon">🌱</span>
              <strong>{CHOOSER[lang].base}</strong>
              <span>{CHOOSER[lang].baseDesc}</span>
              <span className="btn primary">{CHOOSER[lang].choose} →</span>
            </button>
            <button className="chooser-card" onClick={() => setPathChoice("advanced")}>
              <span className="chooser-icon">🚀</span>
              <strong>{CHOOSER[lang].adv}</strong>
              <span>{CHOOSER[lang].advDesc}</span>
              <span className="btn primary">{CHOOSER[lang].choose} →</span>
            </button>
          </div>
        </main>
      ) : view.type === "sheet" ? (
        <ChapterSheet path={view.path} chapter={view.chapter} lang={lang}
          onBack={() => setView({ type: "map" })} />
      ) : view.type === "review" ? (
        <Review lang={lang} completed={completedSet} extras={extras}
          onGrade={gradeReview} onBack={() => setView({ type: "map" })} />
      ) : view.type === "glossary" ? (
        <Glossary lang={lang} onBack={() => setView({ type: "map" })}
          onOpenKey={openKey} />
      ) : view.type === "shop" ? (
        <Rewards lang={lang} game={extras.game} metrics={metrics}
          chestChapters={chestChapters} activityDays={extras.activityDays}
          updateGame={updateGame} onBack={() => setView({ type: "map" })} />
      ) : view.type === "profile" ? (
        <Profile lang={lang}
          userName={user?.name || user?.email || CHOOSER[lang].profile}
          completed={completedSet} xpMap={xpMap} extras={extras}
          badges={badges.map((b) => ({ icon: b.icon, name: t.badgeNames[b.id], earned: b.earned }))}
          onBack={() => setView({ type: "map" })} onOpenKey={openKey}
          onReplayTour={() => { setView({ type: "map" }); setShowTour(true); }}
          onAccountDeleted={() => {
            try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
            window.location.assign("/");
          }} />
      ) : pathChoice === "base" ? (
        <main>
          <section className="hero">
            <p className="tagline">{CHOOSER[lang].base}</p>
            <div className="hero-actions">
              <label className="explore-toggle">
                <input type="checkbox" checked={exploreAll} onChange={(e) => setExploreAll(e.target.checked)} />
                <span><strong>{t.exploreAll}</strong><small>{t.exploreHint}</small></span>
              </label>
              <button type="button" className="btn" onClick={() => setView({ type: "review" })}>
                🃏 {EXTRA_TEXT[lang].review}
              </button>
              <button type="button" className="btn" onClick={() => setView({ type: "profile" })}>
                👤 {EXTRA_TEXT[lang].profile}
              </button>
              <button type="button" className="btn" onClick={() => setView({ type: "glossary" })}>
                📖 {EXTRA_TEXT[lang].glossary}
              </button>
              <button type="button" className="btn" onClick={() => setView({ type: "shop" })}>
                ⭐ {EXTRA_TEXT[lang].rewards}{unopenedChest ? " 🎁" : ""}
              </button>
            </div>
          </section>
          {nextRewardCard}
            <DailyCard lang={lang} daily={daily} state={dailyState}
            onGo={() => {
              if (daily.kind === "review") setView({ type: "review" });
              else if (daily.openKey) openKey(daily.openKey);
            }} />
          <BasePath key={baseOpenIndex ?? "map"} lang={lang} completed={completedSet}
            xpMap={xpMap} award={awardKey} exploreAll={exploreAll}
            openIndex={baseOpenIndex} bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            hints={extras.hints} onRevealHint={revealHint}
            predictionsDone={predictionsDone} onPredict={onPredict}
            hintTokens={hintTokenBalance(extras.game)} onUseHintToken={useHintToken}
            quizRetries={quizRetryBalance(extras.game)} onUseQuizRetry={useQuizRetry}
            onQuizPerfect={onQuizPerfect}
            onStepOpenChange={onBaseStepOpenChange}
            onOpenSheet={(chapter) => setView({ type: "sheet", path: "base", chapter })} />
          <footer className="footer">
            <p>{t.footer}</p>
            <button className="btn ghost" onClick={() => {
              if (window.confirm(t.resetConfirm)) resetCurrentPath();
            }}>{t.resetProgress}</button>
          </footer>
        </main>
      ) : view.type === "map" ? (
        <main>
          <section className="hero">
            <p className="tagline">{t.tagline}</p>
            <h1>{t.heroTitle}</h1>
            <p className="hero-sub">{t.heroSub}</p>
            <div className="hero-actions">
              <button className="btn primary big"
                onClick={() => openStep(firstIncomplete === -1 ? 0 : firstIncomplete)}>
                {pathDone === 0 ? t.start : t.continueJourney} →
              </button>
              <label className="explore-toggle">
                <input type="checkbox" checked={exploreAll} onChange={(e) => setExploreAll(e.target.checked)} />
                <span><strong>{t.exploreAll}</strong><small>{t.exploreHint}</small></span>
              </label>
              <button type="button" className="btn" onClick={() => setView({ type: "review" })}>
                🃏 {EXTRA_TEXT[lang].review}
              </button>
              <button type="button" className="btn" onClick={() => setView({ type: "profile" })}>
                👤 {EXTRA_TEXT[lang].profile}
              </button>
              <button type="button" className="btn" onClick={() => setView({ type: "glossary" })}>
                📖 {EXTRA_TEXT[lang].glossary}
              </button>
              <button type="button" className="btn" onClick={() => setView({ type: "shop" })}>
                ⭐ {EXTRA_TEXT[lang].rewards}{unopenedChest ? " 🎁" : ""}
              </button>
            </div>

          {nextRewardCard}
            <DailyCard lang={lang} daily={daily} state={dailyState}
            onGo={() => {
              if (daily.kind === "review") setView({ type: "review" });
              else if (daily.openKey) openKey(daily.openKey);
            }} />
            <div className="progress-wrap" aria-label={t.progress}>
              <div className="progress-bar"><div style={{ width: `${progressPct}%` }} /></div>
              <span>{t.progress}: {progressPct}% · {CONCEPT_META.length} {t.lesson.toLowerCase()}s · {LABS.length} 🧪 {t.challenge.toLowerCase()}s</span>
            </div>
            <div className="badges" aria-label={t.badges}>
              {badges.map((b) => (
                <div key={b.id} className={`badge ${b.earned ? "earned" : ""}`} title={t.badgeHints[b.id]}>
                  <span className="badge-icon">{b.icon}</span>
                  <span>{t.badgeNames[b.id]}</span>
                </div>
              ))}
            </div>
            <input className="search" type="search" value={query}
              placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder}
              onChange={(e) => setQuery(e.target.value)} />
            <div className="chip-row" role="group" aria-label={EXTRA_TEXT[lang].all}>
              {(["all", "done", "todo", "marked"] as const).map((f) => (
                <button key={f} type="button" aria-pressed={filter === f}
                  className={`chip ${filter === f ? "selected" : ""}`}
                  onClick={() => setFilter(f)}>
                  {f === "all" ? EXTRA_TEXT[lang].all
                    : f === "done" ? `✅ ${EXTRA_TEXT[lang].done}`
                    : f === "todo" ? `⏳ ${EXTRA_TEXT[lang].todo}`
                    : `🔖 ${EXTRA_TEXT[lang].marked}`}
                </button>
              ))}
            </div>
          </section>

          {query.trim() && (
            <Search lang={lang} query={query} completed={completedSet} onOpenKey={openKey} />
          )}

          {t.chapters.map((chapterName, chapterIdx) => {
            const steps = PATH
              .map((step, index) => ({ step, index }))
              .filter(({ step }) => stepChapter(step) === chapterIdx)
              .filter(({ step }) => matches(step))
              .filter(({ step }) => {
                const key = stepKey(step);
                if (filter === "done") return completedSet.has(key);
                if (filter === "todo") return !completedSet.has(key);
                if (filter === "marked") return bookmarks.has(key);
                return true;
              });
            if (steps.length === 0) return null;
            return (
              <section key={chapterIdx} className="chapter">
                <h2><span className="chapter-num">{t.chapter} {chapterIdx + 1}</span> {chapterName}
                  <button type="button" className="btn small sheet-btn"
                    onClick={() => setView({ type: "sheet", path: "advanced", chapter: chapterIdx })}>
                    {EXTRA_TEXT[lang].sheet}
                  </button>
                </h2>
                <div className="path-grid">
                  {steps.map(({ step, index }) => {
                    const key = stepKey(step);
                    const done = completedSet.has(key);
                    const unlocked = isUnlocked(index);
                    const isLab = step.kind === "lab";
                    const concept = step.kind === "lesson" ? CONCEPT_META_BY_ID[step.conceptId] : null;
                    const lab = step.kind === "lab" ? LAB_BY_ID[step.labId] : null;
                    return (
                      <button key={key}
                        className={`node ${isLab ? "challenge-node lab-node" : ""} ${done ? "done" : ""} ${!unlocked ? "locked" : ""} ${index === firstIncomplete ? "current" : ""}`}
                        style={concept ? { ["--node-color" as string]: concept.color } : undefined}
                        disabled={!unlocked}
                        title={!unlocked ? t.locked : stepTitle(step)}
                        onClick={() => openStep(index)}>
                        <span className="node-icon">{done ? "✅" : !unlocked ? "🔒" : isLab ? lab!.icon : concept!.icon}</span>
                        <span className="node-title">{stepTitle(step)}</span>
                        {lab && <span className="hint">{lab.desc[lang]}</span>}
                        <span className="node-meta">
                          {isLab ? `🧪 ${t.challenge} · ${lab!.xp} XP` : `${t.lesson} · ${LESSON_XP} XP`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          <footer className="footer">
            <p>{t.footer}</p>
            {completed.length > 0 && (
              <button className="btn ghost" onClick={() => {
                if (window.confirm(t.resetConfirm)) resetCurrentPath();
              }}>{t.resetProgress}</button>
            )}
          </footer>
        </main>
      ) : (
        <StepView
          key={`${stepKey(PATH[view.index])}-${lang}`}
          step={PATH[view.index]}
          lang={lang}
          alreadyDone={completedSet.has(stepKey(PATH[view.index]))}
          hasNext={view.index + 1 < PATH.length}
          onAward={(xp) => award(PATH[view.index], xp)}
          onBack={() => setView({ type: "map" })}
          onNext={() => openStep(view.index + 1)}
          onOpenLab={openLabChallenge}
          bookmarked={bookmarks.has(stepKey(PATH[view.index]))}
          onToggleBookmark={() => toggleBookmark(stepKey(PATH[view.index]))}
          hintLevel={extras.hints[stepKey(PATH[view.index])]?.level ?? 0}
          onRevealHint={(level) => revealHint(stepKey(PATH[view.index]), level)}
          predictionDone={predictionsDone.has(stepKey(PATH[view.index]))}
          onPredict={(correct) => onPredict(stepKey(PATH[view.index]), correct)}
          hintTokens={hintTokenBalance(extras.game)}
          onUseHintToken={() => useHintToken(stepKey(PATH[view.index]))}
          quizRetries={quizRetryBalance(extras.game)}
          onUseQuizRetry={() => useQuizRetry(stepKey(PATH[view.index]))}
          onQuizPerfect={onQuizPerfect}
        />
      )}
    </div>
  );
}

function DailyCard({ lang, daily, state, onGo }: {
  lang: Lang;
  daily: ReturnType<typeof dailyChallenge>;
  state: ReturnType<typeof dailyStatus>;
  onGo: () => void;
}) {
  const x = EXTRA_TEXT[lang];
  const titleFor = (key: string | null): string => {
    if (!key) return "";
    if (key.startsWith("lesson:")) return CONCEPT_META_BY_ID[key.slice(7)]?.title[lang] ?? key;
    if (key.startsWith("lab:")) return LAB_BY_ID[key.slice(4)]?.title[lang] ?? key;
    if (key.startsWith("base-lesson:")) {
      return BASE_LESSON_META.find((l) => l.id === key.slice(12))?.title[lang] ?? key;
    }
    if (key.startsWith("base-lab:")) {
      return BASE_LAB_META.find((l) => l.id === key.slice(9))?.title[lang] ?? key;
    }
    return key;
  };
  const label =
    daily.kind === "review" ? x.dailyReview(daily.target)
    : daily.kind === "lesson" ? x.dailyLesson(titleFor(daily.openKey))
    : daily.kind === "lab" ? x.dailyLab(titleFor(daily.openKey))
    : x.dailyBookmark;
  return (
    <section className="daily-card" aria-label={x.daily}>
      <span className="daily-icon" aria-hidden="true">{state.done ? "✅" : "🎯"}</span>
      <div className="daily-body">
        <strong>{x.daily}</strong>
        <span>{label}</span>
        <span className="hint">
          {state.done
            ? `${x.dailyDone} · +${daily.bonusXp} XP ${x.dailyBonus}`
            : `${state.progress}/${state.target} · +${daily.bonusXp} XP ${x.dailyBonus}`}
        </span>
      </div>
      {!state.done && daily.kind !== "bookmark" && (
        <button type="button" className="btn primary" onClick={onGo}>
          {x.dailyGo} →
        </button>
      )}
    </section>
  );
}

function StepView({ step, lang, alreadyDone, hasNext, onAward, onBack, onNext, onOpenLab, bookmarked, onToggleBookmark, hintLevel, onRevealHint, predictionDone, onPredict, hintTokens, onUseHintToken, quizRetries, onUseQuizRetry, onQuizPerfect }: {
  step: PathStep;
  lang: Lang;
  alreadyDone: boolean;
  hasNext: boolean;
  onAward: (xp: number) => void;
  onBack: () => void;
  onNext: () => void;
  onOpenLab: (labId: string) => void;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  hintLevel: number;
  onRevealHint: (level: number) => void;
  predictionDone: boolean;
  onPredict: (correctFirstTry: boolean) => void;
  hintTokens: number;
  onUseHintToken: () => void;
  quizRetries: number;
  onUseQuizRetry: () => boolean;
  onQuizPerfect: () => void;
}) {
  const t = UI[lang];
  const [justEarned, setJustEarned] = useState<number | null>(null);
  const complete = (xp: number) => {
    if (!alreadyDone && justEarned === null) setJustEarned(xp);
    onAward(xp);
  };
  const lab = step.kind === "lab" ? LAB_BY_ID[step.labId] : null;
  const LabComponent = step.kind === "lab" ? LAB_COMPONENTS[step.labId] : null;
  const title = step.kind === "lesson"
    ? CONCEPT_META_BY_ID[step.conceptId].title[lang]
    : lab!.title[lang];

  return (
    <main className="step-view">
      <div className="button-row" style={{ justifyContent: "space-between" }}>
        <button className="btn ghost" onClick={onBack}>← {t.backToMap}</button>
        <button type="button" className="btn small" aria-pressed={bookmarked}
          onClick={onToggleBookmark}>
          {bookmarked ? `⭐ ${EXTRA_TEXT[lang].bookmarked}` : `☆ ${EXTRA_TEXT[lang].bookmark}`}
        </button>
      </div>
      <h1>{lab ? `${lab.icon} ` : ""}{title}</h1>
      {lab && <p className="lesson-meta">🧪 {t.challenge} · {t.chapter} {lab.chapter + 1} · {lab.xp} XP</p>}
      {step.kind === "lesson"
        ? <Lesson conceptId={step.conceptId} lang={lang} onComplete={complete} onOpenLab={onOpenLab}
            predictionDone={predictionDone} onPredict={onPredict}
            quizRetries={quizRetries} onUseQuizRetry={onUseQuizRetry}
            onQuizPerfect={onQuizPerfect} />
        : LabComponent && (
          <>
            <LabHints stepKey={stepKey(step)} lang={lang} level={hintLevel}
              onReveal={onRevealHint} hintTokens={hintTokens}
              onUseToken={onUseHintToken} />
            <LabComponent lang={lang} onComplete={() => complete(lab!.xp)} />
          </>
        )}
      {(alreadyDone || justEarned !== null) && (
        <div className="step-footer">
          {justEarned !== null && <p className="earned">🎉 {t.youEarned} <strong>+{justEarned} XP</strong></p>}
          {hasNext
            ? <button className="btn primary big" onClick={onNext}>{t.nextStep} →</button>
            : <button className="btn primary big" onClick={onBack}>🏆 {t.finish}</button>}
        </div>
      )}
    </main>
  );
}

function Lesson({ conceptId, lang, onComplete, onOpenLab, predictionDone, onPredict, quizRetries, onUseQuizRetry, onQuizPerfect }: {
  conceptId: string; lang: Lang; onComplete: (xp: number) => void;
  onOpenLab: (labId: string) => void;
  predictionDone: boolean;
  onPredict: (correctFirstTry: boolean) => void;
  quizRetries: number;
  onUseQuizRetry: () => boolean;
  onQuizPerfect: () => void;
}) {
  const t = UI[lang];
  const meta = CONCEPT_META_BY_ID[conceptId];
  const [concept, setConcept] = useState<Concept | null>(null);
  useEffect(() => {
    let alive = true;
    loadConcept(conceptId, meta.chapter).then((c) => { if (alive) setConcept(c); });
    return () => { alive = false; };
  }, [conceptId, meta.chapter]);
  const [extraQuiz, setExtraQuiz] = useState<import("../data/types").Quiz[]>([]);
  useEffect(() => {
    let alive = true;
    loadQuizBank(meta.chapter)
      .then((bank) => { if (alive) setExtraQuiz(bank[conceptId]?.[lang] ?? []); })
      .catch(() => { /* original quiz still works */ });
    return () => { alive = false; };
  }, [conceptId, meta.chapter, lang]);
  const questions = concept
    ? [concept.text[lang].quiz, ...extraQuiz]
    : [];
  const [qIndex, setQIndex] = useState<number | null>(null);
  const activeQ = qIndex ?? quizIndexForDay(conceptId, dayKey(new Date()), Math.max(questions.length, 1));
  const quiz = questions[Math.min(activeQ, questions.length - 1)];
  const [picked, setPicked] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [everSolved, setEverSolved] = useState(false);

  const pick = (i: number) => {
    if (solved || !concept || !quiz) return;
    setPicked(i);
    if (i === quiz.correct) {
      setSolved(true);
      if (!everSolved) {
        setEverSolved(true);
        if (attempts === 0) onQuizPerfect();
        onComplete(LESSON_XP + (attempts === 0 ? FIRST_TRY_BONUS : 0));
      }
    } else {
      setAttempts((a) => a + 1);
    }
  };

  const anotherQuestion = () => {
    setQIndex(nextQuizIndex(activeQ, questions.length));
    setPicked(null);
    setSolved(false);
  };

  const labId = CONCEPT_LAB[conceptId];

  if (!concept) {
    return <p className="hint" role="status">{EXTRA_TEXT[lang].loadingLesson}</p>;
  }
  const text = concept.text[lang];
  const narration = [
    { heading: t.idea30, text: text.idea },
    { heading: t.realExample, text: text.example },
    { heading: t.howItWorks, text: text.steps.join(" ") },
    { heading: t.commonMistake, text: text.mistake },
    { heading: t.takeaways, text: text.takeaways.join(" ") },
  ];

  const predictQuiz = questions.length > 1
    ? questions[(activeQ + 1) % questions.length]
    : quiz;

  return (
    <article className="lesson">
      <p className="lesson-meta">{t.chapter} {concept.chapter + 1} · {t.chapters[concept.chapter]}</p>
      <Predict lang={lang} question={predictQuiz.q} options={predictQuiz.options}
        correct={predictQuiz.correct} explain={predictQuiz.explain}
        alreadyDone={predictionDone} onAnswered={onPredict} />
      <Narrator lang={lang} sections={narration} />
      <figure className="animation-box" style={{ ["--node-color" as string]: concept.color }}>
        {FLAGSHIP.has(conceptId)
          ? <Explainer conceptId={conceptId} lang={lang} />
          : <ScenePlayer conceptId={conceptId} chapter={concept.chapter} lang={lang} />}
        <figcaption>{text.caption}</figcaption>
      </figure>
      {labId && LAB_BY_ID[labId] && (
        <p style={{ marginTop: 16 }}>
          <button className="btn primary" onClick={() => onOpenLab(labId)}>
            🧪 {t.openLab}: {LAB_BY_ID[labId].title[lang]} →
          </button>
        </p>
      )}

      <section data-narrate="0"><h3>💡 {t.idea30}</h3><p>{text.idea}</p></section>
      <MiniSim chapterKey={`adv-${concept.chapter}`} lang={lang} />
      <section data-narrate="1"><h3>🌍 {t.realExample}</h3><p>{text.example}</p></section>
      <section data-narrate="2">
        <h3>⚙️ {t.howItWorks}</h3>
        <ol className="steps">{text.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>
      <section className="mistake" data-narrate="3"><h3>⚠️ {t.commonMistake}</h3><p>{text.mistake}</p></section>
      <section className="takeaways" data-narrate="4">
        <h3>🎒 {t.takeaways}</h3>
        <ul>{text.takeaways.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>

      <section className="quiz">
        <h3>🧪 {t.miniQuiz}</h3>
        {questions.length > 1 && (
          <p className="hint">{EXTRA_TEXT[lang].questionOf(activeQ + 1, questions.length)}</p>
        )}
        <p className="quiz-q">{quiz.q}</p>
        <div className="option-grid">
          {quiz.options.map((o, i) => (
            <button key={i}
              className={`option-card ${picked === i ? (i === quiz.correct ? "correct" : "wrong") : ""}`}
              onClick={() => pick(i)}>
              <strong>{o}</strong>
            </button>
          ))}
        </div>
        {picked !== null && !solved && <p className="feedback bad">💡 {t.notQuite}</p>}
        {picked !== null && !solved && attempts > 0 && quizRetries > 0 && (
          <button type="button" className="btn small" onClick={() => {
            if (onUseQuizRetry()) { setAttempts(0); setPicked(null); }
          }}>
            🔁 {REWARD_TEXT[lang].quizRetries.replace("{n}", String(quizRetries))}
          </button>
        )}
        {solved && (
          <p className="feedback ok">
            ✅ {t.correct} {quiz.explain}
            {attempts === 0 ? ` 🌟 ${t.firstTryBonus}` : ""}
          </p>
        )}
        {solved && questions.length > 1 && (
          <button type="button" className="btn small" onClick={anotherQuestion}>
            🔁 {EXTRA_TEXT[lang].anotherQ}
          </button>
        )}
      </section>
    </article>
  );
}
