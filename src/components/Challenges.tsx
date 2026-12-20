"use client";

import { useMemo, useRef, useState } from "react";
import type { ChallengeId, Lang } from "../data/types";
import { AGENT_CH, AGENT_META, CH, CHALLENGE_META } from "../data/challenges-i18n";

export const CHALLENGE_XP: Record<ChallengeId, number> = {
  "data-lab": 60, knn: 60, tree: 60, neural: 80, agent: 80, final: 100,
};

interface Props {
  id: ChallengeId;
  lang: Lang;
  onComplete: () => void;
}

export default function Challenge({ id, lang, onComplete }: Props) {
  const meta = id === "agent" ? AGENT_META[lang] : CHALLENGE_META[id]![lang];
  return (
    <div className="challenge">
      <p className="challenge-intro">{meta.intro}</p>
      <p className="challenge-goal">🎯 {meta.goal}</p>
      {id === "data-lab" && <DataLab lang={lang} onComplete={onComplete} />}
      {id === "knn" && <Knn lang={lang} onComplete={onComplete} />}
      {id === "tree" && <Tree lang={lang} onComplete={onComplete} />}
      {id === "neural" && <Neural lang={lang} onComplete={onComplete} />}
      {id === "agent" && <AgentDesign lang={lang} onComplete={onComplete} />}
      {id === "final" && <FinalBoss lang={lang} onComplete={onComplete} />}
    </div>
  );
}

function usePass(onComplete: () => void) {
  const done = useRef(false);
  return () => {
    if (!done.current) { done.current = true; onComplete(); }
  };
}

function Result({ ok, lang, children }: { ok: boolean; lang: Lang; children: React.ReactNode }) {
  const t = CH[lang];
  return (
    <div className={`result ${ok ? "ok" : "bad"}`} role="status">
      <strong>{ok ? `🏆 ${t.passed}` : `💡 ${t.notYet}`}</strong>
      <div>{children}</div>
    </div>
  );
}

