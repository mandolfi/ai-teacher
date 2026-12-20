"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang, PathStep } from "../data/types";
import { CONCEPT_BY_ID, CONCEPTS, PATH, stepKey } from "../data/concepts";
import { LANGS, UI } from "../data/i18n";
import { AGENT_META, CHALLENGE_META } from "../data/challenges-i18n";
import ConceptAnimation from "./ConceptAnimation";
import Challenge, { CHALLENGE_XP } from "./Challenges";
import Explainer, { EXPLAINER_IDS } from "./Explainer";
import NeuralLab from "./labs/NeuralLab";
import GradientLab from "./labs/GradientLab";
import KnnLab from "./labs/KnnLab";
import CnnLab from "./labs/CnnLab";
import AttentionLab from "./labs/AttentionLab";
import AgentLab from "./labs/AgentLab";

const LAB_XP = 40;
const LABS = [
  { id: "neural", icon: "🧠", Component: NeuralLab,
    title: { en: "Neural Network Playground", it: "Playground rete neurale", de: "Neuronales Netz Playground" },
    desc: { en: "Train a real network in your browser: XOR, circles, spiral, overfitting live.", it: "Allena una rete vera nel browser: XOR, cerchi, spirale, overfitting dal vivo.", de: "Trainiere ein echtes Netz im Browser: XOR, Kreise, Spirale, Overfitting live." } },
  { id: "gradient", icon: "⛰️", Component: GradientLab,
    title: { en: "Gradient Descent Lab", it: "Laboratorio discesa del gradiente", de: "Gradientenabstieg-Labor" },
    desc: { en: "Roll down a loss valley. Too big a learning rate and you diverge.", it: "Scendi in una valle di loss. Learning rate troppo grande e divergi.", de: "Rolle in ein Verlusttal. Zu große Lernrate und du divergierst." } },
  { id: "knn", icon: "📍", Component: KnnLab,
    title: { en: "KNN Playground", it: "Playground KNN", de: "KNN Playground" },
    desc: { en: "Drag the query point, change K, toggle scaling, watch the vote.", it: "Trascina il punto, cambia K, attiva lo scaling, guarda il voto.", de: "Ziehe den Punkt, ändere K, schalte Skalierung um, sieh die Abstimmung." } },
  { id: "cnn", icon: "🖼️", Component: CnnLab,
    title: { en: "CNN Convolution Lab", it: "Laboratorio convoluzione CNN", de: "CNN-Faltungs-Labor" },
    desc: { en: "Slide a kernel over an image and see every multiplication.", it: "Fai scorrere un kernel sull'immagine e guarda ogni moltiplicazione.", de: "Schiebe einen Kernel über ein Bild und sieh jede Multiplikation." } },
  { id: "attention", icon: "👀", Component: AttentionLab,
    title: { en: "Attention Explorer", it: "Esploratore di attenzione", de: "Attention-Explorer" },
    desc: { en: "Click a token: who does it look at, and by how much? Real Q/K/V math.", it: "Clicca un token: chi guarda, e quanto? Matematica Q/K/V vera.", de: "Klicke ein Token: wen sieht es an, und wie stark? Echte Q/K/V-Mathematik." } },
  { id: "agent", icon: "🤖", Component: AgentLab,
    title: { en: "Agent Simulator (MCP + harness)", it: "Simulatore agente (MCP + harness)", de: "Agenten-Simulator (MCP + Harness)" },
    desc: { en: "Run an agent step by step. Survive prompt injection with guardrails.", it: "Guida un agente passo-passo. Sopravvivi alla prompt injection con i guardrail.", de: "Steuere einen Agenten Schritt für Schritt. Überlebe Prompt Injection mit Guardrails." } },
] as const;
type LabId = (typeof LABS)[number]["id"];
const CONCEPT_LAB: Record<string, LabId> = {
  "knn": "knn", "gradient-descent": "gradient", "learning-rate": "gradient",
  "backpropagation": "neural", "perceptrons-neurons": "neural", "weights-biases": "neural",
  "activation-functions": "neural", "loss-functions": "neural", "multilayer-perceptrons": "neural",
  "overfitting-underfitting": "neural", "cnn": "cnn",
  "attention-mechanism": "attention", "transformers": "attention",
  "ai-agents": "agent", "agentic-loop": "agent", "tool-use": "agent",
  "model-context-protocol": "agent", "mcp-servers": "agent", "agent-harness": "agent",
  "prompt-injection": "agent", "guardrails": "agent",
};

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
  const [view, setView] = useState<{ type: "map" } | { type: "step"; index: number } | { type: "lab"; id: LabId }>({ type: "map" });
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
    exploreAll || completedSet.has(stepKey(PATH[index])) || index <= (firstIncomplete === -1 ? PATH.length : firstIncomplete);

  const award = (step: PathStep, xp: number) => {
    const key = stepKey(step);
    if (completedSet.has(key)) return;
    setCompleted((c) => [...c, key]);
    setXpMap((m) => ({ ...m, [key]: xp }));
    setConfetti(Date.now());
    setTimeout(() => setConfetti(0), 2200);
  };

  const awardLab = (id: LabId) => {
    const key = `lab:${id}`;
    if (completedSet.has(key)) return;
    setCompleted((c) => [...c, key]);
    setXpMap((m) => ({ ...m, [key]: LAB_XP }));
    setConfetti(Date.now());
    setTimeout(() => setConfetti(0), 2200);
  };

  const openLab = (id: LabId) => {
    setView({ type: "lab", id });
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth" }));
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
    { id: "champion", icon: "🏆", earned: pathDone >= PATH.length },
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
              <span>{t.progress}: {progressPct}% · {CONCEPTS.length} {t.lesson.toLowerCase()}s · 6 {t.challenge.toLowerCase()}s · {LABS.length} {t.lab.toLowerCase()}s</span>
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

          <section className="chapter labs-section">
            <h2><span className="chapter-num">🧪 {t.lab}</span> {t.labsTitle}</h2>
            <p className="hint" style={{ marginBottom: 16 }}>{t.labsSub}</p>
            <div className="path-grid">
              {LABS.map((lab) => {
                const done = completedSet.has(`lab:${lab.id}`);
                return (
                  <button key={lab.id} className={`node lab-node ${done ? "done" : ""}`}
                    onClick={() => openLab(lab.id)}>
                    <span className="node-icon">{done ? "✅" : lab.icon}</span>
                    <span className="node-title">{lab.title[lang]}</span>
                    <span className="hint">{lab.desc[lang]}</span>
                    <span className="node-meta">{t.lab} · {LAB_XP} XP</span>
                  </button>
                );
              })}
            </div>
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
      ) : view.type === "lab" ? (
        <LabView
          key={`${view.id}-${lang}`}
          id={view.id}
          lang={lang}
          alreadyDone={completedSet.has(`lab:${view.id}`)}
          onComplete={() => awardLab(view.id)}
          onBack={() => setView({ type: "map" })}
        />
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
          onOpenLab={openLab}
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

function LabView({ id, lang, alreadyDone, onComplete, onBack }: {
  id: LabId; lang: Lang; alreadyDone: boolean;
  onComplete: () => void; onBack: () => void;
}) {
  const t = UI[lang];
  const lab = LABS.find((l) => l.id === id)!;
  const Component = lab.Component;
  const [justEarned, setJustEarned] = useState(false);
  return (
    <main className="step-view">
      <button className="btn ghost" onClick={onBack}>← {t.backToLabs}</button>
      <h1>{lab.icon} {lab.title[lang]}</h1>
      <Component lang={lang} onComplete={() => { if (!alreadyDone) setJustEarned(true); onComplete(); }} />
      {(alreadyDone || justEarned) && (
        <div className="step-footer">
          {justEarned && <p className="earned">🎉 {t.youEarned} <strong>+{LAB_XP} XP</strong></p>}
          <button className="btn primary big" onClick={onBack}>← {t.backToLabs}</button>
        </div>
      )}
    </main>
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
  onOpenLab: (id: LabId) => void;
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
        ? <Lesson conceptId={step.conceptId} lang={lang} onComplete={complete} onOpenLab={onOpenLab} />
        : <Challenge id={step.challengeId} lang={lang} onComplete={(xp) => complete(xp)} />}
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
  onOpenLab: (id: LabId) => void;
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
      {EXPLAINER_IDS.includes(conceptId) ? (
        <figure className="animation-box" style={{ ["--node-color" as string]: concept.color }}>
          <Explainer conceptId={conceptId} lang={lang} />
          <figcaption>{text.caption}</figcaption>
        </figure>
      ) : (
        <figure className="animation-box" style={{ ["--node-color" as string]: concept.color }}>
          <ConceptAnimation key={replay} anim={concept.anim} color={concept.color} icon={concept.icon} />
          <figcaption>{text.caption}</figcaption>
          <button className="btn small" onClick={() => setReplay((r) => r + 1)}>↻ {t.replay}</button>
        </figure>
      )}
      {CONCEPT_LAB[conceptId] && (
        <p style={{ marginTop: 16 }}>
          <button className="btn primary" onClick={() => onOpenLab(CONCEPT_LAB[conceptId])}>
            🧪 {t.openLab}: {LABS.find((l) => l.id === CONCEPT_LAB[conceptId])!.title[lang]} →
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
