"use client";

/**
 * Step-by-step explanatory animations for the flagship concepts.
 *
 * Architecture: each concept is a "scene" = an ordered list of steps.
 * A step is { caption: LText, body: ReactNode }; the shared StepPlayer
 * handles play/pause (auto-advance every 2.2s), prev/next, restart and the
 * numbered step dots. Adding a concept = writing one scene builder and
 * registering it in SCENES below.
 *
 * All numbers come from the computed models in explainer-data.ts, which in
 * turn run the pure engines in src/lib/sim.ts — the captions quote the same
 * values the visuals show.
 */
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Lang } from "../data/types";
import { clamp } from "../lib/sim";
import {
  ATT, BP, CNN, DIFF, EMB, EMB_WORDS, GD, L, TOK, embWord, toyEmbedding,
  type LText,
} from "./explainer-data";

export const EXPLAINER_IDS: string[] = [
  "backpropagation", "gradient-descent", "cnn", "attention-mechanism",
  "transformers", "tokenization", "embeddings", "diffusion-models",
];

/* ---------- formatting + palette ---------- */
const fmt = (v: number, d = 2) => v.toFixed(d);
const sfmt = (v: number, d = 2) => (v > 0 ? "+" : "") + v.toFixed(d);
const pct1 = (v: number) => `${(v * 100).toFixed(1)}%`;
const C = {
  accent: "#6c5ce7", accent2: "#00b894", pink: "#e84393", gold: "#fdcb6e",
  ink: "#1c1e33", muted: "#5b5f7a", faint: "#dfe2f5", bgSoft: "#f6f2ff",
  red: "#e74c3c", blue: "#0984e3",
};

/* ---------- shared UI pieces ---------- */
function Stats({ items }: { items: [string, string][] }) {
  return (
    <div className="stat-row" style={{ justifyContent: "center" }}>
      {items.map(([k, v]) => (
        <span key={k} className="stat"><small>{k}</small><strong>{v}</strong></span>
      ))}
    </div>
  );
}

function Formula({ children }: { children: ReactNode }) {
  return (
    <div className="lab-note" style={{
      background: C.bgSoft, borderLeftColor: C.accent, textAlign: "left",
      fontVariantNumeric: "tabular-nums",
    }}>{children}</div>
  );
}

/** A numeric vector as mono chips, e.g. [1.00, -0.45, 0.00]. */
function Vec({ v, d = 2, color }: { v: number[]; d?: number; color?: string }) {
  return (
    <span style={{
      fontFamily: "ui-monospace,Menlo,Consolas,monospace", fontWeight: 700,
      color: color ?? C.ink, whiteSpace: "nowrap",
    }}>[{v.map((x) => fmt(x, d)).join(", ")}]</span>
  );
}

