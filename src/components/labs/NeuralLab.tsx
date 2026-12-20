"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MLP, clamp, makeDataset, type Activation, type Point } from "../../lib/sim";
import type { Lang } from "../../data/types";
import {
  LabIntro, Seg, Slider, Stats, Toggle, fmt, pct, useInterval, type LabProps,
} from "./shared";

type DatasetKind = "xor" | "circles" | "spiral";

interface Snapshot { epoch: number; loss: number; trainAcc: number; valAcc: number }
interface HistPoint { epoch: number; loss: number; valAcc: number }

const MAX_EPOCHS = 3000;
const GRID = 56;                 // decision-boundary cells per side
const DOMAIN = 1.15;             // data space is [-DOMAIN, DOMAIN]^2
const CANVAS = 640;
const TRAIN_N = 140;
const VAL_N = 120;
const TARGET = 0.9;

const CLASS_COLORS: [number, number, number][] = [
  [9, 132, 227],   // class 0: blue squares
  [232, 67, 147],  // class 1: pink circles
];

interface Strings {
  intro: string;
  goal: string;
  dataset: string;
  xor: string;
  circles: string;
  spiral: string;
  layers: string;
  neurons1: string;
  neurons2: string;
  activation: string;
  lr: string;
  noise: string;
  play: string;
  pause: string;
  step10: string;
  resetWeights: string;
  resetData: string;
  epoch: string;
  loss: string;
  trainAcc: string;
  valAcc: string;
  classA: string;
  classB: string;
  chartTitle: string;
  chartLoss: string;
  chartVal: string;
  chartTarget: string;
  chartNote: string;
  canvasLabel: string;
  noteDefault: string;
  noteNoise: string;
  noteOverfit: (gap: number) => string;
  noteUnstable: string;
  noteStuck: string;
  noteMaxEpochs: string;
  win: (val: number) => string;
}

