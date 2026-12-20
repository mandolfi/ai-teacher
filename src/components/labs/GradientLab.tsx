"use client";

import { useEffect, useRef, useState } from "react";
import { GD_K, clamp, gdGrad, gdLoss, gdStep } from "../../lib/sim";
import type { Lang } from "../../data/types";
import {
  LabIntro, Seg, Slider, Stats, fmt, useInterval, type LabProps,
} from "./shared";

const X_MAX = 3.2;
const Y_MAX = 1.7;
const CW = 640;
const CH = 340; // same px-per-unit on both axes: 100 px per unit
const LR_MIN = 0.01;
const LR_MAX = 0.35;
const LR_LIMIT = 2 / GD_K; // 0.2 — stability limit for the steep axis
const GOAL_LOSS = 0.001;
const CONVERGED_LOSS = 1e-4;
const MIN_START_DIST = 0.5;
const DEFAULT_START: [number, number] = [2.2, 0.6];
const LEVELS = [6, 4, 2.5, 1.5, 0.8, 0.4, 0.15, 0.05];

interface Strings {
  intro: string;
  goal: string;
  lr: string;
  stability: string;
  unstable: string;
  stable: string;
  speed: string;
  play: string;
  pause: string;
  step: string;
  reset: string;
  placeHint: string;
  statStep: string;
  statLoss: string;
  statGrad: string;
  statStatus: string;
  statusReady: string;
  statusConverging: string;
  statusZigzag: string;
  statusOscillating: string;
  statusDiverged: string;
  statusConverged: string;
  legendGrad: string;
  legendStep: string;
  legendMin: string;
  legendStart: string;
  canvasLabel: string;
  noteReady: string;
  noteConverging: string;
  noteZigzag: string;
  noteOscillating: string;
  noteDiverged: string;
  noteConverged: string;
  noteTooClose: string;
  why: string;
  win: string;
}

