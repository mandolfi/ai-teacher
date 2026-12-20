"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  GOAL, GRID, TARGETS, alphaBar, diversity, forwardGrid, mse,
  reverseDiffusion, saturation, targetGrid, type DiffTarget,
} from "../../lib/labs/diffusion";
import type { Lang } from "../../data/types";
import { LabIntro, Seg, Slider, Stats, fmt, pct, useInterval, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Diffusion: forward noising x_t = √ᾱ·x0 + √(1−ᾱ)·ε (sim.diffuse)    */
/* and a declared toy denoiser run DDIM-style from pure noise, guided  */
/* toward a prompt template. Objective: ① push t to ≥ 0.9 and watch    */
/* the signal drown, ② generate the target with MSE ≤ threshold,       */
/* diversity across seeds ≥ threshold, in ≤ maxSteps steps.            */
/* ------------------------------------------------------------------ */

type TargetId = DiffTarget["id"];

interface Strings {
  intro: string;
  goal: (maxMse: string, minDiv: string, maxSteps: number) => string;
  targetLabel: string;
  promptLabel: string;
  targetNames: Record<TargetId, string>;
  seedLabel: string;
  stepsLabel: string;
  guidanceLabel: string;
  forwardTitle: string;
  forwardHint: string;
  tLabel: string;
  statAlphaBar: string;
  statSignal: string;
  statNoise: string;
  statForwardMse: string;
  cleanLabel: string;
  noisyLabel: (t: string) => string;
  reverseTitle: string;
  reverseHint: string;
  currentLabel: (step: number, steps: number, t: string) => string;
  playBtn: string;
  pauseBtn: string;
  stepBtn: string;
  resetBtn: string;
  generateBtn: string;
  statStep: string;
  statMseNow: string;
  statDiversity: string;
  statSaturation: string;
  checklistTitle: string;
  partA: string;
  partB: (maxMse: string, minDiv: string, maxSteps: number) => string;
  noteDefault: string;
  noteForwardDone: string;
  notePromptMismatch: string;
  noteGuidanceLow: string;
  noteGuidanceHigh: string;
  noteStepsLow: string;
  noteClose: (mse: string, div: string) => string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "Diffusion models learn to undo noise. Forward: a clean image x0 is gradually drowned in noise, x_t = √ᾱ·x0 + √(1−ᾱ)·ε, until at t = 1 only noise remains. Reverse: starting from pure noise, a denoiser repeatedly estimates the clean image and steps to a slightly less noisy t — guided by your prompt. Here the denoiser is a declared toy (shrinkage of the signal still present + guidance pull toward the prompt template), but every number — ᾱ, MSE, diversity, saturation — is really computed.",
    goal: (maxMse, minDiv, maxSteps) =>
      `Two steps. ① Forward: drag t to at least 0.90 and watch ᾱ collapse — the image is gone, only noise is left. ② Reverse: generate the target image with final MSE ≤ ${maxMse}, diversity across seeds ≥ ${minDiv} and at most ${maxSteps} steps. Too little guidance and the shape never forms; too much and every seed collapses to the same saturated copy. Find the balance.`,
    targetLabel: "Target image (x0)",
    promptLabel: "Prompt (guidance template)",
    targetNames: { heart: "Heart", letterA: "Letter A", star: "Star", house: "House" },
    seedLabel: "Seed (which noise)",
    stepsLabel: "Reverse steps",
    guidanceLabel: "Guidance w",
    forwardTitle: "Forward: drowning the image in noise",
    forwardHint:
      "Same seed as the reverse run below: at t = 1 this is exactly the pure noise the generator starts from.",
    tLabel: "t (noise level)",
    statAlphaBar: "ᾱ(t)",
    statSignal: "√ᾱ signal",
    statNoise: "√(1−ᾱ) noise",
    statForwardMse: "MSE(x_t, x0)",
    cleanLabel: "x0 clean",
    noisyLabel: (t) => `x_t at t = ${t}`,
    reverseTitle: "Reverse: generating from pure noise",
    reverseHint:
      "Each step estimates x̂0 = tanh(shrinkage·x_t + w·0.55·prompt), then re-noises to the next t. Step through it, play it, or generate instantly — then read the MSE.",
    currentLabel: (step, steps, t) => `Step ${step}/${steps} · t = ${t}`,
    playBtn: "▶ Play",
    pauseBtn: "⏸ Pause",
    stepBtn: "Step →",
    resetBtn: "Reset",
    generateBtn: "Generate instantly",
    statStep: "Step",
    statMseNow: "MSE vs target",
    statDiversity: "Diversity (6 seeds)",
    statSaturation: "Saturated pixels",
    checklistTitle: "Objective",
    partA: "Forward: t ≥ 0.90 reached (signal drowned)",
    partB: (maxMse, minDiv, maxSteps) =>
      `Reverse: MSE ≤ ${maxMse}, diversity ≥ ${minDiv}, steps ≤ ${maxSteps}`,
    noteDefault:
      "Guidance w is the prompt's volume knob. At w = 0 the denoiser ignores the prompt and just amplifies whatever the noise suggests — diverse, but not your image. Crank w up and the prompt wins, but pixels saturate at ±1 and every seed produces the same picture. Real classifier-free guidance has exactly this trade-off.",
    noteForwardDone:
      "Step ① done: at t ≥ 0.9, ᾱ is near zero, so x_t is almost pure noise — yet the reverse process can still start exactly here. The information about the image is not in the noise; it is in the denoiser's learned prior plus your prompt.",
    notePromptMismatch:
      "Your prompt template is not the target image, so guidance is pulling the generation toward a different shape. The MSE against the target will stay high no matter the settings — the model is faithfully generating what you asked for, not what you measure against.",
    noteGuidanceLow:
      "Guidance is very low: the prompt barely steers, so the shape forms slowly or not at all. MSE stays high while diversity is huge — every seed invents something different.",
    noteGuidanceHigh:
      "Guidance is very high: look at the saturated pixels. The image is forced onto the template, edges blow out to ±1, MSE creeps back up and diversity collapses — all seeds give nearly the same picture.",
    noteStepsLow:
      "Very few steps: each jump must remove a lot of noise at once, and the toy denoiser's estimate is too crude for that. More steps = smaller, safer corrections — the classic speed/quality trade-off of diffusion samplers.",
    noteClose: (mseV, div) =>
      `Finished run: MSE ${mseV}, diversity ${div}. One of the two is still outside the goal. MSE too high → more steps or a bit more guidance. Diversity too low → less guidance, so the seed can still matter.`,
    win:
      "Balanced. Enough guidance for the shape to form, enough steps for it to form cleanly, and still enough freedom for different seeds to differ. That three-way trade-off — prompt fidelity, compute, diversity — is the daily reality of diffusion models.",
  },
  it: {
    intro:
      "I modelli di diffusione imparano a rimuovere il rumore. Forward: un'immagine pulita x0 viene gradualmente sommersa dal rumore, x_t = √ᾱ·x0 + √(1−ᾱ)·ε, finché a t = 1 resta solo rumore. Reverse: partendo da rumore puro, un denoiser stima ripetutamente l'immagine pulita e passa a un t leggermente meno rumoroso — guidato dal tuo prompt. Qui il denoiser è un toy dichiarato (shrinkage del segnale ancora presente + spinta di guidance verso il template del prompt), ma ogni numero — ᾱ, MSE, diversità, saturazione — è calcolato davvero.",
    goal: (maxMse, minDiv, maxSteps) =>
      `Due passi. ① Forward: trascina t ad almeno 0,90 e guarda ᾱ crollare — l'immagine è sparita, resta solo rumore. ② Reverse: genera l'immagine target con MSE finale ≤ ${maxMse}, diversità tra seed ≥ ${minDiv} e al massimo ${maxSteps} step. Guidance troppo bassa e la forma non si forma; troppo alta e ogni seed collassa sulla stessa copia saturata. Trova l'equilibrio.`,
    targetLabel: "Immagine target (x0)",
    promptLabel: "Prompt (template di guidance)",
    targetNames: { heart: "Cuore", letterA: "Lettera A", star: "Stella", house: "Casa" },
    seedLabel: "Seed (quale rumore)",
    stepsLabel: "Step reverse",
    guidanceLabel: "Guidance w",
    forwardTitle: "Forward: sommergere l'immagine nel rumore",
    forwardHint:
      "Stesso seed della generazione qui sotto: a t = 1 questo è esattamente il rumore puro da cui parte il generatore.",
    tLabel: "t (livello di rumore)",
    statAlphaBar: "ᾱ(t)",
    statSignal: "√ᾱ segnale",
    statNoise: "√(1−ᾱ) rumore",
    statForwardMse: "MSE(x_t, x0)",
    cleanLabel: "x0 pulita",
    noisyLabel: (t) => `x_t a t = ${t}`,
    reverseTitle: "Reverse: generare da rumore puro",
    reverseHint:
      "Ogni step stima x̂0 = tanh(shrinkage·x_t + w·0,55·prompt), poi ri-aggiunge rumore fino al t successivo. Avanza passo passo, riproduci o genera all'istante — poi leggi l'MSE.",
    currentLabel: (step, steps, t) => `Step ${step}/${steps} · t = ${t}`,
    playBtn: "▶ Riproduci",
    pauseBtn: "⏸ Pausa",
    stepBtn: "Step →",
    resetBtn: "Ripristina",
    generateBtn: "Genera all'istante",
    statStep: "Step",
    statMseNow: "MSE vs target",
    statDiversity: "Diversità (6 seed)",
    statSaturation: "Pixel saturati",
    checklistTitle: "Obiettivo",
    partA: "Forward: t ≥ 0,90 raggiunto (segnale sommerso)",
    partB: (maxMse, minDiv, maxSteps) =>
      `Reverse: MSE ≤ ${maxMse}, diversità ≥ ${minDiv}, step ≤ ${maxSteps}`,
    noteDefault:
      "La guidance w è la manopola del volume del prompt. A w = 0 il denoiser ignora il prompt e amplifica ciò che suggerisce il rumore: vario, ma non è la tua immagine. Alza w e il prompt vince, ma i pixel saturano a ±1 e ogni seed produce la stessa immagine. La classifier-free guidance vera ha esattamente questo compromesso.",
    noteForwardDone:
      "Passo ① fatto: a t ≥ 0,9, ᾱ è vicino a zero, quindi x_t è quasi rumore puro — eppure il processo reverse può partire esattamente da qui. L'informazione sull'immagine non è nel rumore: è nel prior appreso dal denoiser più il tuo prompt.",
    notePromptMismatch:
      "Il template del tuo prompt non è l'immagine target, quindi la guidance sta tirando la generazione verso un'altra forma. L'MSE rispetto al target resterà alto con qualsiasi impostazione: il modello genera fedelmente ciò che hai chiesto, non ciò contro cui misuri.",
    noteGuidanceLow:
      "Guidance molto bassa: il prompt guida appena, quindi la forma si forma lentamente o per niente. L'MSE resta alto mentre la diversità è enorme: ogni seed inventa qualcosa di diverso.",
    noteGuidanceHigh:
      "Guidance molto alta: guarda i pixel saturati. L'immagine è forzata sul template, i bordi esplodono a ±1, l'MSE risale e la diversità crolla: tutti i seed danno quasi la stessa immagine.",
    noteStepsLow:
      "Pochissimi step: ogni salto deve rimuovere molto rumore in una volta, e la stima del denoiser toy è troppo rozza per questo. Più step = correzioni più piccole e sicure: il classico compromesso velocità/qualità dei sampler di diffusione.",
    noteClose: (mseV, div) =>
      `Generazione finita: MSE ${mseV}, diversità ${div}. Uno dei due è ancora fuori obiettivo. MSE troppo alto → più step o un po' più di guidance. Diversità troppo bassa → meno guidance, così il seed può ancora contare.`,
    win:
      "Equilibrato. Guidance sufficiente perché la forma si formi, step sufficienti perché si formi pulita, e ancora libertà sufficiente perché seed diversi differiscano. Questo compromesso a tre — fedeltà al prompt, calcolo, diversità — è la realtà quotidiana dei modelli di diffusione.",
  },
  de: {
    intro:
      "Diffusionsmodelle lernen, Rauschen rückgängig zu machen. Forward: Ein sauberes Bild x0 wird allmählich in Rauschen ertränkt, x_t = √ᾱ·x0 + √(1−ᾱ)·ε, bis bei t = 1 nur Rauschen übrig ist. Reverse: Ausgehend von reinem Rauschen schätzt ein Denoiser wiederholt das saubere Bild und geht zu einem etwas weniger verrauschten t — geführt von deinem Prompt. Hier ist der Denoiser ein deklariertes Toy (Shrinkage des noch vorhandenen Signals + Guidance-Zug zum Prompt-Template), aber jede Zahl — ᾱ, MSE, Diversität, Sättigung — wird wirklich berechnet.",
    goal: (maxMse, minDiv, maxSteps) =>
      `Zwei Schritte. ① Forward: Ziehe t auf mindestens 0,90 und beobachte, wie ᾱ zusammenbricht — das Bild ist weg, nur Rauschen bleibt. ② Reverse: Generiere das Zielbild mit finalem MSE ≤ ${maxMse}, Diversität über Seeds ≥ ${minDiv} und höchstens ${maxSteps} Schritten. Zu wenig Guidance und die Form entsteht nie; zu viel und jeder Seed kollabiert zur selben gesättigten Kopie. Finde die Balance.`,
    targetLabel: "Zielbild (x0)",
    promptLabel: "Prompt (Guidance-Template)",
    targetNames: { heart: "Herz", letterA: "Buchstabe A", star: "Stern", house: "Haus" },
    seedLabel: "Seed (welches Rauschen)",
    stepsLabel: "Reverse-Schritte",
    guidanceLabel: "Guidance w",
    forwardTitle: "Forward: Das Bild im Rauschen ertränken",
    forwardHint:
      "Gleicher Seed wie die Generierung unten: Bei t = 1 ist dies exakt das reine Rauschen, von dem der Generator startet.",
    tLabel: "t (Rauschlevel)",
    statAlphaBar: "ᾱ(t)",
    statSignal: "√ᾱ Signal",
    statNoise: "√(1−ᾱ) Rauschen",
    statForwardMse: "MSE(x_t, x0)",
    cleanLabel: "x0 sauber",
    noisyLabel: (t) => `x_t bei t = ${t}`,
    reverseTitle: "Reverse: Aus reinem Rauschen generieren",
    reverseHint:
      "Jeder Schritt schätzt x̂0 = tanh(Shrinkage·x_t + w·0,55·Prompt) und verrauscht dann zum nächsten t. Gehe Schritt für Schritt, spiele ab oder generiere sofort — dann lies den MSE.",
    currentLabel: (step, steps, t) => `Schritt ${step}/${steps} · t = ${t}`,
    playBtn: "▶ Abspielen",
    pauseBtn: "⏸ Pause",
    stepBtn: "Schritt →",
    resetBtn: "Zurücksetzen",
    generateBtn: "Sofort generieren",
    statStep: "Schritt",
    statMseNow: "MSE vs. Ziel",
    statDiversity: "Diversität (6 Seeds)",
    statSaturation: "Gesättigte Pixel",
    checklistTitle: "Ziel",
    partA: "Forward: t ≥ 0,90 erreicht (Signal ertränkt)",
    partB: (maxMse, minDiv, maxSteps) =>
      `Reverse: MSE ≤ ${maxMse}, Diversität ≥ ${minDiv}, Schritte ≤ ${maxSteps}`,
    noteDefault:
      "Guidance w ist der Lautstärkeregler des Prompts. Bei w = 0 ignoriert der Denoiser den Prompt und verstärkt, was das Rauschen nahelegt — vielfältig, aber nicht dein Bild. Drehe w hoch und der Prompt gewinnt, aber Pixel sättigen bei ±1 und jeder Seed erzeugt dasselbe Bild. Echte Classifier-Free Guidance hat genau diesen Kompromiss.",
    noteForwardDone:
      "Schritt ① geschafft: Bei t ≥ 0,9 ist ᾱ nahe null, x_t also fast reines Rauschen — trotzdem kann der Reverse-Prozess genau hier starten. Die Information über das Bild steckt nicht im Rauschen, sondern im gelernten Prior des Denoisers plus deinem Prompt.",
    notePromptMismatch:
      "Dein Prompt-Template ist nicht das Zielbild, also zieht die Guidance die Generierung zu einer anderen Form. Der MSE gegen das Ziel bleibt bei jeder Einstellung hoch — das Modell generiert treu, was du verlangt hast, nicht das, wogegen du misst.",
    noteGuidanceLow:
      "Guidance ist sehr niedrig: Der Prompt steuert kaum, also entsteht die Form langsam oder gar nicht. Der MSE bleibt hoch, während die Diversität riesig ist — jeder Seed erfindet etwas anderes.",
    noteGuidanceHigh:
      "Guidance ist sehr hoch: Schau dir die gesättigten Pixel an. Das Bild wird aufs Template gezwungen, Kanten sprengen auf ±1, der MSE steigt wieder und die Diversität kollabiert — alle Seeds geben fast dasselbe Bild.",
    noteStepsLow:
      "Sehr wenige Schritte: Jeder Sprung muss viel Rauschen auf einmal entfernen, und die Schätzung des Toy-Denoisers ist dafür zu grob. Mehr Schritte = kleinere, sicherere Korrekturen — der klassische Geschwindigkeits-/Qualitäts-Kompromiss von Diffusions-Samplern.",
    noteClose: (mseV, div) =>
      `Lauf beendet: MSE ${mseV}, Diversität ${div}. Eines von beiden ist noch außerhalb des Ziels. MSE zu hoch → mehr Schritte oder etwas mehr Guidance. Diversität zu niedrig → weniger Guidance, damit der Seed noch zählen kann.`,
    win:
      "Ausbalanciert. Genug Guidance, damit die Form entsteht, genug Schritte, damit sie sauber entsteht, und noch genug Freiheit, damit sich verschiedene Seeds unterscheiden. Dieser Dreier-Kompromiss — Prompt-Treue, Rechenaufwand, Diversität — ist der Alltag von Diffusionsmodellen.",
  },
};

