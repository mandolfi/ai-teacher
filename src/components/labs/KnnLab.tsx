"use client";

import {
  useEffect, useMemo, useRef, useState,
  type KeyboardEvent, type PointerEvent,
} from "react";
import { clamp, knnClassify, mulberry32, type KnnPoint } from "../../lib/sim";
import type { Lang } from "../../data/types";
import {
  LabIntro, Seg, Slider, Stats, Toggle, fmt, pct, type LabProps,
} from "./shared";

/* ------------------------------------------------------------------ */
/* Scenario: loan approval. Feature a = yearly income (€15k–€110k),    */
/* feature b = age (18–75). The two scales differ by ~3 orders of      */
/* magnitude, which is exactly what makes feature scaling matter.     */
/* ------------------------------------------------------------------ */

const INC_MIN = 15000, INC_MAX = 110000;
const AGE_MIN = 18, AGE_MAX = 75;
const TRAIN_N = 70;
const MAX_TRAIN = 160;
const GRID_X = 56, GRID_Y = 40; // decision-region cells

const C_APPROVED = "#00916e";
const C_REJECTED = "#d81b60";
const C_QUERY = "#6c5ce7";

/**
 * Deterministic training set. The hidden rule really uses both features
 * (higher income helps, higher age hurts) plus noise, so the classes
 * overlap near the boundary instead of being perfectly separable.
 */
function makeTrain(): KnnPoint[] {
  const rnd = mulberry32(20261220);
  const pts: KnnPoint[] = [];
  for (let i = 0; i < TRAIN_N; i++) {
    const income = INC_MIN + rnd() * (INC_MAX - INC_MIN);
    const age = AGE_MIN + rnd() * (AGE_MAX - AGE_MIN);
    const incN = (income - INC_MIN) / (INC_MAX - INC_MIN);
    const ageN = (age - AGE_MIN) / (AGE_MAX - AGE_MIN);
    const noise = ((rnd() + rnd() + rnd()) / 3 - 0.5) * 2 * 0.6;
    const score = 1.4 * incN - 1.3 * ageN - 0.1 + noise;
    pts.push({
      a: Math.round(income / 100) * 100,
      b: Math.round(age),
      label: score > 0 ? 1 : 0,
    });
  }
  return pts;
}

