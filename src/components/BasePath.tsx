"use client";

import { useEffect, useMemo, useState } from "react";
import type { Lang } from "../data/types";
import {
  BASE_CHAPTERS, BASE_LABS, BASE_LESSONS, BASE_PATH,
  baseLabById, baseLessonById, baseStepKey,
  type BaseLabMeta, type BaseLesson, type BasePathStep, type LText,
} from "../data/base";
import { L } from "./scenes/types";
import SceneViz from "./scenes/SceneViz";
import "./base.css";
import Narrator from "./Narrator";
import LabHints from "./LabHints";
import Predict from "./Predict";
import MiniSim from "./MiniSim";
import { REWARD_TEXT } from "../data/rewards";
import { QUIZ_BASE } from "../data/quiz-bank/base";
import { dayKey, type HintState } from "../lib/extras";
import { nextQuizIndex, quizIndexForDay } from "../lib/quiz-rotation";

const UI = {
  intro: L("Base path · 20 lessons and 5 labs for curious minds. Finish a step to unlock the next one!",
    "Percorso Base · 20 lezioni e 5 laboratori per menti curiose. Completa un passo per sbloccare il prossimo!",
    "Basis-Pfad · 20 Lektionen und 5 Labore für neugierige Köpfe. Schließe einen Schritt ab, um den nächsten freizuschalten!"),
  chapter: L("Chapter", "Capitolo", "Kapitel"),
  lesson: L("Lesson", "Lezione", "Lektion"),
  lab: L("Lab challenge", "Sfida-laboratorio", "Labor-Herausforderung"),
  back: L("← Back to the map", "← Torna alla mappa", "← Zurück zur Karte"),
  next: L("Next step →", "Prossimo passo →", "Nächster Schritt →"),
  finish: L("🎉 You finished the Base path!", "🎉 Hai finito il percorso Base!", "🎉 Du hast den Basis-Pfad geschafft!"),
  locked: L("Locked", "Bloccato", "Gesperrt"),
  done: L("Done", "Fatto", "Geschafft"),
  progress: L("steps done", "passi completati", "Schritte geschafft"),
  idea: L("💡 The big idea", "💡 L'idea principale", "💡 Die große Idee"),
  example: L("🌍 In real life", "🌍 Nella vita reale", "🌍 Im echten Leben"),
  how: L("⚙️ How it works", "⚙️ Come funziona", "⚙️ Wie es funktioniert"),
  mistake: L("🙈 Common mix-up", "🙈 Equivoco comune", "🙈 Häufiger Irrtum"),
  remember: L("⭐ 3 things to remember", "⭐ 3 cose da ricordare", "⭐ 3 Dinge zum Merken"),
  quiz: L("🧠 Mini-quiz", "🧠 Mini-quiz", "🧠 Mini-Quiz"),
  correct: L("✅ Correct!", "✅ Giusto!", "✅ Richtig!"),
  wrong: L("❌ Not quite — try again!", "❌ Non proprio — riprova!", "❌ Nicht ganz — versuch es nochmal!"),
  firstTry: L("First try bonus!", "Bonus primo tentativo!", "Bonus für den ersten Versuch!"),
  play: L("▶ Play", "▶ Avvia", "▶ Abspielen"),
  pause: L("⏸ Pause", "⏸ Pausa", "⏸ Pause"),
  prev: L("← Back", "← Indietro", "← Zurück"),
  fwd: L("Next →", "Avanti →", "Weiter →"),
  step: L("Step", "Passo", "Schritt"),
  of: L("of", "di", "von"),
  goal: L("🎯 Goal:", "🎯 Obiettivo:", "🎯 Ziel:"),
  check: L("Check my solution", "Controlla la mia soluzione", "Meine Lösung prüfen"),
  labDone: L("🏆 Lab complete! +40 XP", "🏆 Laboratorio completato! +40 XP", "🏆 Labor geschafft! +40 XP"),
  alreadyDone: L("Already completed — play again freely, XP already earned.",
    "Già completato — rigioca liberamente, XP già guadagnati.",
    "Schon geschafft — spiel ruhig nochmal, XP sind schon verdient."),
  answerQuiz: L("Answer the quiz to unlock the next step.",
    "Rispondi al quiz per sbloccare il prossimo passo.",
    "Beantworte das Quiz, um den nächsten Schritt freizuschalten."),
  anotherQ: L("Another question", "Un'altra domanda", "Andere Frage"),
  sheet: L("🖨️ Printable sheet", "🖨️ Scheda stampabile", "🖨️ Druckbares Blatt"),
} satisfies Record<string, LText>;

const questionOf = (i: number, n: number): LText => L(
  `Question ${i} of ${n} (rotates daily)`,
  `Domanda ${i} di ${n} (ruota ogni giorno)`,
  `Frage ${i} von ${n} (rotiert täglich)`,
);

/* ---------------- step-by-step scene player ---------------- */

function ScenePlayer({ lesson, lang }: { lesson: BaseLesson; lang: Lang }) {
  const steps = lesson.scene.steps;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) { setPlaying(false); return; }
    const id = setTimeout(() => setI((v) => Math.min(v + 1, steps.length - 1)), 2800);
    return () => clearTimeout(id);
  }, [playing, i, steps.length]);

  const step = steps[i];
  return (
    <figure className="animation-box base-player"
      style={{ ["--node-color" as string]: lesson.color }}>
      <SceneViz viz={step.viz} lang={lang} />
      <p className="step-caption">{step.caption[lang]}</p>
      <div className="step-controls">
        <button type="button" className="btn small" disabled={i === 0}
          onClick={() => { setPlaying(false); setI(i - 1); }}>{UI.prev[lang]}</button>
        <button type="button" className="btn small primary"
          onClick={() => {
            if (!playing && i >= steps.length - 1) setI(0);
            setPlaying(!playing);
          }}>
          {playing ? UI.pause[lang] : UI.play[lang]}
        </button>
        <button type="button" className="btn small" disabled={i >= steps.length - 1}
          onClick={() => { setPlaying(false); setI(i + 1); }}>{UI.fwd[lang]}</button>
        <span className="base-step-count">
          {UI.step[lang]} {i + 1} {UI.of[lang]} {steps.length}
        </span>
      </div>
      <div className="step-dots">
        {steps.map((_, d) => (
          <button key={d} type="button" aria-label={`${UI.step[lang]} ${d + 1}`}
            className={d === i ? "active" : ""}
            onClick={() => { setPlaying(false); setI(d); }}>{d + 1}</button>
        ))}
      </div>
    </figure>
  );
}