/** Pixel value in [-1.2, 1.2] -> colour (dark navy -> pink/white). */
function pixelColor(v: number): string {
  const u = Math.min(1, Math.max(0, (v + 1) / 2));
  return `hsl(${Math.round(255 - 225 * u)} 75% ${Math.round(16 + 58 * u)}%)`;
}

function PixelGrid({ grid, label, maxWidth = 252 }: {
  grid: number[][]; label: string; maxWidth?: number;
}) {
  return (
    <figure style={{ margin: 0 }}>
      <div
        className="pixel-grid"
        role="img"
        aria-label={label}
        style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)`, maxWidth }}
      >
        {grid.flatMap((row, y) =>
          row.map((v, x) => (
            <div
              key={`${y}-${x}`}
              className="pixel"
              title={fmt(v)}
              style={{ background: pixelColor(v) }}
            />
          )),
        )}
      </div>
      <figcaption style={{ fontWeight: 700, marginTop: 6, textAlign: "center" }}>
        {label}
      </figcaption>
    </figure>
  );
}

export default function DiffusionLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [targetId, setTargetId] = useState<TargetId>("heart");
  const [promptId, setPromptId] = useState<TargetId>("heart");
  const [seed, setSeed] = useState(7);
  const [tForward, setTForward] = useState(0.35);
  const [steps, setSteps] = useState(6);
  const [guidance, setGuidance] = useState(0.4);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [partA, setPartA] = useState(false);
  const [partB, setPartB] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);

  const target = useMemo(() => targetGrid(targetId), [targetId]);
  const template = useMemo(() => targetGrid(promptId), [promptId]);
  const noisy = useMemo(
    () => forwardGrid(target, seed, tForward),
    [target, seed, tForward],
  );
  const run = useMemo(
    () => reverseDiffusion({ template, seed, steps, guidance }),
    [template, seed, steps, guidance],
  );
  const div = useMemo(
    () => diversity(template, steps, guidance),
    [template, steps, guidance],
  );
  const finalMse = useMemo(() => mse(run.final, target), [run, target]);
  const frameIdx = Math.min(frame, steps);
  const current = run.frames[frameIdx];
  const finished = frameIdx >= steps;
  const aBar = alphaBar(tForward);

  /* changing generation settings restarts the reverse run */
  useEffect(() => {
    setFrame(0);
    setPlaying(false);
  }, [targetId, promptId, seed, steps, guidance]);

  useInterval(
    () => setFrame((f) => Math.min(steps, f + 1)),
    320,
    playing && !finished,
  );
  useEffect(() => {
    if (finished) setPlaying(false);
  }, [finished]);

  useEffect(() => {
    if (tForward >= 0.9) setPartA(true);
  }, [tForward]);

  useEffect(() => {
    if (
      finished &&
      finalMse <= GOAL.maxMse &&
      div >= GOAL.minDiversity &&
      steps <= GOAL.maxSteps
    ) {
      setPartB(true);
    }
  }, [finished, finalMse, div, steps]);

  useEffect(() => {
    if (partA && partB && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [partA, partB, won, onComplete]);

  const targetOptions: { value: TargetId; label: string }[] = TARGETS.map((tg) => ({
    value: tg.id,
    label: t.targetNames[tg.id],
  }));

  let note: string;
  if (promptId !== targetId) note = t.notePromptMismatch;
  else if (finished && !partB) note = t.noteClose(fmt(finalMse, 3), fmt(div, 3));
  else if (guidance >= 2.4) note = t.noteGuidanceHigh;
  else if (guidance <= 0.3) note = t.noteGuidanceLow;
  else if (steps <= 4) note = t.noteStepsLow;
  else if (partA && !partB) note = t.noteForwardDone;
  else note = t.noteDefault;

  return (
    <div className="lab">
      <LabIntro goal={t.goal(fmt(GOAL.maxMse, 3), fmt(GOAL.minDiversity), GOAL.maxSteps)}>
        {t.intro}
      </LabIntro>

      <div className="lab-grid">
        <div className="lab-stage">
          <h3 style={{ margin: "0 0 4px" }}>{t.forwardTitle}</h3>
          <p className="hint" style={{ marginBottom: 10 }}>{t.forwardHint}</p>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <PixelGrid grid={target} label={t.cleanLabel} />
            <PixelGrid grid={noisy} label={t.noisyLabel(fmt(tForward))} />
          </div>
          <p style={{ fontWeight: 700, margin: "12px 0 0" }}>
            x_t = √ᾱ·x0 + √(1−ᾱ)·ε = {fmt(Math.sqrt(aBar))}·x0 + {fmt(Math.sqrt(1 - aBar))}·ε
          </p>
          <Stats
            items={[
              [t.statAlphaBar, fmt(aBar, 3)],
              [t.statSignal, fmt(Math.sqrt(aBar), 3)],
              [t.statNoise, fmt(Math.sqrt(1 - aBar), 3)],
              [t.statForwardMse, fmt(mse(noisy, target), 3)],
            ]}
          />
        </div>

        <div className="lab-controls">
          <Seg<TargetId> label={t.targetLabel} value={targetId} options={targetOptions}
            onChange={setTargetId} />
          <Seg<TargetId> label={t.promptLabel} value={promptId} options={targetOptions}
            onChange={setPromptId} />
          <Slider label={t.tLabel} value={tForward} display={fmt(tForward)}
            min={0} max={1} step={0.01} onChange={setTForward} />
          <Slider label={t.seedLabel} value={seed} display={String(seed)}
            min={1} max={24} step={1} onChange={setSeed} />
          <Slider label={t.stepsLabel} value={steps} display={String(steps)}
            min={1} max={40} step={1} onChange={setSteps} />
          <Slider label={t.guidanceLabel} value={guidance} display={fmt(guidance, 1)}
            min={0} max={3} step={0.1} onChange={setGuidance} />
        </div>
      </div>

      <h3 style={{ margin: "24px 0 4px" }}>{t.reverseTitle}</h3>
      <p className="hint" style={{ marginBottom: 10 }}>{t.reverseHint}</p>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "flex-start" }}>
        <PixelGrid
          grid={current}
          label={t.currentLabel(frameIdx, steps, fmt(run.ts[frameIdx]))}
          maxWidth={300}
        />
        <PixelGrid grid={template} label={`${t.promptLabel}: ${t.targetNames[promptId]}`} />
        <div style={{ minWidth: 240, flex: 1 }}>
          <Stats
            items={[
              [t.statStep, `${frameIdx}/${steps}`],
              [t.statMseNow, fmt(mse(current, target), 3)],
              [t.statDiversity, fmt(div, 3)],
              [t.statSaturation, pct(saturation(run.final))],
            ]}
          />
          <div className="button-row">
            <button
              type="button"
              className="btn small primary"
              style={{ minHeight: 44 }}
              disabled={finished}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? t.pauseBtn : t.playBtn}
            </button>
            <button
              type="button"
              className="btn small"
              style={{ minHeight: 44 }}
              disabled={finished}
              onClick={() => setFrame((f) => Math.min(steps, f + 1))}
            >
              {t.stepBtn}
            </button>
            <button
              type="button"
              className="btn small"
              style={{ minHeight: 44 }}
              onClick={() => { setFrame(steps); setPlaying(false); }}
            >
              {t.generateBtn}
            </button>
            <button
              type="button"
              className="btn small"
              style={{ minHeight: 44 }}
              onClick={() => { setFrame(0); setPlaying(false); }}
            >
              {t.resetBtn}
            </button>
          </div>
        </div>
      </div>

      <p style={{ fontWeight: 700, margin: "20px 0 4px" }}>{t.checklistTitle}</p>
      <p style={{ margin: "2px 0" }}>{partA ? "✅" : "⬜"} {t.partA}</p>
      <p style={{ margin: "2px 0" }}>
        {partB ? "✅" : "⬜"} {t.partB(fmt(GOAL.maxMse, 3), fmt(GOAL.minDiversity), GOAL.maxSteps)}
      </p>

      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
