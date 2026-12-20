"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../../data/types";
import {
  TOKEN_EMBEDDINGS, lstmContribution, makeSequence, runLstm, runVanilla,
  vanillaContribution, type TokenId,
} from "../../lib/labs/rnn";
import { LabIntro, Seg, Slider, Stats, fmt, useInterval, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Task: a SIGNAL token arrives first, then a stream of noise tokens.  */
/* How much of the signal is still in the hidden state at the end?     */
/* Measured honestly: contribution = ‖h(signal run) − h(neutral run)‖. */
/* Vanilla RNNs wash it out geometrically; an LSTM cell with the       */
/* forget gate near 1 carries it across.                               */
/* ------------------------------------------------------------------ */

const GOAL_CONTRIBUTION = 0.25;
const GOAL_NOISE_STEPS = 12;
const C_VANILLA = "#d81b60", C_LSTM = "#00916e", C_SIGNAL = "#6c5ce7";

type Arch = "vanilla" | "lstm";

interface Strings {
  intro: string; goal: string;
  signal: string; noise: string;
  arch: string; vanilla: string; lstm: string;
  whScale: string; forget: string; input: string; noiseSteps: string;
  play: string; pause: string; stepBack: string; stepFwd: string; restart: string; reshuffle: string;
  statStep: string; statContrib: string; statVanillaFinal: string; statLstmFinal: string;
  hiddenTitle: string; cellTitle: string;
  formulaVanilla: (input: string, recurrent: string, pre: string, h: string) => string;
  formulaLstm: (f: string, cPrev: string, i: string, g: string, c: string, h: string) => string;
  chartTitle: string; chartThreshold: string; chartX: string;
  checklistTitle: string; partRun: string; partContrib: string;
  noteDefault: string; noteVanillaFaded: (v: string) => string;
  noteForgetLow: string; noteInputLow: string; noteSaturation: string; noteLstmGood: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "A sequence arrives one token at a time: first a SIGNAL you must remember, then a stream of noise tokens A–D. The network keeps a 4-number hidden state h, updated at every step. For the vanilla RNN, h_t = tanh(Wx·x_t + Wh·h_{t−1}): the old state is multiplied by Wh and squashed by tanh at every step, so the signal's contribution (measured against a shadow run where the signal was replaced by a neutral token) decays geometrically. The LSTM adds a cell state c with two gates you control: c_t = f·c_{t−1} + i·g_t. Step through the sequence, watch the actual numbers, and compare both decay curves.",
    goal:
      "Run the sequence to the end with at least 12 noise steps and keep the signal's contribution to the hidden state at or above 0.25. The vanilla RNN will not get there at any reasonable recurrent weight — choose the architecture and gates that can.",
    signal: "SIGNAL", noise: "noise",
    arch: "Architecture", vanilla: "Vanilla RNN", lstm: "LSTM",
    whScale: "Recurrent weight scale (× Wh)", forget: "Forget gate f",
    input: "Input gate i", noiseSteps: "Noise steps after the signal",
    play: "▶ Play", pause: "⏸ Pause", stepBack: "← Step", stepFwd: "Step →",
    restart: "Back to start", reshuffle: "New noise sequence",
    statStep: "Step", statContrib: "Signal contribution now",
    statVanillaFinal: "Vanilla at end", statLstmFinal: "LSTM at end",
    hiddenTitle: "Hidden state h (4 numbers, each in −1…1)",
    cellTitle: "Cell state c (the LSTM's conveyor belt)",
    formulaVanilla: (input, recurrent, pre, h) =>
      `Dimension 0 this step: h = tanh(Wx·x + Wh·h_prev) = tanh(${input} + ${recurrent}) = tanh(${pre}) = ${h}`,
    formulaLstm: (f, cPrev, i, g, c, h) =>
      `Dimension 0 this step: c = f·c_prev + i·g = ${f}·${cPrev} + ${i}·${g} = ${c}, then h = tanh(c) = ${h}`,
    chartTitle: "Signal contribution ‖h − h_shadow‖ per step",
    chartThreshold: "goal 0.25", chartX: "step",
    checklistTitle: "Objective",
    partRun: "Ran to the end with ≥ 12 noise steps",
    partContrib: "Signal contribution at the end ≥ 0.25",
    noteDefault:
      "Step through and watch the pink curve: each noise step multiplies the signal's trace by roughly 0.7. That repeated multiplication is the vanishing-gradient problem in miniature — information (and, during training, gradients) from long ago is multiplied away.",
    noteVanillaFaded: (v) =>
      `The signal is gone: after the noise, its contribution is only ${v}. Nothing malfunctioned — tanh squashing plus a recurrent matrix with spectral radius below 1 guarantees geometric decay. Turning Wh up helps a little, then saturates tanh and the state just flips between extremes, remembering noise instead. Switch to the LSTM.`,
    noteForgetLow:
      "Your forget gate is the leak: every step keeps only f of the cell, so after 12 steps the signal is multiplied by f¹². For long memory, f must be close to 1 — the cell is a conveyor belt that should mostly be left alone.",
    noteInputLow:
      "The input gate is nearly closed, so the signal was barely written into the cell in the first place — and each noise token also writes a little. There is a trade-off: i must be large enough to write the signal, but every write also admits noise.",
    noteSaturation:
      "Wh scaled above ~1.15: the recurrent term now amplifies instead of decaying, tanh saturates at ±1, and the state becomes a noisy latch rather than a memory. Exploding/saturating dynamics are the mirror image of vanishing ones.",
    noteLstmGood:
      "The cell is carrying the signal across the noise almost untouched: with f near 1, c changes only by the small i·g writes. That additive path — no repeated matrix multiplication, no squashing — is exactly why LSTMs (and later, residual connections and attention) fixed long-range memory.",
    win:
      "You kept the signal alive for 12+ steps. The trick was not a bigger network but a better path for information: an additive cell state protected by gates, instead of forcing everything through tanh(Wh·h) at every step. Real LSTMs learn f and i per dimension and per step from data; here you set them by hand and saw why the learned values end up near 1 for things worth remembering.",
  },
  it: {
    intro:
      "Una sequenza arriva un token alla volta: prima un SEGNALE da ricordare, poi un flusso di token di rumore A–D. La rete mantiene uno stato nascosto h di 4 numeri, aggiornato a ogni passo. Per la RNN vanilla, h_t = tanh(Wx·x_t + Wh·h_{t−1}): il vecchio stato viene moltiplicato per Wh e schiacciato da tanh a ogni passo, così il contributo del segnale (misurato contro una corsa ombra in cui il segnale è sostituito da un token neutro) decade geometricamente. La LSTM aggiunge uno stato cella c con due gate che controlli tu: c_t = f·c_{t−1} + i·g_t. Scorri la sequenza, osserva i numeri veri e confronta le due curve di decadimento.",
    goal:
      "Porta la sequenza fino in fondo con almeno 12 passi di rumore e mantieni il contributo del segnale allo stato nascosto a 0,25 o sopra. La RNN vanilla non ci arriverà con nessun peso ricorrente ragionevole: scegli architettura e gate in grado di farlo.",
    signal: "SEGNALE", noise: "rumore",
    arch: "Architettura", vanilla: "RNN vanilla", lstm: "LSTM",
    whScale: "Scala dei pesi ricorrenti (× Wh)", forget: "Forget gate f",
    input: "Input gate i", noiseSteps: "Passi di rumore dopo il segnale",
    play: "▶ Avvia", pause: "⏸ Pausa", stepBack: "← Passo", stepFwd: "Passo →",
    restart: "Torna all'inizio", reshuffle: "Nuova sequenza di rumore",
    statStep: "Passo", statContrib: "Contributo del segnale ora",
    statVanillaFinal: "Vanilla alla fine", statLstmFinal: "LSTM alla fine",
    hiddenTitle: "Stato nascosto h (4 numeri, ciascuno in −1…1)",
    cellTitle: "Stato cella c (il nastro trasportatore della LSTM)",
    formulaVanilla: (input, recurrent, pre, h) =>
      `Dimensione 0 in questo passo: h = tanh(Wx·x + Wh·h_prec) = tanh(${input} + ${recurrent}) = tanh(${pre}) = ${h}`,
    formulaLstm: (f, cPrev, i, g, c, h) =>
      `Dimensione 0 in questo passo: c = f·c_prec + i·g = ${f}·${cPrev} + ${i}·${g} = ${c}, poi h = tanh(c) = ${h}`,
    chartTitle: "Contributo del segnale ‖h − h_ombra‖ per passo",
    chartThreshold: "obiettivo 0,25", chartX: "passo",
    checklistTitle: "Obiettivo",
    partRun: "Arrivato in fondo con ≥ 12 passi di rumore",
    partContrib: "Contributo del segnale alla fine ≥ 0,25",
    noteDefault:
      "Scorri i passi e osserva la curva rosa: ogni passo di rumore moltiplica la traccia del segnale per circa 0,7. Quella moltiplicazione ripetuta è il problema del gradiente che svanisce in miniatura: l'informazione (e, in training, i gradienti) di molto tempo fa viene moltiplicata via.",
    noteVanillaFaded: (v) =>
      `Il segnale è sparito: dopo il rumore, il suo contributo è solo ${v}. Non è un malfunzionamento: lo schiacciamento di tanh più una matrice ricorrente con raggio spettrale sotto 1 garantiscono il decadimento geometrico. Alzare Wh aiuta un po', poi satura tanh e lo stato salta tra gli estremi, ricordando il rumore. Passa alla LSTM.`,
    noteForgetLow:
      "Il tuo forget gate è la perdita: ogni passo conserva solo f della cella, così dopo 12 passi il segnale è moltiplicato per f¹². Per una memoria lunga, f deve essere vicino a 1: la cella è un nastro trasportatore che va lasciato quasi indisturbato.",
    noteInputLow:
      "L'input gate è quasi chiuso, quindi il segnale è stato appena scritto nella cella — e anche ogni token di rumore scrive un po'. C'è un compromesso: i deve essere abbastanza grande da scrivere il segnale, ma ogni scrittura lascia entrare anche rumore.",
    noteSaturation:
      "Wh scalato sopra ~1,15: il termine ricorrente ora amplifica invece di decadere, tanh satura a ±1 e lo stato diventa un latch rumoroso invece di una memoria. Le dinamiche che esplodono/saturano sono l'immagine speculare di quelle che svaniscono.",
    noteLstmGood:
      "La cella sta trasportando il segnale attraverso il rumore quasi intatto: con f vicino a 1, c cambia solo per le piccole scritture i·g. Quel percorso additivo — niente moltiplicazioni ripetute per matrici, niente schiacciamento — è esattamente il motivo per cui le LSTM (e più tardi connessioni residuali e attention) hanno risolto la memoria a lungo raggio.",
    win:
      "Hai tenuto in vita il segnale per più di 12 passi. Il trucco non era una rete più grande ma un percorso migliore per l'informazione: uno stato cella additivo protetto dai gate, invece di forzare tutto attraverso tanh(Wh·h) a ogni passo. Le LSTM vere imparano f e i per dimensione e per passo dai dati; qui li hai impostati a mano e hai visto perché i valori appresi finiscono vicino a 1 per ciò che vale la pena ricordare.",
  },
  de: {
    intro:
      "Eine Sequenz kommt Token für Token an: zuerst ein SIGNAL, das du dir merken musst, dann ein Strom von Rausch-Tokens A–D. Das Netz hält einen versteckten Zustand h aus 4 Zahlen, der bei jedem Schritt aktualisiert wird. Bei der Vanilla-RNN gilt h_t = tanh(Wx·x_t + Wh·h_{t−1}): Der alte Zustand wird bei jedem Schritt mit Wh multipliziert und von tanh gequetscht, sodass der Beitrag des Signals (gemessen gegen einen Schattenlauf, in dem das Signal durch ein neutrales Token ersetzt ist) geometrisch abfällt. Die LSTM fügt einen Zellzustand c mit zwei Gates hinzu, die du steuerst: c_t = f·c_{t−1} + i·g_t. Gehe die Sequenz Schritt für Schritt durch, sieh dir die echten Zahlen an und vergleiche beide Abfallkurven.",
    goal:
      "Führe die Sequenz mit mindestens 12 Rauschschritten zu Ende und halte den Beitrag des Signals zum versteckten Zustand bei mindestens 0,25. Die Vanilla-RNN schafft das mit keinem vernünftigen rekurrenten Gewicht — wähle Architektur und Gates, die es können.",
    signal: "SIGNAL", noise: "Rauschen",
    arch: "Architektur", vanilla: "Vanilla-RNN", lstm: "LSTM",
    whScale: "Skalierung der rekurrenten Gewichte (× Wh)", forget: "Forget-Gate f",
    input: "Input-Gate i", noiseSteps: "Rauschschritte nach dem Signal",
    play: "▶ Abspielen", pause: "⏸ Pause", stepBack: "← Schritt", stepFwd: "Schritt →",
    restart: "Zurück zum Anfang", reshuffle: "Neue Rauschsequenz",
    statStep: "Schritt", statContrib: "Signalbeitrag jetzt",
    statVanillaFinal: "Vanilla am Ende", statLstmFinal: "LSTM am Ende",
    hiddenTitle: "Versteckter Zustand h (4 Zahlen, jede in −1…1)",
    cellTitle: "Zellzustand c (das Förderband der LSTM)",
    formulaVanilla: (input, recurrent, pre, h) =>
      `Dimension 0 in diesem Schritt: h = tanh(Wx·x + Wh·h_vorher) = tanh(${input} + ${recurrent}) = tanh(${pre}) = ${h}`,
    formulaLstm: (f, cPrev, i, g, c, h) =>
      `Dimension 0 in diesem Schritt: c = f·c_vorher + i·g = ${f}·${cPrev} + ${i}·${g} = ${c}, dann h = tanh(c) = ${h}`,
    chartTitle: "Signalbeitrag ‖h − h_Schatten‖ pro Schritt",
    chartThreshold: "Ziel 0,25", chartX: "Schritt",
    checklistTitle: "Ziel",
    partRun: "Bis zum Ende gelaufen mit ≥ 12 Rauschschritten",
    partContrib: "Signalbeitrag am Ende ≥ 0,25",
    noteDefault:
      "Gehe die Schritte durch und beobachte die rosa Kurve: Jeder Rauschschritt multipliziert die Spur des Signals mit ungefähr 0,7. Diese wiederholte Multiplikation ist das Problem verschwindender Gradienten im Kleinen — Information (und beim Training Gradienten) von vor langer Zeit wird wegmultipliziert.",
    noteVanillaFaded: (v) =>
      `Das Signal ist weg: Nach dem Rauschen beträgt sein Beitrag nur noch ${v}. Nichts ist kaputt — die tanh-Quetschung plus eine rekurrente Matrix mit Spektralradius unter 1 garantieren geometrischen Abfall. Wh zu erhöhen hilft ein wenig, sättigt dann tanh, und der Zustand springt zwischen Extremen und merkt sich stattdessen Rauschen. Wechsle zur LSTM.`,
    noteForgetLow:
      "Dein Forget-Gate ist das Leck: Jeder Schritt behält nur f der Zelle, nach 12 Schritten ist das Signal also mit f¹² multipliziert. Für langes Gedächtnis muss f nahe bei 1 liegen — die Zelle ist ein Förderband, das man weitgehend in Ruhe lassen sollte.",
    noteInputLow:
      "Das Input-Gate ist fast geschlossen, das Signal wurde also kaum in die Zelle geschrieben — und jedes Rausch-Token schreibt auch ein wenig. Es gibt einen Kompromiss: i muss groß genug sein, um das Signal zu schreiben, aber jedes Schreiben lässt auch Rauschen herein.",
    noteSaturation:
      "Wh über ~1,15 skaliert: Der rekurrente Term verstärkt jetzt statt abzufallen, tanh sättigt bei ±1, und der Zustand wird ein rauschender Latch statt eines Gedächtnisses. Explodierende/sättigende Dynamik ist das Spiegelbild der verschwindenden.",
    noteLstmGood:
      "Die Zelle trägt das Signal fast unberührt durch das Rauschen: Mit f nahe 1 ändert sich c nur durch die kleinen i·g-Schreibvorgänge. Dieser additive Pfad — keine wiederholte Matrixmultiplikation, kein Quetschen — ist genau der Grund, warum LSTMs (und später Residualverbindungen und Attention) das Langzeitgedächtnis gelöst haben.",
    win:
      "Du hast das Signal über mehr als 12 Schritte am Leben gehalten. Der Trick war kein größeres Netz, sondern ein besserer Pfad für Information: ein additiver Zellzustand, geschützt durch Gates, statt alles bei jedem Schritt durch tanh(Wh·h) zu zwingen. Echte LSTMs lernen f und i pro Dimension und Schritt aus Daten; hier hast du sie von Hand gesetzt und gesehen, warum die gelernten Werte für Merkenswertes nahe bei 1 landen.",
  },
};