/* canvas geometry (logical units, rendered at 2x for sharpness) */
const W = 720, H = 540;
const M = { left: 62, right: 16, top: 16, bottom: 54 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const px = (income: number) => M.left + ((income - INC_MIN) / (INC_MAX - INC_MIN)) * PW;
const py = (age: number) => M.top + (1 - (age - AGE_MIN) / (AGE_MAX - AGE_MIN)) * PH;

interface Strings {
  intro: string;
  goal: string;
  approved: string;
  rejected: string;
  legendQuery: string;
  incomeAxis: string;
  ageAxis: string;
  years: string;
  canvasAria: string;
  kLabel: string;
  scaleLabel: string;
  metricLabel: string;
  euclidean: string;
  manhattan: string;
  weightedLabel: string;
  queryIncome: string;
  queryAge: string;
  addClassLabel: string;
  addBtn: string;
  undoBtn: string;
  resetBtn: string;
  statPrediction: string;
  statVote: string;
  statApplicant: string;
  statTraining: string;
  neighborsTitle: string;
  colOutcome: string;
  colIncome: string;
  colAge: string;
  colDistScaled: string;
  colDistRaw: string;
  colVote: string;
  distCaption: (scale: boolean) => string;
  checklistTitle: string;
  partA: string;
  partB: string;
  noteDefault: string;
  noteNoScale: (ratio: string) => string;
  noteK1: string;
  noteKBig: string;
  noteWeighted: string;
  noteFlip: string;
  noteClose: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "A bank has records of 70 past loan applicants — yearly income, age, and whether the loan was approved. A new applicant (the purple diamond) has no label yet. KNN finds the K most similar past applicants and lets them vote. Drag the diamond, change K, flip the switches: every cell of the coloured background is classified live by exactly the same rule.",
    goal:
      "Two steps. ① With feature scaling ON, get the applicant classified as APPROVED with at least 70% of the vote (hint: try a young applicant with a modest income, around €40k). ② Then, without moving the applicant, switch scaling OFF and get REJECTED with at least 60% of the vote. Same person, opposite decision — work out why.",
    approved: "Approved",
    rejected: "Rejected",
    legendQuery: "New applicant (drag me)",
    incomeAxis: "Yearly income (€)",
    ageAxis: "Age (years)",
    years: "years",
    canvasAria:
      "Scatter plot of yearly income against age, with coloured decision regions. Drag to move the new applicant, or focus here and use the arrow keys.",
    kLabel: "Neighbours K",
    scaleLabel: "Feature scaling (divide by each feature's range)",
    metricLabel: "Distance metric",
    euclidean: "Euclidean",
    manhattan: "Manhattan",
    weightedLabel: "Distance-weighted vote (weight = 1/distance)",
    queryIncome: "Applicant income",
    queryAge: "Applicant age",
    addClassLabel: "Label if added to training data",
    addBtn: "Add applicant as training point",
    undoBtn: "Undo last point",
    resetBtn: "Reset dataset",
    statPrediction: "Prediction",
    statVote: "Vote for prediction",
    statApplicant: "Applicant",
    statTraining: "Training points",
    neighborsTitle: "The K nearest neighbours",
    colOutcome: "Outcome",
    colIncome: "Income",
    colAge: "Age",
    colDistScaled: "d (scaled)",
    colDistRaw: "d (raw)",
    colVote: "Vote",
    distCaption: (scale) =>
      scale
        ? "● = the distance actually used. Scaled: 0.10 means 10% of that feature's full range, so income and age count comparably."
        : "● = the distance actually used. Raw units: income gaps are counted in euros, age gaps in years — guess which one wins.",
    checklistTitle: "Objective",
    partA: "Scaling ON → APPROVED with ≥ 70% of the vote",
    partB: "Same spot, scaling OFF → REJECTED with ≥ 60% of the vote",
    noteDefault:
      "Distance is the whole model: KNN has no formula for “creditworthiness”, only “people like you were approved”. The background shows what the vote would say for every possible applicant — try K = 1, then K = 15, and watch the borders change character.",
    noteNoScale: (ratio) =>
      `Scaling is OFF: an income gap of €1,000 counts as 1,000, an age gap of 10 years counts as 10. Income outweighs age by roughly ${ratio}×, so the “nearest” neighbours are simply the people with the most similar income, whatever their age. Notice the decision regions have become vertical stripes: age has almost stopped mattering.`,
    noteK1:
      "K = 1: the single nearest neighbour decides everything. The regions form islands around individual points — maximum flexibility, but one unusual past applicant flips whole areas. That is variance: the model memorises noise.",
    noteKBig:
      "Large K: many neighbours vote, so borders become smooth and stable — but small genuine pockets of approved applicants get outvoted by the majority around them. That is bias. Choosing K is choosing a point on the variance–bias trade-off.",
    noteWeighted:
      "Distance-weighted voting: each neighbour's vote counts as 1/distance, so the very closest applicants dominate and exact ties become rare. The Vote column shows each neighbour's share of the total.",
    noteFlip:
      "Step ① done — the dashed ring marks your spot. Now switch feature scaling OFF without moving the applicant. If the decision flips, “similarity” was never a property of the person: it was a property of the units you measured in.",
    noteClose:
      "So close: REJECTED, but with less than 60% of the vote. Stay near the dashed ring and try a different K, or nudge the applicant slightly before switching scaling off again.",
    win:
      "Exactly. Nothing about the applicant changed — only the units in which “similar” was measured. That is why real ML pipelines scale features before using distance-based models like KNN, and why the choice of scaling is a modelling decision, not a cosmetic detail.",
  },
  it: {
    intro:
      "Una banca ha i dati di 70 richiedenti di prestito del passato: reddito annuo, età e se il prestito è stato approvato. Un nuovo richiedente (il rombo viola) non ha ancora un'etichetta. KNN cerca i K richiedenti passati più simili e li fa votare. Trascina il rombo, cambia K, usa gli interruttori: ogni cella dello sfondo colorato è classificata in tempo reale con esattamente la stessa regola.",
    goal:
      "Due passi. ① Con lo scaling delle feature ATTIVO, fai classificare il richiedente come APPROVATO con almeno il 70% dei voti (suggerimento: prova un richiedente giovane con reddito modesto, circa 40.000 €). ② Poi, senza spostare il richiedente, DISATTIVA lo scaling e ottieni RIFIUTATO con almeno il 60% dei voti. Stessa persona, decisione opposta: capisci perché.",
    approved: "Approvato",
    rejected: "Rifiutato",
    legendQuery: "Nuovo richiedente (trascinami)",
    incomeAxis: "Reddito annuo (€)",
    ageAxis: "Età (anni)",
    years: "anni",
    canvasAria:
      "Grafico a dispersione reddito annuo contro età, con regioni di decisione colorate. Trascina per spostare il nuovo richiedente, oppure metti il fuoco qui e usa le frecce.",
    kLabel: "Vicini K",
    scaleLabel: "Scaling delle feature (dividi per il range di ciascuna)",
    metricLabel: "Metrica di distanza",
    euclidean: "Euclidea",
    manhattan: "Manhattan",
    weightedLabel: "Voto pesato per distanza (peso = 1/distanza)",
    queryIncome: "Reddito del richiedente",
    queryAge: "Età del richiedente",
    addClassLabel: "Etichetta se aggiunto ai dati di training",
    addBtn: "Aggiungi il richiedente come punto di training",
    undoBtn: "Annulla ultimo punto",
    resetBtn: "Ripristina dataset",
    statPrediction: "Predizione",
    statVote: "Voti per la predizione",
    statApplicant: "Richiedente",
    statTraining: "Punti di training",
    neighborsTitle: "I K vicini più prossimi",
    colOutcome: "Esito",
    colIncome: "Reddito",
    colAge: "Età",
    colDistScaled: "d (scalata)",
    colDistRaw: "d (grezza)",
    colVote: "Voto",
    distCaption: (scale) =>
      scale
        ? "● = la distanza effettivamente usata. Scalata: 0,10 significa il 10% dell'intero range di quella feature, così reddito ed età contano in modo comparabile."
        : "● = la distanza effettivamente usata. Unità grezze: le differenze di reddito contano in euro, quelle di età in anni — indovina chi vince.",
    checklistTitle: "Obiettivo",
    partA: "Scaling ATTIVO → APPROVATO con ≥ 70% dei voti",
    partB: "Stesso punto, scaling DISATTIVO → RIFIUTATO con ≥ 60% dei voti",
    noteDefault:
      "La distanza è tutto il modello: KNN non ha una formula per la «meritevolezza creditizia», solo «persone come te sono state approvate». Lo sfondo mostra cosa direbbe il voto per ogni possibile richiedente: prova K = 1, poi K = 15, e osserva come cambiano i confini.",
    noteNoScale: (ratio) =>
      `Scaling DISATTIVO: una differenza di reddito di 1.000 € conta come 1.000, una differenza di età di 10 anni conta come 10. Il reddito pesa circa ${ratio}× più dell'età, quindi i vicini «più prossimi» sono semplicemente le persone con reddito più simile, a qualunque età. Nota che le regioni di decisione sono diventate strisce verticali: l'età ha quasi smesso di contare.`,
    noteK1:
      "K = 1: decide tutto il singolo vicino più prossimo. Le regioni formano isole attorno ai singoli punti — massima flessibilità, ma un richiedente passato insolito ribalta intere zone. Questa è la varianza: il modello memorizza il rumore.",
    noteKBig:
      "K grande: votano molti vicini, i confini diventano lisci e stabili — ma piccole sacche genuine di richiedenti approvati vengono messe in minoranza dalla maggioranza circostante. Questo è il bias. Scegliere K significa scegliere un punto nel compromesso varianza–bias.",
    noteWeighted:
      "Voto pesato per distanza: il voto di ogni vicino conta 1/distanza, quindi i richiedenti più vicini dominano e i pareggi esatti diventano rari. La colonna Voto mostra la quota di ciascun vicino sul totale.",
    noteFlip:
      "Passo ① fatto: l'anello tratteggiato segna il tuo punto. Ora DISATTIVA lo scaling senza spostare il richiedente. Se la decisione si ribalta, la «somiglianza» non era mai una proprietà della persona: era una proprietà delle unità di misura.",
    noteClose:
      "Ci sei quasi: RIFIUTATO, ma con meno del 60% dei voti. Resta vicino all'anello tratteggiato e prova un K diverso, o sposta leggermente il richiedente prima di disattivare di nuovo lo scaling.",
    win:
      "Esatto. Del richiedente non è cambiato nulla: sono cambiate solo le unità in cui si misurava la «somiglianza». Ecco perché nelle pipeline ML reali le feature vengono scalate prima di usare modelli basati sulla distanza come KNN, e perché la scelta dello scaling è una decisione di modellazione, non un dettaglio cosmetico.",
  },
  de: {
    intro:
      "Eine Bank hat Daten von 70 früheren Kreditantragstellern: Jahreseinkommen, Alter und ob der Kredit genehmigt wurde. Ein neuer Antragsteller (die violette Raute) hat noch kein Label. KNN sucht die K ähnlichsten früheren Antragsteller und lässt sie abstimmen. Ziehe die Raute, ändere K, schalte die Optionen um: Jede Zelle des farbigen Hintergrunds wird live mit genau derselben Regel klassifiziert.",
    goal:
      "Zwei Schritte. ① Erreiche mit AKTIVIERTER Feature-Skalierung, dass der Antragsteller mit mindestens 70 % der Stimmen als GENEHMIGT klassifiziert wird (Tipp: ein junger Antragsteller mit bescheidenem Einkommen, ca. 40.000 €). ② Schalte dann, ohne den Antragsteller zu bewegen, die Skalierung AUS und erhalte ABGELEHNT mit mindestens 60 % der Stimmen. Gleiche Person, entgegengesetzte Entscheidung — finde heraus, warum.",
    approved: "Genehmigt",
    rejected: "Abgelehnt",
    legendQuery: "Neuer Antragsteller (zieh mich)",
    incomeAxis: "Jahreseinkommen (€)",
    ageAxis: "Alter (Jahre)",
    years: "Jahre",
    canvasAria:
      "Streudiagramm Jahreseinkommen gegen Alter mit farbigen Entscheidungsregionen. Ziehen, um den neuen Antragsteller zu bewegen, oder hier fokussieren und die Pfeiltasten nutzen.",
    kLabel: "Nachbarn K",
    scaleLabel: "Feature-Skalierung (durch die Spannweite jeder Feature teilen)",
    metricLabel: "Distanzmetrik",
    euclidean: "Euklidisch",
    manhattan: "Manhattan",
    weightedLabel: "Distanzgewichtete Abstimmung (Gewicht = 1/Distanz)",
    queryIncome: "Einkommen des Antragstellers",
    queryAge: "Alter des Antragstellers",
    addClassLabel: "Label beim Hinzufügen zu den Trainingsdaten",
    addBtn: "Antragsteller als Trainingspunkt hinzufügen",
    undoBtn: "Letzten Punkt rückgängig",
    resetBtn: "Datensatz zurücksetzen",
    statPrediction: "Vorhersage",
    statVote: "Stimmen für die Vorhersage",
    statApplicant: "Antragsteller",
    statTraining: "Trainingspunkte",
    neighborsTitle: "Die K nächsten Nachbarn",
    colOutcome: "Ergebnis",
    colIncome: "Einkommen",
    colAge: "Alter",
    colDistScaled: "d (skaliert)",
    colDistRaw: "d (roh)",
    colVote: "Stimme",
    distCaption: (scale) =>
      scale
        ? "● = die tatsächlich verwendete Distanz. Skaliert: 0,10 bedeutet 10 % der gesamten Spannweite dieser Feature, sodass Einkommen und Alter vergleichbar zählen."
        : "● = die tatsächlich verwendete Distanz. Rohe Einheiten: Einkommensunterschiede zählen in Euro, Altersunterschiede in Jahren — rate, wer gewinnt.",
    checklistTitle: "Ziel",
    partA: "Skalierung AN → GENEHMIGT mit ≥ 70 % der Stimmen",
    partB: "Gleiche Stelle, Skalierung AUS → ABGELEHNT mit ≥ 60 % der Stimmen",
    noteDefault:
      "Die Distanz ist das ganze Modell: KNN hat keine Formel für „Kreditwürdigkeit“, nur „Menschen wie du wurden genehmigt“. Der Hintergrund zeigt, was die Abstimmung für jeden möglichen Antragsteller sagen würde — probiere K = 1, dann K = 15, und beobachte, wie sich die Grenzen verändern.",
    noteNoScale: (ratio) =>
      `Skalierung ist AUS: Ein Einkommensunterschied von 1.000 € zählt als 1.000, ein Altersunterschied von 10 Jahren als 10. Das Einkommen wiegt ungefähr ${ratio}× schwerer als das Alter, also sind die „nächsten“ Nachbarn einfach die Personen mit dem ähnlichsten Einkommen, egal wie alt sie sind. Beachte: Die Entscheidungsregionen sind zu vertikalen Streifen geworden — das Alter zählt fast nicht mehr.`,
    noteK1:
      "K = 1: Der einzige nächste Nachbar entscheidet alles. Die Regionen bilden Inseln um einzelne Punkte — maximale Flexibilität, aber ein ungewöhnlicher früherer Antragsteller kippt ganze Bereiche. Das ist Varianz: Das Modell merkt sich Rauschen.",
    noteKBig:
      "Großes K: Viele Nachbarn stimmen ab, die Grenzen werden glatt und stabil — aber kleine echte Taschen genehmigter Antragsteller werden von der umgebenden Mehrheit überstimmt. Das ist Bias. K zu wählen heißt, einen Punkt im Varianz-Bias-Kompromiss zu wählen.",
    noteWeighted:
      "Distanzgewichtete Abstimmung: Die Stimme jedes Nachbarn zählt als 1/Distanz, sodass die allernächsten Antragsteller dominieren und exakte Gleichstände selten werden. Die Spalte Stimme zeigt den Anteil jedes Nachbarn am Gesamt.",
    noteFlip:
      "Schritt ① geschafft — der gestrichelte Ring markiert deine Stelle. Schalte jetzt die Feature-Skalierung AUS, ohne den Antragsteller zu bewegen. Wenn die Entscheidung kippt, war „Ähnlichkeit“ nie eine Eigenschaft der Person, sondern der Maßeinheiten.",
    noteClose:
      "Fast: ABGELEHNT, aber mit weniger als 60 % der Stimmen. Bleibe in der Nähe des gestrichelten Rings und probiere ein anderes K, oder verschiebe den Antragsteller leicht, bevor du die Skalierung erneut ausschaltest.",
    win:
      "Genau. Am Antragsteller hat sich nichts geändert — nur die Einheiten, in denen „ähnlich“ gemessen wurde. Deshalb werden Features in echten ML-Pipelines skaliert, bevor distanzbasierte Modelle wie KNN zum Einsatz kommen, und deshalb ist die Wahl der Skalierung eine Modellierungsentscheidung, kein kosmetisches Detail.",
  },
};