/* ---------------- Data Lab ---------------- */
function DataLab({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const t = CH[lang];
  const [sel, setSel] = useState<number | null>(null);
  const [tested, setTested] = useState(false);
  const pass = usePass(onComplete);
  const set = sel !== null ? t.dataSets[sel] : null;
  return (
    <div>
      <h4>{t.chooseSet}</h4>
      <div className="option-grid">
        {t.dataSets.map((s, i) => (
          <button key={s.name} className={`option-card ${sel === i ? "selected" : ""}`}
            onClick={() => { setSel(i); setTested(false); }}>
            <strong>{s.name}</strong><span>{s.desc}</span>
          </button>
        ))}
      </div>
      <button className="btn primary" disabled={sel === null}
        onClick={() => { setTested(true); if (set && set.acc >= 85) pass(); }}>
        {t.testIt}
      </button>
      {tested && set && (
        <Result ok={set.acc >= 85} lang={lang}>
          <p>{t.accuracy}: <strong>{set.acc}%</strong></p>
          <div className="meter"><div style={{ width: `${set.acc}%` }} className={set.acc >= 85 ? "good" : "bad"} /></div>
          <p>{set.why}</p>
        </Result>
      )}
    </div>
  );
}

/* ---------------- KNN ---------------- */
const KNN_POINTS: { x: number; y: number; kind: "apple" | "pear" }[] = [
  { x: 53, y: 46, kind: "pear" },   // oddball very close to the mystery fruit
  { x: 40, y: 38, kind: "apple" },
  { x: 62, y: 40, kind: "apple" },
  { x: 34, y: 62, kind: "apple" },
  { x: 66, y: 64, kind: "apple" },
  { x: 18, y: 82, kind: "pear" },
  { x: 30, y: 88, kind: "pear" },
  { x: 12, y: 66, kind: "pear" },
  { x: 84, y: 84, kind: "pear" },
  { x: 90, y: 62, kind: "pear" },
];
const MYSTERY = { x: 51, y: 52 };

function Knn({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const t = CH[lang];
  const [k, setK] = useState<number | null>(null);
  const [tested, setTested] = useState(false);
  const pass = usePass(onComplete);
  const neighbours = useMemo(() => {
    if (!k) return [];
    return [...KNN_POINTS]
      .sort((a, b) => Math.hypot(a.x - MYSTERY.x, a.y - MYSTERY.y) - Math.hypot(b.x - MYSTERY.x, b.y - MYSTERY.y))
      .slice(0, k);
  }, [k]);
  const apples = neighbours.filter((p) => p.kind === "apple").length;
  const pears = neighbours.length - apples;
  const verdictApple = apples > pears;
  return (
    <div>
      <svg viewBox="0 0 100 100" className="knn-map" role="img" aria-label={t.mystery}>
        {KNN_POINTS.map((p, i) => (
          <text key={i} x={p.x} y={p.y} fontSize="8" textAnchor="middle"
            opacity={tested && neighbours.includes(p) ? 1 : 0.75}>
            {p.kind === "apple" ? "🍎" : "🍐"}
          </text>
        ))}
        {tested && neighbours.map((p, i) => (
          <line key={i} x1={MYSTERY.x} y1={MYSTERY.y} x2={p.x} y2={p.y} stroke="#6c5ce7" strokeWidth="0.7" strokeDasharray="2 2" />
        ))}
        <text x={MYSTERY.x} y={MYSTERY.y} fontSize="10" textAnchor="middle">❓</text>
      </svg>
      <h4>{t.knnChooseK}</h4>
      <div className="chip-row">
        {[1, 3, 5, 9].map((v) => (
          <button key={v} className={`chip ${k === v ? "selected" : ""}`}
            onClick={() => { setK(v); setTested(false); }}>K = {v}</button>
        ))}
      </div>
      <button className="btn primary" disabled={!k}
        onClick={() => { setTested(true); if (verdictApple) pass(); }}>
        {t.testIt}
      </button>
      {tested && k && (
        <Result ok={verdictApple} lang={lang}>
          <p>{t.knnYourAnswer} <strong>{verdictApple ? `🍎 ${t.apple}` : `🍐 ${t.pear}`}</strong> ({apples} 🍎 vs {pears} 🍐)</p>
          <p>{verdictApple ? t.knnCorrect : k === 1 ? t.knnWrong1 : t.knnWrongBig}</p>
        </Result>
      )}
    </div>
  );
}

/* ---------------- Decision Tree ---------------- */
const ANIMALS: Record<string, Record<string, boolean>> = {
  eagle: { feathers: true, swim: false, big: true, colour: true },
  penguin: { feathers: true, swim: true, big: true, colour: false },
  elephant: { feathers: false, swim: true, big: true, colour: false },
  frog: { feathers: false, swim: true, big: false, colour: false },
};

function Tree({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const t = CH[lang];
  const [picked, setPicked] = useState<string[]>([]);
  const [tested, setTested] = useState(false);
  const pass = usePass(onComplete);
  const toggle = (id: string) => {
    setTested(false);
    setPicked((p) => p.includes(id) ? p.filter((x) => x !== id) : p.length < 3 ? [...p, id] : p);
  };
  const leaves = Object.values(ANIMALS).map((a) => picked.map((q) => (a[q] ? "1" : "0")).join(""));
  const ok = picked.length === 3 && new Set(leaves).size === 4;
  return (
    <div>
      <p>{t.treeAnimals}</p>
      <h4>{t.treePick}</h4>
      <div className="option-grid">
        {t.treeQuestions.map((q) => {
          const idx = picked.indexOf(q.id);
          return (
            <button key={q.id} className={`option-card ${idx >= 0 ? "selected" : ""}`} onClick={() => toggle(q.id)}>
              <strong>{idx >= 0 ? `${idx + 1}. ` : ""}{q.label}</strong>
            </button>
          );
        })}
      </div>
      <button className="btn primary" disabled={picked.length !== 3}
        onClick={() => { setTested(true); if (ok) pass(); }}>
        {t.testIt}
      </button>
      {tested && <Result ok={ok} lang={lang}><p>{ok ? t.treeOk : t.treeBad}</p></Result>}
    </div>
  );
}

/* ---------------- Neural Network Builder ---------------- */
function Neural({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const t = CH[lang];
  const [input, setInput] = useState<string | null>(null);
  const [layers, setLayers] = useState<number | null>(null);
  const [neurons, setNeurons] = useState<number | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [result, setResult] = useState<{ acc: number; notes: { good: boolean; text: string }[] } | null>(null);
  const pass = usePass(onComplete);
  const ready = input !== null && layers !== null && neurons !== null && output !== null;

  const train = () => {
    if (!ready) return;
    const notes: { good: boolean; text: string }[] = [];
    const inputGood = input === "pixels";
    notes.push({ good: inputGood, text: inputGood ? t.nnWhyInputGood : t.nnWhyInputBad });
    const layerScore = [52, 74, 90, 94, 92][layers!];
    notes.push({
      good: layers! >= 2,
      text: layers === 0 ? t.nnWhyLayers0 : layers === 1 ? t.nnWhyLayers1 : t.nnWhyLayersGood,
    });
    const neuronDelta = neurons === 4 ? -20 : neurons === 16 ? -5 : neurons === 128 ? -3 : 0;
    notes.push({
      good: neurons === 32,
      text: neurons === 4 || neurons === 16 ? t.nnWhyNeuronsFew : neurons === 128 ? t.nnWhyNeuronsMany : t.nnWhyNeuronsGood,
    });
    const outputGood = output === "three";
    notes.push({ good: outputGood, text: outputGood ? t.nnWhyOutputGood : t.nnWhyOutputBad });
    let acc = layerScore + neuronDelta;
    if (!inputGood) acc = Math.min(acc, 38);
    if (!outputGood) acc = Math.min(acc, 44);
    acc = Math.max(5, Math.min(97, acc));
    setResult({ acc, notes });
    if (acc >= 90) pass();
  };

  const cols = [3, ...Array.from({ length: layers ?? 0 }, () => Math.min(6, Math.max(2, Math.round(Math.log2(neurons ?? 8))))), 3];
  const xs = cols.map((_, i) => 40 + i * (260 / Math.max(1, cols.length - 1)));
  const ys = cols.map((n) => Array.from({ length: n }, (_, j) => 80 + (j - (n - 1) / 2) * 26));

  return (
    <div>
      <h4>{t.nnInput}</h4>
      <div className="option-grid">
        {t.nnInputs.map((o) => (
          <button key={o.id} className={`option-card ${input === o.id ? "selected" : ""}`}
            onClick={() => { setInput(o.id); setResult(null); }}><strong>{o.label}</strong></button>
        ))}
      </div>
      <h4>{t.nnLayers}</h4>
      <div className="chip-row">
        {[0, 1, 2, 3, 4].map((v) => (
          <button key={v} className={`chip ${layers === v ? "selected" : ""}`}
            onClick={() => { setLayers(v); setResult(null); }}>{v}</button>
        ))}
      </div>
      <h4>{t.nnNeurons}</h4>
      <div className="chip-row">
        {[4, 16, 32, 128].map((v) => (
          <button key={v} className={`chip ${neurons === v ? "selected" : ""}`}
            onClick={() => { setNeurons(v); setResult(null); }}>{v}</button>
        ))}
      </div>
      <h4>{t.nnOutput}</h4>
      <div className="option-grid">
        {t.nnOutputs.map((o) => (
          <button key={o.id} className={`option-card ${output === o.id ? "selected" : ""}`}
            onClick={() => { setOutput(o.id); setResult(null); }}><strong>{o.label}</strong></button>
        ))}
      </div>

      <svg viewBox="0 0 340 160" className="nn-diagram" role="img" aria-hidden="true">
        {cols.slice(0, -1).map((_, i) =>
          ys[i].map((y1, a) => ys[i + 1].map((y2, b) => (
            <line key={`${i}-${a}-${b}`} x1={xs[i]} y1={y1} x2={xs[i + 1]} y2={y2} stroke="#8e44ad" strokeWidth="1.2" opacity="0.4" />
          ))),
        )}
        {cols.map((_, i) => ys[i].map((y, j) => (
          <circle key={`${i}-${j}`} cx={xs[i]} cy={y} r="10" fill="#8e44ad" className="anim-pulse" style={{ animationDelay: `${(i + j) * 0.15}s` }} />
        )))}
        <text x={xs[0]} y="152" textAnchor="middle" fontSize="17">🖼️</text>
        <text x={xs[xs.length - 1]} y="152" textAnchor="middle" fontSize="15">🐱🐶🐦</text>
      </svg>

      <button className="btn primary" disabled={!ready} onClick={train}>{t.trainIt}</button>
      {result && (
        <Result ok={result.acc >= 90} lang={lang}>
          <p>{t.nnReport} — {t.accuracy}: <strong>{result.acc}%</strong></p>
          <div className="meter"><div style={{ width: `${result.acc}%` }} className={result.acc >= 90 ? "good" : "bad"} /></div>
          <ul className="report-list">
            {result.notes.map((n, i) => <li key={i}>{n.good ? "✅" : "⚠️"} {n.text}</li>)}
          </ul>
        </Result>
      )}
    </div>
  );
}

/* ---------------- Agent Design (MCP + harness) ---------------- */
function AgentDesign({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const t = AGENT_CH[lang];
  const [sel, setSel] = useState<Record<number, string[]>>({});
  const [result, setResult] = useState<{ score: number; notes: { good: boolean; text: string }[] } | null>(null);
  const pass = usePass(onComplete);

  const toggle = (gi: number, id: string, multi: boolean) => {
    setResult(null);
    setSel((s) => {
      const cur = s[gi] ?? [];
      const next = multi
        ? cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
        : [id];
      return { ...s, [gi]: next };
    });
  };

  const ready = t.groups.every((g, gi) => (sel[gi] ?? []).length > 0);

  const run = () => {
    let score = 0;
    const notes: { good: boolean; text: string }[] = [];
    const groupPoints = [30, 15, 15, 40];
    t.groups.forEach((g, gi) => {
      const chosen = sel[gi] ?? [];
      const goods = g.options.filter((o) => o.kind === "good");
      const perGood = groupPoints[gi] / goods.length;
      g.options.forEach((o) => {
        if (chosen.includes(o.id)) {
          if (o.kind === "good") { score += perGood; notes.push({ good: true, text: o.why }); }
          else if (o.kind === "bad") { score -= 12; notes.push({ good: false, text: o.why }); }
          else { score += 5; notes.push({ good: false, text: o.why }); }
        } else if (o.kind === "good") {
          notes.push({ good: false, text: `✗ ${o.label} — ${o.why}` });
        }
      });
    });
    score = Math.max(0, Math.min(100, Math.round(score)));
    setResult({ score, notes });
    if (score >= 80) pass();
  };

  return (
    <div>
      {t.groups.map((g, gi) => (
        <div key={gi}>
          <h4>{g.title}</h4>
          <p className="hint">{g.hint}</p>
          <div className="option-grid">
            {g.options.map((o) => (
              <button key={o.id}
                className={`option-card ${(sel[gi] ?? []).includes(o.id) ? "selected" : ""}`}
                onClick={() => toggle(gi, o.id, g.multi)}>
                <strong>{o.label}</strong>
              </button>
            ))}
          </div>
        </div>
      ))}
      <button className="btn primary" disabled={!ready} onClick={run}>{t.run}</button>
      {result && (
        <div className={`result ${result.score >= 80 ? "ok" : "bad"}`} role="status">
          <strong>{result.score >= 80 ? `🏆 ${t.passed}` : `💡 ${t.notYet}`}</strong>
          <p>{t.score}: <strong>{result.score}/100</strong></p>
          <div className="meter"><div style={{ width: `${result.score}%` }} className={result.score >= 80 ? "good" : "bad"} /></div>
          <ul className="report-list">
            {result.notes.map((n, i) => <li key={i}>{n.good ? "✅" : "⚠️"} {n.text}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------------- Final Boss ---------------- */
function FinalBoss({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const t = CH[lang];
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const pass = usePass(onComplete);
  const mission = t.finalMissions[step];
  const done = step >= t.finalMissions.length;
  if (done) {
    return <Result ok lang={lang}><p>🎓 {t.missionDone}</p></Result>;
  }
  const correct = picked === mission.correct;
  return (
    <div>
      <h4>{mission.title} ({step + 1}/{t.finalMissions.length})</h4>
      <p>{mission.q}</p>
      <div className="option-grid">
        {mission.options.map((o, i) => (
          <button key={i}
            className={`option-card ${picked === i ? (correct ? "correct" : "wrong") : ""}`}
            onClick={() => setPicked(i)}>
            <strong>{o}</strong>
          </button>
        ))}
      </div>
      {picked !== null && !correct && <p className="feedback bad">💡 {CH[lang].notYet}</p>}
      {correct && (
        <div>
          <p className="feedback ok">✅ {mission.explain}</p>
          <button className="btn primary" onClick={() => {
            const next = step + 1;
            setStep(next); setPicked(null);
            if (next >= t.finalMissions.length) pass();
          }}>
            {step + 1 >= t.finalMissions.length ? "🏆" : "→"}
          </button>
        </div>
      )}
    </div>
  );
}
