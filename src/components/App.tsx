"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang, PathStep } from "../data/types";
import { CONCEPT_BY_ID, CONCEPTS, PATH, stepKey } from "../data/concepts";
import { LANGS, UI } from "../data/i18n";
import { AGENT_META, CHALLENGE_META } from "../data/challenges-i18n";
import ConceptAnimation from "./ConceptAnimation";
import Challenge, { CHALLENGE_XP } from "./Challenges";

const STORAGE_KEY = "ai-teacher-v1";
const LESSON_XP = 20;
const FIRST_TRY_BONUS = 10;

interface SavedState {
  lang: Lang;
  completed: string[];
  xp: Record<string, number>;
}

function loadSaved(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedState;
      if (parsed && Array.isArray(parsed.completed)) return parsed;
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
  const progressPct = Math.round((completed.length / PATH.length) * 100);

  const isUnlocked = (index: number) =>
    exploreAll || completedSet.has(stepKey(PATH[index])) || index <= (firstIncomplete === -1 ? PATH.length : firstIncomplete);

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

  const badges = [
    { id: "first", icon: "🌱", earned: completed.some((k) => k.startsWith("lesson:")) },
    { id: "explorer", icon: "🗂️", earned: completedSet.has("challenge:data-lab") },
    { id: "builder", icon: "🧠", earned: completedSet.has("challenge:neural") },
    { id: "architect", icon: "🤖", earned: completedSet.has("challenge:agent") },
    { id: "champion", icon: "🏆", earned: completed.length >= PATH.length },
  ] as const;

  const stepTitle = (step: PathStep): string =>
    step.kind === "lesson"
      ? CONCEPT_BY_ID[step.conceptId].text[lang].title
      : step.challengeId === "agent"
        ? AGENT_META[lang].title
        : CHALLENGE_META[step.challengeId]![lang].title;

  const matches = (step: PathStep) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    if (step.kind === "challenge") return stepTitle(step).toLowerCase().includes(q);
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
          <span className="hud-item hide-mobile">{completed.length}/{PATH.length}</span>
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
                {completed.length === 0 ? t.start : t.continueJourney} →
              </button>
              <label className="explore-toggle">
                <input type="checkbox" checked={exploreAll} onChange={(e) => setExploreAll(e.target.checked)} />
                <span><strong>{t.exploreAll}</strong><small>{t.exploreHint}</small></span>
              </label>
            </div>
            <div className="progress-wrap" aria-label={t.progress}>
              <div className="progress-bar"><div style={{ width: `${progressPct}%` }} /></div>
              <span>{t.progress}: {progressPct}% · {CONCEPTS.length} {t.lesson.toLowerCase()}s · 6 {t.challenge.toLowerCase()}s</span>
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
              .filter(({ step }) =>
                step.kind === "challenge"
                  ? challengeChapter(step.challengeId) === chapterIdx
                  : CONCEPT_BY_ID[step.conceptId].chapter === chapterIdx,
              )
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
                    const isChallenge = step.kind === "challenge";
                    const concept = step.kind === "lesson" ? CONCEPT_BY_ID[step.conceptId] : null;
                    return (
                      <button key={key}
                        className={`node ${isChallenge ? "challenge-node" : ""} ${done ? "done" : ""} ${!unlocked ? "locked" : ""} ${index === firstIncomplete ? "current" : ""}`}
                        style={concept ? { ["--node-color" as string]: concept.color } : undefined}
                        disabled={!unlocked}
                        title={!unlocked ? t.locked : stepTitle(step)}
                        onClick={() => openStep(index)}>
                        <span className="node-icon">{done ? "✅" : !unlocked ? "🔒" : isChallenge ? "⚔️" : concept!.icon}</span>
                        <span className="node-title">{stepTitle(step)}</span>
                        <span className="node-meta">
                          {isChallenge ? `${t.challenge} · ${CHALLENGE_XP[step.challengeId]} XP` : `${t.lesson} · ${LESSON_XP} XP`}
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
        />
      )}
    </div>
  );
}

function challengeChapter(id: string): number {
  switch (id) {
    case "data-lab": return 0;
    case "knn": case "tree": return 2;
    case "neural": return 3;
    case "agent": return 6;
    case "final": return 9;
    default: return 0;
  }
}

function StepView({ step, lang, alreadyDone, hasNext, onAward, onBack, onNext }: {
  step: PathStep;
  lang: Lang;
  alreadyDone: boolean;
  hasNext: boolean;
  onAward: (xp: number) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const t = UI[lang];
  const [justEarned, setJustEarned] = useState<number | null>(null);
  const complete = (xp: number) => {
    if (!alreadyDone && justEarned === null) setJustEarned(xp);
    onAward(xp);
  };
  const title = step.kind === "lesson"
    ? CONCEPT_BY_ID[step.conceptId].text[lang].title
    : step.challengeId === "agent" ? AGENT_META[lang].title : CHALLENGE_META[step.challengeId]![lang].title;

  return (
    <main className="step-view">
      <button className="btn ghost" onClick={onBack}>← {t.backToMap}</button>
      <h1>{step.kind === "challenge" ? "⚔️ " : ""}{title}</h1>
      {step.kind === "lesson"
        ? <Lesson conceptId={step.conceptId} lang={lang} onComplete={complete} />
        : <Challenge id={step.challengeId} lang={lang} onComplete={() => complete(CHALLENGE_XP[step.challengeId])} />}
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

function Lesson({ conceptId, lang, onComplete }: {
  conceptId: string; lang: Lang; onComplete: (xp: number) => void;
}) {
  const t = UI[lang];
  const concept = CONCEPT_BY_ID[conceptId];
  const text = concept.text[lang];
  const [replay, setReplay] = useState(0);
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

  return (
    <article className="lesson">
      <p className="lesson-meta">{t.chapter} {concept.chapter + 1} · {t.chapters[concept.chapter]}</p>
      <figure className="animation-box" style={{ ["--node-color" as string]: concept.color }}>
        <ConceptAnimation key={replay} anim={concept.anim} color={concept.color} icon={concept.icon} />
        <figcaption>{text.caption}</figcaption>
        <button className="btn small" onClick={() => setReplay((r) => r + 1)}>↻ {t.replay}</button>
      </figure>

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