const LOCALES: Record<Lang, string> = { en: "en-GB", it: "it-IT", de: "de-DE" };

export default function KnnLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [train, setTrain] = useState<KnnPoint[]>(makeTrain);
  const [query, setQuery] = useState({ a: 48000, b: 46 });
  const [k, setK] = useState(5);
  const [scale, setScale] = useState(true);
  const [metric, setMetric] = useState<"euclidean" | "manhattan">("euclidean");
  const [weighted, setWeighted] = useState(false);
  const [addClass, setAddClass] = useState<number>(1);
  const [partA, setPartA] = useState<{ a: number; b: number } | null>(null);
  const [partB, setPartB] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(false);

  const opts = useMemo(
    () => ({ scale, metric, weighted }),
    [scale, metric, weighted],
  );
  const result = useMemo(
    () => knnClassify(train, query, k, opts),
    [train, query, k, opts],
  );

  /* decision regions: independent of the query, so memoised separately */
  const regions = useMemo(() => {
    const cells: { share1: number; label: 0 | 1 }[] = [];
    for (let gy = 0; gy < GRID_Y; gy++) {
      for (let gx = 0; gx < GRID_X; gx++) {
        const a = INC_MIN + ((gx + 0.5) / GRID_X) * (INC_MAX - INC_MIN);
        const b = AGE_MAX - ((gy + 0.5) / GRID_Y) * (AGE_MAX - AGE_MIN);
        const r = knnClassify(train, { a, b }, k, opts);
        cells.push({ share1: r.share1, label: r.label });
      }
    }
    return cells;
  }, [train, k, opts]);

  const rangeA = useMemo(
    () => Math.max(...train.map((p) => p.a)) - Math.min(...train.map((p) => p.a)) || 1,
    [train],
  );
  const rangeB = useMemo(
    () => Math.max(...train.map((p) => p.b)) - Math.min(...train.map((p) => p.b)) || 1,
    [train],
  );

  const nearA =
    partA !== null &&
    Math.abs(partA.a - query.a) <= 7000 &&
    Math.abs(partA.b - query.b) <= 7;

  /* objective tracking */
  useEffect(() => {
    if (!partB && scale && result.label === 1 && result.share1 >= 0.7) {
      if (
        !partA ||
        Math.abs(partA.a - query.a) > 1500 ||
        Math.abs(partA.b - query.b) > 2
      ) {
        setPartA({ a: query.a, b: query.b });
      }
    }
  }, [result, scale, query, partA, partB]);

  useEffect(() => {
    if (
      partA && !partB && !scale &&
      result.label === 0 && result.share1 <= 0.4 && nearA
    ) {
      setPartB(true);
    }
  }, [partA, partB, scale, result, nearA]);

  useEffect(() => {
    if (partA && partB && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [partA, partB, won, onComplete]);

  /* ---------------- canvas drawing ---------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, W, H);

    /* decision regions */
    const cw = PW / GRID_X, ch = PH / GRID_Y;
    regions.forEach((cell, idx) => {
      const gx = idx % GRID_X, gy = Math.floor(idx / GRID_X);
      const conf = Math.abs(cell.share1 - 0.5) * 2;
      const alpha = 0.08 + 0.3 * conf;
      ctx.fillStyle =
        cell.label === 1
          ? `rgba(0,184,148,${alpha})`
          : `rgba(232,67,147,${alpha})`;
      ctx.fillRect(M.left + gx * cw, M.top + gy * ch, cw + 0.5, ch + 0.5);
    });

    /* gridlines + ticks */
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillStyle = "#5b5f7a";
    ctx.strokeStyle = "rgba(28,30,51,0.12)";
    ctx.lineWidth = 1;
    ctx.textAlign = "center";
    for (const inc of [20000, 40000, 60000, 80000, 100000]) {
      const x = px(inc);
      ctx.beginPath(); ctx.moveTo(x, M.top); ctx.lineTo(x, M.top + PH); ctx.stroke();
      ctx.fillText(`${inc / 1000}k`, x, M.top + PH + 20);
    }
    ctx.textAlign = "right";
    for (const age of [20, 30, 40, 50, 60, 70]) {
      const y = py(age);
      ctx.beginPath(); ctx.moveTo(M.left, y); ctx.lineTo(M.left + PW, y); ctx.stroke();
      ctx.fillText(String(age), M.left - 8, y + 4);
    }

    /* axis titles */
    ctx.fillStyle = "#1c1e33";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(t.incomeAxis, M.left + PW / 2, H - 8);
    ctx.save();
    ctx.translate(16, M.top + PH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(t.ageAxis, 0, 0);
    ctx.restore();

    /* plot border */
    ctx.strokeStyle = "rgba(28,30,51,0.35)";
    ctx.strokeRect(M.left, M.top, PW, PH);

    const qx = px(query.a), qy = py(query.b);
    const neighborIdx = new Set(result.neighbors.map((n) => n.i));

    /* lines to neighbours */
    ctx.strokeStyle = "rgba(28,30,51,0.5)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    for (const nb of result.neighbors) {
      const p = train[nb.i];
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.lineTo(px(p.a), py(p.b));
      ctx.stroke();
    }
    ctx.setLineDash([]);

    /* training points */
    for (const p of train) {
      ctx.beginPath();
      ctx.arc(px(p.a), py(p.b), 5, 0, Math.PI * 2);
      ctx.fillStyle = p.label === 1 ? C_APPROVED : C_REJECTED;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    /* neighbour rings */
    ctx.strokeStyle = "#1c1e33";
    ctx.lineWidth = 2.5;
    train.forEach((p, i) => {
      if (!neighborIdx.has(i)) return;
      ctx.beginPath();
      ctx.arc(px(p.a), py(p.b), 9.5, 0, Math.PI * 2);
      ctx.stroke();
    });

    /* part-A marker */
    if (partA && !partB) {
      ctx.strokeStyle = "#8a6d00";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(px(partA.a), py(partA.b), 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    /* query diamond */
    ctx.beginPath();
    ctx.moveTo(qx, qy - 12);
    ctx.lineTo(qx + 12, qy);
    ctx.lineTo(qx, qy + 12);
    ctx.lineTo(qx - 12, qy);
    ctx.closePath();
    ctx.fillStyle = C_QUERY;
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(qx, qy, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
  }, [regions, train, query, result, partA, partB, t]);

  /* ---------------- interaction ---------------- */
  const moveQuery = (a: number, b: number) =>
    setQuery({
      a: clamp(Math.round(a / 100) * 100, INC_MIN, INC_MAX),
      b: clamp(Math.round(b), AGE_MIN, AGE_MAX),
    });

  const queryFromPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * W;
    const ly = ((e.clientY - rect.top) / rect.height) * H;
    const a = INC_MIN + ((lx - M.left) / PW) * (INC_MAX - INC_MIN);
    const b = AGE_MIN + (1 - (ly - M.top) / PH) * (AGE_MAX - AGE_MIN);
    moveQuery(a, b);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const big = e.shiftKey;
    const dInc = big ? 5000 : 1000;
    const dAge = big ? 5 : 1;
    if (e.key === "ArrowLeft") { moveQuery(query.a - dInc, query.b); e.preventDefault(); }
    else if (e.key === "ArrowRight") { moveQuery(query.a + dInc, query.b); e.preventDefault(); }
    else if (e.key === "ArrowUp") { moveQuery(query.a, query.b + dAge); e.preventDefault(); }
    else if (e.key === "ArrowDown") { moveQuery(query.a, query.b - dAge); e.preventDefault(); }
  };

  const eur = (v: number) =>
    new Intl.NumberFormat(LOCALES[lang], {
      style: "currency", currency: "EUR", maximumFractionDigits: 0,
    }).format(v);
  const kEur = (v: number) =>
    `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)} k€`;

  const winnerShare = result.label === 1 ? result.share1 : 1 - result.share1;
  const voteWeights = result.neighbors.map((nb) =>
    weighted ? 1 / (nb.d + 1e-6) : 1,
  );
  const voteTotal = voteWeights.reduce((s, w) => s + w, 0) || 1;

  let note: string;
  if (partA && !partB && !scale && nearA && result.label === 0 && result.share1 > 0.4) {
    note = t.noteClose;
  } else if (partA && !partB && scale) {
    note = t.noteFlip;
  } else if (!scale) {
    note = t.noteNoScale(
      Math.round(rangeA / rangeB).toLocaleString(LOCALES[lang]),
    );
  } else if (k === 1) {
    note = t.noteK1;
  } else if (k >= 11) {
    note = t.noteKBig;
  } else if (weighted) {
    note = t.noteWeighted;
  } else {
    note = t.noteDefault;
  }

  const dot = (color: string) => (
    <span
      aria-hidden
      style={{
        display: "inline-block", width: 12, height: 12, borderRadius: "50%",
        background: color, marginRight: 6, verticalAlign: -1,
      }}
    />
  );

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ margin: "0 0 8px", fontWeight: 600 }}>
            {dot(C_APPROVED)}{t.approved}{"   "}
            {dot(C_REJECTED)}{t.rejected}{"   "}
            <span
              aria-hidden
              style={{
                display: "inline-block", width: 11, height: 11,
                background: C_QUERY, transform: "rotate(45deg)",
                marginRight: 8, verticalAlign: -1,
              }}
            />
            {t.legendQuery}
          </p>
          <canvas
            ref={canvasRef}
            className="canvas-box"
            width={W * 2}
            height={H * 2}
            tabIndex={0}
            role="img"
            aria-label={t.canvasAria}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              queryFromPointer(e);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current) queryFromPointer(e);
            }}
            onPointerUp={() => { draggingRef.current = false; }}
            onPointerCancel={() => { draggingRef.current = false; }}
            onKeyDown={onKeyDown}
          />
          <Stats
            items={[
              [t.statPrediction, result.label === 1 ? t.approved : t.rejected],
              [t.statVote, pct(winnerShare)],
              [t.statApplicant, `${eur(query.a)} · ${query.b} ${t.years}`],
              [t.statTraining, String(train.length)],
            ]}
          />
          <div className="bar-row">
            <span>{dot(C_APPROVED)}{t.approved}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: pct(result.share1), background: C_APPROVED }}
              />
            </div>
            <strong>{pct(result.share1)}</strong>
          </div>
          <div className="bar-row">
            <span>{dot(C_REJECTED)}{t.rejected}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: pct(1 - result.share1), background: C_REJECTED }}
              />
            </div>
            <strong>{pct(1 - result.share1)}</strong>
          </div>

          <h3 style={{ margin: "18px 0 6px" }}>{t.neighborsTitle}</h3>
          <div style={{ overflowX: "auto" }}>
            <table className="matrix">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t.colOutcome}</th>
                  <th>{t.colIncome}</th>
                  <th>{t.colAge}</th>
                  <th>{scale ? "● " : ""}{t.colDistScaled}</th>
                  <th>{!scale ? "● " : ""}{t.colDistRaw}</th>
                  <th>{t.colVote}</th>
                </tr>
              </thead>
              <tbody>
                {result.neighbors.map((nb, rank) => {
                  const p = train[nb.i];
                  const da = p.a - query.a, db = p.b - query.b;
                  const rawD =
                    metric === "euclidean"
                      ? Math.hypot(da, db)
                      : Math.abs(da) + Math.abs(db);
                  const scaledD =
                    metric === "euclidean"
                      ? Math.hypot(da / rangeA, db / rangeB)
                      : Math.abs(da) / rangeA + Math.abs(db) / rangeB;
                  return (
                    <tr key={nb.i}>
                      <td>{rank + 1}</td>
                      <td>
                        {dot(p.label === 1 ? C_APPROVED : C_REJECTED)}
                        {p.label === 1 ? t.approved : t.rejected}
                      </td>
                      <td>{kEur(p.a)}</td>
                      <td>{p.b}</td>
                      <td>{fmt(scaledD, 3)}</td>
                      <td>{Math.round(rawD).toLocaleString(LOCALES[lang])}</td>
                      <td>{pct(voteWeights[rank] / voteTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>
            {t.distCaption(scale)}
          </p>

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>
            {t.checklistTitle}
          </p>
          <p style={{ margin: "2px 0" }}>
            {partA ? "✅" : "⬜"} {t.partA}
          </p>
          <p style={{ margin: "2px 0" }}>
            {partB ? "✅" : "⬜"} {t.partB}
          </p>
        </div>

        <div className="lab-controls">
          <Slider
            label={t.kLabel}
            value={k}
            display={String(k)}
            min={1}
            max={15}
            step={2}
            onChange={setK}
          />
          <Toggle label={t.scaleLabel} checked={scale} onChange={setScale} />
          <Seg
            label={t.metricLabel}
            value={metric}
            options={[
              { value: "euclidean" as const, label: t.euclidean },
              { value: "manhattan" as const, label: t.manhattan },
            ]}
            onChange={setMetric}
          />
          <Toggle
            label={t.weightedLabel}
            checked={weighted}
            onChange={setWeighted}
          />
          <Slider
            label={t.queryIncome}
            value={query.a}
            display={eur(query.a)}
            min={INC_MIN}
            max={INC_MAX}
            step={500}
            onChange={(v) => moveQuery(v, query.b)}
          />
          <Slider
            label={t.queryAge}
            value={query.b}
            display={`${query.b} ${t.years}`}
            min={AGE_MIN}
            max={AGE_MAX}
            step={1}
            onChange={(v) => moveQuery(query.a, v)}
          />
          <Seg
            label={t.addClassLabel}
            value={addClass}
            options={[
              { value: 1, label: t.approved },
              { value: 0, label: t.rejected },
            ]}
            onChange={setAddClass}
          />
          <div className="button-row">
            <button
              type="button"
              className="btn small primary"
              disabled={train.length >= MAX_TRAIN}
              onClick={() =>
                setTrain((prev) => [
                  ...prev,
                  { a: query.a, b: query.b, label: addClass as 0 | 1 },
                ])
              }
            >
              {t.addBtn}
            </button>
            <button
              type="button"
              className="btn small"
              disabled={train.length <= TRAIN_N}
              onClick={() => setTrain((prev) => prev.slice(0, -1))}
            >
              {t.undoBtn}
            </button>
            <button
              type="button"
              className="btn small"
              onClick={() => {
                setTrain(makeTrain());
                setPartA(null);
                setPartB(false);
              }}
            >
              {t.resetBtn}
            </button>
          </div>
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