function SignedBars({ values, color, maxAbs = 1 }: { values: number[]; color: string; maxAbs?: number }) {
  return (
    <div>
      {values.map((v, i) => {
        const frac = Math.min(1, Math.abs(v) / maxAbs);
        return (
          <div key={i} className="bar-row">
            <span>[{i}]</span>
            <div className="bar-track" style={{ position: "relative" }}>
              <div aria-hidden style={{
                position: "absolute", left: "50%", top: 0, bottom: 0,
                width: 2, background: "rgba(28,30,51,0.35)",
              }} />
              <div style={{
                position: "absolute", top: 0, bottom: 0, background: color,
                left: v >= 0 ? "50%" : `${50 - frac * 50}%`,
                width: `${frac * 50}%`,
              }} />
            </div>
            <strong>{fmt(v, 3)}</strong>
          </div>
        );
      })}
    </div>
  );
}

export default function RnnLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [arch, setArch] = useState<Arch>("vanilla");
  const [whScale, setWhScale] = useState(1);
  const [forget, setForget] = useState(0.7);
  const [input, setInput] = useState(0.5);
  const [noiseSteps, setNoiseSteps] = useState(GOAL_NOISE_STEPS);
  const [seed, setSeed] = useState(42);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);

  const tokens = useMemo(() => makeSequence(noiseSteps, seed), [noiseSteps, seed]);
  const last = tokens.length - 1;
  const cur = Math.min(step, last);

  const vanilla = useMemo(() => runVanilla(tokens, whScale), [tokens, whScale]);
  const lstm = useMemo(() => runLstm(tokens, forget, input), [tokens, forget, input]);
  const contribVanilla = useMemo(() => vanillaContribution(tokens, whScale), [tokens, whScale]);
  const contribLstm = useMemo(() => lstmContribution(tokens, forget, input), [tokens, forget, input]);
  const contrib = arch === "vanilla" ? contribVanilla : contribLstm;
  const hNow = arch === "vanilla" ? vanilla.h[cur] : lstm.h[cur];

  useInterval(() => {
    setStep((s) => {
      if (s >= last) { setPlaying(false); return s; }
      return s + 1;
    });
  }, 550, playing);

  const ranToEnd = cur >= last && noiseSteps >= GOAL_NOISE_STEPS;
  const contribOk = contrib[last] >= GOAL_CONTRIBUTION;

  useEffect(() => {
    if (ranToEnd && contribOk && !won) {
      setWon(true);
      if (!doneRef.current) { doneRef.current = true; onComplete?.(); }
    }
  }, [ranToEnd, contribOk, won, onComplete]);

  const tokenLabel = (tok: TokenId) => (tok === "signal" ? `⭐ ${t.signal}` : tok);

  /* contribution chart geometry */
  const CW = 640, CH = 210, CM = { left: 44, right: 14, top: 14, bottom: 34 };
  const cx = (s: number) => CM.left + (s / Math.max(1, last)) * (CW - CM.left - CM.right);
  const cy = (v: number) => CM.top + (1 - Math.min(1, v)) * (CH - CM.top - CM.bottom);
  const polyline = (vals: number[]) => vals.map((v, s) => `${cx(s)},${cy(v)}`).join(" ");

  let note: string;
  if (arch === "vanilla" && whScale > 1.15) note = t.noteSaturation;
  else if (arch === "vanilla" && cur >= last) note = t.noteVanillaFaded(fmt(contribVanilla[last], 3));
  else if (arch === "lstm" && contribOk) note = t.noteLstmGood;
  else if (arch === "lstm" && input < 0.25) note = t.noteInputLow;
  else if (arch === "lstm" && forget < 0.9) note = t.noteForgetLow;
  else note = t.noteDefault;

  const cPrev0 = cur === 0 ? 0 : lstm.c[cur - 1][0];

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <div className="token-row" role="group" aria-label={t.statStep}>
            {tokens.map((tok, i) => (
              <button
                key={i}
                type="button"
                className={i === cur ? "token query" : "token"}
                aria-pressed={i === cur}
                style={{
                  minHeight: 48, cursor: "pointer", font: "inherit",
                  opacity: i > cur ? 0.45 : 1,
                  borderColor: tok === "signal" ? C_SIGNAL : undefined,
                }}
                onClick={() => { setPlaying(false); setStep(i); }}
              >
                {tokenLabel(tok)}
                <small>
                  {tok === "signal" ? t.signal : t.noise} · x=[{TOKEN_EMBEDDINGS[tok].join(", ")}]
                </small>
              </button>
            ))}
          </div>

          <div className="button-row" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              disabled={cur === 0} onClick={() => { setPlaying(false); setStep(cur - 1); }}>
              {t.stepBack}
            </button>
            <button type="button" className="btn small primary" style={{ minHeight: 44 }}
              onClick={() => {
                if (playing) setPlaying(false);
                else { if (cur >= last) setStep(0); setPlaying(true); }
              }}>
              {playing ? t.pause : t.play}
            </button>
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              disabled={cur >= last} onClick={() => { setPlaying(false); setStep(cur + 1); }}>
              {t.stepFwd}
            </button>
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => { setPlaying(false); setStep(0); }}>
              {t.restart}
            </button>
          </div>

          <Stats items={[
            [t.statStep, `${cur} / ${last}`],
            [t.statContrib, fmt(contrib[cur], 3)],
            [t.statVanillaFinal, fmt(contribVanilla[last], 3)],
            [t.statLstmFinal, fmt(contribLstm[last], 3)],
          ]} />

          <h3 style={{ margin: "14px 0 6px" }}>{t.hiddenTitle}</h3>
          <SignedBars values={hNow} color={arch === "vanilla" ? C_VANILLA : C_LSTM} />
          {arch === "lstm" && (
            <>
              <h3 style={{ margin: "14px 0 6px" }}>{t.cellTitle}</h3>
              <SignedBars values={lstm.c[cur]} color={C_SIGNAL} maxAbs={1.5} />
            </>
          )}
          <p style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.92rem" }}>
            {arch === "vanilla"
              ? t.formulaVanilla(
                  fmt(vanilla.inputPart[cur][0], 3), fmt(vanilla.recurrentPart[cur][0], 3),
                  fmt(vanilla.pre[cur][0], 3), fmt(vanilla.h[cur][0], 3))
              : t.formulaLstm(
                  fmt(forget, 2), fmt(cPrev0, 3), fmt(input, 2),
                  fmt(lstm.candidate[cur][0], 3), fmt(lstm.c[cur][0], 3), fmt(lstm.h[cur][0], 3))}
          </p>

          <h3 style={{ margin: "18px 0 6px" }}>{t.chartTitle}</h3>
          <svg viewBox={`0 0 ${CW} ${CH}`} style={{ width: "100%", height: "auto", display: "block" }}
            role="img" aria-label={t.chartTitle}>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}>
                <line x1={CM.left} x2={CW - CM.right} y1={cy(v)} y2={cy(v)}
                  stroke="rgba(28,30,51,0.12)" />
                <text x={CM.left - 6} y={cy(v) + 4} textAnchor="end" fontSize="12" fill="#5b5f7a">
                  {v.toFixed(2)}
                </text>
              </g>
            ))}
            <line x1={CM.left} x2={CW - CM.right} y1={cy(GOAL_CONTRIBUTION)} y2={cy(GOAL_CONTRIBUTION)}
              stroke="#8a6d00" strokeWidth="2" strokeDasharray="7 5" />
            <text x={CW - CM.right} y={cy(GOAL_CONTRIBUTION) - 6} textAnchor="end"
              fontSize="12" fontWeight="700" fill="#8a6d00">{t.chartThreshold}</text>
            <line x1={cx(cur)} x2={cx(cur)} y1={CM.top} y2={CH - CM.bottom}
              stroke="rgba(28,30,51,0.4)" strokeWidth="2" />
            <polyline points={polyline(contribVanilla)} fill="none"
              stroke={C_VANILLA} strokeWidth={arch === "vanilla" ? 3.5 : 2}
              opacity={arch === "vanilla" ? 1 : 0.45} />
            <polyline points={polyline(contribLstm)} fill="none"
              stroke={C_LSTM} strokeWidth={arch === "lstm" ? 3.5 : 2}
              opacity={arch === "lstm" ? 1 : 0.45} />
            <circle cx={cx(cur)} cy={cy(contrib[cur])} r="6"
              fill={arch === "vanilla" ? C_VANILLA : C_LSTM} stroke="#fff" strokeWidth="2" />
            <text x={CM.left} y={CH - 8} fontSize="12" fill="#5b5f7a">{t.chartX} 0</text>
            <text x={CW - CM.right} y={CH - 8} textAnchor="end" fontSize="12" fill="#5b5f7a">
              {t.chartX} {last}
            </text>
          </svg>
          <p style={{ margin: "4px 0", fontWeight: 600 }}>
            <span style={{ color: C_VANILLA }}>━━</span> {t.vanilla}{"   "}
            <span style={{ color: C_LSTM }}>━━</span> {t.lstm}
          </p>

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{ranToEnd ? "✅" : "⬜"} {t.partRun}</p>
          <p style={{ margin: "2px 0" }}>
            {contribOk ? "✅" : "⬜"} {t.partContrib} ({fmt(contrib[last], 3)})
          </p>
        </div>

        <div className="lab-controls">
          <Seg
            label={t.arch}
            value={arch}
            options={[
              { value: "vanilla" as const, label: t.vanilla },
              { value: "lstm" as const, label: t.lstm },
            ]}
            onChange={setArch}
          />
          <Slider label={t.whScale} value={whScale} display={`×${fmt(whScale, 2)}`}
            min={0.5} max={1.3} step={0.05} onChange={setWhScale} />
          <Slider label={t.forget} value={forget} display={fmt(forget, 2)}
            min={0.5} max={1} step={0.01} onChange={setForget} />
          <Slider label={t.input} value={input} display={fmt(input, 2)}
            min={0} max={1} step={0.05} onChange={setInput} />
          <Slider label={t.noiseSteps} value={noiseSteps} display={String(noiseSteps)}
            min={6} max={20} step={1}
            onChange={(v) => { setNoiseSteps(v); setStep((s) => Math.min(s, v)); }} />
          <div className="button-row">
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => { setSeed((s) => s + 1); setStep(0); setPlaying(false); }}>
              {t.reshuffle}
            </button>
          </div>
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