const TEXT: Record<Lang, Strings> = {
  en: {
    intro:
      "Gradient descent on the loss f(x, y) = ½(x² + 10y²): a long, narrow valley. The ellipses are contour lines of equal loss; the orange arrow is the gradient ∇f (pointing uphill, towards steepest increase), the purple arrow is the actual step −lr·∇f. Click or drag on the plot to place the starting point, set the learning rate, and run. Watch how the ball zigzags across the valley while creeping along it — and what happens when the learning rate crosses the stability limit.",
    goal: "Starting at least 0.5 away from the minimum, reach a loss below 0.001.",
    lr: "Learning rate",
    stability: "Stability limit: lr < 0.20 (= 2/K, K = 10)",
    unstable: "⚠ At/above the limit: y will oscillate forever or diverge",
    stable: "Below the limit: stable, but maybe slow or zigzaggy",
    speed: "Speed (steps per tick)",
    play: "▶ Run",
    pause: "⏸ Pause",
    step: "Single step",
    reset: "↺ Back to start",
    placeHint: "Click / drag on the plot to move the start (arrow keys work too when the plot is focused). Reset returns to the same start, so you can rerun with a different learning rate and compare.",
    statStep: "Step",
    statLoss: "Loss f(x, y)",
    statGrad: "|∇f|",
    statStatus: "State",
    statusReady: "Ready",
    statusConverging: "Converging",
    statusZigzag: "Converging (zigzag)",
    statusOscillating: "Oscillating",
    statusDiverged: "Diverged!",
    statusConverged: "Converged ✓",
    legendGrad: "Gradient ∇f (uphill)",
    legendStep: "Step −lr·∇f (next point)",
    legendMin: "Minimum (0, 0)",
    legendStart: "Start",
    canvasLabel: "Contour plot of the quadratic valley with the gradient descent trajectory. Click or drag to place the starting point.",
    noteReady:
      "Each step multiplies y by (1 − 10·lr) and x by (1 − lr). Predict before you run: with lr = 0.12, y flips sign and shrinks to 20% each step, while x only shrinks to 88%. Then try lr = 0.25 and lr = 0.02 and compare the trajectories.",
    noteConverging:
      "The loss is shrinking every step. Notice the geometry: the step mostly cancels the steep y-component, so progress along the flat valley floor (the x direction) is much slower than the drop across it.",
    noteZigzag:
      "Zigzag: y flips sign every step because lr > 0.1 makes (1 − 10·lr) negative — each step overshoots the valley floor and lands on the opposite wall, a bit lower each time. This bouncing across a narrow valley is exactly what slows down training on ill-conditioned problems.",
    noteOscillating:
      "Oscillating with barely any decay: lr is close to 0.2, so (1 − 10·lr) ≈ −1 and y flips sign at almost the same height every step. The ball bounces wall to wall instead of descending. Lower lr clearly below 0.2 — but not too far, or x crawls.",
    noteDiverged:
      "Diverged! With lr > 0.2, |1 − 10·lr| > 1, so every step amplifies y instead of shrinking it: the ball is thrown higher up the opposite wall each time and the loss explodes. This is why a too-large learning rate makes real training blow up. Lower lr below 0.2 and reset to the same start to see the difference.",
    noteConverged:
      "Converged: loss below 0.0001, gradient almost zero. Try to get here in fewer steps — there is a sweet spot around lr ≈ 0.1–0.18 for this valley. Momentum and adaptive methods (Adam) exist largely to escape this zigzag-versus-divergence trade-off.",
    noteTooClose:
      "You reached a tiny loss, but the start was closer than 0.5 to the minimum, so it does not count for the objective. Place the start farther away and run again.",
    why: "Why does the steep direction set the limit? Along y the curvature is K = 10 times larger than along x, so the gradient there is 10y and stability needs lr < 2/K = 0.2. But that same lr shrinks x by only (1 − lr) per step, so with a safe small lr the descent along the valley is slow. One single learning rate must serve two very different curvatures — the core difficulty that momentum, Adam and normalisation try to fix.",
    win: "Objective reached: loss below 0.001 from a non-trivial start. Now break it on purpose — push lr past 0.2, watch it diverge, then fix it.",
  },
  it: {
    intro:
      "Discesa del gradiente sulla loss f(x, y) = ½(x² + 10y²): una valle lunga e stretta. Le ellissi sono curve di livello a loss costante; la freccia arancione è il gradiente ∇f (punta in salita, verso la crescita più ripida), quella viola è il passo vero −lr·∇f. Clicca o trascina sul grafico per posizionare il punto di partenza, imposta il learning rate e avvia. Osserva come la pallina zigzaga da una parete all'altra mentre avanza lentamente lungo la valle — e cosa succede quando il learning rate supera il limite di stabilità.",
    goal: "Partendo ad almeno 0,5 dal minimo, raggiungi una loss sotto 0,001.",
    lr: "Learning rate",
    stability: "Limite di stabilità: lr < 0,20 (= 2/K, K = 10)",
    unstable: "⚠ Al limite o sopra: y oscillerà per sempre o divergerà",
    stable: "Sotto il limite: stabile, ma forse lento o a zigzag",
    speed: "Velocità (passi per tick)",
    play: "▶ Avvia",
    pause: "⏸ Pausa",
    step: "Passo singolo",
    reset: "↺ Torna alla partenza",
    placeHint: "Clicca / trascina sul grafico per spostare la partenza (con il grafico a fuoco funzionano anche le frecce della tastiera). Il reset torna alla stessa partenza, così puoi riprovare con un learning rate diverso e confrontare.",
    statStep: "Passo",
    statLoss: "Loss f(x, y)",
    statGrad: "|∇f|",
    statStatus: "Stato",
    statusReady: "Pronto",
    statusConverging: "Convergente",
    statusZigzag: "Convergente (zigzag)",
    statusOscillating: "Oscillante",
    statusDiverged: "Divergente!",
    statusConverged: "Convergito ✓",
    legendGrad: "Gradiente ∇f (in salita)",
    legendStep: "Passo −lr·∇f (prossimo punto)",
    legendMin: "Minimo (0, 0)",
    legendStart: "Partenza",
    canvasLabel: "Grafico a curve di livello della valle quadratica con la traiettoria della discesa del gradiente. Clicca o trascina per posizionare il punto di partenza.",
    noteReady:
      "Ogni passo moltiplica y per (1 − 10·lr) e x per (1 − lr). Fai una previsione prima di avviare: con lr = 0,12, y cambia segno e si riduce al 20% a ogni passo, mentre x si riduce solo all'88%. Poi prova lr = 0,25 e lr = 0,02 e confronta le traiettorie.",
    noteConverging:
      "La loss diminuisce a ogni passo. Nota la geometria: il passo cancella soprattutto la componente ripida y, quindi l'avanzamento lungo il fondo piatto della valle (direzione x) è molto più lento della discesa trasversale.",
    noteZigzag:
      "Zigzag: y cambia segno a ogni passo perché lr > 0,1 rende (1 − 10·lr) negativo — ogni passo supera il fondo della valle e atterra sulla parete opposta, un po' più in basso ogni volta. Questo rimbalzo in una valle stretta è esattamente ciò che rallenta il training sui problemi mal condizionati.",
    noteOscillating:
      "Oscillazione quasi senza smorzamento: lr è vicino a 0,2, quindi (1 − 10·lr) ≈ −1 e y cambia segno quasi alla stessa altezza a ogni passo. La pallina rimbalza da parete a parete invece di scendere. Abbassa lr nettamente sotto 0,2 — ma non troppo, altrimenti x arranca.",
    noteDiverged:
      "Divergenza! Con lr > 0,2, |1 − 10·lr| > 1, quindi ogni passo amplifica y invece di ridurlo: la pallina viene lanciata sempre più in alto sulla parete opposta e la loss esplode. È per questo che un learning rate troppo grande fa esplodere il training vero. Abbassa lr sotto 0,2 e resetta alla stessa partenza per vedere la differenza.",
    noteConverged:
      "Convergito: loss sotto 0,0001, gradiente quasi zero. Prova ad arrivarci in meno passi: per questa valle c'è un punto dolce attorno a lr ≈ 0,1–0,18. Momentum e metodi adattivi (Adam) esistono in gran parte per sfuggire a questo compromesso tra zigzag e divergenza.",
    noteTooClose:
      "Hai raggiunto una loss minuscola, ma la partenza era a meno di 0,5 dal minimo, quindi non conta per l'obiettivo. Posiziona la partenza più lontano e riprova.",
    why: "Perché la direzione ripida impone il limite? Lungo y la curvatura è K = 10 volte quella lungo x, quindi il gradiente lì vale 10y e la stabilità richiede lr < 2/K = 0,2. Ma lo stesso lr riduce x solo di un fattore (1 − lr) a passo, così con un lr piccolo e sicuro la discesa lungo la valle è lenta. Un unico learning rate deve servire due curvature molto diverse: è la difficoltà centrale che momentum, Adam e normalizzazione cercano di risolvere.",
    win: "Obiettivo raggiunto: loss sotto 0,001 da una partenza non banale. Ora rompilo apposta: spingi lr oltre 0,2, guarda la divergenza, poi correggilo.",
  },
  de: {
    intro:
      "Gradientenabstieg auf der Loss f(x, y) = ½(x² + 10y²): ein langes, schmales Tal. Die Ellipsen sind Höhenlinien gleicher Loss; der orange Pfeil ist der Gradient ∇f (zeigt bergauf, in Richtung des steilsten Anstiegs), der violette ist der tatsächliche Schritt −lr·∇f. Klicke oder ziehe im Diagramm, um den Startpunkt zu setzen, stelle die Lernrate ein und starte. Beobachte, wie der Ball im Zickzack zwischen den Talwänden springt, während er langsam entlang des Tals kriecht — und was passiert, wenn die Lernrate die Stabilitätsgrenze überschreitet.",
    goal: "Starte mindestens 0,5 vom Minimum entfernt und erreiche eine Loss unter 0,001.",
    lr: "Lernrate",
    stability: "Stabilitätsgrenze: lr < 0,20 (= 2/K, K = 10)",
    unstable: "⚠ An/über der Grenze: y oszilliert endlos oder divergiert",
    stable: "Unter der Grenze: stabil, aber vielleicht langsam oder im Zickzack",
    speed: "Geschwindigkeit (Schritte pro Tick)",
    play: "▶ Start",
    pause: "⏸ Pause",
    step: "Einzelschritt",
    reset: "↺ Zurück zum Start",
    placeHint: "Klicke / ziehe im Diagramm, um den Start zu verschieben (bei fokussiertem Diagramm gehen auch die Pfeiltasten). Zurücksetzen kehrt zum selben Start zurück, sodass du mit anderer Lernrate erneut laufen und vergleichen kannst.",
    statStep: "Schritt",
    statLoss: "Loss f(x, y)",
    statGrad: "|∇f|",
    statStatus: "Zustand",
    statusReady: "Bereit",
    statusConverging: "Konvergiert",
    statusZigzag: "Konvergiert (Zickzack)",
    statusOscillating: "Oszilliert",
    statusDiverged: "Divergiert!",
    statusConverged: "Konvergiert ✓",
    legendGrad: "Gradient ∇f (bergauf)",
    legendStep: "Schritt −lr·∇f (nächster Punkt)",
    legendMin: "Minimum (0, 0)",
    legendStart: "Start",
    canvasLabel: "Höhenlinien-Diagramm des quadratischen Tals mit der Trajektorie des Gradientenabstiegs. Klicke oder ziehe, um den Startpunkt zu setzen.",
    noteReady:
      "Jeder Schritt multipliziert y mit (1 − 10·lr) und x mit (1 − lr). Sage vorher voraus: Bei lr = 0,12 wechselt y das Vorzeichen und schrumpft pro Schritt auf 20 %, während x nur auf 88 % schrumpft. Probiere dann lr = 0,25 und lr = 0,02 und vergleiche die Trajektorien.",
    noteConverging:
      "Die Loss schrumpft mit jedem Schritt. Beachte die Geometrie: Der Schritt löscht vor allem die steile y-Komponente aus, sodass der Fortschritt entlang des flachen Talbodens (x-Richtung) viel langsamer ist als der Abstieg quer dazu.",
    noteZigzag:
      "Zickzack: y wechselt jeden Schritt das Vorzeichen, weil lr > 0,1 den Faktor (1 − 10·lr) negativ macht — jeder Schritt schießt über den Talboden hinaus und landet an der gegenüberliegenden Wand, jedes Mal etwas tiefer. Dieses Springen in einem schmalen Tal ist genau das, was Training bei schlecht konditionierten Problemen ausbremst.",
    noteOscillating:
      "Oszillation fast ohne Dämpfung: lr liegt nahe bei 0,2, also ist (1 − 10·lr) ≈ −1 und y wechselt fast auf gleicher Höhe das Vorzeichen. Der Ball springt von Wand zu Wand, statt abzusteigen. Senke lr deutlich unter 0,2 — aber nicht zu weit, sonst kriecht x.",
    noteDiverged:
      "Divergiert! Bei lr > 0,2 ist |1 − 10·lr| > 1, also verstärkt jeder Schritt y, statt es zu schrumpfen: Der Ball wird jedes Mal höher an die gegenüberliegende Wand geworfen und die Loss explodiert. Darum lässt eine zu große Lernrate echtes Training explodieren. Senke lr unter 0,2 und setze auf denselben Start zurück, um den Unterschied zu sehen.",
    noteConverged:
      "Konvergiert: Loss unter 0,0001, Gradient fast null. Versuche, mit weniger Schritten hierher zu kommen — für dieses Tal gibt es einen Sweet Spot um lr ≈ 0,1–0,18. Momentum und adaptive Verfahren (Adam) existieren weitgehend, um diesem Kompromiss zwischen Zickzack und Divergenz zu entkommen.",
    noteTooClose:
      "Du hast eine winzige Loss erreicht, aber der Start war näher als 0,5 am Minimum, zählt also nicht für das Ziel. Setze den Start weiter weg und laufe erneut.",
    why: "Warum setzt die steile Richtung die Grenze? Entlang y ist die Krümmung K = 10-mal größer als entlang x, der Gradient dort ist also 10y, und Stabilität braucht lr < 2/K = 0,2. Dieselbe Lernrate schrumpft x aber nur um den Faktor (1 − lr) pro Schritt, sodass der Abstieg entlang des Tals bei sicherer kleiner Lernrate langsam ist. Eine einzige Lernrate muss zwei sehr verschiedene Krümmungen bedienen — die Kernschwierigkeit, die Momentum, Adam und Normalisierung zu lösen versuchen.",
    win: "Ziel erreicht: Loss unter 0,001 von einem nicht-trivialen Start. Jetzt brich es absichtlich — schieb lr über 0,2, sieh der Divergenz zu, und korrigiere es dann.",
  },
};