/* ---------------- lesson view ---------------- */

function LessonView({ lesson, lang, alreadyDone, earnedXp, canGoNext, onAward, onBack, onNext, hasNext, predictionDone, onPredict, quizRetries, onUseQuizRetry, onQuizPerfect }: {
  lesson: BaseLesson; lang: Lang; alreadyDone: boolean; earnedXp?: number;
  canGoNext: boolean; onAward: (xp: number) => void;
  onBack: () => void; onNext: () => void; hasNext: boolean;
  predictionDone?: boolean;
  onPredict?: (correctFirstTry: boolean) => void;
  quizRetries?: number;
  onUseQuizRetry?: () => boolean;
  onQuizPerfect?: () => void;
}) {
  const text = lesson.text[lang];
  const questions = [text.quiz, ...(QUIZ_BASE[lesson.id]?.[lang] ?? [])];
  const [qIndex, setQIndex] = useState<number | null>(null);
  const activeQ = qIndex ?? quizIndexForDay(lesson.id, dayKey(new Date()), questions.length);
  const quiz = questions[Math.min(activeQ, questions.length - 1)];
  const [picked, setPicked] = useState<number | null>(null);
  const [wrongTries, setWrongTries] = useState(0);
  const [everSolved, setEverSolved] = useState(false);
  const solved = picked === quiz.correct;

  const pick = (idx: number) => {
    if (solved) return;
    setPicked(idx);
    if (idx === quiz.correct) {
      if (!everSolved) {
        setEverSolved(true);
        if (!alreadyDone) {
          if (wrongTries === 0) onQuizPerfect?.();
          onAward(15 + (wrongTries === 0 ? 5 : 0));
        }
      }
    } else {
      setWrongTries((v) => v + 1);
    }
  };

  const anotherQuestion = () => {
    setQIndex(nextQuizIndex(activeQ, questions.length));
    setPicked(null);
  };

  const predictQuiz = questions.length > 1
    ? questions[(activeQ + 1) % questions.length]
    : quiz;

  return (
    <article className="step-view lesson">
      <button type="button" className="btn ghost" onClick={onBack}>{UI.back[lang]}</button>
      <h1>{lesson.icon} {text.title}</h1>
      <p className="lesson-meta">
        {UI.chapter[lang]} {lesson.chapter + 1} · {BASE_CHAPTERS[lesson.chapter].title[lang]} · 15 XP (+5)
      </p>
      {onPredict && (
        <Predict lang={lang} question={predictQuiz.q} options={predictQuiz.options}
          correct={predictQuiz.correct} explain={predictQuiz.explain}
          alreadyDone={predictionDone ?? false} onAnswered={onPredict} />
      )}
      <Narrator lang={lang} sections={[
        { heading: UI.idea[lang], text: text.idea },
        { heading: UI.example[lang], text: text.example },
        { heading: UI.how[lang], text: text.steps.join(" ") },
        { heading: UI.mistake[lang], text: text.mistake },
        { heading: UI.remember[lang], text: text.takeaways.join(" ") },
      ]} />

      <section data-narrate="0"><h3>{UI.idea[lang]}</h3><p>{text.idea}</p></section>
      <MiniSim chapterKey={`base-${lesson.chapter}`} lang={lang} />
      <section data-narrate="1"><h3>{UI.example[lang]}</h3><p>{text.example}</p></section>

      <section>
        <ScenePlayer key={lesson.id} lesson={lesson} lang={lang} />
      </section>

      <section data-narrate="2">
        <h3>{UI.how[lang]}</h3>
        <ol className="steps">{text.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>

      <section className="mistake" data-narrate="3"><h3>{UI.mistake[lang]}</h3><p>{text.mistake}</p></section>

      <section className="takeaways" data-narrate="4">
        <h3>{UI.remember[lang]}</h3>
        <ul>{text.takeaways.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>

      <section className="quiz">
        <h3>{UI.quiz[lang]}</h3>
        {questions.length > 1 && (
          <p className="hint">{questionOf(activeQ + 1, questions.length)[lang]}</p>
        )}
        <p className="quiz-q">{quiz.q}</p>
        <div className="option-grid">
          {quiz.options.map((opt, i) => (
            <button key={i} type="button" disabled={solved}
              className={`option-card ${picked === i ? (i === quiz.correct ? "correct" : "wrong") : ""}`}
              onClick={() => pick(i)}>
              {opt}
            </button>
          ))}
        </div>
        {picked !== null && (
          <p className={`feedback ${solved ? "ok" : "bad"}`} role="status">
            {solved
              ? <>{UI.correct[lang]} {quiz.explain}
                  {!alreadyDone && wrongTries === 0 && <> ⭐ {UI.firstTry[lang]}</>}</>
              : UI.wrong[lang]}
          </p>
        )}
        {picked !== null && !solved && wrongTries > 0 && (quizRetries ?? 0) > 0 && (
          <button type="button" className="btn small" onClick={() => {
            if (onUseQuizRetry?.()) { setWrongTries(0); setPicked(null); }
          }}>
            🔁 {REWARD_TEXT[lang].quizRetries.replace("{n}", String(quizRetries))}
          </button>
        )}
        {solved && questions.length > 1 && (
          <button type="button" className="btn small" onClick={anotherQuestion}>
            🔁 {UI.anotherQ[lang]}
          </button>
        )}
      </section>

      <div className="step-footer">
        {(alreadyDone || everSolved) && (
          <p className="earned">⭐ {earnedXp ?? 15 + (wrongTries === 0 ? 5 : 0)} XP</p>
        )}
        {hasNext ? (
          <>
            <button type="button" className="btn primary big" disabled={!canGoNext && !everSolved}
              onClick={onNext}>{UI.next[lang]}</button>
            {!canGoNext && !everSolved && <span className="hint">{UI.answerQuiz[lang]}</span>}
          </>
        ) : (
          <button type="button" className="btn primary big" onClick={onBack}>{UI.finish[lang]}</button>
        )}
      </div>
    </article>
  );
}

/* ---------------- labs ---------------- */

interface LabProps { lang: Lang; alreadyDone: boolean; onWin: () => void }

function LabShell({ meta, lang, alreadyDone, children }: {
  meta: BaseLabMeta; lang: Lang; alreadyDone: boolean; children: React.ReactNode;
}) {
  return (
    <div className="lab challenge">
      <p className="challenge-intro">{meta.intro[lang]}</p>
      <p className="challenge-goal">{UI.goal[lang]} {meta.goal[lang]}</p>
      {alreadyDone && <p className="feedback neutral">{UI.alreadyDone[lang]}</p>}
      {children}
    </div>
  );
}

function CheckRow({ lang, onCheck, result }: {
  lang: Lang; onCheck: () => void; result: { ok: boolean; msg: string } | null;
}) {
  return (
    <>
      <div className="button-row">
        <button type="button" className="btn primary big" onClick={onCheck}>{UI.check[lang]}</button>
      </div>
      {result && (
        <p className={`feedback ${result.ok ? "ok" : "bad"}`} role="status">
          {result.ok ? `${UI.labDone[lang]} ` : ""}{result.msg}
        </p>
      )}
    </>
  );
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

/* Lab 1 — balanced data */
function DataLab({ lang, alreadyDone, onWin }: LabProps) {
  const [cats, setCats] = useState(10);
  const [dogs, setDogs] = useState(2);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  // Hidden test: 6 clear + 4 tricky photos of each animal.
  const test = useMemo(() => [
    ...Array.from({ length: 6 }, () => ({ truth: "cat" as const, tricky: false })),
    ...Array.from({ length: 4 }, () => ({ truth: "cat" as const, tricky: true })),
    ...Array.from({ length: 6 }, () => ({ truth: "dog" as const, tricky: false })),
    ...Array.from({ length: 4 }, () => ({ truth: "dog" as const, tricky: true })),
  ], []);

  const predict = (truth: "cat" | "dog", tricky: boolean): "cat" | "dog" => {
    const own = truth === "cat" ? cats : dogs;
    if (own < 3) return truth === "cat" ? "dog" : "cat"; // never really learned this animal
    if (!tricky) return truth;
    if (Math.abs(cats - dogs) <= 1) return truth; // balanced data → features decide
    return cats > dogs ? "cat" : "dog"; // imbalanced → majority wins on tricky photos
  };
  const correct = test.filter((x) => predict(x.truth, x.tricky) === x.truth).length;
  const accuracy = correct / test.length;

  const stepper = (label: string, value: number, set: (v: number) => void) => (
    <div className="base-stepper">
      <span className="base-stepper-label">{label}</span>
      <button type="button" className="btn small" aria-label="-"
        onClick={() => { set(Math.max(0, value - 1)); setResult(null); }}>−</button>
      <strong className="base-stepper-value">{value}</strong>
      <button type="button" className="btn small" aria-label="+"
        onClick={() => { set(Math.min(16, value + 1)); setResult(null); }}>+</button>
    </div>
  );

  const check = () => {
    const ok = accuracy >= 0.9;
    if (ok) onWin();
    setResult({
      ok,
      msg: ok
        ? L(`Accuracy ${pct(accuracy)} (${correct}/20). Balanced data taught the AI both animals!`,
            `Accuratezza ${pct(accuracy)} (${correct}/20). Dati bilanciati hanno insegnato all'AI entrambi gli animali!`,
            `Genauigkeit ${pct(accuracy)} (${correct}/20). Ausgewogene Daten lehrten der KI beide Tiere!`)[lang]
        : cats < 3 || dogs < 3
          ? L(`Accuracy ${pct(accuracy)} (${correct}/20). One animal has fewer than 3 photos — the AI barely knows it!`,
              `Accuratezza ${pct(accuracy)} (${correct}/20). Un animale ha meno di 3 foto: l'AI quasi non lo conosce!`,
              `Genauigkeit ${pct(accuracy)} (${correct}/20). Ein Tier hat weniger als 3 Fotos — die KI kennt es kaum!`)[lang]
          : L(`Accuracy ${pct(accuracy)} (${correct}/20). On tricky photos the AI guesses the majority animal. Balance the counts!`,
              `Accuratezza ${pct(accuracy)} (${correct}/20). Nelle foto difficili l'AI indovina l'animale in maggioranza. Bilancia i numeri!`,
              `Genauigkeit ${pct(accuracy)} (${correct}/20). Bei schwierigen Fotos rät die KI das Mehrheitstier. Gleiche die Zahlen an!`)[lang],
    });
  };

  return (
    <div>
      {stepper(L("🐱 Cat training photos", "🐱 Foto di gatti per allenarsi", "🐱 Katzen-Trainingsfotos")[lang], cats, setCats)}
      {stepper(L("🐶 Dog training photos", "🐶 Foto di cani per allenarsi", "🐶 Hunde-Trainingsfotos")[lang], dogs, setDogs)}
      <div className="meter" aria-hidden>
        <div className={accuracy >= 0.9 ? "good" : "bad"} style={{ width: pct(accuracy) }} />
      </div>
      <p className="hint">
        {L("Hidden test: 20 photos (some tricky). Current accuracy:",
           "Test nascosto: 20 foto (alcune difficili). Accuratezza attuale:",
           "Versteckter Test: 20 Fotos (manche schwierig). Aktuelle Genauigkeit:")[lang]}{" "}
        <strong>{pct(accuracy)}</strong> ({correct}/20)
      </p>
      <div className="base-test-grid" aria-hidden>
        {test.map((x, i) => (
          <span key={i} className={predict(x.truth, x.tricky) === x.truth ? "base-test-ok" : "base-test-bad"}>
            {x.truth === "cat" ? "🐱" : "🐶"}{predict(x.truth, x.tricky) === x.truth ? "✓" : "✗"}
          </span>
        ))}
      </div>
      <CheckRow lang={lang} onCheck={check} result={result} />
    </div>
  );
}

/* Lab 2 — fit a prediction line */
const ICE_POINTS: [number, number][] = [
  [0.08, 0.2], [0.2, 0.24], [0.32, 0.38], [0.45, 0.44],
  [0.58, 0.56], [0.7, 0.6], [0.82, 0.74], [0.94, 0.8],
];
function LearningLab({ lang, onWin }: LabProps) {
  const [slope, setSlope] = useState(0.2);
  const [start, setStart] = useState(0.35);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const close = ICE_POINTS.filter(([x, y]) => Math.abs(start + slope * x - y) <= 0.11).length;
  const score = close / ICE_POINTS.length;
  const X = (v: number) => 44 + v * 330;
  const Y = (v: number) => 262 - v * 230;

  const check = () => {
    const ok = score >= 0.8;
    if (ok) onWin();
    setResult({
      ok,
      msg: ok
        ? L(`${close}/${ICE_POINTS.length} days are close to your line (${pct(score)}). Your line learned the pattern: hotter → more ice cream!`,
            `${close}/${ICE_POINTS.length} giorni sono vicini alla tua linea (${pct(score)}). La linea ha imparato lo schema: più caldo → più gelati!`,
            `${close}/${ICE_POINTS.length} Tage sind nahe an deiner Linie (${pct(score)}). Deine Linie lernte das Muster: heißer → mehr Eis!`)[lang]
        : L(`Only ${close}/${ICE_POINTS.length} days are close (${pct(score)}). Try a lower start and a steeper line.`,
            `Solo ${close}/${ICE_POINTS.length} giorni sono vicini (${pct(score)}). Prova un inizio più basso e una linea più ripida.`,
            `Nur ${close}/${ICE_POINTS.length} Tage sind nahe (${pct(score)}). Versuch einen tieferen Start und eine steilere Linie.`)[lang],
    });
  };

  return (
    <div>
      <svg viewBox="0 0 400 300" className="knn-map" role="img"
        aria-label={L("Ice cream sales by temperature", "Vendite di gelato per temperatura", "Eisverkäufe nach Temperatur")[lang]}>
        <line x1={44} y1={262} x2={374} y2={262} stroke="#aab0dd" strokeWidth="2" />
        <line x1={44} y1={262} x2={44} y2={32} stroke="#aab0dd" strokeWidth="2" />
        <line x1={X(0)} y1={Y(start)} x2={X(1)} y2={Y(start + slope)}
          stroke="#e84393" strokeWidth="4" strokeLinecap="round" />
        {ICE_POINTS.map(([x, y], i) => {
          const isClose = Math.abs(start + slope * x - y) <= 0.11;
          return <circle key={i} cx={X(x)} cy={Y(y)} r="9"
            fill={isClose ? "#00b894" : "#e74c3c"} stroke="#fff" strokeWidth="2.5" />;
        })}
        <text x={209} y={292} textAnchor="middle" fontSize="14" fontWeight="700" fill="#5b5f7a">
          {L("Temperature →", "Temperatura →", "Temperatur →")[lang]}
        </text>
        <text x={16} y={147} textAnchor="middle" fontSize="14" fontWeight="700" fill="#5b5f7a"
          transform="rotate(-90 16 147)">
          {L("Ice creams 🍦", "Gelati 🍦", "Eis 🍦")[lang]}
        </text>
      </svg>
      <div className="lab-controls base-controls">
        <label className="control">
          <span className="control-label">
            {L("Start height", "Altezza iniziale", "Starthöhe")[lang]}: <strong>{start.toFixed(2)}</strong>
          </span>
          <input type="range" min={0} max={0.6} step={0.01} value={start}
            onChange={(e) => { setStart(Number(e.target.value)); setResult(null); }} />
        </label>
        <label className="control">
          <span className="control-label">
            {L("Steepness", "Pendenza", "Steilheit")[lang]}: <strong>{slope.toFixed(2)}</strong>
          </span>
          <input type="range" min={0} max={1.2} step={0.01} value={slope}
            onChange={(e) => { setSlope(Number(e.target.value)); setResult(null); }} />
        </label>
      </div>
      <p className="hint">
        {L("Days close to the line:", "Giorni vicini alla linea:", "Tage nahe an der Linie:")[lang]}{" "}
        <strong>{close}/{ICE_POINTS.length} ({pct(score)})</strong>
      </p>
      <CheckRow lang={lang} onCheck={check} result={result} />
    </div>
  );
}

/* Lab 3 — KNN vote */
const KNN_ANIMALS = [
  { x: 0.53, y: 0.5, kind: "dog" as const },
  { x: 0.44, y: 0.63, kind: "cat" as const },
  { x: 0.57, y: 0.64, kind: "cat" as const },
  { x: 0.43, y: 0.47, kind: "cat" as const },
  { x: 0.6, y: 0.47, kind: "cat" as const },
  { x: 0.3, y: 0.82, kind: "cat" as const },
  { x: 0.82, y: 0.68, kind: "dog" as const },
  { x: 0.78, y: 0.3, kind: "dog" as const },
  { x: 0.25, y: 0.25, kind: "dog" as const },
  { x: 0.68, y: 0.85, kind: "cat" as const },
];
const MYSTERY = { x: 0.5, y: 0.55 };
function KnnLab({ lang, onWin }: LabProps) {
  const [k, setK] = useState(1);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const neighbours = useMemo(() => KNN_ANIMALS
    .map((a) => ({ ...a, d: Math.hypot(a.x - MYSTERY.x, a.y - MYSTERY.y) }))
    .sort((a, b) => a.d - b.d), []);
  const voters = neighbours.slice(0, k);
  const catVotes = voters.filter((v) => v.kind === "cat").length;
  const dogVotes = k - catVotes;
  const prediction = catVotes > dogVotes ? "cat" : "dog";
  const X = (v: number) => 30 + v * 340;
  const Y = (v: number) => 270 - v * 240;

  const check = () => {
    const ok = prediction === "cat";
    if (ok) onWin();
    setResult({
      ok,
      msg: ok
        ? L(`Vote: 🐱 ${catVotes} vs 🐶 ${dogVotes} → cat. Correct! A group vote beat the one tricky dog.`,
            `Voto: 🐱 ${catVotes} contro 🐶 ${dogVotes} → gatto. Giusto! Il voto di gruppo ha battuto il cane ingannevole.`,
            `Abstimmung: 🐱 ${catVotes} gegen 🐶 ${dogVotes} → Katze. Richtig! Die Gruppenabstimmung schlug den Trickser-Hund.`)[lang]
        : L(`Vote: 🐱 ${catVotes} vs 🐶 ${dogVotes} → dog. Wrong! The single nearest neighbour is a dog, but most nearby animals are cats. Try a bigger K.`,
            `Voto: 🐱 ${catVotes} contro 🐶 ${dogVotes} → cane. Sbagliato! Il vicino più prossimo è un cane, ma la maggior parte degli animali vicini sono gatti. Prova un K più grande.`,
            `Abstimmung: 🐱 ${catVotes} gegen 🐶 ${dogVotes} → Hund. Falsch! Der nächste Nachbar ist ein Hund, aber die meisten nahen Tiere sind Katzen. Versuch ein größeres K.`)[lang],
    });
  };

  return (
    <div>
      <svg viewBox="0 0 400 300" className="knn-map" role="img"
        aria-label={L("Animals by size and ear length", "Animali per dimensione e lunghezza orecchie", "Tiere nach Größe und Ohrlänge")[lang]}>
        {voters.map((v, i) => (
          <line key={i} x1={X(MYSTERY.x)} y1={Y(MYSTERY.y)} x2={X(v.x)} y2={Y(v.y)}
            stroke="#6c5ce7" strokeWidth="2.5" strokeDasharray="5 4" />
        ))}
        {KNN_ANIMALS.map((a, i) => (
          <text key={i} x={X(a.x)} y={Y(a.y) + 8} textAnchor="middle" fontSize="24"
            opacity={voters.some((v) => v.x === a.x && v.y === a.y) ? 1 : 0.45}>
            {a.kind === "cat" ? "🐱" : "🐶"}
          </text>
        ))}
        <circle cx={X(MYSTERY.x)} cy={Y(MYSTERY.y)} r="17" fill="#fdcb6e" stroke="#e0a800" strokeWidth="3" />
        <text x={X(MYSTERY.x)} y={Y(MYSTERY.y) + 7} textAnchor="middle" fontSize="19" fontWeight="900">?</text>
        <text x={200} y={295} textAnchor="middle" fontSize="13" fontWeight="700" fill="#5b5f7a">
          {L("Size →", "Dimensione →", "Größe →")[lang]}
        </text>
      </svg>
      <div className="chip-row" role="group" aria-label="K">
        {[1, 3, 5, 7].map((v) => (
          <button key={v} type="button" className={`chip ${k === v ? "selected" : ""}`}
            onClick={() => { setK(v); setResult(null); }}>K = {v}</button>
        ))}
      </div>
      <p className="hint">
        {L("Nearest neighbours vote:", "I vicini più prossimi votano:", "Die nächsten Nachbarn stimmen ab:")[lang]}{" "}
        <strong>🐱 {catVotes} — 🐶 {dogVotes}</strong> →{" "}
        {prediction === "cat"
          ? L("probably a cat", "probabilmente un gatto", "wahrscheinlich eine Katze")[lang]
          : L("probably a dog", "probabilmente un cane", "wahrscheinlich ein Hund")[lang]}
      </p>
      <CheckRow lang={lang} onCheck={check} result={result} />
    </div>
  );
}

/* Lab 4 — no-code neural network */
const NN_INPUTS = [
  { id: "pixels", icon: "🖼️", delta: 30,
    label: L("Photo pixels", "Pixel della foto", "Fotopixel"),
    note: L("the picture itself — great clue", "l'immagine stessa: ottimo indizio", "das Bild selbst — toller Hinweis") },
  { id: "shapes", icon: "👂", delta: 20,
    label: L("Ears & shapes", "Orecchie e forme", "Ohren & Formen"),
    note: L("pointy ears, beaks… — great clue", "orecchie a punta, becchi… ottimo indizio", "spitze Ohren, Schnäbel… toller Hinweis") },
  { id: "filename", icon: "📄", delta: -12,
    label: L("File name", "Nome del file", "Dateiname"),
    note: L("“IMG_2041” says nothing — hurts!", "«IMG_2041» non dice nulla: danneggia!", "„IMG_2041“ sagt nichts — schadet!") },
  { id: "time", icon: "🕐", delta: -8,
    label: L("Upload time", "Ora di caricamento", "Upload-Zeit"),
    note: L("cats are not only uploaded at noon — hurts!", "i gatti non si caricano solo a mezzogiorno: danneggia!", "Katzen werden nicht nur mittags hochgeladen — schadet!") },
];
function NetworkLab({ lang, onWin }: LabProps) {
  const [inputs, setInputs] = useState<Set<string>>(new Set(["filename"]));
  const [layers, setLayers] = useState(1);
  const [neurons, setNeurons] = useState(2);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const layerBonus = layers === 1 ? 5 : layers === 2 ? 12 : neurons >= 8 ? 8 : 4;
  const neuronBonus = neurons === 2 ? 0 : neurons === 4 ? 6 : neurons === 8 ? 10 : 6;
  const inputDelta = NN_INPUTS.filter((i) => inputs.has(i.id)).reduce((s, i) => s + i.delta, 0);
  const accuracy = Math.max(5, Math.min(97, 35 + inputDelta + layerBonus + neuronBonus));

  const toggle = (id: string) => {
    setInputs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
    setResult(null);
  };

  const check = () => {
    const ok = accuracy >= 90;
    if (ok) onWin();
    const bad = NN_INPUTS.filter((i) => i.delta < 0 && inputs.has(i.id));
    const missing = NN_INPUTS.filter((i) => i.delta > 0 && !inputs.has(i.id));
    setResult({
      ok,
      msg: ok
        ? L(`Accuracy ${accuracy}%! Good clues and a sensible network size sort the pets beautifully.`,
            `Accuratezza ${accuracy}%! Indizi buoni e dimensioni sensate smistano gli animali benissimo.`,
            `Genauigkeit ${accuracy} %! Gute Hinweise und sinnvolle Netzgröße sortieren die Tiere wunderbar.`)[lang]
        : bad.length > 0
          ? L(`Accuracy ${accuracy}%. Useless clues (${bad.map((b) => b.label[lang]).join(", ")}) confuse the network. Remove them!`,
              `Accuratezza ${accuracy}%. Indizi inutili (${bad.map((b) => b.label[lang]).join(", ")}) confondono la rete. Toglili!`,
              `Genauigkeit ${accuracy} %. Nutzlose Hinweise (${bad.map((b) => b.label[lang]).join(", ")}) verwirren das Netz. Entferne sie!`)[lang]
          : missing.length > 0
            ? L(`Accuracy ${accuracy}%. The network is missing good clues: ${missing.map((m) => m.label[lang]).join(", ")}.`,
                `Accuratezza ${accuracy}%. Alla rete mancano indizi buoni: ${missing.map((m) => m.label[lang]).join(", ")}.`,
                `Genauigkeit ${accuracy} %. Dem Netz fehlen gute Hinweise: ${missing.map((m) => m.label[lang]).join(", ")}.`)[lang]
            : L(`Accuracy ${accuracy}%. Clues are good — now try 2 hidden layers with about 8 neurons.`,
                `Accuratezza ${accuracy}%. Gli indizi sono buoni: ora prova 2 strati nascosti con circa 8 neuroni.`,
                `Genauigkeit ${accuracy} %. Hinweise sind gut — versuch jetzt 2 versteckte Schichten mit etwa 8 Neuronen.`)[lang],
    });
  };

  return (
    <div>
      <h4>{L("1. Which clues (inputs) can the network see?",
              "1. Quali indizi (ingressi) può vedere la rete?",
              "1. Welche Hinweise (Eingaben) darf das Netz sehen?")[lang]}</h4>
      <div className="option-grid">
        {NN_INPUTS.map((inp) => (
          <button key={inp.id} type="button" aria-pressed={inputs.has(inp.id)}
            className={`option-card ${inputs.has(inp.id) ? "selected" : ""}`}
            onClick={() => toggle(inp.id)}>
            <strong>{inp.icon} {inp.label[lang]}</strong>
            <span>{inp.note[lang]}</span>
          </button>
        ))}
      </div>
      <h4>{L("2. Hidden layers", "2. Strati nascosti", "2. Versteckte Schichten")[lang]}</h4>
      <div className="chip-row">
        {[1, 2, 3].map((v) => (
          <button key={v} type="button" className={`chip ${layers === v ? "selected" : ""}`}
            onClick={() => { setLayers(v); setResult(null); }}>{v}</button>
        ))}
      </div>
      <h4>{L("3. Neurons per hidden layer", "3. Neuroni per strato nascosto", "3. Neuronen pro versteckter Schicht")[lang]}</h4>
      <div className="chip-row">
        {[2, 4, 8, 16].map((v) => (
          <button key={v} type="button" className={`chip ${neurons === v ? "selected" : ""}`}
            onClick={() => { setNeurons(v); setResult(null); }}>{v}</button>
        ))}
      </div>
      <SceneViz lang={lang} viz={{
        kind: "network",
        layers: [Math.max(1, inputs.size), ...Array.from({ length: layers }, () => neurons), 3],
        layerLabels: [
          L("Inputs", "Ingressi", "Eingaben"),
          ...Array.from({ length: layers }, () => L("Hidden", "Nascosto", "Versteckt")),
          L("🐱🐶🐦", "🐱🐶🐦", "🐱🐶🐦"),
        ],
      }} />
      <div className="meter" aria-hidden>
        <div className={accuracy >= 90 ? "good" : "bad"} style={{ width: `${accuracy}%` }} />
      </div>
      <p className="hint">
        {L("Sorting accuracy:", "Accuratezza di smistamento:", "Sortiergenauigkeit:")[lang]}{" "}
        <strong>{accuracy}%</strong>
      </p>
      <CheckRow lang={lang} onCheck={check} result={result} />
    </div>
  );
}

/* Lab 5 — prompt & verify detective */
interface Mission {
  q: LText;
  options: { label: LText; ok: boolean; consequence: LText }[];
}
const MISSIONS: Mission[] = [
  {
    q: L("Mission 1 — You need help understanding volcanoes for school. Which prompt do you send?",
         "Missione 1 — Ti serve aiuto per capire i vulcani per la scuola. Quale prompt invii?",
         "Mission 1 — Du brauchst Hilfe, Vulkane für die Schule zu verstehen. Welchen Prompt schickst du?"),
    options: [
      { ok: false,
        label: L("“volcanoes”", "«vulcani»", "„Vulkane“"),
        consequence: L("The AI guesses what you want and sends a long, hard text. Vague prompt, vague answer!",
                       "L'AI indovina cosa vuoi e manda un testo lungo e difficile. Prompt vago, risposta vaga!",
                       "Die KI rät, was du willst, und schickt einen langen, schweren Text. Vager Prompt, vage Antwort!") },
      { ok: true,
        label: L("“Explain volcanoes to a 12-year-old in 5 sentences, with one fun fact.”",
                 "«Spiega i vulcani a un ragazzo di 12 anni in 5 frasi, con una curiosità.»",
                 "„Erkläre Vulkane einem 12-Jährigen in 5 Sätzen, mit einem lustigen Fakt.“"),
        consequence: L("Clear topic, audience and length — the answer fits you perfectly.",
                       "Argomento, pubblico e lunghezza chiari: la risposta è perfetta per te.",
                       "Thema, Publikum und Länge klar — die Antwort passt perfekt zu dir.") },
      { ok: false,
        label: L("“Do my homework. Here is my password and home address…”",
                 "«Fai i miei compiti. Ecco la mia password e il mio indirizzo di casa…»",
                 "„Mach meine Hausaufgaben. Hier ist mein Passwort und meine Wohnadresse…“"),
        consequence: L("Never share passwords or your address with a chatbot! And copying homework teaches you nothing.",
                       "Non condividere mai password o indirizzo con un chatbot! E copiare i compiti non ti insegna nulla.",
                       "Teile nie Passwörter oder deine Adresse mit einem Chatbot! Und Hausaufgaben kopieren lehrt dich nichts.") },
    ],
  },
  {
    q: L("Mission 2 — The AI says: “The first Moon landing was in 1959.” It sounds very sure. What do you do?",
         "Missione 2 — L'AI dice: «Il primo allunaggio fu nel 1959». Sembra molto sicura. Cosa fai?",
         "Mission 2 — Die KI sagt: „Die erste Mondlandung war 1959.“ Sie klingt sehr sicher. Was tust du?"),
    options: [
      { ok: false,
        label: L("Trust it — it sounded confident", "Mi fido: sembrava sicura", "Ich vertraue ihr — sie klang sicher"),
        consequence: L("Wrong: it was 1969. Confident tone is just a style; AI can hallucinate facts.",
                       "Sbagliato: era il 1969. Il tono sicuro è solo uno stile; l'AI può allucinare fatti.",
                       "Falsch: Es war 1969. Sicherer Ton ist nur ein Stil; KI kann Fakten halluzinieren.") },
      { ok: true,
        label: L("Check a trusted source (encyclopedia, school book)", "Controllo una fonte affidabile (enciclopedia, libro di scuola)", "Ich prüfe eine vertrauenswürdige Quelle (Lexikon, Schulbuch)"),
        consequence: L("The trusted source says 1969 — you caught an AI hallucination. Detective work!",
                       "La fonte affidabile dice 1969: hai beccato un'allucinazione dell'AI. Lavoro da detective!",
                       "Die vertrauenswürdige Quelle sagt 1969 — du hast eine KI-Halluzination erwischt. Detektivarbeit!") },
      { ok: false,
        label: L("Share it with the whole class right away", "Lo condivido subito con tutta la classe", "Ich teile es sofort mit der ganzen Klasse"),
        consequence: L("Now everyone learns the wrong year. Always check before sharing AI claims.",
                       "Ora tutti imparano l'anno sbagliato. Controlla sempre prima di condividere affermazioni dell'AI.",
                       "Jetzt lernen alle das falsche Jahr. Prüfe immer, bevor du KI-Aussagen teilst.") },
    ],
  },
  {
    q: L("Mission 3 — Which of these AI answers is probably invented?",
         "Missione 3 — Quale di queste risposte dell'AI è probabilmente inventata?",
         "Mission 3 — Welche dieser KI-Antworten ist wahrscheinlich erfunden?"),
    options: [
      { ok: false,
        label: L("“Water boils at about 100°C at sea level.”", "«L'acqua bolle a circa 100°C sul livello del mare.»", "„Wasser kocht auf Meereshöhe bei etwa 100 °C.“"),
        consequence: L("That one is true and easy to verify in any science book.",
                       "Questa è vera e facile da verificare in qualsiasi libro di scienze.",
                       "Die ist wahr und in jedem Wissenschaftsbuch leicht zu prüfen.") },
      { ok: true,
        label: L("“Shakespeare wrote: ‘To code or not to code, that is the program.’”",
                 "«Shakespeare scrisse: “Programmare o non programmare, questo è il programma”.»",
                 "„Shakespeare schrieb: ‚Programmieren oder nicht programmieren, das ist das Programm.‘“"),
        consequence: L("Invented! Shakespeare lived centuries before computers. AI can fake quotes that sound real.",
                       "Inventata! Shakespeare visse secoli prima dei computer. L'AI può falsificare citazioni che suonano vere.",
                       "Erfunden! Shakespeare lebte Jahrhunderte vor Computern. KI kann Zitate fälschen, die echt klingen.") },
      { ok: false,
        label: L("“Cats have pointy ears and whiskers.”", "«I gatti hanno orecchie a punta e baffi.»", "„Katzen haben spitze Ohren und Schnurrhaare.“"),
        consequence: L("True — and you can check it by looking at any cat. 🐱",
                       "Vero — e puoi verificarlo guardando qualsiasi gatto. 🐱",
                       "Wahr — und du kannst es an jeder Katze prüfen. 🐱") },
    ],
  },
];
function PromptLab({ lang, onWin }: LabProps) {
  const [picks, setPicks] = useState<(number | null)[]>([null, null, null]);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const score = picks.filter((p, i) => p !== null && MISSIONS[i].options[p].ok).length;
  const allPicked = picks.every((p) => p !== null);

  const check = () => {
    const ok = score === 3;
    if (ok) onWin();
    setResult({
      ok,
      msg: ok
        ? L("3/3! Great prompts, smart checking, and you spotted the invented quote. AI detective badge earned! 🕵️",
            "3/3! Ottimi prompt, controlli intelligenti e hai individuato la citazione inventata. Distintivo da detective AI guadagnato! 🕵️",
            "3/3! Tolle Prompts, kluges Prüfen, und du hast das erfundene Zitat entdeckt. KI-Detektiv-Abzeichen verdient! 🕵️")[lang]
        : L(`Score ${score}/3. Read the consequences under your choices and change the ones that went wrong.`,
            `Punteggio ${score}/3. Leggi le conseguenze sotto le tue scelte e cambia quelle andate male.`,
            `Punktzahl ${score}/3. Lies die Folgen unter deinen Wahlen und ändere die, die schiefgingen.`)[lang],
    });
  };

  return (
    <div>
      {MISSIONS.map((mission, mi) => (
        <div key={mi}>
          <h4>{mission.q[lang]}</h4>
          <div className="option-grid">
            {mission.options.map((opt, oi) => (
              <button key={oi} type="button"
                className={`option-card ${picks[mi] === oi ? (opt.ok ? "correct" : "wrong") : ""}`}
                onClick={() => {
                  setPicks((prev) => prev.map((p, i) => (i === mi ? oi : p)));
                  setResult(null);
                }}>
                {opt.label[lang]}
              </button>
            ))}
          </div>
          {picks[mi] !== null && (
            <p className={`feedback ${mission.options[picks[mi]!].ok ? "ok" : "bad"}`} role="status">
              {mission.options[picks[mi]!].consequence[lang]}
            </p>
          )}
        </div>
      ))}
      <p className="hint">
        {L("Score:", "Punteggio:", "Punktzahl:")[lang]} <strong>{score}/3</strong>
        {!allPicked && <> — {L("answer all 3 missions first", "rispondi prima a tutte e 3 le missioni", "beantworte zuerst alle 3 Missionen")[lang]}</>}
      </p>
      <div className="button-row">
        <button type="button" className="btn primary big" disabled={!allPicked} onClick={check}>
          {UI.check[lang]}
        </button>
      </div>
      {result && (
        <p className={`feedback ${result.ok ? "ok" : "bad"}`} role="status">
          {result.ok ? `${UI.labDone[lang]} ` : ""}{result.msg}
        </p>
      )}
    </div>
  );
}

const LAB_COMPONENTS: Record<string, (props: LabProps) => React.ReactNode> = {
  "base-data-lab": DataLab,
  "base-learning-lab": LearningLab,
  "base-knn-lab": KnnLab,
  "base-network-lab": NetworkLab,
  "base-prompt-lab": PromptLab,
};

/* ---------------- main component ---------------- */

type View = { kind: "map" } | { kind: "step"; index: number };

export default function BasePath({ lang, completed, xpMap, award, exploreAll, openIndex, bookmarks, onToggleBookmark, hints, onRevealHint, onOpenSheet, predictionsDone, onPredict, hintTokens, onUseHintToken, quizRetries, onUseQuizRetry, onQuizPerfect, onStepOpenChange }: {
  lang: Lang;
  completed: Set<string>;
  xpMap: Record<string, number>;
  award: (key: string, xp: number) => void;
  exploreAll: boolean;
  openIndex?: number | null;
  bookmarks?: ReadonlySet<string>;
  onToggleBookmark?: (key: string) => void;
  hints?: Record<string, HintState>;
  onRevealHint?: (key: string, level: number) => void;
  onOpenSheet?: (chapter: number) => void;
  predictionsDone?: ReadonlySet<string>;
  onPredict?: (key: string, correctFirstTry: boolean) => void;
  hintTokens?: number;
  onUseHintToken?: (key: string) => void;
  quizRetries?: number;
  onUseQuizRetry?: (key: string) => boolean;
  onQuizPerfect?: () => void;
  /** Lets the shell know a Base lesson/lab is open (hide-on-scroll bar). */
  onStepOpenChange?: (open: boolean) => void;
}) {
  const [view, setView] = useState<View>(
    openIndex != null && openIndex >= 0 && openIndex < BASE_PATH.length
      ? { kind: "step", index: openIndex }
      : { kind: "map" },
  );

  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);
  useEffect(() => {
    onStepOpenChange?.(view.kind === "step");
    return () => onStepOpenChange?.(false);
  }, [view.kind, onStepOpenChange]);

  const isUnlocked = (index: number) =>
    exploreAll ||
    index === 0 ||
    completed.has(baseStepKey(BASE_PATH[index])) ||
    completed.has(baseStepKey(BASE_PATH[index - 1]));

  const doneCount = BASE_PATH.filter((s) => completed.has(baseStepKey(s))).length;
  const firstIncomplete = BASE_PATH.findIndex((s) => !completed.has(baseStepKey(s)));
  const baseXp = BASE_PATH.reduce((sum, s) => sum + (xpMap[baseStepKey(s)] ?? 0), 0);

  if (view.kind === "step") {
    const step = BASE_PATH[view.index];
    const key = baseStepKey(step);
    const alreadyDone = completed.has(key);
    const hasNext = view.index < BASE_PATH.length - 1;
    const goNext = () => setView({ kind: "step", index: view.index + 1 });
    const goBack = () => setView({ kind: "map" });

    const bookmarkBar = onToggleBookmark ? (
      <p style={{ textAlign: "right", margin: "0 0 8px" }}>
        <button type="button" className="btn small" aria-pressed={bookmarks?.has(key) ?? false}
          onClick={() => onToggleBookmark(key)}>
          {bookmarks?.has(key)
            ? `⭐ ${L("Bookmarked", "Salvato", "Gespeichert")[lang]}`
            : `☆ ${L("Bookmark", "Segnalibro", "Lesezeichen")[lang]}`}
        </button>
      </p>
    ) : null;

    if (step.kind === "lesson") {
      const lesson = baseLessonById(step.id)!;
      return (
        <>
        {bookmarkBar}
        <LessonView
          key={lesson.id}
          lesson={lesson}
          lang={lang}
          alreadyDone={alreadyDone}
          earnedXp={xpMap[key]}
          canGoNext={alreadyDone || exploreAll}
          onAward={(xp) => award(key, xp)}
          onBack={goBack}
          onNext={goNext}
          hasNext={hasNext}
          predictionDone={predictionsDone?.has(key) ?? false}
          onPredict={onPredict ? (correct) => onPredict(key, correct) : undefined}
          quizRetries={quizRetries}
          onUseQuizRetry={onUseQuizRetry ? () => onUseQuizRetry(key) : undefined}
          onQuizPerfect={onQuizPerfect}
        />
        </>
      );
    }

    const meta = baseLabById(step.id)!;
    const Lab = LAB_COMPONENTS[meta.id];
    return (
      <>
      {bookmarkBar}
      <article className="step-view">
        <button type="button" className="btn ghost" onClick={goBack}>{UI.back[lang]}</button>
        <h1>{meta.icon} {meta.title[lang]}</h1>
        <p className="lesson-meta">
          {UI.chapter[lang]} {meta.chapter + 1} · {BASE_CHAPTERS[meta.chapter].title[lang]} · 40 XP
        </p>
        {onRevealHint && (
          <LabHints stepKey={key} lang={lang} level={hints?.[key]?.level ?? 0}
            onReveal={(level) => onRevealHint(key, level)}
            hintTokens={hintTokens}
            onUseToken={onUseHintToken ? () => onUseHintToken(key) : undefined} />
        )}
        <LabShell meta={meta} lang={lang} alreadyDone={alreadyDone}>
          <Lab lang={lang} alreadyDone={alreadyDone}
            onWin={() => { if (!alreadyDone) award(key, 40); }} />
        </LabShell>
        <div className="step-footer">
          {alreadyDone && <p className="earned">⭐ {xpMap[key] ?? 40} XP</p>}
          {hasNext ? (
            <button type="button" className="btn primary big"
              disabled={!alreadyDone && !exploreAll} onClick={goNext}>
              {UI.next[lang]}
            </button>
          ) : (
            <button type="button" className="btn primary big" onClick={goBack}>
              {UI.finish[lang]}
            </button>
          )}
        </div>
      </article>
      </>
    );
  }

  return (
    <div className="base-path">
      <p className="base-intro">{UI.intro[lang]}</p>
      <div className="progress-wrap base-progress">
        <div className="progress-bar">
          <div style={{ width: `${(doneCount / BASE_PATH.length) * 100}%` }} />
        </div>
        <span>{doneCount}/{BASE_PATH.length} {UI.progress[lang]} · ⭐ {baseXp} XP</span>
      </div>

      {BASE_CHAPTERS.map((chapter, ci) => (
        <section key={ci} className="chapter">
          <h2>
            <span className="chapter-num">{UI.chapter[lang]} {ci + 1}</span>
            {chapter.title[lang]}
            {onOpenSheet && (
              <button type="button" className="btn small sheet-btn"
                onClick={() => onOpenSheet(ci)}>
                {UI.sheet[lang]}
              </button>
            )}
          </h2>
          <p className="base-subtitle">{chapter.subtitle[lang]}</p>
          <div className="path-grid">
            {BASE_PATH.map((step, index) => {
              const inChapter = step.kind === "lesson"
                ? baseLessonById(step.id)!.chapter === ci
                : baseLabById(step.id)!.chapter === ci;
              if (!inChapter) return null;
              const key = baseStepKey(step);
              const done = completed.has(key);
              const unlocked = isUnlocked(index);
              const isLab = step.kind === "lab";
              const title = isLab
                ? baseLabById(step.id)!.title[lang]
                : baseLessonById(step.id)!.text[lang].title;
              const icon = isLab ? baseLabById(step.id)!.icon : baseLessonById(step.id)!.icon;
              const color = isLab ? baseLabById(step.id)!.color : baseLessonById(step.id)!.color;
              return (
                <button key={key} type="button" disabled={!unlocked}
                  className={`node ${isLab ? "challenge-node lab-node" : ""} ${done ? "done" : ""} ${!unlocked ? "locked" : ""} ${index === firstIncomplete ? "current" : ""}`}
                  style={{ ["--node-color" as string]: color }}
                  onClick={() => setView({ kind: "step", index })}>
                  <span className="node-icon" aria-hidden>{done ? "✅" : unlocked ? icon : "🔒"}</span>
                  <span className="node-title">{title}</span>
                  <span className="node-meta">
                    {isLab ? UI.lab[lang] : UI.lesson[lang]} · {isLab ? "40" : "15 (+5)"} XP
                    {done ? ` · ${UI.done[lang]}` : !unlocked ? ` · ${UI.locked[lang]}` : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <p className="hint base-counts">
        {BASE_LESSONS.length} {L("lessons", "lezioni", "Lektionen")[lang]} · {BASE_LABS.length}{" "}
        {L("labs", "laboratori", "Labore")[lang]}
      </p>
    </div>
  );
}