const TEXT: Record<Lang, Strings> = {
  en: {
    intro:
      "This network really trains in your browser (full-batch gradient descent with backpropagation). The coloured background is its predicted probability for every point in the plane; the dots are the 140 training examples. Press play and watch the decision boundary bend around them. Then change one thing at a time — capacity (layers/neurons), learning rate, activation — and see what breaks. Accuracy is also measured on 120 validation points the network never trains on: that is the honest score.",
    goal: "Reach at least 90% accuracy on the validation set (any dataset).",
    dataset: "Dataset",
    xor: "XOR",
    circles: "Circles",
    spiral: "Spiral",
    layers: "Hidden layers",
    neurons1: "Neurons, layer 1",
    neurons2: "Neurons, layer 2",
    activation: "Activation",
    lr: "Learning rate",
    noise: "Label noise 20% (training set only)",
    play: "▶ Train",
    pause: "⏸ Pause",
    step10: "+10 epochs",
    resetWeights: "↺ New weights",
    resetData: "↺ New data",
    epoch: "Epoch",
    loss: "Loss (BCE)",
    trainAcc: "Train accuracy",
    valAcc: "Validation accuracy",
    classA: "Class A (squares)",
    classB: "Class B (circles)",
    chartTitle: "Training curves",
    chartLoss: "Loss",
    chartVal: "Validation accuracy",
    chartTarget: "90% target",
    chartNote: "Loss is scaled to its own maximum so both curves fit; validation accuracy uses the full 0–100% scale.",
    canvasLabel: "Decision boundary of the network with training points on top",
    noteDefault:
      "Try this: XOR needs the boundary to bend — a single straight line cannot separate it. The spiral is the hardest: it usually wants 2 hidden layers and many epochs. Changing the architecture, activation, dataset or noise restarts training from fresh weights; the learning rate can be changed live, mid-training.",
    noteNoise:
      "20% of the training labels are now flipped at random, but validation stays clean. Give the network plenty of capacity and epochs: it will start memorising the wrong labels, so train accuracy keeps climbing while validation accuracy stalls or falls. That gap is overfitting — it shows up most clearly on XOR with 2 layers of 12 neurons.",
    noteOverfit: (gap) =>
      `Overfitting: train accuracy is ${gap} points above validation accuracy. The network is memorising quirks of the training set (especially flipped labels) instead of the real pattern. Fewer neurons, fewer epochs or clean labels would generalise better.`,
    noteUnstable:
      "The loss is rising or bouncing instead of falling: the learning rate is too large, so each update overshoots and the weights oscillate or blow up. Drag the learning rate down (try 0.1–1) and watch the boundary settle.",
    noteStuck:
      "Progress has stalled well below the target. Possible causes: too little capacity for this shape (add neurons or a second layer), a learning rate that is too small, or sigmoid saturation — with sigmoid, gradients shrink towards zero and learning crawls. Change one thing and retrain.",
    noteMaxEpochs:
      "Training stopped at 3000 epochs. Reset the weights or change the setup and try a different combination — capacity and learning rate matter more than raw epochs.",
    win: (val) =>
      `Objective reached: ${val}% validation accuracy on points the network never saw during training. Keep experimenting — try the spiral, or turn on label noise and watch overfitting appear.`,
  },
  it: {
    intro:
      "Questa rete si allena davvero nel tuo browser (discesa del gradiente full-batch con backpropagation). Lo sfondo colorato è la probabilità predetta per ogni punto del piano; i punti sono i 140 esempi di training. Premi play e guarda il confine di decisione piegarsi attorno a loro. Poi cambia una cosa alla volta — capacità (strati/neuroni), learning rate, attivazione — e osserva cosa si rompe. L'accuratezza è misurata anche su 120 punti di validation su cui la rete non si allena mai: è quello il punteggio onesto.",
    goal: "Raggiungi almeno il 90% di accuratezza sul validation set (qualsiasi dataset).",
    dataset: "Dataset",
    xor: "XOR",
    circles: "Cerchi",
    spiral: "Spirale",
    layers: "Strati nascosti",
    neurons1: "Neuroni, strato 1",
    neurons2: "Neuroni, strato 2",
    activation: "Attivazione",
    lr: "Learning rate",
    noise: "Rumore sulle label 20% (solo training)",
    play: "▶ Allena",
    pause: "⏸ Pausa",
    step10: "+10 epoche",
    resetWeights: "↺ Nuovi pesi",
    resetData: "↺ Nuovi dati",
    epoch: "Epoca",
    loss: "Loss (BCE)",
    trainAcc: "Accuratezza train",
    valAcc: "Accuratezza validation",
    classA: "Classe A (quadrati)",
    classB: "Classe B (cerchi)",
    chartTitle: "Curve di training",
    chartLoss: "Loss",
    chartVal: "Accuratezza validation",
    chartTarget: "Obiettivo 90%",
    chartNote: "La loss è scalata sul proprio massimo per far stare entrambe le curve; l'accuratezza di validation usa la scala completa 0–100%.",
    canvasLabel: "Confine di decisione della rete con i punti di training sovrapposti",
    noteDefault:
      "Prova così: lo XOR richiede un confine che si piega — una sola retta non può separarlo. La spirale è la più difficile: di solito vuole 2 strati nascosti e molte epoche. Cambiare architettura, attivazione, dataset o rumore riavvia il training da pesi nuovi; il learning rate invece si può cambiare dal vivo, a training in corso.",
    noteNoise:
      "Ora il 20% delle label di training è ribaltato a caso, ma la validation resta pulita. Dai alla rete molta capacità e molte epoche: inizierà a memorizzare le label sbagliate, così l'accuratezza train continua a salire mentre quella di validation si ferma o scende. Quel divario è l'overfitting: si vede più chiaramente sullo XOR con 2 strati da 12 neuroni.",
    noteOverfit: (gap) =>
      `Overfitting: l'accuratezza train è ${gap} punti sopra quella di validation. La rete sta memorizzando le particolarità del training set (soprattutto le label ribaltate) invece del pattern vero. Meno neuroni, meno epoche o label pulite generalizzerebbero meglio.`,
    noteUnstable:
      "La loss sale o rimbalza invece di scendere: il learning rate è troppo grande, ogni aggiornamento va oltre il bersaglio e i pesi oscillano o esplodono. Abbassa il learning rate (prova 0,1–1) e guarda il confine stabilizzarsi.",
    noteStuck:
      "I progressi si sono fermati ben sotto l'obiettivo. Cause possibili: capacità insufficiente per questa forma (aggiungi neuroni o un secondo strato), learning rate troppo piccolo, oppure saturazione della sigmoide — con la sigmoide i gradienti si riducono quasi a zero e l'apprendimento arranca. Cambia una cosa e riallena.",
    noteMaxEpochs:
      "Training fermato a 3000 epoche. Resetta i pesi o cambia configurazione e prova una combinazione diversa: capacità e learning rate contano più delle epoche grezze.",
    win: (val) =>
      `Obiettivo raggiunto: ${val}% di accuratezza di validation su punti che la rete non ha mai visto durante il training. Continua a sperimentare: prova la spirale, oppure attiva il rumore sulle label e guarda l'overfitting comparire.`,
  },
  de: {
    intro:
      "Dieses Netz trainiert wirklich in deinem Browser (Full-Batch-Gradientenabstieg mit Backpropagation). Der farbige Hintergrund ist die vorhergesagte Wahrscheinlichkeit für jeden Punkt der Ebene; die Punkte sind die 140 Trainingsbeispiele. Drücke auf Play und beobachte, wie sich die Entscheidungsgrenze um sie biegt. Ändere dann jeweils eine Sache — Kapazität (Schichten/Neuronen), Lernrate, Aktivierung — und sieh, was kaputtgeht. Die Genauigkeit wird auch auf 120 Validierungspunkten gemessen, mit denen das Netz nie trainiert: Das ist der ehrliche Wert.",
    goal: "Erreiche mindestens 90 % Genauigkeit auf dem Validierungsset (beliebiges Dataset).",
    dataset: "Dataset",
    xor: "XOR",
    circles: "Kreise",
    spiral: "Spirale",
    layers: "Versteckte Schichten",
    neurons1: "Neuronen, Schicht 1",
    neurons2: "Neuronen, Schicht 2",
    activation: "Aktivierung",
    lr: "Lernrate",
    noise: "Label-Rauschen 20 % (nur Trainingsset)",
    play: "▶ Trainieren",
    pause: "⏸ Pause",
    step10: "+10 Epochen",
    resetWeights: "↺ Neue Gewichte",
    resetData: "↺ Neue Daten",
    epoch: "Epoche",
    loss: "Loss (BCE)",
    trainAcc: "Genauigkeit Training",
    valAcc: "Genauigkeit Validierung",
    classA: "Klasse A (Quadrate)",
    classB: "Klasse B (Kreise)",
    chartTitle: "Trainingskurven",
    chartLoss: "Loss",
    chartVal: "Genauigkeit Validierung",
    chartTarget: "90 %-Ziel",
    chartNote: "Die Loss ist auf ihr eigenes Maximum skaliert, damit beide Kurven passen; die Validierungsgenauigkeit nutzt die volle Skala 0–100 %.",
    canvasLabel: "Entscheidungsgrenze des Netzes mit darübergelegten Trainingspunkten",
    noteDefault:
      "Probier das: XOR braucht eine Grenze, die sich biegt — eine einzige Gerade kann es nicht trennen. Die Spirale ist am schwersten: Sie will meist 2 versteckte Schichten und viele Epochen. Architektur, Aktivierung, Dataset oder Rauschen zu ändern startet das Training mit frischen Gewichten neu; die Lernrate lässt sich dagegen live, mitten im Training, ändern.",
    noteNoise:
      "20 % der Trainings-Labels sind jetzt zufällig umgedreht, die Validierung bleibt aber sauber. Gib dem Netz viel Kapazität und viele Epochen: Es beginnt, die falschen Labels auswendig zu lernen, sodass die Trainingsgenauigkeit weiter steigt, während die Validierungsgenauigkeit stagniert oder fällt. Diese Lücke ist Overfitting — am deutlichsten zeigt sie sich bei XOR mit 2 Schichten à 12 Neuronen.",
    noteOverfit: (gap) =>
      `Overfitting: Die Trainingsgenauigkeit liegt ${gap} Punkte über der Validierungsgenauigkeit. Das Netz merkt sich Eigenheiten des Trainingssets (vor allem umgedrehte Labels) statt des echten Musters. Weniger Neuronen, weniger Epochen oder saubere Labels würden besser generalisieren.`,
    noteUnstable:
      "Die Loss steigt oder springt, statt zu fallen: Die Lernrate ist zu groß, jedes Update schießt über das Ziel hinaus und die Gewichte oszillieren oder explodieren. Zieh die Lernrate herunter (probier 0,1–1) und beobachte, wie sich die Grenze beruhigt.",
    noteStuck:
      "Der Fortschritt hängt deutlich unter dem Ziel fest. Mögliche Ursachen: zu wenig Kapazität für diese Form (mehr Neuronen oder eine zweite Schicht), eine zu kleine Lernrate oder Sigmoid-Sättigung — bei der Sigmoid-Funktion schrumpfen die Gradienten gegen null und das Lernen kriecht. Ändere eine Sache und trainiere neu.",
    noteMaxEpochs:
      "Training bei 3000 Epochen gestoppt. Setze die Gewichte zurück oder ändere das Setup und probiere eine andere Kombination — Kapazität und Lernrate zählen mehr als rohe Epochenzahl.",
    win: (val) =>
      `Ziel erreicht: ${val} % Validierungsgenauigkeit auf Punkten, die das Netz beim Training nie gesehen hat. Experimentiere weiter — probiere die Spirale, oder schalte das Label-Rauschen ein und beobachte das Overfitting.`,
  },
};