interface Bar { label: string; frac: number; display: string; color?: string; bold?: boolean }
function Bars({ bars }: { bars: Bar[] }) {
  return (
    <div style={{ maxWidth: 560, margin: "10px auto", textAlign: "left" }}>
      {bars.map((b) => (
        <div key={b.label} className="bar-row">
          <span style={{ fontWeight: b.bold ? 800 : 600 }}>{b.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{
              width: `${clamp(b.frac, 0, 1) * 100}%`,
              background: b.color,
            }} />
          </div>
          <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{b.display}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- the shared step player ---------- */
interface Step { caption: LText; body: ReactNode }

const PLAYER_UI = {
  play: L("Play", "Avvia", "Abspielen"),
  pause: L("Pause", "Pausa", "Pause"),
  prev: L("Back", "Indietro", "Zurück"),
  next: L("Next", "Avanti", "Weiter"),
  restart: L("Restart", "Ricomincia", "Neustart"),
  step: L("Step", "Passo", "Schritt"),
};

function StepPlayer({ steps, lang }: { steps: Step[]; lang: Lang }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      if (step >= last) setPlaying(false);
      else setStep(step + 1);
    }, 2200);
    return () => clearInterval(id);
  }, [playing, step, last]);

  const go = (s: number) => { setPlaying(false); setStep(clamp(s, 0, last)); };
  const togglePlay = () => {
    if (!playing && step >= last) setStep(0);
    setPlaying(!playing);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(step + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(step - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === " " && e.target === e.currentTarget) {
      e.preventDefault(); togglePlay();
    }
  };

  return (
    <div className="step-player" tabIndex={0} role="region"
      aria-label={`${PLAYER_UI.step[lang]} ${step + 1}/${steps.length}`}
      onKeyDown={onKeyDown}>
      {steps[step].body}
      <p className="step-caption" aria-live="polite">
        <strong>{PLAYER_UI.step[lang]} {step + 1}/{steps.length}.</strong>{" "}
        {steps[step].caption[lang]}
      </p>
      <div className="step-controls">
        <button type="button" className="btn small ghost" onClick={() => go(0)}
          aria-label={PLAYER_UI.restart[lang]}>⏮ {PLAYER_UI.restart[lang]}</button>
        <button type="button" className="btn small" disabled={step === 0}
          onClick={() => go(step - 1)}>◀ {PLAYER_UI.prev[lang]}</button>
        <button type="button" className="btn small primary" onClick={togglePlay}
          aria-pressed={playing}>
          {playing ? `⏸ ${PLAYER_UI.pause[lang]}` : `▶ ${PLAYER_UI.play[lang]}`}
        </button>
        <button type="button" className="btn small" disabled={step === last}
          onClick={() => go(step + 1)}>{PLAYER_UI.next[lang]} ▶</button>
      </div>
      <div className="step-dots">
        {steps.map((_, i) => (
          <button key={i} type="button" className={i === step ? "active" : ""}
            aria-label={`${PLAYER_UI.step[lang]} ${i + 1}`} aria-current={i === step}
            onClick={() => go(i)}>{i + 1}</button>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
 * 1. BACKPROPAGATION — 2-2-1 network, one full learning step
 * ===================================================================== */
function bpSvg(phase: number, lang: Lang) {
  const W = phase >= 5 ? BP.W1 : BP.W0;
  const hVals = phase >= 6 ? BP.hAfter : BP.h;
  const outVal = phase >= 6 ? BP.outAfter : BP.out;
  const pos = {
    x: [[100, 105], [100, 235]] as [number, number][],
    h: [[320, 105], [320, 235]] as [number, number][],
    o: [545, 170] as [number, number],
  };
  const edges: { from: [number, number]; to: [number, number]; w: number; layer: number; focus?: boolean }[] = [
    { from: pos.x[0], to: pos.h[0], w: W[0][0][0], layer: 0 },
    { from: pos.x[1], to: pos.h[0], w: W[0][0][1], layer: 0 },
    { from: pos.x[0], to: pos.h[1], w: W[0][1][0], layer: 0 },
    { from: pos.x[1], to: pos.h[1], w: W[0][1][1], layer: 0 },
    { from: pos.h[0], to: pos.o, w: W[1][0][0], layer: 1, focus: true },
    { from: pos.h[1], to: pos.o, w: W[1][0][1], layer: 1 },
  ];
  const hl = (layer: number) =>
    phase === 0 || phase === 6 ? true :
    phase === 3 ? layer === 0 :
    phase === 4 || phase === 5 ? layer === 1 : false;
  const node = (cx: number, cy: number, name: string, val: string, fill: string, sub?: string) => (
    <g key={name}>
      <circle cx={cx} cy={cy} r="36" fill={fill} stroke="#fff" strokeWidth="3" />
      <text x={cx} y={cy - 48} textAnchor="middle" fontSize="15" fontWeight="800" fill={C.ink}>{name}</text>
      <text x={cx} y={cy + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff">{val}</text>
      {sub && <text x={cx} y={cy + 58} textAnchor="middle" fontSize="14" fontWeight="800" fill={C.pink}>{sub}</text>}
    </g>
  );
  const backArrow = (from: [number, number], to: [number, number], key: string) => (
    <line key={key} x1={from[0] - 30} y1={from[1] + 26} x2={to[0] + 30} y2={to[1] + 26}
      stroke={C.pink} strokeWidth="3.5" strokeDasharray="7 5" markerEnd="url(#bp-arrow)" />
  );
  return (
    <svg viewBox="0 0 640 330" className="explainer-svg" role="img">
      <defs>
        <marker id="bp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={C.pink} />
        </marker>
      </defs>
      {edges.map((e, i) => {
        const dx = e.to[0] - e.from[0], dy = e.to[1] - e.from[1];
        const len = Math.hypot(dx, dy);
        // offset perpendicular to the edge so crossing diagonals don't collide
        const mx = (e.from[0] + e.to[0]) / 2 + (-dy / len) * 16;
        const my = (e.from[1] + e.to[1]) / 2 + (dx / len) * 16;
        const focused = (phase === 4 || phase === 5) && e.focus;
        const label = phase === 5 && e.focus
          ? `${fmt(BP.W0[1][0][0])} → ${fmt(BP.W1[1][0][0])}` : fmt(e.w);
        return (
          <g key={i}>
            <line x1={e.from[0]} y1={e.from[1]} x2={e.to[0]} y2={e.to[1]}
              stroke={focused ? C.pink : e.w >= 0 ? C.accent : C.blue}
              strokeWidth={focused ? 5 : 1.5 + Math.abs(e.w) * 3}
              opacity={hl(e.layer) || focused ? 0.95 : 0.4} />
            <text x={mx} y={my + 5} textAnchor="middle" fontSize={focused ? 16 : 14}
              fontWeight="800" fill={focused ? C.pink : C.muted}
              style={{ paintOrder: "stroke", stroke: "#f4f2ff", strokeWidth: 4 }}>{label}</text>
          </g>
        );
      })}
      {phase >= 2 && phase <= 4 && backArrow(pos.o, pos.h[0], "b0")}
      {phase >= 3 && phase <= 4 && backArrow(pos.o, pos.h[1], "b1")}
      {node(pos.x[0][0], pos.x[0][1], "x₁", fmt(BP.x[0], 1), "#e0a800")}
      {node(pos.x[1][0], pos.x[1][1], "x₂", fmt(BP.x[1], 1), "#e0a800")}
      {node(pos.h[0][0], pos.h[0][1], "h₁ = tanh(z₁)", fmt(hVals[0]), C.accent,
        phase === 3 || phase === 4 ? `δ₁ = ${fmt(BP.deltaH[0])}` : undefined)}
      {node(pos.h[1][0], pos.h[1][1], "h₂ = tanh(z₂)", fmt(hVals[1]), C.accent,
        phase === 3 || phase === 4 ? `δ₂ = ${fmt(BP.deltaH[1])}` : undefined)}
      {node(pos.o[0], pos.o[1], "ŷ = σ(z)", fmt(outVal), outVal >= 0.5 ? C.accent2 : C.red,
        phase >= 2 && phase <= 4 ? `δ = ${fmt(BP.deltaOut)}` : undefined)}
      {phase >= 1 && (
        <g>
          <rect x="492" y="238" width="106" height="34" rx="10" fill="#fff" stroke={C.gold} strokeWidth="3" />
          <text x="545" y="261" textAnchor="middle" fontSize="16" fontWeight="800" fill={C.ink}>
            {L("target", "target", "Ziel")[lang]} y = {BP.y}
          </text>
        </g>
      )}
      <text x="100" y="312" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.muted}>
        {L("input", "input", "Eingabe")[lang]}
      </text>
      <text x="320" y="312" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.muted}>
        {L("hidden layer (tanh)", "strato nascosto (tanh)", "versteckte Schicht (tanh)")[lang]}
      </text>
      <text x="545" y="312" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.muted}>
        {L("output (sigmoid)", "output (sigmoide)", "Ausgabe (Sigmoid)")[lang]}
      </text>
    </svg>
  );
}

function backpropScene(lang: Lang): Step[] {
  const gradFocus = BP.gradW[1][0][0];
  const dropPct = ((BP.loss - BP.lossAfter) / BP.loss) * 100;
  const gradTable = (
    <div style={{ overflowX: "auto", margin: "8px auto", maxWidth: 520 }}>
      <table className="matrix" style={{ margin: "0 auto", background: "#fff" }}>
        <tbody>
          <tr><th>∂L/∂w</th><th>x₁→h₁</th><th>x₂→h₁</th><th>x₁→h₂</th><th>x₂→h₂</th><th>h₁→ŷ</th><th>h₂→ŷ</th></tr>
          <tr>
            <td><strong>{L("gradient", "gradiente", "Gradient")[lang]}</strong></td>
            <td>{fmt(BP.gradW[0][0][0])}</td><td>{fmt(BP.gradW[0][0][1])}</td>
            <td>{fmt(BP.gradW[0][1][0])}</td><td>{fmt(BP.gradW[0][1][1])}</td>
            <td style={{ background: "#ffe3f1", fontWeight: 800 }}>{fmt(gradFocus)}</td>
            <td>{fmt(BP.gradW[1][0][1])}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
  return [
    {
      caption: L(
        `Forward pass: signals flow left to right. Each hidden unit sums its weighted inputs, adds a bias and applies tanh; the output unit applies the sigmoid σ, squashing its sum into a probability ŷ = ${fmt(BP.out)}. The numbers on the arrows are the current weights — initially arbitrary, they are what training must fix.`,
        `Forward pass: i segnali scorrono da sinistra a destra. Ogni unità nascosta somma gli input pesati, aggiunge un bias e applica tanh; l'unità di output applica la sigmoide σ, schiacciando la somma in una probabilità ŷ = ${fmt(BP.out)}. I numeri sulle frecce sono i pesi attuali — inizialmente arbitrari, sono ciò che l'addestramento deve correggere.`,
        `Forward Pass: Die Signale fließen von links nach rechts. Jede versteckte Einheit summiert ihre gewichteten Eingaben, addiert einen Bias und wendet tanh an; die Ausgabeeinheit wendet die Sigmoidfunktion σ an und presst ihre Summe in eine Wahrscheinlichkeit ŷ = ${fmt(BP.out)}. Die Zahlen an den Pfeilen sind die aktuellen Gewichte — anfangs beliebig, sie sind es, die das Training korrigieren muss.`,
      ),
      body: (<>
        {bpSvg(0, lang)}
        <Formula>
          z₁ = {fmt(BP.W0[0][0][0])}·{fmt(BP.x[0], 1)} + ({fmt(BP.W0[0][0][1])})·{fmt(BP.x[1], 1)} + {fmt(BP.b0[0][0])} = {fmt(BP.zH[0])} → h₁ = tanh({fmt(BP.zH[0])}) = <strong>{fmt(BP.h[0])}</strong><br />
          z₂ = ({fmt(BP.W0[0][1][0])})·{fmt(BP.x[0], 1)} + {fmt(BP.W0[0][1][1])}·{fmt(BP.x[1], 1)} + ({fmt(BP.b0[0][1])}) = {fmt(BP.zH[1])} → h₂ = <strong>{fmt(BP.h[1])}</strong><br />
          z = {fmt(BP.W0[1][0][0])}·{fmt(BP.h[0])} + ({fmt(BP.W0[1][0][1])})·({fmt(BP.h[1])}) = {fmt(BP.zOut)} → ŷ = σ({fmt(BP.zOut)}) = <strong>{fmt(BP.out)}</strong>
        </Formula>
      </>),
    },
    {
      caption: L(
        `The correct answer is y = 1, but the network says ŷ = ${fmt(BP.out)}. The loss (binary cross-entropy, L = −ln ŷ when y = 1) turns this mistake into one number: ${fmt(BP.loss, 3)}. Had ŷ been 0.99 the loss would be ${fmt(BP.bce(0.99), 3)}; had it been 0.10, a painful ${fmt(BP.bce(0.1))}. Training means making this number smaller.`,
        `La risposta giusta è y = 1, ma la rete dice ŷ = ${fmt(BP.out)}. La loss (cross-entropia binaria, L = −ln ŷ quando y = 1) trasforma l'errore in un unico numero: ${fmt(BP.loss, 3)}. Con ŷ = 0,99 la loss sarebbe ${fmt(BP.bce(0.99), 3)}; con ŷ = 0,10 un doloroso ${fmt(BP.bce(0.1))}. Addestrare significa rendere questo numero più piccolo.`,
        `Die richtige Antwort ist y = 1, aber das Netz sagt ŷ = ${fmt(BP.out)}. Der Verlust (binäre Kreuzentropie, L = −ln ŷ für y = 1) verwandelt den Fehler in eine einzige Zahl: ${fmt(BP.loss, 3)}. Bei ŷ = 0,99 wäre der Verlust ${fmt(BP.bce(0.99), 3)}; bei ŷ = 0,10 schmerzhafte ${fmt(BP.bce(0.1))}. Training heißt, diese Zahl kleiner zu machen.`,
      ),
      body: (<>
        {bpSvg(1, lang)}
        <Stats items={[
          ["ŷ", fmt(BP.out)], ["y", String(BP.y)],
          [L("error ŷ−y", "errore ŷ−y", "Fehler ŷ−y")[lang], fmt(BP.out - BP.y)],
          ["loss L = −ln ŷ", fmt(BP.loss, 3)],
        ]} />
        <Bars bars={[
          { label: "ŷ = 0.99", frac: BP.bce(0.99) / BP.bce(0.1), display: fmt(BP.bce(0.99), 3), color: C.accent2 },
          { label: `ŷ = ${fmt(BP.out)}`, frac: BP.loss / BP.bce(0.1), display: fmt(BP.loss, 3), bold: true },
          { label: "ŷ = 0.10", frac: 1, display: fmt(BP.bce(0.1)), color: C.red },
        ]} />
      </>),
    },
    {
      caption: L(
        `Now the chain rule walks backwards. For sigmoid + cross-entropy the derivative collapses beautifully to δ = ŷ − y = ${fmt(BP.deltaOut)}. Read the sign: δ is negative, so to reduce the loss the output sum z must increase. This δ is the "blame signal" that will now be distributed to everything that fed into ŷ.`,
        `Ora la regola della catena cammina all'indietro. Per sigmoide + cross-entropia la derivata si semplifica meravigliosamente in δ = ŷ − y = ${fmt(BP.deltaOut)}. Leggi il segno: δ è negativo, quindi per ridurre la loss la somma di output z deve aumentare. Questo δ è il "segnale di colpa" che ora verrà distribuito a tutto ciò che ha alimentato ŷ.`,
        `Jetzt läuft die Kettenregel rückwärts. Für Sigmoid + Kreuzentropie vereinfacht sich die Ableitung wunderschön zu δ = ŷ − y = ${fmt(BP.deltaOut)}. Lies das Vorzeichen: δ ist negativ, also muss die Ausgabesumme z wachsen, um den Verlust zu senken. Dieses δ ist das „Schuldsignal", das nun an alles verteilt wird, was ŷ gespeist hat.`,
      ),
      body: (<>
        {bpSvg(2, lang)}
        <Formula>
          δ = ∂L/∂z = ŷ − y = {fmt(BP.out)} − {BP.y} = <strong>{fmt(BP.deltaOut)}</strong>
          {"  "}({L("negative ⇒ z must grow", "negativo ⇒ z deve crescere", "negativ ⇒ z muss wachsen")[lang]})
        </Formula>
      </>),
    },
    {
      caption: L(
        `Each hidden unit receives blame in proportion to the weight it sent forward, scaled by the tanh derivative (1 − h²). h₁ pushed ŷ up through a positive weight, so it shares the blame (δ₁ = ${fmt(BP.deltaH[0])}); h₂ sent a negative activation through a negative weight, so it actually helped and gets the opposite sign (δ₂ = ${fmt(BP.deltaH[1])}). This proportional credit assignment is the heart of backpropagation.`,
        `Ogni unità nascosta riceve colpa in proporzione al peso con cui ha contribuito, scalata dalla derivata di tanh (1 − h²). h₁ ha spinto ŷ in alto con un peso positivo, quindi condivide la colpa (δ₁ = ${fmt(BP.deltaH[0])}); h₂ ha mandato un'attivazione negativa attraverso un peso negativo, quindi in realtà ha aiutato e riceve il segno opposto (δ₂ = ${fmt(BP.deltaH[1])}). Questa assegnazione proporzionale del merito è il cuore della backpropagation.`,
        `Jede versteckte Einheit erhält Schuld proportional zu dem Gewicht, mit dem sie beigetragen hat, skaliert mit der tanh-Ableitung (1 − h²). h₁ hat ŷ über ein positives Gewicht nach oben gedrückt und teilt die Schuld (δ₁ = ${fmt(BP.deltaH[0])}); h₂ sandte eine negative Aktivierung über ein negatives Gewicht, hat also tatsächlich geholfen und bekommt das umgekehrte Vorzeichen (δ₂ = ${fmt(BP.deltaH[1])}). Diese proportionale Schuldzuweisung ist das Herz der Backpropagation.`,
      ),
      body: (<>
        {bpSvg(3, lang)}
        <Formula>
          δ₁ = δ · w(h₁→ŷ) · (1 − h₁²) = ({fmt(BP.deltaOut)}) · {fmt(BP.W0[1][0][0])} · (1 − {fmt(BP.h[0])}²) = <strong>{fmt(BP.deltaH[0])}</strong><br />
          δ₂ = δ · w(h₂→ŷ) · (1 − h₂²) = ({fmt(BP.deltaOut)}) · ({fmt(BP.W0[1][0][1])}) · (1 − {fmt(BP.h[1])}²) = <strong>{fmt(BP.deltaH[1])}</strong>
        </Formula>
      </>),
    },
    {
      caption: L(
        `The gradient of a single weight is simply (blame of the receiving unit) × (activation that flowed through it). For the highlighted weight: ∂L/∂w = δ · h₁ = ${fmt(gradFocus)}. Negative means: increasing this weight decreases the loss. Backpropagation computes this for every weight in one backward sweep — here all six.`,
        `Il gradiente di un singolo peso è semplicemente (colpa dell'unità che riceve) × (attivazione che ci è passata). Per il peso evidenziato: ∂L/∂w = δ · h₁ = ${fmt(gradFocus)}. Negativo significa: aumentare questo peso riduce la loss. La backpropagation calcola questo per ogni peso in un unico passaggio all'indietro — qui tutti e sei.`,
        `Der Gradient eines einzelnen Gewichts ist einfach (Schuld der empfangenden Einheit) × (Aktivierung, die hindurchfloss). Für das markierte Gewicht: ∂L/∂w = δ · h₁ = ${fmt(gradFocus)}. Negativ heißt: Dieses Gewicht zu erhöhen senkt den Verlust. Backpropagation berechnet das für jedes Gewicht in einem einzigen Rückwärtsdurchlauf — hier alle sechs.`,
      ),
      body: (<>
        {bpSvg(4, lang)}
        <Formula>
          ∂L/∂w(h₁→ŷ) = δ · h₁ = ({fmt(BP.deltaOut)}) · {fmt(BP.h[0])} = <strong>{fmt(gradFocus)}</strong>
        </Formula>
        {gradTable}
      </>),
    },
    {
      caption: L(
        `Gradient descent now updates every weight (and bias) against its gradient: w ← w − η·∂L/∂w with learning rate η = ${fmt(BP.lr, 1)}. The highlighted weight grows from ${fmt(BP.W0[1][0][0])} to ${fmt(BP.W1[1][0][0])} — minus a negative gradient. Note backpropagation only measured the gradients; this update rule is a separate choice (Adam, momentum, …).`,
        `La discesa del gradiente aggiorna ora ogni peso (e bias) contro il suo gradiente: w ← w − η·∂L/∂w con tasso di apprendimento η = ${fmt(BP.lr, 1)}. Il peso evidenziato cresce da ${fmt(BP.W0[1][0][0])} a ${fmt(BP.W1[1][0][0])} — meno un gradiente negativo. Nota: la backpropagation ha solo misurato i gradienti; questa regola di aggiornamento è una scelta separata (Adam, momentum, …).`,
        `Der Gradientenabstieg aktualisiert jetzt jedes Gewicht (und jeden Bias) gegen seinen Gradienten: w ← w − η·∂L/∂w mit Lernrate η = ${fmt(BP.lr, 1)}. Das markierte Gewicht wächst von ${fmt(BP.W0[1][0][0])} auf ${fmt(BP.W1[1][0][0])} — minus ein negativer Gradient. Beachte: Backpropagation hat nur die Gradienten gemessen; diese Update-Regel ist eine separate Wahl (Adam, Momentum, …).`,
      ),
      body: (<>
        {bpSvg(5, lang)}
        <Formula>
          w(h₁→ŷ): {fmt(BP.W0[1][0][0])} − {fmt(BP.lr, 1)}·({fmt(gradFocus)}) = <strong>{fmt(BP.W1[1][0][0])}</strong>
          {"   ·   "}w(h₂→ŷ): {fmt(BP.W0[1][0][1])} − {fmt(BP.lr, 1)}·({fmt(BP.gradW[1][0][1])}) = <strong>{fmt(BP.W1[1][0][1])}</strong><br />
          {L("all 6 weights and 3 biases updated by the same rule", "tutti i 6 pesi e i 3 bias aggiornati con la stessa regola", "alle 6 Gewichte und 3 Biases mit derselben Regel aktualisiert")[lang]}
        </Formula>
      </>),
    },
    {
      caption: L(
        `Same input, new weights: ŷ rises to ${fmt(BP.outAfter)} and the loss falls from ${fmt(BP.loss, 3)} to ${fmt(BP.lossAfter, 3)} (−${fmt(dropPct, 0)}%) after a single example. Repeat on millions of examples and the network gradually fits the data — after 10 updates on this one example ŷ would already be ${fmt(BP.outAfter10)}. Real training averages gradients over batches so one example cannot hijack the weights.`,
        `Stesso input, nuovi pesi: ŷ sale a ${fmt(BP.outAfter)} e la loss scende da ${fmt(BP.loss, 3)} a ${fmt(BP.lossAfter, 3)} (−${fmt(dropPct, 0)}%) dopo un singolo esempio. Ripeti su milioni di esempi e la rete si adatta gradualmente ai dati — dopo 10 aggiornamenti su questo unico esempio ŷ sarebbe già ${fmt(BP.outAfter10)}. L'addestramento vero media i gradienti su batch, così un singolo esempio non può dirottare i pesi.`,
        `Gleiche Eingabe, neue Gewichte: ŷ steigt auf ${fmt(BP.outAfter)} und der Verlust fällt von ${fmt(BP.loss, 3)} auf ${fmt(BP.lossAfter, 3)} (−${fmt(dropPct, 0)}%) nach einem einzigen Beispiel. Wiederhole das mit Millionen von Beispielen und das Netz passt sich allmählich an die Daten an — nach 10 Updates an diesem einen Beispiel wäre ŷ schon ${fmt(BP.outAfter10)}. Echtes Training mittelt Gradienten über Batches, damit ein einzelnes Beispiel die Gewichte nicht kapern kann.`,
      ),
      body: (<>
        {bpSvg(6, lang)}
        <Stats items={[
          ["ŷ", `${fmt(BP.out)} → ${fmt(BP.outAfter)}`],
          ["loss", `${fmt(BP.loss, 3)} → ${fmt(BP.lossAfter, 3)}`],
          [L("after 10 updates ŷ", "dopo 10 aggiornamenti ŷ", "nach 10 Updates ŷ")[lang], fmt(BP.outAfter10)],
          [L("after 10 updates loss", "dopo 10 aggiornamenti loss", "nach 10 Updates Verlust")[lang], fmt(BP.lossAfter10, 3)],
        ]} />
      </>),
    },
  ];
}

/* =====================================================================
 * 2. GRADIENT DESCENT — narrow quadratic valley f = ½(x² + 10y²)
 * ===================================================================== */
const GD_X = (v: number) => 320 + v * 104;   // x ∈ [-2.7, 2.7] → [39, 601]
const GD_Y = (v: number) => 185 - v * 124;   // y ∈ [-1.25, 1.25] → [30, 340]

function gdSvg(opts: { upto?: number; gradArrow?: boolean; stepArrow?: boolean; big?: boolean }) {
  const contours = [0.25, 0.5, 1, 2, 4];
  const traj = opts.big ? GD.trajBig : GD.traj;
  const upto = opts.big ? traj.length - 1 : (opts.upto ?? 0);
  const clipY = (v: number) => clamp(v, -1.22, 1.22);
  const pts = traj.slice(0, upto + 1)
    .map(([a, b]) => `${GD_X(a)},${GD_Y(clipY(b))}`).join(" ");
  const [gx, gy] = GD.gradStart;
  const gl = Math.hypot(gx * 104, gy * 124);
  const gEnd: [number, number] = [
    GD_X(GD.start[0]) + (gx * 104 / gl) * 78,
    GD_Y(GD.start[1]) - (gy * 124 / gl) * 78,
  ];
  return (
    <svg viewBox="0 0 640 375" className="explainer-svg" role="img">
      <defs>
        <marker id="gd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={C.red} />
        </marker>
        <marker id="gd-arrow-pink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={C.pink} />
        </marker>
      </defs>
      <line x1="30" y1={GD_Y(0)} x2="615" y2={GD_Y(0)} stroke={C.faint} strokeWidth="2" />
      <line x1={GD_X(0)} y1="18" x2={GD_X(0)} y2="352" stroke={C.faint} strokeWidth="2" />
      {contours.map((c) => (
        <g key={c}>
          <ellipse cx={GD_X(0)} cy={GD_Y(0)} rx={Math.sqrt(2 * c) * 104} ry={Math.sqrt(2 * c / 10) * 124}
            fill="none" stroke={C.accent} strokeWidth="1.6" opacity={0.25 + c * 0.08} />
          <text x={GD_X(0) + Math.sqrt(2 * c) * 104 - 4} y={GD_Y(0) - 6} textAnchor="end" fontSize="12" fill={C.muted}>
            f={c}
          </text>
        </g>
      ))}
      <text x={GD_X(0)} y={GD_Y(0) + 26} textAnchor="middle" fontSize="15" fontWeight="800" fill={C.accent2}>
        ★ (0, 0)
      </text>
      <text x="612" y={GD_Y(0) + 30} textAnchor="end" fontSize="14" fontWeight="700" fill={C.muted}>x</text>
      <text x={GD_X(0) + 10} y="30" fontSize="14" fontWeight="700" fill={C.muted}>y</text>
      {upto > 0 && (
        <polyline points={pts} fill="none" stroke={opts.big ? C.red : C.pink}
          strokeWidth="3" strokeDasharray="6 4" />
      )}
      {traj.slice(0, upto + 1).map(([a, b], i) => (
        <g key={i}>
          <circle cx={GD_X(a)} cy={GD_Y(clipY(b))} r={i === upto ? 9 : 6}
            fill={i === upto ? (opts.big ? C.red : C.pink) : "#fff"}
            stroke={opts.big ? C.red : C.pink} strokeWidth="3" />
          <text x={GD_X(a)} y={GD_Y(clipY(b)) - 14} textAnchor="middle" fontSize="13"
            fontWeight="800" fill={C.ink}>{i}</text>
        </g>
      ))}
      {opts.gradArrow && (
        <g>
          <line x1={GD_X(GD.start[0])} y1={GD_Y(GD.start[1])} x2={gEnd[0]} y2={gEnd[1]}
            stroke={C.red} strokeWidth="4" markerEnd="url(#gd-arrow)" />
          <text x={gEnd[0] + 8} y={gEnd[1]} fontSize="15" fontWeight="800" fill={C.red}>
            ∇f = ({fmt(gx, 1)}, {fmt(gy, 1)})
          </text>
        </g>
      )}
      {opts.stepArrow && (
        <line x1={GD_X(GD.traj[0][0])} y1={GD_Y(GD.traj[0][1])}
          x2={GD_X(GD.traj[1][0])} y2={GD_Y(GD.traj[1][1])}
          stroke={C.pink} strokeWidth="4.5" markerEnd="url(#gd-arrow-pink)" />
      )}
    </svg>
  );
}

function gdStats(lang: Lang, i: number): [string, string][] {
  const [a, b] = GD.traj[i];
  return [
    [L("iteration", "iterazione", "Iteration")[lang], String(i)],
    ["x", fmt(a)], ["y", fmt(b)],
    ["f(x, y)", fmt(GD.losses[i])],
  ];
}

function gradientDescentScene(lang: Lang): Step[] {
  const [sx, sy] = GD.start;
  return [
    {
      caption: L(
        `Imagine the loss as a landscape over two parameters. Here f(x, y) = ½(x² + 10y²): the ellipses are contour lines of equal loss, stretched because the y direction is 10× steeper than x — a narrow valley. We start at (${fmt(sx, 1)}, ${fmt(sy, 1)}) with loss ${fmt(GD.losses[0])}; the minimum ★ sits at (0, 0).`,
        `Immagina la loss come un paesaggio sopra due parametri. Qui f(x, y) = ½(x² + 10y²): le ellissi sono curve di livello a loss uguale, allungate perché la direzione y è 10 volte più ripida della x — una valle stretta. Partiamo da (${fmt(sx, 1)}, ${fmt(sy, 1)}) con loss ${fmt(GD.losses[0])}; il minimo ★ è in (0, 0).`,
        `Stell dir den Verlust als Landschaft über zwei Parametern vor. Hier f(x, y) = ½(x² + 10y²): Die Ellipsen sind Höhenlinien gleichen Verlusts, gestreckt, weil die y-Richtung 10-mal steiler ist als x — ein enges Tal. Wir starten bei (${fmt(sx, 1)}, ${fmt(sy, 1)}) mit Verlust ${fmt(GD.losses[0])}; das Minimum ★ liegt bei (0, 0).`,
      ),
      body: (<>{gdSvg({ upto: 0 })}<Stats items={gdStats(lang, 0)} /></>),
    },
    {
      caption: L(
        `The gradient ∇f = (x, 10y) = (${fmt(GD.gradStart[0], 1)}, ${fmt(GD.gradStart[1], 1)}) points in the direction of steepest ascent. Notice how dominant the y component is: the valley wall is steep, so locally "uphill" is mostly sideways, not toward the minimum. Gradient descent simply walks the opposite way.`,
        `Il gradiente ∇f = (x, 10y) = (${fmt(GD.gradStart[0], 1)}, ${fmt(GD.gradStart[1], 1)}) punta nella direzione di salita più ripida. Nota quanto domina la componente y: la parete della valle è ripida, quindi localmente "in salita" significa soprattutto di lato, non verso il minimo. La discesa del gradiente cammina semplicemente in direzione opposta.`,
        `Der Gradient ∇f = (x, 10y) = (${fmt(GD.gradStart[0], 1)}, ${fmt(GD.gradStart[1], 1)}) zeigt in Richtung des steilsten Anstiegs. Beachte, wie dominant die y-Komponente ist: Die Talwand ist steil, also heißt „bergauf" lokal vor allem seitwärts, nicht zum Minimum hin. Der Gradientenabstieg läuft einfach in die Gegenrichtung.`,
      ),
      body: (<>
        {gdSvg({ upto: 0, gradArrow: true })}
        <Formula>∇f(x, y) = (∂f/∂x, ∂f/∂y) = (x, 10y) = ({fmt(GD.gradStart[0], 1)}, {fmt(GD.gradStart[1], 1)})</Formula>
      </>),
    },
    {
      caption: L(
        `One step: (x, y) ← (x, y) − η·∇f with learning rate η = ${GD.lr}. The step vector is (${fmt(-GD.lr * GD.gradStart[0])}, ${fmt(-GD.lr * GD.gradStart[1])}) — huge in y, so we overshoot the valley floor and land at y = ${fmt(GD.traj[1][1])}, on the opposite wall. Still, the loss drops from ${fmt(GD.losses[0])} to ${fmt(GD.losses[1])}.`,
        `Un passo: (x, y) ← (x, y) − η·∇f con tasso di apprendimento η = ${GD.lr}. Il vettore del passo è (${fmt(-GD.lr * GD.gradStart[0])}, ${fmt(-GD.lr * GD.gradStart[1])}) — enorme in y, quindi superiamo il fondo della valle e atterriamo a y = ${fmt(GD.traj[1][1])}, sulla parete opposta. La loss scende comunque da ${fmt(GD.losses[0])} a ${fmt(GD.losses[1])}.`,
        `Ein Schritt: (x, y) ← (x, y) − η·∇f mit Lernrate η = ${GD.lr}. Der Schrittvektor ist (${fmt(-GD.lr * GD.gradStart[0])}, ${fmt(-GD.lr * GD.gradStart[1])}) — riesig in y, also schießen wir über den Talboden hinaus und landen bei y = ${fmt(GD.traj[1][1])} an der gegenüberliegenden Wand. Der Verlust fällt trotzdem von ${fmt(GD.losses[0])} auf ${fmt(GD.losses[1])}.`,
      ),
      body: (<>
        {gdSvg({ upto: 1, stepArrow: true })}
        <Formula>
          (x, y) ← ({fmt(sx, 1)}, {fmt(sy, 1)}) − {GD.lr}·({fmt(GD.gradStart[0], 1)}, {fmt(GD.gradStart[1], 1)})
          = ({fmt(GD.traj[1][0])}, {fmt(GD.traj[1][1])})
        </Formula>
        <Stats items={gdStats(lang, 1)} />
      </>),
    },
    {
      caption: L(
        `Iterating produces the classic zigzag: every step crosses the valley floor because η·10 = ${fmt(GD.lr * 10, 1)} > 1, so y flips sign and halves each time (×${fmt(1 - 10 * GD.lr, 1)}), while x crawls toward 0 by a factor ×${fmt(1 - GD.lr)} per step. After 4 steps the loss is ${fmt(GD.losses[4])}. This zigzag is why ill-conditioned problems train slowly.`,
        `Iterando si ottiene il classico zigzag: ogni passo attraversa il fondo della valle perché η·10 = ${fmt(GD.lr * 10, 1)} > 1, quindi y cambia segno e si dimezza ogni volta (×${fmt(1 - 10 * GD.lr, 1)}), mentre x striscia verso 0 con fattore ×${fmt(1 - GD.lr)} a passo. Dopo 4 passi la loss è ${fmt(GD.losses[4])}. Questo zigzag è il motivo per cui i problemi mal condizionati si addestrano lentamente.`,
        `Beim Iterieren entsteht das klassische Zickzack: Jeder Schritt kreuzt den Talboden, weil η·10 = ${fmt(GD.lr * 10, 1)} > 1 ist, also wechselt y das Vorzeichen und halbiert sich jedes Mal (×${fmt(1 - 10 * GD.lr, 1)}), während x mit Faktor ×${fmt(1 - GD.lr)} pro Schritt Richtung 0 kriecht. Nach 4 Schritten ist der Verlust ${fmt(GD.losses[4])}. Dieses Zickzack ist der Grund, warum schlecht konditionierte Probleme langsam trainieren.`,
      ),
      body: (<>{gdSvg({ upto: 4 })}<Stats items={gdStats(lang, 4)} /></>),
    },
    {
      caption: L(
        `After 8 steps we are on the valley floor (y ≈ ${fmt(GD.traj[8][1], 3)}) but still at x = ${fmt(GD.traj[8][0])}, loss ${fmt(GD.losses[8])}: the gentle x direction is now the bottleneck. Momentum and adaptive methods like Adam exist precisely to fix this — they damp the zigzag and accelerate along the floor.`,
        `Dopo 8 passi siamo sul fondo della valle (y ≈ ${fmt(GD.traj[8][1], 3)}) ma ancora a x = ${fmt(GD.traj[8][0])}, loss ${fmt(GD.losses[8])}: ora il collo di bottiglia è la dolce direzione x. Momentum e metodi adattivi come Adam esistono proprio per correggere questo — smorzano lo zigzag e accelerano lungo il fondo.`,
        `Nach 8 Schritten sind wir auf dem Talboden (y ≈ ${fmt(GD.traj[8][1], 3)}), aber immer noch bei x = ${fmt(GD.traj[8][0])}, Verlust ${fmt(GD.losses[8])}: Jetzt ist die flache x-Richtung der Engpass. Momentum und adaptive Verfahren wie Adam existieren genau, um das zu beheben — sie dämpfen das Zickzack und beschleunigen entlang des Bodens.`,
      ),
      body: (<>{gdSvg({ upto: 8 })}<Stats items={gdStats(lang, 8)} /></>),
    },
    {
      caption: L(
        `But push the learning rate to η = ${GD.lrBig} and it explodes: y is multiplied by (1 − 10η) = ${fmt(1 - 10 * GD.lrBig, 1)} each step, so the bounces grow and the loss rockets ${GD.lossesBig.map((v) => fmt(v, 1)).join(" → ")}. Stability needs η < 2/10 = 0.20. Too small is also bad: with η = ${GD.lrSmall} the loss after 4 steps is still ${fmt(GD.smallLossAfter4)} instead of ${fmt(GD.losses[4])}. The learning rate is the single most sensitive knob in training.`,
        `Ma spingi il tasso di apprendimento a η = ${GD.lrBig} ed esplode: y viene moltiplicato per (1 − 10η) = ${fmt(1 - 10 * GD.lrBig, 1)} a ogni passo, quindi i rimbalzi crescono e la loss schizza ${GD.lossesBig.map((v) => fmt(v, 1)).join(" → ")}. Per la stabilità serve η < 2/10 = 0,20. Anche troppo piccolo è male: con η = ${GD.lrSmall} la loss dopo 4 passi è ancora ${fmt(GD.smallLossAfter4)} invece di ${fmt(GD.losses[4])}. Il tasso di apprendimento è la manopola più delicata dell'addestramento.`,
        `Aber erhöhe die Lernrate auf η = ${GD.lrBig} und es explodiert: y wird jeden Schritt mit (1 − 10η) = ${fmt(1 - 10 * GD.lrBig, 1)} multipliziert, also wachsen die Sprünge und der Verlust schießt ${GD.lossesBig.map((v) => fmt(v, 1)).join(" → ")}. Stabilität erfordert η < 2/10 = 0,20. Zu klein ist auch schlecht: Mit η = ${GD.lrSmall} ist der Verlust nach 4 Schritten noch ${fmt(GD.smallLossAfter4)} statt ${fmt(GD.losses[4])}. Die Lernrate ist der empfindlichste Regler im Training.`,
      ),
      body: (<>
        {gdSvg({ big: true })}
        <Stats items={[
          ["η", String(GD.lrBig)],
          [L("loss sequence", "sequenza loss", "Verlustfolge")[lang],
            GD.lossesBig.map((v) => fmt(v, 1)).join(" → ")],
          [L(`η=${GD.lrSmall}, loss @4`, `η=${GD.lrSmall}, loss @4`, `η=${GD.lrSmall}, Verlust @4`)[lang], fmt(GD.smallLossAfter4)],
          [L(`η=${GD.lr}, loss @4`, `η=${GD.lr}, loss @4`, `η=${GD.lr}, Verlust @4`)[lang], fmt(GD.losses[4])],
        ]} />
      </>),
    },
  ];
}

/* =====================================================================
 * 3. CNN — Sobel-X kernel sliding over an 8×8 image
 * ===================================================================== */
function cnnGrid(
  values: (number | null)[][], opts: {
    cell?: number; patch?: [number, number]; kind: "img" | "map" | "relu";
  },
) {
  const cell = opts.cell ?? 34;
  const bg = (v: number | null) => {
    if (v === null) return "#eef0fb";
    if (opts.kind === "img") return v > 0 ? "#ffe9a8" : "#2b2f55";
    if (v > 0) return `rgba(0,184,148,${0.25 + Math.abs(v) / 4 * 0.75})`;
    if (v < 0) return `rgba(232,67,147,${0.25 + Math.abs(v) / 4 * 0.75})`;
    return "#eef0fb";
  };
  const fg = (v: number | null) =>
    v === null ? C.muted : opts.kind === "img" ? (v > 0 ? C.ink : "#aab0dd") :
    v === 0 ? C.muted : "#fff";
  return (
    <div className="pixel-grid" style={{ gridTemplateColumns: `repeat(8, ${cell}px)` }}>
      {values.flatMap((row, y) => row.map((v, x) => {
        const inPatch = opts.patch &&
          Math.abs(x - opts.patch[0]) <= 1 && Math.abs(y - opts.patch[1]) <= 1;
        const isCenter = opts.patch && x === opts.patch[0] && y === opts.patch[1];
        return (
          <div key={`${x}-${y}`} className="pixel" style={{
            background: bg(v), color: fg(v), height: cell,
            outline: isCenter ? `3px solid ${C.pink}` : inPatch ? `2px solid ${C.pink}` : undefined,
            outlineOffset: -2, zIndex: inPatch ? 1 : 0,
          }}>{v === null ? "?" : v}</div>
        );
      }))}
    </div>
  );
}

function cnnLayout(lang: Lang, patch: [number, number] | undefined,
  revealedUpTo: number, showKernel: boolean, reluMode = false) {
  const masked = CNN.fmap.map((row, y) => row.map((v, x) =>
    y * 8 + x <= revealedUpTo ? v : null));
  const block = (label: string, node: ReactNode) => (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontWeight: 800, marginBottom: 6, color: C.muted, fontSize: "0.9rem" }}>{label}</div>
      {node}
    </div>
  );
  return (
    <div style={{
      display: "flex", gap: 18, justifyContent: "center", alignItems: "flex-start",
      flexWrap: "wrap", margin: "6px 0",
    }}>
      {block(L("image (8×8)", "immagine (8×8)", "Bild (8×8)")[lang],
        cnnGrid(CNN.img, { patch, kind: "img" }))}
      {showKernel && block(L("kernel Sobel-X", "kernel Sobel-X", "Kernel Sobel-X")[lang], (
        <table className="matrix" style={{ background: "#fff", fontSize: "1.05rem" }}>
          <tbody>
            {CNN.kernel.map((row, y) => (
              <tr key={y}>{row.map((v, x) => (
                <td key={x} style={{
                  padding: "10px 14px", fontWeight: 800,
                  color: v < 0 ? C.pink : v > 0 ? C.accent2 : C.muted,
                }}>{v}</td>
              ))}</tr>
            ))}
          </tbody>
        </table>
      ))}
      {block(L("feature map", "feature map", "Feature Map")[lang],
        cnnGrid(masked, { patch, kind: "map" }))}
      {reluMode && block("ReLU", cnnGrid(CNN.relu, { kind: "relu" }))}
    </div>
  );
}

function patchEquation(cx: number, cy: number) {
  const { patch, sum } = CNN.patchAt(cx, cy);
  const terms: string[] = [];
  for (let ky = 0; ky < 3; ky++)
    for (let kx = 0; kx < 3; kx++)
      terms.push(`(${CNN.kernel[ky][kx]}·${patch[ky][kx]})`);
  return { text: terms.join(" + "), sum };
}

function cnnScene(lang: Lang): Step[] {
  const uni = patchEquation(1, 3);
  const edge = patchEquation(2, 3);
  const fall = patchEquation(5, 3);
  const eq = (e: { text: string; sum: number }) => (
    <Formula>
      <span style={{ fontFamily: "ui-monospace,Menlo,Consolas,monospace", fontSize: "0.92rem" }}>
        {e.text} = <strong>{e.sum}</strong>
      </span>
    </Formula>
  );
  return [
    {
      caption: L(
        `A convolution slides a tiny 3×3 kernel over the image. This Sobel-X kernel is a vertical-edge detector: negative weights on the left, positive on the right, summing to zero. At each position it multiplies the 9 pixels under it by the 9 weights and adds everything up — one number per position, building a feature map the same size as the image.`,
        `Una convoluzione fa scorrere un piccolo kernel 3×3 sull'immagine. Questo kernel Sobel-X è un rilevatore di bordi verticali: pesi negativi a sinistra, positivi a destra, somma zero. A ogni posizione moltiplica i 9 pixel sotto di sé per i 9 pesi e somma tutto — un numero per posizione, costruendo una feature map grande quanto l'immagine.`,
        `Eine Faltung schiebt einen winzigen 3×3-Kernel über das Bild. Dieser Sobel-X-Kernel ist ein Detektor für vertikale Kanten: negative Gewichte links, positive rechts, Summe null. An jeder Position multipliziert er die 9 Pixel unter sich mit den 9 Gewichten und addiert alles — eine Zahl pro Position, so entsteht eine Feature Map in Bildgröße.`,
      ),
      body: cnnLayout(lang, undefined, -1, true),
    },
    {
      caption: L(
        `First, a patch entirely inside the uniform dark region (all pixels 0). Every product is 0, so the response is ${uni.sum}. In a uniform bright region the response would also be 0, because the kernel weights cancel: (−1−2−1) + (1+2+1) = 0. The kernel only reacts to change.`,
        `Prima, una patch interamente nella regione scura uniforme (tutti i pixel 0). Ogni prodotto è 0, quindi la risposta è ${uni.sum}. Anche in una regione chiara uniforme la risposta sarebbe 0, perché i pesi del kernel si cancellano: (−1−2−1) + (1+2+1) = 0. Il kernel reagisce solo al cambiamento.`,
        `Zuerst ein Ausschnitt ganz in der gleichmäßigen dunklen Region (alle Pixel 0). Jedes Produkt ist 0, also ist die Antwort ${uni.sum}. Auch in einer gleichmäßig hellen Region wäre die Antwort 0, weil sich die Kernelgewichte aufheben: (−1−2−1) + (1+2+1) = 0. Der Kernel reagiert nur auf Veränderung.`,
      ),
      body: (<>{cnnLayout(lang, [1, 3], 3 * 8 + 1, true)}{eq(uni)}</>),
    },
    {
      caption: L(
        `Now the patch straddles the left edge of the bright stripe: dark on the left, bright (1) on the right. Only the right column contributes: 1·1 + 2·1 + 1·1 = ${edge.sum}. A strong positive response means "vertical edge, dark→bright" exactly here. The same 9 weights are reused at every position — that weight sharing is why CNNs need so few parameters.`,
        `Ora la patch è a cavallo del bordo sinistro della striscia chiara: scuro a sinistra, chiaro (1) a destra. Contribuisce solo la colonna destra: 1·1 + 2·1 + 1·1 = ${edge.sum}. Una forte risposta positiva significa "bordo verticale, scuro→chiaro" proprio qui. Gli stessi 9 pesi sono riutilizzati a ogni posizione — questa condivisione dei pesi è il motivo per cui le CNN richiedono così pochi parametri.`,
        `Jetzt liegt der Ausschnitt auf der linken Kante des hellen Streifens: dunkel links, hell (1) rechts. Nur die rechte Spalte trägt bei: 1·1 + 2·1 + 1·1 = ${edge.sum}. Eine starke positive Antwort bedeutet „vertikale Kante, dunkel→hell" genau hier. Dieselben 9 Gewichte werden an jeder Position wiederverwendet — dieses Weight Sharing ist der Grund, warum CNNs so wenige Parameter brauchen.`,
      ),
      body: (<>{cnnLayout(lang, [2, 3], 3 * 8 + 2, true)}{eq(edge)}</>),
    },
    {
      caption: L(
        `Sliding on to the right edge of the stripe, the pattern flips — bright on the left, dark on the right — and the response is ${fall.sum}: a falling edge. The sign tells the network the direction of the transition. The feature map fills up cell by cell as the kernel scans; here we jump ahead to this position.`,
        `Scorrendo fino al bordo destro della striscia, il pattern si ribalta — chiaro a sinistra, scuro a destra — e la risposta è ${fall.sum}: un bordo discendente. Il segno dice alla rete la direzione della transizione. La feature map si riempie cella per cella mentre il kernel scansiona; qui saltiamo avanti fino a questa posizione.`,
        `Weiter zur rechten Kante des Streifens kehrt sich das Muster um — hell links, dunkel rechts — und die Antwort ist ${fall.sum}: eine fallende Kante. Das Vorzeichen verrät dem Netz die Richtung des Übergangs. Die Feature Map füllt sich Zelle für Zelle, während der Kernel scannt; hier springen wir zu dieser Position vor.`,
      ),
      body: (<>{cnnLayout(lang, [5, 3], 3 * 8 + 5, true)}{eq(fall)}</>),
    },
    {
      caption: L(
        `The completed feature map: +4 along the rising edge, −4 along the falling edge, 0 elsewhere. The ±3 in the top and bottom rows come from zero-padding — outside the image counts as 0, so one kernel row multiplies nothing. One kernel gives one map; a real CNN layer runs dozens to hundreds of learned kernels in parallel.`,
        `La feature map completa: +4 lungo il bordo ascendente, −4 lungo quello discendente, 0 altrove. I ±3 nelle righe superiore e inferiore vengono dallo zero-padding — fuori dall'immagine conta come 0, quindi una riga del kernel non moltiplica nulla. Un kernel dà una mappa; uno strato CNN vero esegue da decine a centinaia di kernel appresi in parallelo.`,
        `Die fertige Feature Map: +4 entlang der steigenden Kante, −4 entlang der fallenden, 0 sonst. Die ±3 in der oberen und unteren Zeile kommen vom Zero-Padding — außerhalb des Bildes zählt als 0, also multipliziert eine Kernelzeile nichts. Ein Kernel ergibt eine Map; eine echte CNN-Schicht betreibt Dutzende bis Hunderte gelernter Kernel parallel.`,
      ),
      body: cnnLayout(lang, undefined, 63, false),
    },
    {
      caption: L(
        `Finally ReLU clips negatives to 0, keeping only "rising edge here" evidence. Stack layers like this and features compose: edges → corners and textures → object parts → whole objects. Nobody hand-designs those kernels in a real CNN — backpropagation learns them from data; Sobel is just the classic human-made example.`,
        `Infine ReLU azzera i negativi, conservando solo l'evidenza "bordo ascendente qui". Impila strati come questo e le feature si compongono: bordi → angoli e texture → parti di oggetti → oggetti interi. Nessuno progetta a mano quei kernel in una CNN vera — li impara la backpropagation dai dati; Sobel è solo il classico esempio fatto dall'uomo.`,
        `Schließlich setzt ReLU Negative auf 0 und behält nur die Evidenz „steigende Kante hier". Staple solche Schichten und die Merkmale setzen sich zusammen: Kanten → Ecken und Texturen → Objektteile → ganze Objekte. Niemand entwirft diese Kernel in einer echten CNN von Hand — Backpropagation lernt sie aus Daten; Sobel ist nur das klassische menschengemachte Beispiel.`,
      ),
      body: cnnLayout(lang, undefined, 63, false, true),
    },
  ];
}

/* =====================================================================
 * 4. ATTENTION / TRANSFORMERS — "it" looks for its antecedent
 * ===================================================================== */
const ATT_AXES = [
  L("animate", "animato", "belebt"), L("action", "azione", "Handlung"),
  L("function", "funzione", "Funktion"), L("property", "proprietà", "Eigenschaft"),
];

function attTokenRow(lang: Lang, highlight = ATT.qi) {
  return (
    <div className="token-row" style={{ justifyContent: "center" }}>
      {ATT.tokens.map((t, i) => (
        <span key={t} className={i === highlight ? "token query" : "token"}>
          {t}
          {i === highlight && <small>{L("query token", "token query", "Query-Token")[lang]}</small>}
        </span>
      ))}
    </div>
  );
}

function attentionScene(lang: Lang, variant: "attention" | "transformers"): Step[] {
  const qi = ATT.qi;
  const catW = ATT.weights[qi][1];
  const gloss = L(
    "“The cat sat because it was tired” — what does “it” refer to?",
    "«The cat sat because it was tired» (il gatto si sedette perché era stanco) — a cosa si riferisce “it”?",
    "„The cat sat because it was tired“ (die Katze saß, weil sie müde war) — worauf bezieht sich „it“?",
  )[lang];
  const steps: Step[] = [
    {
      caption: L(
        `${gloss} Each token starts as an embedding vector — here a hand-designed 4-dim toy with axes [${ATT_AXES.map((a) => a.en).join(", ")}]; real models learn thousands of dimensions with no clean labels. "cat" scores high on animate, "it" is a pure function word: so far, nothing links them.`,
        `${gloss} Ogni token parte come un vettore di embedding — qui un giocattolo progettato a mano a 4 dimensioni con assi [${ATT_AXES.map((a) => a.it).join(", ")}]; i modelli veri imparano migliaia di dimensioni senza etichette pulite. "cat" è alto su animato, "it" è una pura parola-funzione: finora nulla li collega.`,
        `${gloss} Jedes Token startet als Embedding-Vektor — hier ein handgemachtes 4-dim Spielzeug mit Achsen [${ATT_AXES.map((a) => a.de).join(", ")}]; echte Modelle lernen Tausende Dimensionen ohne saubere Etiketten. „cat" ist hoch bei belebt, „it" ist ein reines Funktionswort: Bisher verbindet sie nichts.`,
      ),
      body: (<>
        {attTokenRow(lang)}
        <div style={{ overflowX: "auto" }}>
          <table className="matrix" style={{ margin: "0 auto", background: "#fff" }}>
            <tbody>
              <tr><th>token</th>{ATT_AXES.map((a) => <th key={a.en}>{a[lang]}</th>)}</tr>
              {ATT.tokens.map((t, i) => (
                <tr key={t} style={i === qi || i === 1 ? { background: "#efeaff", fontWeight: 700 } : undefined}>
                  <td>{t}</td>
                  {ATT.embeddings[i].map((v, j) => <td key={j}>{fmt(v)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>),
    },
    {
      caption: L(
        `Three learned matrices turn each embedding into a query (what am I looking for?), a key (what do I offer?) and a value (the content I pass on if selected). Our toy Wq turns the pronoun feature of "it" into a strong animate query q = [${ATT.Q[qi].map((v) => fmt(v)).join(", ")}] — "it" is now actively searching for an animate noun.`,
        `Tre matrici apprese trasformano ogni embedding in una query (cosa sto cercando?), una key (cosa offro?) e un value (il contenuto che passo se vengo scelto). La nostra Wq giocattolo trasforma la feature da pronome di "it" in una forte query animata q = [${ATT.Q[qi].map((v) => fmt(v)).join(", ")}] — "it" ora cerca attivamente un nome animato.`,
        `Drei gelernte Matrizen verwandeln jedes Embedding in eine Query (wonach suche ich?), einen Key (was biete ich an?) und einen Value (der Inhalt, den ich weitergebe, wenn ich gewählt werde). Unser Spielzeug-Wq verwandelt das Pronomen-Merkmal von „it" in eine starke Belebt-Query q = [${ATT.Q[qi].map((v) => fmt(v)).join(", ")}] — „it" sucht jetzt aktiv nach einem belebten Nomen.`,
      ),
      body: (<>
        {attTokenRow(lang)}
        <Formula>
          q<sub>it</sub> = W<sub>q</sub>·e<sub>it</sub> = <Vec v={ATT.Q[qi]} color={C.pink} /><br />
          k<sub>cat</sub> = W<sub>k</sub>·e<sub>cat</sub> = <Vec v={ATT.K[1]} color={C.accent} />
          {"   "}v<sub>cat</sub> = W<sub>v</sub>·e<sub>cat</sub> = <Vec v={ATT.V[1]} color={C.accent2} />
        </Formula>
        <Stats items={[
          ["q", L("what I look for", "cosa cerco", "wonach ich suche")[lang]],
          ["k", L("what I offer", "cosa offro", "was ich anbiete")[lang]],
          ["v", L("content I pass on", "contenuto che passo", "Inhalt, den ich weitergebe")[lang]],
        ]} />
      </>),
    },
    {
      caption: L(
        `Compatibility is a dot product: score = q·k/√d with d = 4. Against "cat" the raw dot product is ${fmt(ATT.rawDots[1], 1)} (4·1 on the animate axis), scaled to ${fmt(ATT.scores[qi][1], 1)}; every other token scores ≈ 0. Dividing by √d keeps dot products from growing with dimension, which would saturate the softmax in the next step.`,
        `La compatibilità è un prodotto scalare: score = q·k/√d con d = 4. Contro "cat" il prodotto scalare grezzo è ${fmt(ATT.rawDots[1], 1)} (4·1 sull'asse animato), scalato a ${fmt(ATT.scores[qi][1], 1)}; ogni altro token segna ≈ 0. Dividere per √d impedisce ai prodotti scalari di crescere con la dimensione, cosa che saturerebbe la softmax nel passo successivo.`,
        `Kompatibilität ist ein Skalarprodukt: Score = q·k/√d mit d = 4. Gegen „cat" ist das rohe Skalarprodukt ${fmt(ATT.rawDots[1], 1)} (4·1 auf der Belebt-Achse), skaliert auf ${fmt(ATT.scores[qi][1], 1)}; jedes andere Token erzielt ≈ 0. Die Division durch √d verhindert, dass Skalarprodukte mit der Dimension wachsen und die Softmax im nächsten Schritt sättigen.`,
      ),
      body: (<>
        {attTokenRow(lang)}
        <Bars bars={ATT.tokens.map((t, j) => ({
          label: `q·k/√d → ${t}`, frac: ATT.scores[qi][j] / 2,
          display: fmt(ATT.scores[qi][j]), bold: j === 1,
          color: j === 1 ? `linear-gradient(90deg,${C.pink},#fd79a8)` : undefined,
        }))} />
      </>),
    },
    {
      caption: L(
        `Softmax turns scores into weights that sum to 100%: "cat" gets e²/(e² + 6·e⁰) ≈ ${pct1(catW)}, the rest share about ${pct1(ATT.weights[qi][0])} each. Attention is soft, not a hard choice — "it" mostly listens to "cat" but keeps a little of everything, and gradients can flow through all of it during training.`,
        `La softmax trasforma gli score in pesi che sommano al 100%: "cat" ottiene e²/(e² + 6·e⁰) ≈ ${pct1(catW)}, gli altri si dividono circa ${pct1(ATT.weights[qi][0])} ciascuno. L'attenzione è morbida, non una scelta rigida — "it" ascolta soprattutto "cat" ma conserva un po' di tutto, e i gradienti possono fluire attraverso tutto durante l'addestramento.`,
        `Softmax verwandelt Scores in Gewichte, die sich zu 100% summieren: „cat" erhält e²/(e² + 6·e⁰) ≈ ${pct1(catW)}, der Rest teilt sich je etwa ${pct1(ATT.weights[qi][0])}. Aufmerksamkeit ist weich, keine harte Wahl — „it" hört vor allem auf „cat", behält aber ein wenig von allem, und Gradienten können beim Training durch alles fließen.`,
      ),
      body: (<>
        {attTokenRow(lang)}
        <Bars bars={ATT.tokens.map((t, j) => ({
          label: t, frac: ATT.weights[qi][j], display: pct1(ATT.weights[qi][j]),
          bold: j === 1,
          color: j === 1 ? `linear-gradient(90deg,${C.pink},#fd79a8)` : undefined,
        }))} />
      </>),
    },
    {
      caption: L(
        `The output for "it" is the weighted sum of all value vectors. Because ${pct1(catW)} of the weight sits on "cat", the result is dominated by v_cat: the representation of "it" now literally contains cat-content. That is how context enters a token — the next layers can now reason "it = the cat, tired".`,
        `L'output per "it" è la somma pesata di tutti i vettori value. Poiché il ${pct1(catW)} del peso sta su "cat", il risultato è dominato da v_cat: la rappresentazione di "it" ora contiene letteralmente contenuto-gatto. È così che il contesto entra in un token — gli strati successivi possono ora ragionare "it = il gatto, stanco".`,
        `Die Ausgabe für „it" ist die gewichtete Summe aller Value-Vektoren. Weil ${pct1(catW)} des Gewichts auf „cat" liegen, wird das Ergebnis von v_cat dominiert: Die Repräsentation von „it" enthält jetzt buchstäblich Katzen-Inhalt. So kommt Kontext in ein Token — die nächsten Schichten können nun folgern „it = die Katze, müde".`,
      ),
      body: (<>
        {attTokenRow(lang)}
        <Formula>
          out<sub>it</sub> = Σ<sub>j</sub> w<sub>j</sub>·v<sub>j</sub>
          {" = "}{pct1(catW)}·<Vec v={ATT.V[1]} color={C.accent2} />
          {" + "}{pct1(1 - catW)}·({L("others", "altri", "andere")[lang]})
          {" = "}<strong><Vec v={ATT.outputs[qi]} color={C.pink} /></strong><br />
          {L("compare", "confronta", "vergleiche")[lang]} v<sub>cat</sub> = <Vec v={ATT.V[1]} color={C.accent2} />
          {"  ·  "}{L("animate component", "componente animata", "Belebt-Komponente")[lang]}: {fmt(ATT.outputs[qi][0])}
        </Formula>
      </>),
    },
    {
      caption: L(
        `Every token does this simultaneously — the full attention matrix, rows = who is asking, columns = who is listened to. Our toy matrices were designed so only the "it" row (and function words like "because") shows a clear pattern; in a trained model each head specialises differently: syntax, coreference, position, …`,
        `Ogni token lo fa simultaneamente — la matrice di attenzione completa, righe = chi chiede, colonne = chi viene ascoltato. Le nostre matrici giocattolo sono progettate in modo che solo la riga "it" (e parole-funzione come "because") mostri un pattern chiaro; in un modello addestrato ogni testa si specializza diversamente: sintassi, coreferenza, posizione, …`,
        `Jedes Token tut das gleichzeitig — die volle Aufmerksamkeitsmatrix, Zeilen = wer fragt, Spalten = wem zugehört wird. Unsere Spielzeugmatrizen sind so entworfen, dass nur die „it"-Zeile (und Funktionswörter wie „because") ein klares Muster zeigt; in einem trainierten Modell spezialisiert sich jeder Kopf anders: Syntax, Koreferenz, Position, …`,
      ),
      body: (<>
        <div style={{ overflowX: "auto" }}>
          <table className="matrix" style={{ margin: "0 auto", background: "#fff" }}>
            <tbody>
              <tr><th>q ↓ / k →</th>{ATT.tokens.map((t) => <th key={t}>{t}</th>)}</tr>
              {ATT.tokens.map((t, i) => (
                <tr key={t} style={i === qi ? { outline: `3px solid ${C.pink}` } : undefined}>
                  <th>{t}</th>
                  {ATT.weights[i].map((w, j) => (
                    <td key={j} style={{
                      background: `rgba(108,92,231,${w * 1.4})`,
                      color: w > 0.35 ? "#fff" : C.ink,
                      fontWeight: i === qi && j === 1 ? 800 : 400,
                    }}>{Math.round(w * 100)}%</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>),
    },
  ];
  if (variant === "attention") {
    steps.push({
      caption: L(
        `One attention head is rarely enough: multi-head attention runs many heads in parallel — each with its own Wq/Wk/Wv, each free to track a different relation — then concatenates their outputs. Everything you just saw (scores, softmax, weighted sum) is differentiable, so backpropagation tunes the matrices until the right tokens attend to each other.`,
        `Una sola testa di attenzione raramente basta: la multi-head attention esegue molte teste in parallelo — ognuna con le proprie Wq/Wk/Wv, ognuna libera di seguire una relazione diversa — poi concatena i loro output. Tutto ciò che hai appena visto (score, softmax, somma pesata) è differenziabile, quindi la backpropagation regola le matrici finché i token giusti si prestano attenzione a vicenda.`,
        `Ein Aufmerksamkeitskopf reicht selten: Multi-Head-Attention betreibt viele Köpfe parallel — jeder mit eigenen Wq/Wk/Wv, jeder frei, eine andere Beziehung zu verfolgen — und verkettet dann ihre Ausgaben. Alles, was du gerade gesehen hast (Scores, Softmax, gewichtete Summe), ist differenzierbar, also stimmt Backpropagation die Matrizen ab, bis die richtigen Token aufeinander achten.`,
      ),
      body: attBlockDiagram(lang, "attention"),
    });
  } else {
    steps.push({
      caption: L(
        `A Transformer stacks this block many times: multi-head attention (tokens exchange context), then a feed-forward network (each token thinks alone), with residual connections and layer norm around both, plus positional encodings so word order is not lost. In decoder models a causal mask forbids attending to future tokens — that is what makes text generation possible.`,
        `Un Transformer impila questo blocco molte volte: multi-head attention (i token scambiano contesto), poi una rete feed-forward (ogni token pensa da solo), con connessioni residue e layer norm intorno a entrambi, più codifiche posizionali perché l'ordine delle parole non si perda. Nei modelli decoder una maschera causale vieta di prestare attenzione ai token futuri — è ciò che rende possibile la generazione di testo.`,
        `Ein Transformer stapelt diesen Block viele Male: Multi-Head-Attention (Token tauschen Kontext aus), dann ein Feed-Forward-Netz (jedes Token denkt allein), mit Residualverbindungen und Layer Norm um beides, plus Positionscodierungen, damit die Wortreihenfolge nicht verloren geht. In Decoder-Modellen verbietet eine kausale Maske, auf zukünftige Token zu achten — das macht Textgenerierung möglich.`,
      ),
      body: attBlockDiagram(lang, "transformers"),
    });
  }
  return steps;
}

function attBlockDiagram(lang: Lang, variant: "attention" | "transformers") {
  const box = (label: string, bg: string, key?: string) => (
    <div key={key ?? label} style={{
      background: bg, color: "#fff", fontWeight: 800, borderRadius: 12,
      padding: "10px 16px", textAlign: "center",
    }}>{label}</div>
  );
  const arrow = <div style={{ textAlign: "center", fontSize: "1.2rem", color: C.muted }}>↓</div>;
  if (variant === "attention") {
    return (
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          {[1, 2, 3].map((n) => box(
            `${L("head", "testa", "Kopf")[lang]} ${n}: Q·Kᵀ/√d → softmax → Σw·V`,
            n === 2 ? C.pink : C.accent, String(n)))}
        </div>
        {arrow}
        {box(L("concatenate + linear projection", "concatena + proiezione lineare", "verketten + lineare Projektion")[lang], C.accent2)}
        {arrow}
        {box(L("context-aware token vectors", "vettori token consapevoli del contesto", "kontextbewusste Token-Vektoren")[lang], C.ink)}
      </div>
    );
  }
  return (
    <div style={{ maxWidth: 440, margin: "0 auto" }}>
      {box(L("token embeddings + positional encoding", "embedding dei token + codifica posizionale", "Token-Embeddings + Positionscodierung")[lang], C.ink)}
      {arrow}
      <div style={{ border: `3px dashed ${C.accent}`, borderRadius: 16, padding: 12 }}>
        {box(L("multi-head attention", "multi-head attention", "Multi-Head-Attention")[lang], C.accent)}
        {arrow}
        {box("add + layer norm", C.muted)}
        {arrow}
        {box(L("feed-forward network", "rete feed-forward", "Feed-Forward-Netz")[lang], C.pink)}
        {arrow}
        {box("add + layer norm", C.muted)}
        <div style={{ textAlign: "center", fontWeight: 800, color: C.accent, marginTop: 8 }}>
          × N {L("layers", "strati", "Schichten")[lang]}
        </div>
      </div>
      {arrow}
      {box(L("next-token probabilities", "probabilità del prossimo token", "Wahrscheinlichkeiten für das nächste Token")[lang], C.accent2)}
    </div>
  );
}

/* =====================================================================
 * 5. TOKENIZATION — text → subwords → IDs → vectors
 * ===================================================================== */
function tokenizationScene(lang: Lang): Step[] {
  const ex = TOK[lang];
  const nTok = ex.tokens.length;
  const nChars = ex.sentence.length;
  const nWords = ex.sentence.split(/\s+/).length;
  const focusTok = ex.tokens[ex.focus];
  const emb = toyEmbedding(focusTok.id);
  const chips = (withIds: boolean) => (
    <div className="token-row" style={{ justifyContent: "center" }}>
      {ex.tokens.map((t, i) => (
        <span key={i} className={i === ex.focus && withIds ? "token query" : "token"}>
          {t.text}
          {withIds && <small>ID {t.id}</small>}
        </span>
      ))}
    </div>
  );
  const sentence = (
    <div style={{
      fontSize: "1.5rem", fontWeight: 800, textAlign: "center",
      background: "#fff", border: `3px solid ${C.faint}`, borderRadius: 14,
      padding: "14px 18px", maxWidth: 560, margin: "8px auto",
    }}>“{ex.sentence}”</div>
  );
  return [
    {
      caption: L(
        `A language model never sees letters or words — only numbers. The first step is chopping text into tokens: pieces from a fixed vocabulary, learned from data (byte-pair encoding merges the most frequent character pairs again and again). Our sentence has ${nChars} characters and ${nWords} words; watch what it becomes.`,
        `Un modello linguistico non vede mai lettere o parole — solo numeri. Il primo passo è tagliare il testo in token: pezzi di un vocabolario fisso, appreso dai dati (il byte-pair encoding fonde più volte le coppie di caratteri più frequenti). La nostra frase ha ${nChars} caratteri e ${nWords} parole; guarda cosa diventa.`,
        `Ein Sprachmodell sieht nie Buchstaben oder Wörter — nur Zahlen. Der erste Schritt ist, Text in Token zu schneiden: Stücke aus einem festen, aus Daten gelernten Vokabular (Byte-Pair-Encoding verschmilzt immer wieder die häufigsten Zeichenpaare). Unser Satz hat ${nChars} Zeichen und ${nWords} Wörter; schau, was daraus wird.`,
      ),
      body: (<>{sentence}
        <Stats items={[
          [L("characters", "caratteri", "Zeichen")[lang], String(nChars)],
          [L("words", "parole", "Wörter")[lang], String(nWords)],
        ]} /></>),
    },
    {
      caption: L(
        `The sentence becomes ${nTok} tokens. Frequent words stay whole; rarer or longer words split into reusable subwords — the long word here breaks into pieces the model has seen in many other words. (In real tokenizers a leading space is usually part of the token; simplified here.) Any text at all can be built from these pieces, so there are no "unknown words".`,
        `La frase diventa ${nTok} token. Le parole frequenti restano intere; quelle più rare o lunghe si spezzano in subword riutilizzabili — la parola lunga qui si rompe in pezzi che il modello ha visto in molte altre parole. (Nei tokenizer veri lo spazio iniziale fa di solito parte del token; qui semplificato.) Qualsiasi testo può essere costruito con questi pezzi, quindi non esistono "parole sconosciute".`,
        `Der Satz wird zu ${nTok} Token. Häufige Wörter bleiben ganz; seltenere oder längere zerfallen in wiederverwendbare Subwords — das lange Wort hier bricht in Stücke, die das Modell in vielen anderen Wörtern gesehen hat. (In echten Tokenizern gehört ein führendes Leerzeichen meist zum Token; hier vereinfacht.) Jeder Text lässt sich aus diesen Stücken bauen, also gibt es keine „unbekannten Wörter".`,
      ),
      body: (<>{sentence}{chips(false)}
        <Stats items={[[L("tokens", "token", "Token")[lang], String(nTok)]]} /></>),
    },
    {
      caption: L(
        `Each token is just an index into the vocabulary — an ID number. (These IDs are illustrative; every model has its own vocabulary of roughly 50k–200k tokens.) The ID itself carries no meaning: token ${focusTok.id} is not "more" than token ${ex.tokens[2].id}, exactly like seat numbers in a cinema. Meaning comes next.`,
        `Ogni token è solo un indice nel vocabolario — un numero ID. (Questi ID sono illustrativi; ogni modello ha il proprio vocabolario di circa 50k–200k token.) L'ID in sé non porta significato: il token ${focusTok.id} non è "più" del token ${ex.tokens[2].id}, esattamente come i numeri dei posti al cinema. Il significato arriva dopo.`,
        `Jedes Token ist nur ein Index ins Vokabular — eine ID-Nummer. (Diese IDs sind illustrativ; jedes Modell hat sein eigenes Vokabular von etwa 50k–200k Token.) Die ID selbst trägt keine Bedeutung: Token ${focusTok.id} ist nicht „mehr" als Token ${ex.tokens[2].id}, genau wie Sitznummern im Kino. Die Bedeutung kommt als Nächstes.`,
      ),
      body: chips(true),
    },
    {
      caption: L(
        `The ID looks up a learned embedding vector in a big table — one row per token. Shown here with 6 toy dimensions for “${focusTok.text}” (generated from its ID just to demonstrate the lookup); real models use 768 to over 12,000 dimensions, all learned during training. From here on, everything is vector arithmetic.`,
        `L'ID cerca un vettore di embedding appreso in una grande tabella — una riga per token. Qui mostrato con 6 dimensioni giocattolo per «${focusTok.text}» (generate dal suo ID solo per dimostrare la ricerca); i modelli veri usano da 768 a oltre 12.000 dimensioni, tutte apprese durante l'addestramento. Da qui in poi è tutta aritmetica vettoriale.`,
        `Die ID schlägt einen gelernten Embedding-Vektor in einer großen Tabelle nach — eine Zeile pro Token. Hier mit 6 Spielzeugdimensionen für „${focusTok.text}" gezeigt (aus seiner ID generiert, nur um den Lookup zu demonstrieren); echte Modelle nutzen 768 bis über 12.000 Dimensionen, alle beim Training gelernt. Ab hier ist alles Vektorarithmetik.`,
      ),
      body: (<>
        {chips(true)}
        <div style={{ maxWidth: 520, margin: "0 auto", textAlign: "left" }}>
          {emb.map((v, i) => (
            <div key={i} className="bar-row">
              <span style={{ fontWeight: 600 }}>dim {i + 1}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{
                  width: `${Math.abs(v) * 100}%`,
                  background: v >= 0 ? undefined : `linear-gradient(90deg,${C.pink},#fd79a8)`,
                }} />
              </div>
              <span style={{ fontWeight: 700 }}>{sfmt(v)}</span>
            </div>
          ))}
        </div>
      </>),
    },
    {
      caption: L(
        `Why subwords? Character-level would make sequences ${nChars} long here — slow, and meaning must be assembled letter by letter. Word-level needs a gigantic vocabulary and still fails on new words, names and typos. Subwords are the compromise: ${nTok} tokens for this sentence, a manageable vocabulary, and anything can be spelled out piece by piece.`,
        `Perché le subword? A livello di carattere le sequenze qui sarebbero lunghe ${nChars} — lente, e il significato va assemblato lettera per lettera. A livello di parola serve un vocabolario gigantesco e si fallisce comunque su parole nuove, nomi ed errori di battitura. Le subword sono il compromesso: ${nTok} token per questa frase, vocabolario gestibile, e tutto può essere composto pezzo per pezzo.`,
        `Warum Subwords? Auf Zeichenebene wären Sequenzen hier ${nChars} lang — langsam, und Bedeutung muss Buchstabe für Buchstabe zusammengesetzt werden. Auf Wortebene braucht man ein riesiges Vokabular und scheitert trotzdem an neuen Wörtern, Namen und Tippfehlern. Subwords sind der Kompromiss: ${nTok} Token für diesen Satz, ein handhabbares Vokabular, und alles lässt sich Stück für Stück buchstabieren.`,
      ),
      body: (<>
        {sentence}
        <Bars bars={[
          { label: L("characters", "caratteri", "Zeichen")[lang], frac: 1, display: String(nChars), color: `linear-gradient(90deg,${C.red},#ff7675)` },
          { label: L("subword tokens", "token subword", "Subword-Token")[lang], frac: nTok / nChars, display: String(nTok), bold: true },
          { label: L("words", "parole", "Wörter")[lang], frac: nWords / nChars, display: String(nWords), color: `linear-gradient(90deg,${C.muted},#aab0dd)` },
        ]} />
      </>),
    },
    {
      caption: L(
        `Tokens are also the unit of cost and memory: context windows are measured in tokens (e.g. 128,000 — about ${Math.floor(128000 / nTok).toLocaleString(lang)} copies of this sentence), and APIs bill per token. Languages with richer morphology or non-Latin scripts often need more tokens for the same content, so the same text can literally cost more in one language than another.`,
        `I token sono anche l'unità di costo e memoria: le finestre di contesto si misurano in token (es. 128.000 — circa ${Math.floor(128000 / nTok).toLocaleString(lang)} copie di questa frase) e le API fatturano a token. Lingue con morfologia più ricca o alfabeti non latini richiedono spesso più token per lo stesso contenuto, quindi lo stesso testo può letteralmente costare di più in una lingua che in un'altra.`,
        `Token sind auch die Einheit von Kosten und Gedächtnis: Kontextfenster werden in Token gemessen (z. B. 128.000 — etwa ${Math.floor(128000 / nTok).toLocaleString(lang)} Kopien dieses Satzes), und APIs rechnen pro Token ab. Sprachen mit reicherer Morphologie oder nicht-lateinischen Schriften brauchen für denselben Inhalt oft mehr Token, sodass derselbe Text in einer Sprache buchstäblich mehr kosten kann als in einer anderen.`,
      ),
      body: (<>
        {chips(true)}
        <Stats items={[
          [L("tokens in sentence", "token nella frase", "Token im Satz")[lang], String(nTok)],
          [L("tokens per word", "token per parola", "Token pro Wort")[lang], fmt(nTok / nWords)],
          [L("copies in 128k context", "copie in contesto 128k", "Kopien in 128k Kontext")[lang],
            Math.floor(128000 / nTok).toLocaleString(lang)],
        ]} />
        <Formula>
          {L("rule of thumb (English): ~4 characters ≈ 1 token",
             "regola pratica (inglese): ~4 caratteri ≈ 1 token",
             "Faustregel (Englisch): ~4 Zeichen ≈ 1 Token")[lang]}
        </Formula>
      </>),
    },
  ];
}

/* =====================================================================
 * 6. EMBEDDINGS — meaning as geometry
 * ===================================================================== */
const EMB_AXES = [
  L("royalty", "regalità", "Königtum"), L("gender (+male)", "genere (+maschile)", "Geschlecht (+männlich)"),
  L("animal", "animale", "Tier"), L("vehicle", "veicolo", "Fahrzeug"),
  L("domestic", "domestico", "häuslich"),
];

function embeddingsScene(lang: Lang): Step[] {
  const name = (key: string) => embWord(key).label[lang];
  const [kq, cd, cc] = EMB.pairCos;
  return [
    {
      caption: L(
        `An embedding turns a word into a point in a high-dimensional space, positioned so that meaning becomes geometry. These 5-dim vectors are hand-made with readable axes [${EMB_AXES.map((a) => a.en).join(", ")}] so you can follow the arithmetic; real embeddings have hundreds of learned dimensions whose axes have no names.`,
        `Un embedding trasforma una parola in un punto in uno spazio ad alta dimensione, posizionato in modo che il significato diventi geometria. Questi vettori a 5 dimensioni sono fatti a mano con assi leggibili [${EMB_AXES.map((a) => a.it).join(", ")}] così puoi seguire l'aritmetica; gli embedding veri hanno centinaia di dimensioni apprese i cui assi non hanno nome.`,
        `Ein Embedding verwandelt ein Wort in einen Punkt in einem hochdimensionalen Raum, so positioniert, dass Bedeutung zu Geometrie wird. Diese 5-dim Vektoren sind handgemacht mit lesbaren Achsen [${EMB_AXES.map((a) => a.de).join(", ")}], damit du der Arithmetik folgen kannst; echte Embeddings haben Hunderte gelernter Dimensionen, deren Achsen keine Namen haben.`,
      ),
      body: (
        <div style={{ overflowX: "auto" }}>
          <table className="matrix" style={{ margin: "0 auto", background: "#fff" }}>
            <tbody>
              <tr><th>{L("word", "parola", "Wort")[lang]}</th>{EMB_AXES.map((a) => <th key={a.en}>{a[lang]}</th>)}</tr>
              {EMB_WORDS.map((w) => (
                <tr key={w.key}>
                  <th>{w.label[lang]}</th>
                  {w.vec.map((v, j) => (
                    <td key={j} style={{
                      background: v > 0.3 ? "rgba(108,92,231,0.18)" : v < -0.3 ? "rgba(232,67,147,0.18)" : undefined,
                      fontWeight: Math.abs(v) > 0.3 ? 800 : 400,
                    }}>{fmt(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      caption: L(
        `Squashed into 2D (a schematic projection — real tools like PCA or t-SNE do this approximately), similar words cluster: royalty together, pets together, the car far away. The model was never told these categories; they emerge because words used in similar contexts get pushed to similar vectors during training.`,
        `Schiacciate in 2D (una proiezione schematica — strumenti veri come PCA o t-SNE lo fanno approssimativamente), le parole simili si raggruppano: la regalità insieme, gli animali domestici insieme, l'auto lontana. Al modello nessuno ha detto queste categorie; emergono perché parole usate in contesti simili vengono spinte verso vettori simili durante l'addestramento.`,
        `In 2D gepresst (eine schematische Projektion — echte Werkzeuge wie PCA oder t-SNE tun das näherungsweise) clustern ähnliche Wörter: Königtum zusammen, Haustiere zusammen, das Auto weit weg. Niemand hat dem Modell diese Kategorien verraten; sie entstehen, weil Wörter in ähnlichen Kontexten beim Training zu ähnlichen Vektoren gedrückt werden.`,
      ),
      body: (
        <svg viewBox="0 0 640 340" className="explainer-svg" role="img">
          <line x1="40" y1="300" x2="610" y2="300" stroke={C.faint} strokeWidth="2" />
          <line x1="40" y1="300" x2="40" y2="25" stroke={C.faint} strokeWidth="2" />
          <ellipse cx="450" cy="105" rx="150" ry="72" fill={C.accent} opacity="0.08" />
          <ellipse cx="172" cy="258" rx="88" ry="52" fill={C.accent2} opacity="0.10" />
          {EMB_WORDS.map((w) => (
            <g key={w.key}>
              <circle cx={w.pos[0]} cy={w.pos[1]} r="11"
                fill={w.key === "car" ? C.muted : ["cat", "dog"].includes(w.key) ? C.accent2 : C.accent} />
              <text x={w.pos[0]} y={w.pos[1] - 18} textAnchor="middle" fontSize="16"
                fontWeight="800" fill={C.ink}>{w.label[lang]}</text>
            </g>
          ))}
          <text x="605" y="322" textAnchor="end" fontSize="13" fill={C.muted}>
            {L("semantic dimension 1 →", "dimensione semantica 1 →", "semantische Dimension 1 →")[lang]}
          </text>
          <text x="48" y="38" fontSize="13" fill={C.muted}>
            {L("semantic dimension 2 ↑", "dimensione semantica 2 ↑", "semantische Dimension 2 ↑")[lang]}
          </text>
        </svg>
      ),
    },
    {
      caption: L(
        `Similarity is measured by the cosine of the angle between vectors: cos = (a·b)/(|a||b|). ${name("cat")}–${name("dog")} gives ${fmt(cd.cos)} (nearly the same direction), ${name("king")}–${name("queen")} ${fmt(kq.cos)} (related but distinct), ${name("cat")}–${name("car")} ${fmt(cc.cos)} (perpendicular: unrelated). Search engines and RAG systems rank documents exactly this way.`,
        `La similarità si misura con il coseno dell'angolo tra i vettori: cos = (a·b)/(|a||b|). ${name("cat")}–${name("dog")} dà ${fmt(cd.cos)} (quasi la stessa direzione), ${name("king")}–${name("queen")} ${fmt(kq.cos)} (correlati ma distinti), ${name("cat")}–${name("car")} ${fmt(cc.cos)} (perpendicolari: non correlati). Motori di ricerca e sistemi RAG classificano i documenti esattamente così.`,
        `Ähnlichkeit wird mit dem Kosinus des Winkels zwischen Vektoren gemessen: cos = (a·b)/(|a||b|). ${name("cat")}–${name("dog")} ergibt ${fmt(cd.cos)} (fast dieselbe Richtung), ${name("king")}–${name("queen")} ${fmt(kq.cos)} (verwandt, aber verschieden), ${name("cat")}–${name("car")} ${fmt(cc.cos)} (senkrecht: unverwandt). Suchmaschinen und RAG-Systeme ranken Dokumente genau so.`,
      ),
      body: (<>
        <Formula>cos(a, b) = (a·b) / (|a|·|b|)</Formula>
        <Bars bars={EMB.pairCos.map((p) => ({
          label: `${name(p.a)} – ${name(p.b)}`, frac: Math.max(0, p.cos),
          display: fmt(p.cos), bold: true,
        }))} />
      </>),
    },
    {
      caption: L(
        `Cosine cares about direction, not length: doubling the ${name("cat")} vector still gives cos = ${fmt(EMB.scaleCos)} with itself — same meaning, bigger arrow. cos = 1 means identical direction, 0 means unrelated, −1 means opposite. That is why embeddings are often normalised to unit length before comparison.`,
        `Al coseno interessa la direzione, non la lunghezza: raddoppiare il vettore ${name("cat")} dà ancora cos = ${fmt(EMB.scaleCos)} con se stesso — stesso significato, freccia più grande. cos = 1 significa stessa direzione, 0 non correlati, −1 opposti. Ecco perché gli embedding vengono spesso normalizzati a lunghezza unitaria prima del confronto.`,
        `Dem Kosinus geht es um Richtung, nicht Länge: Den ${name("cat")}-Vektor zu verdoppeln ergibt immer noch cos = ${fmt(EMB.scaleCos)} mit sich selbst — gleiche Bedeutung, größerer Pfeil. cos = 1 heißt identische Richtung, 0 unverwandt, −1 entgegengesetzt. Darum werden Embeddings vor dem Vergleich oft auf Einheitslänge normalisiert.`,
      ),
      body: (
        <svg viewBox="0 0 640 300" className="explainer-svg" role="img">
          <defs>
            <marker id="emb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={C.accent2} />
            </marker>
            <marker id="emb-arrow2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={C.muted} />
            </marker>
          </defs>
          <line x1="120" y1="250" x2="320" y2="130" stroke={C.accent2} strokeWidth="5" markerEnd="url(#emb-arrow)" />
          <line x1="120" y1="250" x2="520" y2="10" stroke={C.accent2} strokeWidth="3" strokeDasharray="8 6" markerEnd="url(#emb-arrow)" />
          <line x1="120" y1="250" x2="470" y2="250" stroke={C.muted} strokeWidth="5" markerEnd="url(#emb-arrow2)" />
          <circle cx="120" cy="250" r="7" fill={C.ink} />
          <text x="300" y="118" fontSize="16" fontWeight="800" fill={C.accent2}>{name("cat")}</text>
          <text x="470" y="42" fontSize="16" fontWeight="800" fill={C.accent2}>2·{name("cat")}</text>
          <text x="440" y="282" fontSize="16" fontWeight="800" fill={C.muted}>{name("car")}</text>
          <text x="150" y="205" fontSize="15" fontWeight="700" fill={C.ink}>
            cos({name("cat")}, 2·{name("cat")}) = {fmt(EMB.scaleCos)}
          </text>
          <text x="330" y="205" fontSize="15" fontWeight="700" fill={C.ink}>
            cos({name("cat")}, {name("car")}) = {fmt(cc.cos)}
          </text>
        </svg>
      ),
    },
    {
      caption: L(
        `The famous party trick: vector arithmetic. Take ${name("king")}, subtract ${name("man")} (remove maleness), add ${name("woman")}. Component by component the result is [${EMB.result.map((v) => fmt(v)).join(", ")}] — royalty stays, gender flips. If embeddings really encode meaning as directions, this point should land near ${name("queen")}.`,
        `Il famoso numero da festa: l'aritmetica vettoriale. Prendi ${name("king")}, sottrai ${name("man")} (rimuovi la mascolinità), aggiungi ${name("woman")}. Componente per componente il risultato è [${EMB.result.map((v) => fmt(v)).join(", ")}] — la regalità resta, il genere si ribalta. Se gli embedding codificano davvero il significato come direzioni, questo punto dovrebbe atterrare vicino a ${name("queen")}.`,
        `Der berühmte Partytrick: Vektorarithmetik. Nimm ${name("king")}, ziehe ${name("man")} ab (Männlichkeit entfernen), addiere ${name("woman")}. Komponente für Komponente ist das Ergebnis [${EMB.result.map((v) => fmt(v)).join(", ")}] — Königtum bleibt, Geschlecht kippt. Wenn Embeddings Bedeutung wirklich als Richtungen kodieren, sollte dieser Punkt nahe bei ${name("queen")} landen.`,
      ),
      body: (
        <div style={{ overflowX: "auto" }}>
          <table className="matrix" style={{ margin: "0 auto", background: "#fff" }}>
            <tbody>
              <tr><th></th>{EMB_AXES.map((a) => <th key={a.en}>{a[lang]}</th>)}</tr>
              {([
                [name("king"), embWord("king").vec],
                [`− ${name("man")}`, embWord("man").vec.map((v) => -v)],
                [`+ ${name("woman")}`, embWord("woman").vec],
              ] as [string, number[]][]).map(([label, v]) => (
                <tr key={label}><th>{label}</th>{v.map((x, j) => <td key={j}>{fmt(x)}</td>)}</tr>
              ))}
              <tr style={{ background: "#e2fbe9", fontWeight: 800 }}>
                <th>= ?</th>{EMB.result.map((x, j) => <td key={j}>{fmt(x)}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      caption: L(
        `Ranking the whole vocabulary by cosine to the result, ${name("queen")} wins with ${fmt(EMB.ranking[0].cos)} — the analogy works. Honest caveats: our vectors were built to make it work, real embeddings only approximate this, and the "gender direction" also shows embeddings absorb biases from their training text.`,
        `Classificando l'intero vocabolario per coseno rispetto al risultato, ${name("queen")} vince con ${fmt(EMB.ranking[0].cos)} — l'analogia funziona. Avvertenze oneste: i nostri vettori sono stati costruiti per farla funzionare, gli embedding veri lo approssimano soltanto, e la "direzione di genere" mostra anche che gli embedding assorbono i bias dai testi di addestramento.`,
        `Rangiert man das ganze Vokabular nach Kosinus zum Ergebnis, gewinnt ${name("queen")} mit ${fmt(EMB.ranking[0].cos)} — die Analogie funktioniert. Ehrliche Einschränkungen: Unsere Vektoren wurden gebaut, damit sie funktioniert, echte Embeddings approximieren das nur, und die „Geschlechterrichtung" zeigt auch, dass Embeddings Bias aus ihren Trainingstexten absorbieren.`,
      ),
      body: (
        <Bars bars={EMB.ranking.map((r, i) => ({
          label: r.label[lang], frac: Math.max(0, r.cos), display: fmt(r.cos),
          bold: i === 0,
          color: i === 0 ? `linear-gradient(90deg,${C.accent2},#55efc4)` :
            r.cos < 0 ? `linear-gradient(90deg,${C.red},#ff7675)` : undefined,
        }))} />
      ),
    },
  ];
}

/* =====================================================================
 * 7. DIFFUSION — destroy an image with noise, learn to undo it
 * ===================================================================== */
function diffColor(v: number): string {
  const t = clamp(v, -1, 1);
  const mix = (a: number[], b: number[], f: number) =>
    `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * f)).join(",")})`;
  const mid = [223, 226, 245], hi = [232, 67, 147], lo = [35, 38, 77];
  return t >= 0 ? mix(mid, hi, t) : mix(mid, lo, -t);
}

function diffGrid(grid: number[][], cell: number, highlight = false) {
  return (
    <div className="pixel-grid" style={{
      gridTemplateColumns: `repeat(12, ${cell}px)`, gap: cell > 10 ? 2 : 1,
      outline: highlight ? `3px solid ${C.pink}` : undefined, borderRadius: 6,
    }}>
      {grid.flatMap((row, y) => row.map((v, x) => (
        <div key={`${x}-${y}`} className="pixel"
          style={{ background: diffColor(v), height: cell, borderRadius: cell > 10 ? 3 : 1 }} />
      )))}
    </div>
  );
}

function diffusionScene(lang: Lang): Step[] {
  const idx = (t: number) => DIFF.ts.indexOf(t);
  const strip = (current: number) => (
    <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>
      {DIFF.ts.map((t, i) => (
        <div key={t} style={{ textAlign: "center" }}>
          {diffGrid(DIFF.grids[i], 7, i === current)}
          <div style={{ fontWeight: i === current ? 800 : 600, color: i === current ? C.pink : C.muted, marginTop: 4 }}>
            t = {t}
          </div>
        </div>
      ))}
    </div>
  );
  const main = (t: number, prompt = false) => (
    <div>
      {prompt && (
        <div className="token-row" style={{ justifyContent: "center" }}>
          <span className="token query">
            {L("prompt: “a red heart”", "prompt: «un cuore rosso»", "Prompt: „ein rotes Herz“")[lang]}
          </span>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "center" }}>
        {diffGrid(DIFF.grids[idx(t)], 27)}
      </div>
      {strip(idx(t))}
    </div>
  );
  const stats = (t: number): [string, string][] => {
    const i = idx(t), ab = DIFF.alphaBar[i];
    return [
      ["t", String(t)],
      ["ᾱ (alpha-bar)", fmt(ab, 3)],
      [L("signal √ᾱ", "segnale √ᾱ", "Signal √ᾱ")[lang], fmt(Math.sqrt(ab), 3)],
      [L("noise √(1−ᾱ)", "rumore √(1−ᾱ)", "Rauschen √(1−ᾱ)")[lang], fmt(Math.sqrt(1 - ab), 3)],
      [L("noise share", "quota rumore", "Rauschanteil")[lang], pct1(1 - ab)],
    ];
  };
  const formula = (t: number) => {
    const i = idx(t), ab = DIFF.alphaBar[i];
    return (
      <Formula>
        x<sub>t</sub> = √ᾱ·x₀ + √(1−ᾱ)·ε = {fmt(Math.sqrt(ab), 3)}·x₀ + {fmt(Math.sqrt(1 - ab), 3)}·ε
      </Formula>
    );
  };
  return [
    {
      caption: L(
        `Start with a clean image x₀ — a 12×12 heart, pixel values +1 (heart) and −0.6 (background). Diffusion models are trained on a destruction process: add a little Gaussian noise ε, step by step, until nothing is left. The network's job will be to learn the reverse.`,
        `Parti da un'immagine pulita x₀ — un cuore 12×12, valori pixel +1 (cuore) e −0,6 (sfondo). I modelli di diffusione si addestrano su un processo di distruzione: aggiungi un po' di rumore gaussiano ε, passo dopo passo, finché non resta nulla. Il compito della rete sarà imparare il processo inverso.`,
        `Beginne mit einem sauberen Bild x₀ — ein 12×12-Herz, Pixelwerte +1 (Herz) und −0,6 (Hintergrund). Diffusionsmodelle werden an einem Zerstörungsprozess trainiert: füge Schritt für Schritt etwas Gaußsches Rauschen ε hinzu, bis nichts übrig ist. Die Aufgabe des Netzes wird sein, die Umkehrung zu lernen.`,
      ),
      body: (<>{main(0)}<Stats items={stats(0)} /></>),
    },
    {
      caption: L(
        `At t = 0.25 the image is mixed with noise by the closed-form recipe x_t = √ᾱ·x₀ + √(1−ᾱ)·ε — no need to simulate every intermediate step. Here the signal still dominates (${pct1(DIFF.alphaBar[1])} of the variance), so the heart is clearly visible through the grain.`,
        `A t = 0,25 l'immagine è mescolata con rumore dalla ricetta in forma chiusa x_t = √ᾱ·x₀ + √(1−ᾱ)·ε — non serve simulare ogni passo intermedio. Qui il segnale domina ancora (${pct1(DIFF.alphaBar[1])} della varianza), quindi il cuore è chiaramente visibile attraverso la grana.`,
        `Bei t = 0,25 wird das Bild mit dem geschlossenen Rezept x_t = √ᾱ·x₀ + √(1−ᾱ)·ε mit Rauschen gemischt — man muss nicht jeden Zwischenschritt simulieren. Hier dominiert noch das Signal (${pct1(DIFF.alphaBar[1])} der Varianz), also ist das Herz durch das Korn klar sichtbar.`,
      ),
      body: (<>{main(0.25)}{formula(0.25)}<Stats items={stats(0.25)} /></>),
    },
    {
      caption: L(
        `At t = 0.5 signal and noise contribute equally (coefficients ${fmt(Math.sqrt(DIFF.alphaBar[2]), 3)} each). The heart is barely a ghost. This is exactly the training task: show the network x_t and t, and ask it to predict the noise ε that was added — a well-posed regression problem with unlimited free training data.`,
        `A t = 0,5 segnale e rumore contribuiscono in egual misura (coefficienti ${fmt(Math.sqrt(DIFF.alphaBar[2]), 3)} ciascuno). Il cuore è appena un fantasma. Questo è esattamente il compito di addestramento: mostra alla rete x_t e t, e chiedile di predire il rumore ε che è stato aggiunto — un problema di regressione ben posto con dati di addestramento gratuiti illimitati.`,
        `Bei t = 0,5 tragen Signal und Rauschen gleich viel bei (Koeffizienten je ${fmt(Math.sqrt(DIFF.alphaBar[2]), 3)}). Das Herz ist kaum ein Geist. Das ist genau die Trainingsaufgabe: Zeige dem Netz x_t und t und lass es das hinzugefügte Rauschen ε vorhersagen — ein wohlgestelltes Regressionsproblem mit unbegrenzten kostenlosen Trainingsdaten.`,
      ),
      body: (<>{main(0.5)}{formula(0.5)}<Stats items={stats(0.5)} /></>),
    },
    {
      caption: L(
        `At t = 1 only noise remains: x₁ = ε, statistically indistinguishable from pure static. Training repeats this for random images, random t and random noise, minimising the error between predicted and true noise. The network never sees a "generate" button — it only ever learns to denoise a little.`,
        `A t = 1 resta solo rumore: x₁ = ε, statisticamente indistinguibile da puro disturbo. L'addestramento ripete questo per immagini casuali, t casuali e rumore casuale, minimizzando l'errore tra rumore predetto e rumore vero. La rete non vede mai un pulsante "genera" — impara solo a rimuovere un po' di rumore.`,
        `Bei t = 1 bleibt nur Rauschen: x₁ = ε, statistisch ununterscheidbar von purem Bildrauschen. Das Training wiederholt dies für zufällige Bilder, zufällige t und zufälliges Rauschen und minimiert den Fehler zwischen vorhergesagtem und wahrem Rauschen. Das Netz sieht nie einen „Generieren"-Knopf — es lernt nur, ein wenig zu entrauschen.`,
      ),
      body: (<>{main(1)}{formula(1)}<Stats items={stats(1)} /></>),
    },
    {
      caption: L(
        `Generation runs the film backwards: start from pure noise (here the same seed, so we can follow along) and repeatedly ask the network "what noise do you see?" — conditioned on the prompt at every single step, so the denoising is steered toward "a red heart" instead of just any image.`,
        `La generazione fa scorrere il film all'indietro: parti da rumore puro (qui lo stesso seme, così possiamo seguire) e chiedi ripetutamente alla rete "che rumore vedi?" — condizionata dal prompt a ogni singolo passo, così la rimozione del rumore è guidata verso "un cuore rosso" invece che verso un'immagine qualsiasi.`,
        `Generierung lässt den Film rückwärts laufen: Starte von purem Rauschen (hier derselbe Seed, damit wir folgen können) und frage das Netz wiederholt „welches Rauschen siehst du?" — bei jedem einzelnen Schritt durch den Prompt konditioniert, sodass das Entrauschen auf „ein rotes Herz" statt auf irgendein Bild gelenkt wird.`,
      ),
      body: (<>{main(1, true)}<Stats items={stats(1)} /></>),
    },
    {
      caption: L(
        `Each reverse step subtracts a portion of the predicted noise, moving from t = 1 toward t = 0.5: structure emerges from static. Honest simplification: this toy subtracts the exact noise we added; a real model subtracts its estimate ε̂, and small errors get corrected in later steps — one reason generation takes many steps (typically 20–50).`,
        `Ogni passo inverso sottrae una porzione del rumore predetto, muovendosi da t = 1 verso t = 0,5: la struttura emerge dal disturbo. Semplificazione onesta: questo giocattolo sottrae il rumore esatto che abbiamo aggiunto; un modello vero sottrae la sua stima ε̂, e i piccoli errori vengono corretti nei passi successivi — uno dei motivi per cui la generazione richiede molti passi (tipicamente 20–50).`,
        `Jeder Rückwärtsschritt subtrahiert einen Teil des vorhergesagten Rauschens und bewegt sich von t = 1 Richtung t = 0,5: Struktur entsteht aus dem Rauschen. Ehrliche Vereinfachung: Dieses Spielzeug subtrahiert das exakte Rauschen, das wir hinzugefügt haben; ein echtes Modell subtrahiert seine Schätzung ε̂, und kleine Fehler werden in späteren Schritten korrigiert — ein Grund, warum Generierung viele Schritte braucht (typischerweise 20–50).`,
      ),
      body: (<>{main(0.5, true)}<Stats items={stats(0.5)} /></>),
    },
    {
      caption: L(
        `Continuing to t = 0.25 and finally t = 0, the heart is fully recovered. In a real model the result is not a memorised training image but a new sample from everything it learned about hearts — guided by the prompt, which is injected via cross-attention at every denoising step.`,
        `Continuando fino a t = 0,25 e infine t = 0, il cuore è completamente recuperato. In un modello vero il risultato non è un'immagine di addestramento memorizzata ma un nuovo campione da tutto ciò che ha imparato sui cuori — guidato dal prompt, che viene iniettato tramite cross-attention a ogni passo di rimozione del rumore.`,
        `Weiter bis t = 0,25 und schließlich t = 0 ist das Herz vollständig wiederhergestellt. In einem echten Modell ist das Ergebnis kein auswendig gelerntes Trainingsbild, sondern eine neue Stichprobe aus allem, was es über Herzen gelernt hat — gelenkt vom Prompt, der bei jedem Entrauschungsschritt per Cross-Attention eingespeist wird.`,
      ),
      body: (
        <div style={{ display: "flex", gap: 22, justifyContent: "center", flexWrap: "wrap" }}>
          <div style={{ textAlign: "center" }}>
            {diffGrid(DIFF.grids[idx(0.25)], 20)}
            <div style={{ fontWeight: 700, color: C.muted, marginTop: 4 }}>t = 0.25</div>
          </div>
          <div style={{ alignSelf: "center", fontSize: "1.6rem", color: C.pink }}>→</div>
          <div style={{ textAlign: "center" }}>
            {diffGrid(DIFF.grids[idx(0)], 20)}
            <div style={{ fontWeight: 800, color: C.pink, marginTop: 4 }}>t = 0 ✓</div>
          </div>
        </div>
      ),
    },
    {
      caption: L(
        `So generation = start from noise you invent, then denoise with prompt guidance. Change the random seed and you get a different heart; strengthen the guidance (classifier-free guidance) and the image follows the prompt more literally, at some cost to diversity. The same recipe powers image, audio and video generators.`,
        `Quindi generazione = parti da rumore che inventi tu, poi rimuovi il rumore con la guida del prompt. Cambia il seme casuale e ottieni un cuore diverso; rafforza la guida (classifier-free guidance) e l'immagine segue il prompt più letteralmente, a qualche costo in diversità. La stessa ricetta alimenta generatori di immagini, audio e video.`,
        `Generierung heißt also: Starte von Rauschen, das du erfindest, und entrausche dann mit Prompt-Führung. Ändere den Zufalls-Seed und du bekommst ein anderes Herz; verstärke die Führung (Classifier-Free Guidance) und das Bild folgt dem Prompt wörtlicher, auf Kosten der Vielfalt. Dasselbe Rezept treibt Bild-, Audio- und Videogeneratoren an.`,
      ),
      body: (
        <div style={{ display: "flex", gap: 22, justifyContent: "center", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
            {diffGrid(DIFF.grids[idx(1)], 20)}
            <div style={{ fontWeight: 700, color: C.muted, marginTop: 4 }}>
              {L("random noise (seed)", "rumore casuale (seme)", "Zufallsrauschen (Seed)")[lang]}
            </div>
          </div>
          <div style={{ fontSize: "1.6rem", color: C.pink }}>→</div>
          <div style={{ textAlign: "center" }}>
            {diffGrid(DIFF.grids[idx(0)], 20)}
            <div style={{ fontWeight: 800, color: C.pink, marginTop: 4 }}>
              {L("“a red heart”", "«un cuore rosso»", "„ein rotes Herz“")[lang]}
            </div>
          </div>
        </div>
      ),
    },
  ];
}

/* ---------- scene registry + public component ---------- */
const SCENES: Record<string, (lang: Lang) => Step[]> = {
  "backpropagation": backpropScene,
  "gradient-descent": gradientDescentScene,
  "cnn": cnnScene,
  "attention-mechanism": (lang) => attentionScene(lang, "attention"),
  "transformers": (lang) => attentionScene(lang, "transformers"),
  "tokenization": tokenizationScene,
  "embeddings": embeddingsScene,
  "diffusion-models": diffusionScene,
};

export default function Explainer({ conceptId, lang }: { conceptId: string; lang: Lang }) {
  const scene = SCENES[conceptId];
  if (!scene) return null;
  // key resets the player (step 0, paused) when switching concepts
  return <StepPlayer key={conceptId} steps={scene(lang)} lang={lang} />;
}
