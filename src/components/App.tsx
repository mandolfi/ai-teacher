"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import type { Lang, PathStep } from "../data/types";
import { CONCEPT_BY_ID, CONCEPTS, PATH, stepKey } from "../data/concepts";
import { CONCEPT_LAB, LABS, LAB_BY_ID } from "../data/labs";
import { LANGS, UI } from "../data/i18n";
import type { LabProps } from "./labs/shared";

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
  return { lang: saved.lang, completed: [...completed], xp };
}

function loadSaved(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedState;
      if (parsed && Array.isArray(parsed.completed)) return migrate(parsed);
    }
  } catch { /* ignore */ }
  return { lang: "en", completed: [], xp: {} };
}

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [completed, setCompleted] = useState<string[]>([]);
  const [xpMap, setXpMap] = useState<Record<string, number>>({});
  const [exploreAll, setExploreAll] = useState(false);
  const [view, setView] = useState<{ type: "map" } | { type: "step"; index: number }>({ type: "map" });
  const [query, setQuery] = useState("");
  const [confetti, setConfetti] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = loadSaved();
    setLang(saved.lang ?? "en");
    setCompleted(saved.completed);
    setXpMap(saved.xp ?? {});
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const state: SavedState = { lang, completed, xp: xpMap };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
    document.documentElement.lang = lang;
  }, [lang, completed, xpMap, hydrated]);

  const t = UI[lang];
  const completedSet = useMemo(() => new Set(completed), [completed]);
  const totalXp = useMemo(() => Object.values(xpMap).reduce((a, b) => a + b, 0), [xpMap]);
  const level = 1 + Math.floor(totalXp / 300);
  const firstIncomplete = PATH.findIndex((s) => !completedSet.has(stepKey(s)));
  const pathDone = PATH.filter((s) => completedSet.has(stepKey(s))).length;
  const progressPct = Math.round((pathDone / PATH.length) * 100);

  const isUnlocked = (index: number) =>
    exploreAll || completedSet.has(stepKey(PATH[index])) ||
    index <= (firstIncomplete === -1 ? PATH.length : firstIncomplete);

  const award = (step: PathStep, xp: number) => {
    const key = stepKey(step);
    if (completedSet.has(key)) return;
    setCompleted((c) => [...c, key]);
    setXpMap((m) => ({ ...m, [key]: xp }));
    setConfetti(Date.now());
    setTimeout(() => setConfetti(0), 2200);
  };

  const openStep = (index: number) => {
    setView({ type: "step", index });
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth" }));
  };

  const openLabChallenge = (labId: string) => {
    const index = PATH.findIndex((s) => s.kind === "lab" && s.labId === labId);
    if (index >= 0) openStep(index);
  };

  const badges = [
    { id: "first", icon: "🌱", earned: completed.some((k) => k.startsWith("lesson:")) },
    { id: "explorer", icon: "🗂️", earned: completedSet.has("lab:data") },
    { id: "builder", icon: "🧠", earned: completedSet.has("lab:neural") },
    { id: "architect", icon: "🤖", earned: completedSet.has("lab:agent") },
    { id: "champion", icon: "🏆", earned: pathDone >= PATH.length },
  ] as const;

  const stepTitle = (step: PathStep): string =>
    step.kind === "lesson"
      ? CONCEPT_BY_ID[step.conceptId].text[lang].title
      : LAB_BY_ID[step.labId].title[lang];

  const stepChapter = (step: PathStep): number =>
    step.kind === "lesson"
      ? CONCEPT_BY_ID[step.conceptId].chapter
      : LAB_BY_ID[step.labId].chapter;

  const matches = (step: PathStep) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    if (step.kind === "lab") return stepTitle(step).toLowerCase().includes(q) || step.labId.includes(q);
    const c = CONCEPT_BY_ID[step.conceptId];
    return (
      c.id.includes(q) ||
      c.text.en.title.toLowerCase().includes(q) ||
      c.text[lang].title.toLowerCase().includes(q)
    );
  };

  return (
    <div className="app" ref={topRef}>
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

      <header className="topbar">
        <div className="brand"><span className="brand-icon">🎓</span> AI Teacher</div>
        <div className="hud">
          <span className="hud-item">⭐ {totalXp} {t.xp}</span>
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
      </header>

      {view.type === "map" ? (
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
            </div>
            <div className="progress-wrap" aria-label={t.progress}>
              <div className="progress-bar"><div style={{ width: `${progressPct}%` }} /></div>
              <span>{t.progress}: {progressPct}% · {CONCEPTS.length} {t.lesson.toLowerCase()}s · {LABS.length} 🧪 {t.challenge.toLowerCase()}s</span>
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
              placeholder={t.searchPlaceholder}
              onChange={(e) => setQuery(e.target.value)} />
          </section>

          {t.chapters.map((chapterName, chapterIdx) => {
            const steps = PATH
              .map((step, index) => ({ step, index }))
              .filter(({ step }) => stepChapter(step) === chapterIdx)
              .filter(({ step }) => matches(step));
            if (steps.length === 0) return null;
            return (
              <section key={chapterIdx} className="chapter">
                <h2><span className="chapter-num">{t.chapter} {chapterIdx + 1}</span> {chapterName}</h2>
                <div className="path-grid">
                  {steps.map(({ step, index }) => {
                    const key = stepKey(step);
                    const done = completedSet.has(key);
                    const unlocked = isUnlocked(index);
                    const isLab = step.kind === "lab";
                    const concept = step.kind === "lesson" ? CONCEPT_BY_ID[step.conceptId] : null;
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
                if (window.confirm(t.resetConfirm)) { setCompleted([]); setXpMap({}); }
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
        />
      )}
    </div>
  );
}

function StepView({ step, lang, alreadyDone, hasNext, onAward, onBack, onNext, onOpenLab }: {
  step: PathStep;
  lang: Lang;
  alreadyDone: boolean;
  hasNext: boolean;
  onAward: (xp: number) => void;
  onBack: () => void;
  onNext: () => void;
  onOpenLab: (labId: string) => void;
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
    ? CONCEPT_BY_ID[step.conceptId].text[lang].title
    : lab!.title[lang];

  return (
    <main className="step-view">
      <button className="btn ghost" onClick={onBack}>← {t.backToMap}</button>
      <h1>{lab ? `${lab.icon} ` : ""}{title}</h1>
      {lab && <p className="lesson-meta">🧪 {t.challenge} · {t.chapter} {lab.chapter + 1} · {lab.xp} XP</p>}
      {step.kind === "lesson"
        ? <Lesson conceptId={step.conceptId} lang={lang} onComplete={complete} onOpenLab={onOpenLab} />
        : LabComponent && (
          <LabComponent lang={lang} onComplete={() => complete(lab!.xp)} />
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

function Lesson({ conceptId, lang, onComplete, onOpenLab }: {
  conceptId: string; lang: Lang; onComplete: (xp: number) => void;
  onOpenLab: (labId: string) => void;
}) {
  const t = UI[lang];
  const concept = CONCEPT_BY_ID[conceptId];
  const text = concept.text[lang];
  const [picked, setPicked] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);

  const pick = (i: number) => {
    if (solved) return;
    setPicked(i);
    if (i === text.quiz.correct) {
      setSolved(true);
      onComplete(LESSON_XP + (attempts === 0 ? FIRST_TRY_BONUS : 0));
    } else {
      setAttempts((a) => a + 1);
    }
  };

  const labId = CONCEPT_LAB[conceptId];

  return (
    <article className="lesson">
      <p className="lesson-meta">{t.chapter} {concept.chapter + 1} · {t.chapters[concept.chapter]}</p>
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

      <section><h3>💡 {t.idea30}</h3><p>{text.idea}</p></section>
      <section><h3>🌍 {t.realExample}</h3><p>{text.example}</p></section>
      <section>
        <h3>⚙️ {t.howItWorks}</h3>
        <ol className="steps">{text.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>
      <section className="mistake"><h3>⚠️ {t.commonMistake}</h3><p>{text.mistake}</p></section>
      <section className="takeaways">
        <h3>🎒 {t.takeaways}</h3>
        <ul>{text.takeaways.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>

      <section className="quiz">
        <h3>🧪 {t.miniQuiz}</h3>
        <p className="quiz-q">{text.quiz.q}</p>
        <div className="option-grid">
          {text.quiz.options.map((o, i) => (
            <button key={i}
              className={`option-card ${picked === i ? (i === text.quiz.correct ? "correct" : "wrong") : ""}`}
              onClick={() => pick(i)}>
              <strong>{o}</strong>
            </button>
          ))}
        </div>
        {picked !== null && !solved && <p className="feedback bad">💡 {t.notQuite}</p>}
        {solved && (
          <p className="feedback ok">
            ✅ {t.correct} {text.quiz.explain}
            {attempts === 0 ? ` 🌟 ${t.firstTryBonus}` : ""}
          </p>
        )}
      </section>
    </article>
  );
}