/** Mean binary cross-entropy of the current model (display only; training lives in sim.ts). */
function meanLoss(model: MLP, data: Point[]): number {
  let s = 0;
  for (const p of data) {
    const out = clamp(model.predict(p.x, p.y), 1e-9, 1 - 1e-9);
    s += -(p.label * Math.log(out) + (1 - p.label) * Math.log(1 - out));
  }
  return s / data.length;
}

function snapshotOf(model: MLP, train: Point[], val: Point[], loss?: number): Snapshot {
  return {
    epoch: model.epoch,
    loss: loss ?? meanLoss(model, train),
    trainAcc: model.accuracy(train),
    valAcc: model.accuracy(val),
  };
}

export default function NeuralLab({ lang, onComplete }: LabProps) {
  const t = TEXT[lang];

  const [kind, setKind] = useState<DatasetKind>("xor");
  const [layers, setLayers] = useState<1 | 2>(1);
  const [neurons1, setNeurons1] = useState(6);
  const [neurons2, setNeurons2] = useState(6);
  const [activation, setActivation] = useState<Activation>("tanh");
  const [logLr, setLogLr] = useState(Math.log10(0.8));
  const [noise, setNoise] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [dataSeed, setDataSeed] = useState(7);
  const [weightSeed, setWeightSeed] = useState(42);
  const [wonVal, setWonVal] = useState<number | null>(null);

  const lr = Math.pow(10, logLr);

  const train = useMemo(
    () => makeDataset(kind, TRAIN_N, dataSeed, noise ? 0.2 : 0),
    [kind, dataSeed, noise],
  );
  const val = useMemo(
    () => makeDataset(kind, VAL_N, dataSeed + 7919, 0),
    [kind, dataSeed],
  );

  const modelRef = useRef<MLP | null>(null);
  if (modelRef.current === null) modelRef.current = new MLP([6], "tanh", 42);

  const [snap, setSnap] = useState<Snapshot>(() =>
    snapshotOf(modelRef.current as MLP, train, val),
  );
  const [history, setHistory] = useState<HistPoint[]>(() => [
    { epoch: 0, loss: snap.loss, valAcc: snap.valAcc },
  ]);

  const completedRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridRef = useRef<HTMLCanvasElement | null>(null);

  /** Fresh weights + cleared curves; keeps dataset/architecture unless overridden. */
  const rebuild = (hidden: number[], act: Activation, wSeed: number, tr: Point[], va: Point[]) => {
    const model = new MLP(hidden, act, wSeed);
    modelRef.current = model;
    const s = snapshotOf(model, tr, va);
    setSnap(s);
    setHistory([{ epoch: 0, loss: s.loss, valAcc: s.valAcc }]);
    setPlaying(false);
  };

  const hiddenOf = (l: 1 | 2, n1: number, n2: number) => (l === 1 ? [n1] : [n1, n2]);

  const trainBatch = (epochs: number) => {
    const model = modelRef.current;
    if (!model || model.epoch >= MAX_EPOCHS) {
      setPlaying(false);
      return;
    }
    let loss = snap.loss;
    for (let i = 0; i < epochs && model.epoch < MAX_EPOCHS; i++) {
      loss = model.trainEpoch(train, lr);
    }
    const s = snapshotOf(model, train, val, loss);
    setSnap(s);
    setHistory((h) => {
      const next = [...h, { epoch: s.epoch, loss: s.loss, valAcc: s.valAcc }];
      // keep at most ~200 plotted points by thinning older samples
      return next.length > 220 ? next.filter((_, i) => i % 2 === 0 || i === next.length - 1) : next;
    });
    if (s.valAcc >= TARGET && !completedRef.current) {
      completedRef.current = true;
      setWonVal(s.valAcc);
      onComplete?.();
    }
    if (model.epoch >= MAX_EPOCHS) setPlaying(false);
  };

  useInterval(() => trainBatch(4), 50, playing);

  /* ---- draw decision boundary + training points ---- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const model = modelRef.current;
    if (!canvas || !model) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!gridRef.current) {
      gridRef.current = document.createElement("canvas");
      gridRef.current.width = GRID;
      gridRef.current.height = GRID;
    }
    const gtx = gridRef.current.getContext("2d");
    if (!gtx) return;
    const img = gtx.createImageData(GRID, GRID);
    for (let gy = 0; gy < GRID; gy++) {
      const y = DOMAIN - ((gy + 0.5) / GRID) * 2 * DOMAIN;
      for (let gx = 0; gx < GRID; gx++) {
        const x = -DOMAIN + ((gx + 0.5) / GRID) * 2 * DOMAIN;
        const p = model.predict(x, y);
        const base = CLASS_COLORS[p >= 0.5 ? 1 : 0];
        const conf = Math.abs(p - 0.5) * 2; // 0 at the boundary, 1 when sure
        const mix = 0.18 + 0.72 * conf;
        const idx = (gy * GRID + gx) * 4;
        img.data[idx] = 247 + (base[0] - 247) * mix;
        img.data[idx + 1] = 248 + (base[1] - 248) * mix;
        img.data[idx + 2] = 255 + (base[2] - 255) * mix;
        img.data[idx + 3] = 255;
      }
    }
    gtx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, CANVAS, CANVAS);
    ctx.drawImage(gridRef.current, 0, 0, CANVAS, CANVAS);

    const px = (x: number) => ((x + DOMAIN) / (2 * DOMAIN)) * CANVAS;
    const py = (y: number) => ((DOMAIN - y) / (2 * DOMAIN)) * CANVAS;

    // axes through the origin
    ctx.strokeStyle = "rgba(28,30,51,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(0), 0); ctx.lineTo(px(0), CANVAS);
    ctx.moveTo(0, py(0)); ctx.lineTo(CANVAS, py(0));
    ctx.stroke();

    // training points: pink circles vs blue squares, white rim
    for (const p of train) {
      const [r, g, b] = CLASS_COLORS[p.label];
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = 1.6;
      if (p.label === 1) {
        ctx.beginPath();
        ctx.arc(px(p.x), py(p.y), 5.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.rect(px(p.x) - 5, py(p.y) - 5, 10, 10);
        ctx.fill(); ctx.stroke();
      }
    }
  }, [snap, train]);

  /* ---- contextual teaching note ---- */
  const gap = snap.trainAcc - snap.valAcc;
  const recent = history.slice(-9);
  const lossRising =
    snap.epoch >= 40 && recent.length >= 5 &&
    snap.loss > recent[0].loss * 1.15 && snap.loss > 0.35;
  let note: string;
  if (snap.epoch >= MAX_EPOCHS && snap.valAcc < TARGET) note = t.noteMaxEpochs;
  else if (gap > 0.15 && snap.epoch >= 60) note = t.noteOverfit(Math.round(gap * 100));
  else if (lossRising && lr >= 1) note = t.noteUnstable;
  else if (snap.epoch >= 700 && snap.valAcc < 0.75) note = t.noteStuck;
  else if (noise) note = t.noteNoise;
  else note = t.noteDefault;

  /* ---- history chart geometry ---- */
  const CW = 340, CH = 118, PAD = 8;
  const maxEpoch = Math.max(100, snap.epoch);
  const maxLoss = clamp(Math.max(...history.map((h) => h.loss)), 0.7, 3);
  const chartX = (e: number) => PAD + (e / maxEpoch) * (CW - 2 * PAD);
  const lossY = (l: number) => CH - PAD - (clamp(l, 0, maxLoss) / maxLoss) * (CH - 2 * PAD);
  const accY = (a: number) => CH - PAD - clamp(a, 0, 1) * (CH - 2 * PAD);
  const lossLine = history.map((h) => `${chartX(h.epoch).toFixed(1)},${lossY(h.loss).toFixed(1)}`).join(" ");
  const accLine = history.map((h) => `${chartX(h.epoch).toFixed(1)},${accY(h.valAcc).toFixed(1)}`).join(" ");

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>

      <div className="lab-grid">
        <div className="lab-stage">
          <canvas
            ref={canvasRef}
            className="canvas-box"
            width={CANVAS}
            height={CANVAS}
            role="img"
            aria-label={t.canvasLabel}
          />
          <div className="button-row" aria-hidden="true" style={{ marginTop: 8 }}>
            <span>
              <span style={{ color: "rgb(9,132,227)", fontWeight: 800 }}>■</span> {t.classA}
            </span>
            <span>
              <span style={{ color: "rgb(232,67,147)", fontWeight: 800 }}>●</span> {t.classB}
            </span>
          </div>

          <Stats
            items={[
              [t.epoch, String(snap.epoch)],
              [t.loss, fmt(snap.loss, 3)],
              [t.trainAcc, pct(snap.trainAcc)],
              [t.valAcc, pct(snap.valAcc)],
            ]}
          />

          <div aria-label={t.chartTitle}>
            <div className="button-row" style={{ marginTop: 4 }}>
              <strong>{t.chartTitle}</strong>
              <span><span style={{ color: "#e17055", fontWeight: 800 }}>—</span> {t.chartLoss}</span>
              <span><span style={{ color: "#00b894", fontWeight: 800 }}>—</span> {t.chartVal}</span>
              <span><span style={{ color: "#5b5f7a", fontWeight: 800 }}>- -</span> {t.chartTarget}</span>
            </div>
            <svg viewBox={`0 0 ${CW} ${CH}`} style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label={t.chartTitle}>
              <rect x={0} y={0} width={CW} height={CH} fill="#f7f8ff" rx={10} />
              <line x1={PAD} y1={accY(0.5)} x2={CW - PAD} y2={accY(0.5)} stroke="#dfe2f5" strokeWidth={1} />
              <line x1={PAD} y1={accY(TARGET)} x2={CW - PAD} y2={accY(TARGET)} stroke="#5b5f7a" strokeWidth={1.4} strokeDasharray="5 4" />
              <polyline points={lossLine} fill="none" stroke="#e17055" strokeWidth={2.2} strokeLinejoin="round" />
              <polyline points={accLine} fill="none" stroke="#00b894" strokeWidth={2.2} strokeLinejoin="round" />
            </svg>
            <p className="hint">{t.chartNote}</p>
          </div>

          {wonVal !== null && <p className="lab-win">🏆 {t.win(Math.round(wonVal * 100))}</p>}
          <p className="lab-note">{note}</p>
        </div>

        <div className="lab-controls">
          <Seg<DatasetKind>
            label={t.dataset}
            value={kind}
            options={[
              { value: "xor", label: t.xor },
              { value: "circles", label: t.circles },
              { value: "spiral", label: t.spiral },
            ]}
            onChange={(k) => {
              setKind(k);
              rebuild(
                hiddenOf(layers, neurons1, neurons2), activation, weightSeed,
                makeDataset(k, TRAIN_N, dataSeed, noise ? 0.2 : 0),
                makeDataset(k, VAL_N, dataSeed + 7919, 0),
              );
            }}
          />

          <Seg<1 | 2>
            label={t.layers}
            value={layers}
            options={[
              { value: 1, label: "1" },
              { value: 2, label: "2" },
            ]}
            onChange={(l) => {
              setLayers(l);
              rebuild(hiddenOf(l, neurons1, neurons2), activation, weightSeed, train, val);
            }}
          />

          <Slider
            label={t.neurons1}
            value={neurons1}
            display={String(neurons1)}
            min={2} max={12} step={1}
            onChange={(n) => {
              setNeurons1(n);
              rebuild(hiddenOf(layers, n, neurons2), activation, weightSeed, train, val);
            }}
          />
          {layers === 2 && (
            <Slider
              label={t.neurons2}
              value={neurons2}
              display={String(neurons2)}
              min={2} max={12} step={1}
              onChange={(n) => {
                setNeurons2(n);
                rebuild(hiddenOf(layers, neurons1, n), activation, weightSeed, train, val);
              }}
            />
          )}

          <Seg<Activation>
            label={t.activation}
            value={activation}
            options={[
              { value: "tanh", label: "tanh" },
              { value: "relu", label: "ReLU" },
              { value: "sigmoid", label: "sigmoid" },
            ]}
            onChange={(a) => {
              setActivation(a);
              rebuild(hiddenOf(layers, neurons1, neurons2), a, weightSeed, train, val);
            }}
          />

          <Slider
            label={t.lr}
            value={logLr}
            display={lr < 0.1 ? lr.toFixed(3) : lr.toFixed(2)}
            min={-2} max={Math.log10(3)} step={0.01}
            onChange={setLogLr}
          />

          <Toggle
            label={t.noise}
            checked={noise}
            onChange={(v) => {
              setNoise(v);
              rebuild(
                hiddenOf(layers, neurons1, neurons2), activation, weightSeed,
                makeDataset(kind, TRAIN_N, dataSeed, v ? 0.2 : 0), val,
              );
            }}
          />

          <div className="button-row">
            <button
              type="button"
              className="btn primary small"
              disabled={snap.epoch >= MAX_EPOCHS}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? t.pause : t.play}
            </button>
            <button
              type="button"
              className="btn small"
              disabled={snap.epoch >= MAX_EPOCHS}
              onClick={() => { setPlaying(false); trainBatch(10); }}
            >
              {t.step10}
            </button>
          </div>
          <div className="button-row">
            <button
              type="button"
              className="btn small"
              onClick={() => {
                const seed = weightSeed + 1;
                setWeightSeed(seed);
                rebuild(hiddenOf(layers, neurons1, neurons2), activation, seed, train, val);
              }}
            >
              {t.resetWeights}
            </button>
            <button
              type="button"
              className="btn small"
              onClick={() => {
                const seed = dataSeed + 1;
                setDataSeed(seed);
                rebuild(
                  hiddenOf(layers, neurons1, neurons2), activation, weightSeed,
                  makeDataset(kind, TRAIN_N, seed, noise ? 0.2 : 0),
                  makeDataset(kind, VAL_N, seed + 7919, 0),
                );
              }}
            >
              {t.resetData}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