const px = (x: number) => ((x + X_MAX) / (2 * X_MAX)) * CW;
const py = (y: number) => ((Y_MAX - y) / (2 * Y_MAX)) * CH;

function drawArrow(
  ctx: CanvasRenderingContext2D,
  from: [number, number],
  to: [number, number],
  color: string,
) {
  const [x1, y1] = [px(from[0]), py(from[1])];
  const [x2, y2] = [px(to[0]), py(to[1])];
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = 11;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45));
  ctx.lineTo(x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
}

export default function GradientLab({ lang, onComplete }: LabProps) {
  const t = TEXT[lang];

  const [start, setStart] = useState<[number, number]>(DEFAULT_START);
  const [pos, setPos] = useState<[number, number]>(DEFAULT_START);
  const [trail, setTrail] = useState<[number, number][]>([DEFAULT_START]);
  const [step, setStep] = useState(0);
  const [lr, setLr] = useState(0.12);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [diverged, setDiverged] = useState(false);
  const [won, setWon] = useState(false);
  const [tooClose, setTooClose] = useState(false);

  const completedRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);

  const loss = gdLoss(pos[0], pos[1]);
  const [gx, gy] = gdGrad(pos[0], pos[1]);
  const gradNorm = Math.hypot(gx, gy);
  const converged = step > 0 && loss < CONVERGED_LOSS && !diverged;
  const finished = diverged || converged;

  // sign flips of y over the recent trail -> zigzag / oscillation detection
  const tail = trail.slice(-14).filter((p) => Math.abs(p[1]) > 1e-4);
  let flips = 0;
  for (let i = 1; i < tail.length; i++) {
    if (Math.sign(tail[i][1]) !== Math.sign(tail[i - 1][1])) flips++;
  }
  const ampRatio =
    tail.length >= 7
      ? Math.abs(tail[tail.length - 1][1]) / (Math.abs(tail[tail.length - 7][1]) || 1)
      : 0;
  const oscillating = !finished && step >= 6 && flips >= 4 && ampRatio > 0.75;
  const zigzag = !finished && !oscillating && flips >= 2;

  const status = diverged
    ? t.statusDiverged
    : converged
      ? t.statusConverged
      : step === 0
        ? t.statusReady
        : oscillating
          ? t.statusOscillating
          : zigzag
            ? t.statusZigzag
            : t.statusConverging;

  const note = diverged
    ? t.noteDiverged
    : tooClose
      ? t.noteTooClose
      : converged
        ? t.noteConverged
        : step === 0
          ? t.noteReady
          : oscillating
            ? t.noteOscillating
            : zigzag
              ? t.noteZigzag
              : t.noteConverging;

  const resetTo = (p: [number, number]) => {
    setStart(p);
    setPos(p);
    setTrail([p]);
    setStep(0);
    setPlaying(false);
    setDiverged(false);
    setTooClose(false);
  };

  const doSteps = (n: number) => {
    if (finished) return;
    let cur: [number, number] = pos;
    const nextTrail = [...trail];
    let s = step;
    let div = false;
    for (let i = 0; i < n; i++) {
      cur = gdStep(cur[0], cur[1], lr);
      s++;
      nextTrail.push(cur);
      const l = gdLoss(cur[0], cur[1]);
      if (l < GOAL_LOSS) {
        if (Math.hypot(start[0], start[1]) > MIN_START_DIST) {
          if (!completedRef.current) {
            completedRef.current = true;
            setWon(true);
            onComplete?.();
          }
        } else {
          setTooClose(true);
        }
      }
      if (Math.abs(cur[1]) > Y_MAX || l > 25) {
        div = true;
        break;
      }
      if (l < CONVERGED_LOSS) break;
    }
    setPos(cur);
    setTrail(nextTrail);
    setStep(s);
    if (div) {
      setDiverged(true);
      setPlaying(false);
    } else if (gdLoss(cur[0], cur[1]) < CONVERGED_LOSS) {
      setPlaying(false);
    }
  };

  useInterval(() => doSteps(speed), 80, playing);

  /* ---- canvas rendering ---- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CW, CH);
    ctx.fillStyle = "#f7f8ff";
    ctx.fillRect(0, 0, CW, CH);

    // filled contour bands, largest first
    LEVELS.forEach((c, i) => {
      const rx = Math.sqrt(2 * c);
      const ry = Math.sqrt((2 * c) / GD_K);
      ctx.beginPath();
      ctx.ellipse(px(0), py(0), (rx / (2 * X_MAX)) * CW, (ry / (2 * Y_MAX)) * CH, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? "rgba(108,92,231,0.10)" : "rgba(108,92,231,0.20)";
      ctx.fill();
      ctx.strokeStyle = "rgba(108,92,231,0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (c === 2.5 || c === 0.8 || c === 0.15) {
        ctx.fillStyle = "#5b5f7a";
        ctx.font = "600 11px system-ui, sans-serif";
        ctx.fillText(`f=${c}`, px(rx) - 34, py(0) - 5);
      }
    });

    // axes + ticks
    ctx.strokeStyle = "rgba(28,30,51,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, py(0)); ctx.lineTo(CW, py(0));
    ctx.moveTo(px(0), 0); ctx.lineTo(px(0), CH);
    ctx.stroke();
    ctx.fillStyle = "#5b5f7a";
    ctx.font = "600 11px system-ui, sans-serif";
    for (let x = -3; x <= 3; x++) {
      if (x !== 0) ctx.fillText(String(x), px(x) - 3, py(0) + 15);
    }
    for (const y of [-1.5, -1, -0.5, 0.5, 1, 1.5]) {
      ctx.fillText(String(y), px(0) + 5, py(y) + 4);
    }
    ctx.fillText("x", CW - 14, py(0) - 6);
    ctx.fillText("y", px(0) + 6, 14);

    // minimum marker
    ctx.strokeStyle = "#00b894";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px(0) - 7, py(0) - 7); ctx.lineTo(px(0) + 7, py(0) + 7);
    ctx.moveTo(px(0) + 7, py(0) - 7); ctx.lineTo(px(0) - 7, py(0) + 7);
    ctx.stroke();

    // start marker
    ctx.strokeStyle = "#1c1e33";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px(start[0]), py(start[1]), 7, 0, Math.PI * 2);
    ctx.stroke();

    // trajectory
    if (trail.length > 1) {
      ctx.strokeStyle = "rgba(108,92,231,0.85)";
      ctx.lineWidth = 2.2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      trail.forEach((p, i) => {
        const cx = px(clamp(p[0], -X_MAX - 0.4, X_MAX + 0.4));
        const cy = py(clamp(p[1], -Y_MAX - 0.4, Y_MAX + 0.4));
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
      ctx.fillStyle = "rgba(108,92,231,0.55)";
      for (const p of trail) {
        ctx.beginPath();
        ctx.arc(px(clamp(p[0], -X_MAX, X_MAX)), py(clamp(p[1], -Y_MAX, Y_MAX)), 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const ball: [number, number] = [
      clamp(pos[0], -X_MAX, X_MAX),
      clamp(pos[1], -Y_MAX, Y_MAX),
    ];

    if (!finished) {
      // gradient arrow (uphill), length grows with |grad| but capped
      if (gradNorm > 0.02) {
        const len = clamp(0.3 + 0.16 * gradNorm, 0.3, 0.95);
        drawArrow(ctx, ball, [ball[0] + (gx / gradNorm) * len, ball[1] + (gy / gradNorm) * len], "#e17055");
      }
      // step arrow to the actual next point
      const next = gdStep(pos[0], pos[1], lr);
      const nextClamped: [number, number] = [
        clamp(next[0], -X_MAX, X_MAX),
        clamp(next[1], -Y_MAX, Y_MAX),
      ];
      if (Math.hypot(nextClamped[0] - ball[0], nextClamped[1] - ball[1]) > 0.03) {
        drawArrow(ctx, ball, nextClamped, "#6c5ce7");
      }
    }

    // ball
    ctx.fillStyle = diverged ? "#e74c3c" : "#fdcb6e";
    ctx.strokeStyle = "#1c1e33";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px(ball[0]), py(ball[1]), 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }, [pos, trail, start, lr, diverged, finished, gx, gy, gradNorm]);

  /* ---- placing the start by pointer / keyboard ---- */
  const placeFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - rect.left) / rect.width;
    const fy = (e.clientY - rect.top) / rect.height;
    const x = clamp(Math.round((fx * 2 * X_MAX - X_MAX) * 100) / 100, -3.1, 3.1);
    const y = clamp(Math.round((Y_MAX - fy * 2 * Y_MAX) * 100) / 100, -1.6, 1.6);
    resetTo([x, y]);
  };

  const limitPct = ((LR_LIMIT - LR_MIN) / (LR_MAX - LR_MIN)) * 100;
  const lrPct = ((lr - LR_MIN) / (LR_MAX - LR_MIN)) * 100;

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>

      <div className="lab-grid">
        <div className="lab-stage">
          <canvas
            ref={canvasRef}
            className="canvas-box"
            width={CW}
            height={CH}
            tabIndex={0}
            role="img"
            aria-label={t.canvasLabel}
            style={{ cursor: "crosshair" }}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              placeFromEvent(e);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current) placeFromEvent(e);
            }}
            onPointerUp={() => { draggingRef.current = false; }}
            onPointerCancel={() => { draggingRef.current = false; }}
            onKeyDown={(e) => {
              const d = e.shiftKey ? 0.02 : 0.1;
              const moves: Record<string, [number, number]> = {
                ArrowLeft: [-d, 0], ArrowRight: [d, 0],
                ArrowUp: [0, d], ArrowDown: [0, -d],
              };
              const m = moves[e.key];
              if (m) {
                e.preventDefault();
                resetTo([
                  clamp(Math.round((start[0] + m[0]) * 100) / 100, -3.1, 3.1),
                  clamp(Math.round((start[1] + m[1]) * 100) / 100, -1.6, 1.6),
                ]);
              }
            }}
          />
          <div className="button-row" aria-hidden="true" style={{ marginTop: 8 }}>
            <span><span style={{ color: "#e17055", fontWeight: 800 }}>→</span> {t.legendGrad}</span>
            <span><span style={{ color: "#6c5ce7", fontWeight: 800 }}>→</span> {t.legendStep}</span>
            <span><span style={{ color: "#00b894", fontWeight: 800 }}>✕</span> {t.legendMin}</span>
            <span><span style={{ fontWeight: 800 }}>○</span> {t.legendStart}</span>
          </div>

          <Stats
            items={[
              [t.statStep, String(step)],
              ["x", fmt(pos[0], 3)],
              ["y", fmt(pos[1], 3)],
              [t.statLoss, fmt(loss, 4)],
              [t.statGrad, fmt(gradNorm, 3)],
              [t.statStatus, status],
            ]}
          />

          {won && <p className="lab-win">🏆 {t.win}</p>}
          <p className="lab-note">{note}</p>
          <p className="lab-note">{t.why}</p>
        </div>

        <div className="lab-controls">
          <Slider
            label={t.lr}
            value={lr}
            display={lr.toFixed(3)}
            min={LR_MIN} max={LR_MAX} step={0.005}
            onChange={setLr}
          />
          <div>
            <div
              aria-hidden="true"
              style={{
                position: "relative", height: 12, borderRadius: 999,
                background: `linear-gradient(90deg, #00b894 0%, #fdcb6e ${limitPct}%, #e74c3c ${limitPct}%, #e74c3c 100%)`,
              }}
            >
              <div
                style={{
                  position: "absolute", top: -3, width: 4, height: 18, borderRadius: 2,
                  background: "#1c1e33", left: `calc(${limitPct}% - 2px)`,
                }}
              />
              <div
                style={{
                  position: "absolute", top: -4, width: 12, height: 12, borderRadius: "50%",
                  background: "#fff", border: "3px solid #1c1e33",
                  left: `calc(${lrPct}% - 6px)`,
                }}
              />
            </div>
            <p className="hint" style={{ marginTop: 6 }}>
              {t.stability}
              <br />
              <strong style={{ color: lr >= LR_LIMIT ? "#c0392b" : "#00856a" }}>
                {lr >= LR_LIMIT ? t.unstable : t.stable}
              </strong>
            </p>
          </div>

          <Seg<number>
            label={t.speed}
            value={speed}
            options={[
              { value: 1, label: "1" },
              { value: 3, label: "3" },
              { value: 8, label: "8" },
            ]}
            onChange={setSpeed}
          />

          <div className="button-row">
            <button
              type="button"
              className="btn primary small"
              disabled={finished}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? t.pause : t.play}
            </button>
            <button
              type="button"
              className="btn small"
              disabled={finished}
              onClick={() => { setPlaying(false); doSteps(1); }}
            >
              {t.step}
            </button>
            <button type="button" className="btn small" onClick={() => resetTo(start)}>
              {t.reset}
            </button>
          </div>

          <p className="hint">{t.placeHint}</p>
        </div>
      </div>
    </div>
  );
}
