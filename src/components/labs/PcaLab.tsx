"use client";

import {
  useEffect, useMemo, useRef, useState,
  type KeyboardEvent, type PointerEvent,
} from "react";
import { clamp } from "../../lib/sim";
import {
  angleDeg, makeCloud, pca, projectionMse, reconstruct, standardize,
  unitFromAngleDeg, varianceAlong, type Vec2,
} from "../../lib/labs/pca";
import type { Lang } from "../../data/types";
import { LabIntro, Seg, Slider, Stats, Toggle, fmt, pct, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* PCA as compression: replace every 2-D point by one number — its    */
/* coordinate along a chosen direction — then reconstruct. The best   */
/* direction (PC1) keeps the most variance and minimises the          */
/* reconstruction MSE. Scenario A: find that direction by hand.       */
/* Scenario B: a stretched feature hijacks PC1 until you standardise. */
/* ------------------------------------------------------------------ */

type ScenarioId = "direction" | "scale";
type ProjMode = "manual" | "pc1" | "x" | "y";

const MAX_MSE_RATIO = 1.2;
const C_POINT = "#6c5ce7";
const C_PC1 = "#00916e";
const C_PC2 = "#d81b60";
const C_PROJ = "#e67e22";

const W = 680, H = 560;
const CX = W / 2, CY = H / 2;
const PLOT_R = 248; // px for the data extent

interface Strings {
  intro: string;
  goal: string;
  scenDirection: string;
  scenScale: string;
  legendPoints: string;
  legendProj: string;
  featureX: string;
  featureY: string;
  stdSuffix: string;
  plotAria: string;
  scenarioLabel: string;
  modeLabel: string;
  modeManual: string;
  modePc1: string;
  modeX: string;
  modeY: string;
  angleLabel: string;
  collapseLabel: string;
  rhoLabel: string;
  rotationLabel: string;
  scaleYLabel: string;
  nLabel: string;
  showPc: string;
  standardizeLabel: string;
  showSegments: string;
  newSampleBtn: string;
  resetBtn: string;
  statExplained1: string;
  statPc1Angle: string;
  hiddenAngle: string;
  statMseYours: string;
  statMseMin: string;
  statMseRatio: string;
  statMseX: string;
  statKept: string;
  barPc1: string;
  barPc2: string;
  barYours: string;
  mseTitle: string;
  mseYours: string;
  msePc1: string;
  mseXAxis: string;
  checklistTitle: string;
  checkDirection: string;
  checkScale: string;
  checkManual: string;
  checkMse: string;
  checkStd: string;
  checkAngle: string;
  checkExplained: string;
  noteDefault: (explained: string, mseX: string, msePc1: string) => string;
  noteCircular: (explained: string) => string;
  noteScale: (angle: string) => string;
  noteStandardized: (angle: string, explained: string) => string;
  noteNeedManual: string;
  noteCollapse: (mse: string) => string;
  noteClose: (ratio: string) => string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "PCA compresses data: replace every 2-D point by a single number — its coordinate along one chosen direction — and accept the reconstruction error when you expand it back to 2-D. The orange line is your direction: drag it (or use the slider), slide “collapse” to watch points fall onto the line, and compare your reconstruction MSE with the best possible. The green PC1 axis is computed live from the covariance matrix: it is the direction of maximum variance, and provably the one with minimum reconstruction error.",
    goal:
      "Two scenarios. 🎯 Find the direction: with correlation ≥ 0.85, rotate the projection line BY HAND (manual mode) until your reconstruction MSE is within 1.2× of the minimum possible. ⚖️ The scale deceives: feature Y is stretched 2.2×, so PC1 points at 67° instead of along the real correlation at 45° — keep the stretch (scale Y ≥ 2) but standardise the features, bringing PC1 within 6° of 45° with at least 85% variance explained.",
    scenDirection: "🎯 Find the direction",
    scenScale: "⚖️ The scale deceives",
    legendPoints: "Data points",
    legendProj: "Your projection line (drag me)",
    featureX: "Feature X",
    featureY: "Feature Y",
    stdSuffix: "(standardised)",
    plotAria:
      "Scatter plot of a two-dimensional point cloud with principal component axes and a draggable projection line. Drag to rotate the projection line, or focus here and use the arrow keys.",
    scenarioLabel: "Scenario",
    modeLabel: "Projection direction",
    modeManual: "Manual (drag)",
    modePc1: "PC1",
    modeX: "X axis",
    modeY: "Y axis",
    angleLabel: "Manual direction angle",
    collapseLabel: "Collapse points onto the line",
    rhoLabel: "Correlation ρ",
    rotationLabel: "Cloud rotation",
    scaleYLabel: "Scale of feature Y (units!)",
    nLabel: "Points",
    showPc: "Show PC axes (the solution)",
    standardizeLabel: "Standardise features (divide by σ)",
    showSegments: "Show reconstruction error segments",
    newSampleBtn: "New sample",
    resetBtn: "Reset scenario",
    statExplained1: "Variance explained by PC1",
    statPc1Angle: "PC1 angle",
    hiddenAngle: "hidden — find it!",
    statMseYours: "Your MSE",
    statMseMin: "Minimum MSE (= λ₂)",
    statMseRatio: "MSE vs minimum",
    statMseX: "MSE projecting on X axis",
    statKept: "Variance your direction keeps",
    barPc1: "PC1",
    barPc2: "PC2",
    barYours: "Your direction",
    mseTitle: "Reconstruction MSE (lower is better)",
    mseYours: "Yours",
    msePc1: "PC1 (optimal)",
    mseXAxis: "X axis",
    checklistTitle: "Objective",
    checkDirection: "🎯 Find the direction passed",
    checkScale: "⚖️ The scale deceives passed",
    checkManual: "Manual mode with correlation ≥ 0.85",
    checkMse: "Your MSE ≤ 1.2× the minimum",
    checkStd: "Features standardised with scale Y ≥ 2",
    checkAngle: "PC1 within 6° of 45°",
    checkExplained: "PC1 explains ≥ 85% of variance",
    noteDefault: (explained, mseX, msePc1) =>
      `PC1 explains ${explained} of the variance. Projecting onto the X axis instead would give MSE ${mseX}, against ${msePc1} for PC1: the axes you happened to measure in have no reason to align with the structure in the data. PCA finds the coordinate system the data itself prefers — and the leftover variance along PC2 is exactly the reconstruction error you pay for compressing 2-D to 1-D.`,
    noteCircular: (explained) =>
      `Correlation near 0: the cloud is a round blob and PC1 explains only ${explained} — barely more than half. No direction compresses this data, because there is no structure to exploit: PCA can only help when features are correlated. Raise |ρ| and watch one direction start to dominate.`,
    noteScale: (angle) =>
      `Feature Y is stretched, so it has much more variance than X — and PCA chases variance. PC1 now points at ${angle}, dragged toward the Y axis, even though the correlation structure itself still runs at 45°. Measuring Y in millimetres instead of metres would do exactly this. Variance is not importance: it depends on units.`,
    noteStandardized: (angle, explained) =>
      `Standardised: each feature divided by its own σ, so both have variance 1 and only the correlation structure remains. PC1 is back at ${angle}, explaining ${explained}. This is why PCA is almost always run on standardised features — unless the original scales genuinely mean something.`,
    noteNeedManual:
      "That direction was chosen for you. For this scenario, switch to manual mode and rotate the orange line yourself until it aligns with the cloud's long axis — watch the MSE ratio fall as you approach it.",
    noteCollapse: (mse) =>
      `Each point is replaced by its projection on the line: one number instead of two. The segments are the information you threw away; their mean squared length is the MSE, currently ${mse}. Along PC1 those segments are as short as they can possibly be.`,
    noteClose: (ratio) =>
      `Close: your MSE is ${ratio}× the minimum. Fine-tune the angle — the MSE depends on the squared sine of your misalignment, so the last few degrees matter most.`,
    win:
      "Both scenarios passed. You found PC1 by hand — the direction of maximum variance is the direction of minimum reconstruction error, two views of the same fact — and you saw a mere change of units hijack it until standardisation restored the correlation structure. That pair of ideas, plus the explained-variance ratio for choosing how many components to keep, is essentially all of PCA.",
  },
  it: {
    intro:
      "La PCA comprime i dati: sostituisci ogni punto 2D con un solo numero — la sua coordinata lungo una direzione scelta — e accetta l'errore di ricostruzione quando lo riespandi a 2D. La linea arancione è la tua direzione: trascinala (o usa lo slider), muovi «collassa» per vedere i punti cadere sulla linea e confronta il tuo MSE di ricostruzione con il minimo possibile. L'asse verde PC1 è calcolato in tempo reale dalla matrice di covarianza: è la direzione di massima varianza e, dimostrabilmente, quella con minimo errore di ricostruzione.",
    goal:
      "Due scenari. 🎯 Trova la direzione: con correlazione ≥ 0,85, ruota la linea di proiezione A MANO (modalità manuale) finché il tuo MSE di ricostruzione sta entro 1,2× del minimo possibile. ⚖️ La scala inganna: la feature Y è stirata 2,2×, quindi PC1 punta a 67° invece che lungo la vera correlazione a 45° — mantieni lo stiramento (scala Y ≥ 2) ma standardizza le feature, portando PC1 entro 6° da 45° con almeno l'85% di varianza spiegata.",
    scenDirection: "🎯 Trova la direzione",
    scenScale: "⚖️ La scala inganna",
    legendPoints: "Punti dati",
    legendProj: "La tua linea di proiezione (trascinami)",
    featureX: "Feature X",
    featureY: "Feature Y",
    stdSuffix: "(standardizzate)",
    plotAria:
      "Grafico a dispersione di una nuvola di punti bidimensionale con assi delle componenti principali e linea di proiezione trascinabile. Trascina per ruotare la linea, oppure metti il fuoco qui e usa le frecce.",
    scenarioLabel: "Scenario",
    modeLabel: "Direzione di proiezione",
    modeManual: "Manuale (trascina)",
    modePc1: "PC1",
    modeX: "Asse X",
    modeY: "Asse Y",
    angleLabel: "Angolo della direzione manuale",
    collapseLabel: "Collassa i punti sulla linea",
    rhoLabel: "Correlazione ρ",
    rotationLabel: "Rotazione della nuvola",
    scaleYLabel: "Scala della feature Y (unità!)",
    nLabel: "Punti",
    showPc: "Mostra gli assi PC (la soluzione)",
    standardizeLabel: "Standardizza le feature (dividi per σ)",
    showSegments: "Mostra i segmenti di errore di ricostruzione",
    newSampleBtn: "Nuovo campione",
    resetBtn: "Ripristina scenario",
    statExplained1: "Varianza spiegata da PC1",
    statPc1Angle: "Angolo di PC1",
    hiddenAngle: "nascosto — trovalo!",
    statMseYours: "Il tuo MSE",
    statMseMin: "MSE minimo (= λ₂)",
    statMseRatio: "MSE vs minimo",
    statMseX: "MSE proiettando sull'asse X",
    statKept: "Varianza tenuta dalla tua direzione",
    barPc1: "PC1",
    barPc2: "PC2",
    barYours: "La tua direzione",
    mseTitle: "MSE di ricostruzione (più basso è meglio)",
    mseYours: "Tuo",
    msePc1: "PC1 (ottimale)",
    mseXAxis: "Asse X",
    checklistTitle: "Obiettivo",
    checkDirection: "🎯 Trova la direzione superato",
    checkScale: "⚖️ La scala inganna superato",
    checkManual: "Modalità manuale con correlazione ≥ 0,85",
    checkMse: "Il tuo MSE ≤ 1,2× il minimo",
    checkStd: "Feature standardizzate con scala Y ≥ 2",
    checkAngle: "PC1 entro 6° da 45°",
    checkExplained: "PC1 spiega ≥ 85% della varianza",
    noteDefault: (explained, mseX, msePc1) =>
      `PC1 spiega il ${explained} della varianza. Proiettare invece sull'asse X darebbe MSE ${mseX}, contro ${msePc1} di PC1: gli assi in cui hai misurato per caso non hanno motivo di allinearsi con la struttura dei dati. La PCA trova il sistema di coordinate che i dati stessi preferiscono — e la varianza residua lungo PC2 è esattamente l'errore di ricostruzione che paghi comprimendo da 2D a 1D.`,
    noteCircular: (explained) =>
      `Correlazione vicino a 0: la nuvola è una macchia rotonda e PC1 spiega solo il ${explained}, poco più di metà. Nessuna direzione comprime questi dati, perché non c'è struttura da sfruttare: la PCA aiuta solo quando le feature sono correlate. Alza |ρ| e guarda una direzione iniziare a dominare.`,
    noteScale: (angle) =>
      `La feature Y è stirata, quindi ha molta più varianza di X — e la PCA insegue la varianza. PC1 ora punta a ${angle}, trascinata verso l'asse Y, anche se la struttura di correlazione corre ancora a 45°. Misurare Y in millimetri invece che in metri farebbe esattamente questo. La varianza non è importanza: dipende dalle unità.`,
    noteStandardized: (angle, explained) =>
      `Standardizzate: ogni feature divisa per la sua σ, entrambe con varianza 1, resta solo la struttura di correlazione. PC1 è tornata a ${angle} e spiega il ${explained}. Ecco perché la PCA si applica quasi sempre a feature standardizzate — a meno che le scale originali significhino davvero qualcosa.`,
    noteNeedManual:
      "Quella direzione è stata scelta per te. In questo scenario passa alla modalità manuale e ruota tu la linea arancione finché si allinea con l'asse lungo della nuvola: guarda il rapporto MSE scendere mentre ti avvicini.",
    noteCollapse: (mse) =>
      `Ogni punto è sostituito dalla sua proiezione sulla linea: un numero invece di due. I segmenti sono l'informazione buttata via; la loro lunghezza quadratica media è l'MSE, ora ${mse}. Lungo PC1 quei segmenti sono i più corti possibile.`,
    noteClose: (ratio) =>
      `Ci sei quasi: il tuo MSE è ${ratio}× il minimo. Rifinisci l'angolo: l'MSE dipende dal seno al quadrato del disallineamento, quindi gli ultimi gradi contano di più.`,
    win:
      "Entrambi gli scenari superati. Hai trovato PC1 a mano — la direzione di massima varianza è quella di minimo errore di ricostruzione, due viste dello stesso fatto — e hai visto un semplice cambio di unità dirottarla finché la standardizzazione ha ripristinato la struttura di correlazione. Questa coppia di idee, più il rapporto di varianza spiegata per scegliere quante componenti tenere, è essenzialmente tutta la PCA.",
  },
  de: {
    intro:
      "PCA komprimiert Daten: Ersetze jeden 2-D-Punkt durch eine einzige Zahl — seine Koordinate entlang einer gewählten Richtung — und akzeptiere den Rekonstruktionsfehler, wenn du ihn wieder zu 2-D ausdehnst. Die orange Linie ist deine Richtung: Ziehe sie (oder nutze den Regler), schiebe „Kollabieren“, um Punkte auf die Linie fallen zu sehen, und vergleiche deine Rekonstruktions-MSE mit dem Minimum. Die grüne PC1-Achse wird live aus der Kovarianzmatrix berechnet: Sie ist die Richtung maximaler Varianz und nachweislich die mit minimalem Rekonstruktionsfehler.",
    goal:
      "Zwei Szenarien. 🎯 Finde die Richtung: Rotiere bei Korrelation ≥ 0,85 die Projektionslinie VON HAND (manueller Modus), bis deine Rekonstruktions-MSE innerhalb von 1,2× des Minimums liegt. ⚖️ Die Skala täuscht: Feature Y ist 2,2× gestreckt, also zeigt PC1 auf 67° statt entlang der echten Korrelation bei 45° — behalte die Streckung (Skala Y ≥ 2), aber standardisiere die Features und bringe PC1 innerhalb von 6° an 45°, mit mindestens 85 % erklärter Varianz.",
    scenDirection: "🎯 Finde die Richtung",
    scenScale: "⚖️ Die Skala täuscht",
    legendPoints: "Datenpunkte",
    legendProj: "Deine Projektionslinie (zieh mich)",
    featureX: "Feature X",
    featureY: "Feature Y",
    stdSuffix: "(standardisiert)",
    plotAria:
      "Streudiagramm einer zweidimensionalen Punktwolke mit Hauptkomponenten-Achsen und ziehbarer Projektionslinie. Ziehen, um die Linie zu rotieren, oder hier fokussieren und die Pfeiltasten nutzen.",
    scenarioLabel: "Szenario",
    modeLabel: "Projektionsrichtung",
    modeManual: "Manuell (ziehen)",
    modePc1: "PC1",
    modeX: "X-Achse",
    modeY: "Y-Achse",
    angleLabel: "Winkel der manuellen Richtung",
    collapseLabel: "Punkte auf die Linie kollabieren",
    rhoLabel: "Korrelation ρ",
    rotationLabel: "Rotation der Wolke",
    scaleYLabel: "Skala von Feature Y (Einheiten!)",
    nLabel: "Punkte",
    showPc: "PC-Achsen zeigen (die Lösung)",
    standardizeLabel: "Features standardisieren (durch σ teilen)",
    showSegments: "Rekonstruktionsfehler-Segmente zeigen",
    newSampleBtn: "Neue Stichprobe",
    resetBtn: "Szenario zurücksetzen",
    statExplained1: "Von PC1 erklärte Varianz",
    statPc1Angle: "PC1-Winkel",
    hiddenAngle: "versteckt — finde ihn!",
    statMseYours: "Deine MSE",
    statMseMin: "Minimale MSE (= λ₂)",
    statMseRatio: "MSE vs. Minimum",
    statMseX: "MSE bei Projektion auf die X-Achse",
    statKept: "Varianz, die deine Richtung behält",
    barPc1: "PC1",
    barPc2: "PC2",
    barYours: "Deine Richtung",
    mseTitle: "Rekonstruktions-MSE (niedriger ist besser)",
    mseYours: "Deine",
    msePc1: "PC1 (optimal)",
    mseXAxis: "X-Achse",
    checklistTitle: "Ziel",
    checkDirection: "🎯 Finde die Richtung bestanden",
    checkScale: "⚖️ Die Skala täuscht bestanden",
    checkManual: "Manueller Modus mit Korrelation ≥ 0,85",
    checkMse: "Deine MSE ≤ 1,2× das Minimum",
    checkStd: "Features standardisiert bei Skala Y ≥ 2",
    checkAngle: "PC1 innerhalb von 6° von 45°",
    checkExplained: "PC1 erklärt ≥ 85 % der Varianz",
    noteDefault: (explained, mseX, msePc1) =>
      `PC1 erklärt ${explained} der Varianz. Projektion auf die X-Achse ergäbe MSE ${mseX}, gegenüber ${msePc1} für PC1: Die Achsen, in denen du zufällig gemessen hast, müssen sich nicht an der Struktur der Daten ausrichten. PCA findet das Koordinatensystem, das die Daten selbst bevorzugen — und die Restvarianz entlang PC2 ist genau der Rekonstruktionsfehler, den du für die Kompression von 2-D auf 1-D zahlst.`,
    noteCircular: (explained) =>
      `Korrelation nahe 0: Die Wolke ist ein runder Fleck und PC1 erklärt nur ${explained} — kaum mehr als die Hälfte. Keine Richtung komprimiert diese Daten, weil es keine Struktur zu nutzen gibt: PCA hilft nur, wenn Features korreliert sind. Erhöhe |ρ| und sieh zu, wie eine Richtung zu dominieren beginnt.`,
    noteScale: (angle) =>
      `Feature Y ist gestreckt und hat viel mehr Varianz als X — und PCA jagt Varianz. PC1 zeigt jetzt auf ${angle}, zur Y-Achse gezogen, obwohl die Korrelationsstruktur selbst noch bei 45° läuft. Y in Millimetern statt Metern zu messen täte genau das. Varianz ist keine Wichtigkeit: Sie hängt von den Einheiten ab.`,
    noteStandardized: (angle, explained) =>
      `Standardisiert: Jede Feature durch ihr eigenes σ geteilt, beide mit Varianz 1, übrig bleibt nur die Korrelationsstruktur. PC1 ist zurück bei ${angle} und erklärt ${explained}. Darum läuft PCA fast immer auf standardisierten Features — es sei denn, die ursprünglichen Skalen bedeuten wirklich etwas.`,
    noteNeedManual:
      "Diese Richtung wurde für dich gewählt. Wechsle in diesem Szenario in den manuellen Modus und rotiere die orange Linie selbst, bis sie mit der langen Achse der Wolke übereinstimmt — beobachte, wie das MSE-Verhältnis fällt, wenn du dich näherst.",
    noteCollapse: (mse) =>
      `Jeder Punkt wird durch seine Projektion auf die Linie ersetzt: eine Zahl statt zwei. Die Segmente sind die weggeworfene Information; ihre mittlere quadrierte Länge ist die MSE, gerade ${mse}. Entlang PC1 sind diese Segmente so kurz wie möglich.`,
    noteClose: (ratio) =>
      `Fast: Deine MSE ist ${ratio}× das Minimum. Feintune den Winkel — die MSE hängt vom quadrierten Sinus deiner Fehlausrichtung ab, also zählen die letzten Grade am meisten.`,
    win:
      "Beide Szenarien bestanden. Du hast PC1 von Hand gefunden — die Richtung maximaler Varianz ist die Richtung minimalen Rekonstruktionsfehlers, zwei Sichtweisen derselben Tatsache — und gesehen, wie ein bloßer Einheitenwechsel sie kapert, bis die Standardisierung die Korrelationsstruktur wiederherstellt. Dieses Ideenpaar plus das Verhältnis erklärter Varianz zur Wahl der Komponentenzahl ist im Wesentlichen die ganze PCA.",
  },
};

export default function PcaLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [scenario, setScenario] = useState<ScenarioId>("direction");
  const [mode, setMode] = useState<ProjMode>("manual");
  const [manualAngle, setManualAngle] = useState(0);
  const [collapsePct, setCollapsePct] = useState(0);
  const [rho, setRho] = useState(0.92);
  const [rotation, setRotation] = useState(25);
  const [scaleY, setScaleY] = useState(1);
  const [n, setN] = useState(240);
  const [seed, setSeed] = useState(7);
  const [showPc, setShowPc] = useState(false);
  const [standardized, setStandardized] = useState(false);
  const [showSegments, setShowSegments] = useState(true);
  const [done, setDone] = useState<Record<ScenarioId, boolean>>({ direction: false, scale: false });
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);
  const draggingRef = useRef(false);

  const rawPoints = useMemo(
    () => makeCloud(n, rho, rotation, scaleY, seed),
    [n, rho, rotation, scaleY, seed],
  );
  const points: Vec2[] = useMemo(
    () => (standardized ? standardize(rawPoints) : rawPoints),
    [rawPoints, standardized],
  );
  const result = useMemo(() => pca(points), [points]);

  const direction: Vec2 =
    mode === "pc1" ? result.pc1
    : mode === "x" ? { x: 1, y: 0 }
    : mode === "y" ? { x: 0, y: 1 }
    : unitFromAngleDeg(manualAngle);

  const recon = useMemo(
    () => reconstruct(points, result.mean, direction),
    [points, result, direction],
  );
  const mseYours = useMemo(
    () => projectionMse(points, result.mean, direction),
    [points, result, direction],
  );
  const msePc1 = useMemo(
    () => projectionMse(points, result.mean, result.pc1),
    [points, result],
  );
  const mseX = useMemo(
    () => projectionMse(points, result.mean, { x: 1, y: 0 }),
    [points, result],
  );
  const mseRatio = msePc1 > 1e-12 ? mseYours / msePc1 : 1;
  const kept = result.totalVariance > 0
    ? varianceAlong(points, result.mean, direction) / result.totalVariance
    : 0;
  const pc1Angle = angleDeg(result.pc1);
  const collapse = collapsePct / 100;

  /* objective conditions */
  const manualOk = mode === "manual" && rho >= 0.85;
  const mseOk = mseRatio <= MAX_MSE_RATIO;
  const stdOk = standardized && scaleY >= 2;
  const angleOk = Math.abs(pc1Angle - 45) <= 6;
  const explainedOk = result.explained1 >= 0.85;

  useEffect(() => {
    if (scenario === "direction" && manualOk && mseOk && !done.direction) {
      setDone((d) => ({ ...d, direction: true }));
    }
    if (scenario === "scale" && stdOk && angleOk && explainedOk && !done.scale) {
      setDone((d) => ({ ...d, scale: true }));
    }
  }, [scenario, manualOk, mseOk, stdOk, angleOk, explainedOk, done]);

  useEffect(() => {
    if (done.direction && done.scale && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [done, won, onComplete]);

  const applyScenario = (sc: ScenarioId) => {
    setScenario(sc);
    setCollapsePct(0);
    setN(240);
    setStandardized(false);
    setShowSegments(true);
    if (sc === "direction") {
      setMode("manual");
      setManualAngle(0);
      setRho(0.92);
      setRotation(25);
      setScaleY(1);
      setSeed(7);
      setShowPc(false);
    } else {
      setMode("pc1");
      setRho(0.85);
      setRotation(0);
      setScaleY(2.2);
      setSeed(11);
      setShowPc(true);
    }
  };

  /* plot scaling */
  const extent = useMemo(() => {
    let m = 2.4;
    for (const p of points) m = Math.max(m, Math.abs(p.x), Math.abs(p.y));
    return m * 1.12;
  }, [points]);
  const px = (x: number) => CX + (x / extent) * PLOT_R;
  const py = (y: number) => CY - (y / extent) * PLOT_R;
  const lineEnds = (u: Vec2, len: number) => ({
    x1: px(result.mean.x - u.x * len), y1: py(result.mean.y - u.y * len),
    x2: px(result.mean.x + u.x * len), y2: py(result.mean.y + u.y * len),
  });
  const gridVals = useMemo(() => {
    const vals: number[] = [];
    for (let g = -Math.floor(extent); g <= Math.floor(extent); g++) vals.push(g);
    return vals;
  }, [extent]);

  /* dragging rotates the manual projection line */
  const angleFromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * W;
    const ly = ((e.clientY - rect.top) / rect.height) * H;
    const dx = lx - px(result.mean.x);
    const dy = -(ly - py(result.mean.y));
    if (Math.hypot(dx, dy) < 12) return;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg > 90) deg -= 180;
    if (deg <= -90) deg += 180;
    setMode("manual");
    setManualAngle(Math.round(deg * 2) / 2);
  };
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = e.shiftKey ? 5 : 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      setMode("manual");
      setManualAngle((a) => clamp(a - step, -90, 90));
      e.preventDefault();
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      setMode("manual");
      setManualAngle((a) => clamp(a + step, -90, 90));
      e.preventDefault();
    }
  };

  const hideAngle = scenario === "direction" && !showPc && !done.direction;

  let note: string;
  if (scenario === "scale" && !standardized && scaleY >= 1.8) {
    note = t.noteScale(`${fmt(pc1Angle, 0)}°`);
  } else if (standardized) {
    note = t.noteStandardized(`${fmt(pc1Angle, 0)}°`, pct(result.explained1));
  } else if (Math.abs(rho) < 0.3) {
    note = t.noteCircular(pct(result.explained1));
  } else if (scenario === "direction" && mode !== "manual" && !done.direction) {
    note = t.noteNeedManual;
  } else if (scenario === "direction" && manualOk && !mseOk && mseRatio <= 2) {
    note = t.noteClose(fmt(mseRatio));
  } else if (collapse > 0.5) {
    note = t.noteCollapse(fmt(mseYours, 3));
  } else {
    note = t.noteDefault(pct(result.explained1), fmt(mseX, 3), fmt(msePc1, 3));
  }

  const dot = (color: string) => (
    <span aria-hidden style={{
      display: "inline-block", width: 12, height: 12, borderRadius: "50%",
      background: color, marginRight: 6, verticalAlign: -1,
    }} />
  );

  const mseRows: [string, number, string][] = [
    [t.mseYours, mseYours, C_PROJ],
    [t.msePc1, msePc1, C_PC1],
    [t.mseXAxis, mseX, "#5b5f7a"],
  ];
  const mseMax = Math.max(...mseRows.map((r) => r[1]), 1e-9);
  const projLine = lineEnds(direction, extent * 0.98);
  const pc1Line = lineEnds(result.pc1, extent * 0.92);
  const pc2Line = lineEnds(result.pc2, extent * 0.55);
  const handle = {
    x: px(result.mean.x + direction.x * extent * 0.8),
    y: py(result.mean.y + direction.y * extent * 0.8),
  };

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ margin: "0 0 8px", fontWeight: 600 }}>
            {dot(C_POINT)}{t.legendPoints}{"   "}
            <span aria-hidden style={{
              display: "inline-block", width: 16, height: 4, background: C_PROJ,
              marginRight: 6, verticalAlign: 3,
            }} />
            {t.legendProj}
            {showPc && (
              <>
                {"   "}{dot(C_PC1)}PC1{"   "}{dot(C_PC2)}PC2
              </>
            )}
          </p>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="canvas-box"
            style={{ touchAction: "none", cursor: "grab" }}
            tabIndex={0}
            role="img"
            aria-label={t.plotAria}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              angleFromPointer(e);
            }}
            onPointerMove={(e) => { if (draggingRef.current) angleFromPointer(e); }}
            onPointerUp={() => { draggingRef.current = false; }}
            onPointerCancel={() => { draggingRef.current = false; }}
            onKeyDown={onKeyDown}
          >
            {/* grid + axes */}
            {gridVals.map((g) => (
              <g key={g}>
                <line x1={px(g)} x2={px(g)} y1={CY - PLOT_R} y2={CY + PLOT_R}
                  stroke={g === 0 ? "rgba(28,30,51,0.4)" : "rgba(28,30,51,0.1)"} />
                <line x1={CX - PLOT_R} x2={CX + PLOT_R} y1={py(g)} y2={py(g)}
                  stroke={g === 0 ? "rgba(28,30,51,0.4)" : "rgba(28,30,51,0.1)"} />
              </g>
            ))}
            <text x={CX + PLOT_R} y={CY + PLOT_R + 24} fontSize={14} fontWeight={700}
              fill="#1c1e33" textAnchor="end">
              {t.featureX}{standardized ? ` ${t.stdSuffix}` : ""}
            </text>
            <text x={CX - PLOT_R} y={CY - PLOT_R - 10} fontSize={14} fontWeight={700} fill="#1c1e33">
              {t.featureY}{standardized ? ` ${t.stdSuffix}` : ""}
            </text>

            {/* PC axes */}
            {showPc && (
              <>
                <line {...pc2Line} stroke={C_PC2} strokeWidth={2.5} strokeDasharray="7 5" />
                <text x={pc2Line.x2} y={pc2Line.y2 - 8} fontSize={14} fontWeight={800}
                  fill={C_PC2} textAnchor="middle">PC2</text>
                <line {...pc1Line} stroke={C_PC1} strokeWidth={3.5} />
                <text x={pc1Line.x2} y={pc1Line.y2 - 8} fontSize={14} fontWeight={800}
                  fill={C_PC1} textAnchor="middle">PC1</text>
              </>
            )}

            {/* reconstruction segments */}
            {showSegments && points.map((p, i) => (
              <line key={`s${i}`} x1={px(p.x)} y1={py(p.y)}
                x2={px(recon[i].x)} y2={py(recon[i].y)}
                stroke="rgba(230,126,34,0.35)" strokeWidth={1} />
            ))}

            {/* projected points on the line */}
            {collapse < 1 && recon.map((p, i) => (
              <circle key={`r${i}`} cx={px(p.x)} cy={py(p.y)} r={2.5}
                fill={C_PROJ} opacity={0.55} />
            ))}

            {/* your projection line + handle */}
            <line {...projLine} stroke={C_PROJ} strokeWidth={3} strokeDasharray={mode === "manual" ? undefined : "2 6"} />
            <circle cx={handle.x} cy={handle.y} r={12} fill={C_PROJ} stroke="#fff" strokeWidth={2.5} />
            <circle cx={px(result.mean.x)} cy={py(result.mean.y)} r={5}
              fill="#1c1e33" stroke="#fff" strokeWidth={2} />

            {/* data points, interpolating toward their projection */}
            {points.map((p, i) => {
              const x = p.x + (recon[i].x - p.x) * collapse;
              const y = p.y + (recon[i].y - p.y) * collapse;
              return (
                <circle key={`p${i}`} cx={px(x)} cy={py(y)} r={4}
                  fill={C_POINT} opacity={0.75} stroke="#fff" strokeWidth={0.75} />
              );
            })}
          </svg>

          <Stats items={[
            [t.statExplained1, pct(result.explained1)],
            [t.statPc1Angle, hideAngle ? t.hiddenAngle : `${fmt(pc1Angle, 1)}°`],
            [t.statMseYours, fmt(mseYours, 3)],
            [t.statMseMin, fmt(msePc1, 3)],
            [t.statMseRatio, `${fmt(mseRatio)}×`],
            [t.statMseX, fmt(mseX, 3)],
            [t.statKept, pct(kept)],
          ]} />

          {([
            [t.barPc1, result.explained1, C_PC1],
            [t.barPc2, result.explained2, C_PC2],
            [t.barYours, kept, C_PROJ],
          ] as [string, number, string][]).map(([label, v, color]) => (
            <div className="bar-row" key={label}>
              <span>{label}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: pct(v), background: color }} />
              </div>
              <strong>{pct(v)}</strong>
            </div>
          ))}

          <h3 style={{ margin: "18px 0 6px" }}>{t.mseTitle}</h3>
          {mseRows.map(([label, v, color]) => (
            <div className="bar-row" key={label}>
              <span>{label}</span>
              <div className="bar-track">
                <div className="bar-fill"
                  style={{ width: pct(v / mseMax), background: color }} />
              </div>
              <strong>{fmt(v, 3)}</strong>
            </div>
          ))}

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{done.direction ? "✅" : "⬜"} {t.checkDirection}</p>
          <p style={{ margin: "2px 0" }}>{done.scale ? "✅" : "⬜"} {t.checkScale}</p>
          <p style={{ margin: "8px 0 2px", color: "#5b5f7a" }}>
            {scenario === "direction" ? (
              <>
                {manualOk ? "✅" : "⬜"} {t.checkManual}<br />
                {mseOk ? "✅" : "⬜"} {t.checkMse} ({fmt(mseRatio)}×)
              </>
            ) : (
              <>
                {stdOk ? "✅" : "⬜"} {t.checkStd}<br />
                {angleOk ? "✅" : "⬜"} {t.checkAngle} ({fmt(pc1Angle, 1)}°)<br />
                {explainedOk ? "✅" : "⬜"} {t.checkExplained} ({pct(result.explained1)})
              </>
            )}
          </p>
        </div>

        <div className="lab-controls">
          <Seg
            label={t.scenarioLabel}
            value={scenario}
            options={[
              { value: "direction" as const, label: t.scenDirection },
              { value: "scale" as const, label: t.scenScale },
            ]}
            onChange={applyScenario}
          />
          <Seg
            label={t.modeLabel}
            value={mode}
            options={[
              { value: "manual" as const, label: t.modeManual },
              { value: "pc1" as const, label: t.modePc1 },
              { value: "x" as const, label: t.modeX },
              { value: "y" as const, label: t.modeY },
            ]}
            onChange={setMode}
          />
          <Slider label={t.angleLabel} value={manualAngle}
            display={`${fmt(manualAngle, manualAngle % 1 === 0 ? 0 : 1)}°`}
            min={-90} max={90} step={1}
            onChange={(v) => { setMode("manual"); setManualAngle(v); }} />
          <Slider label={t.collapseLabel} value={collapsePct} display={pct(collapse)}
            min={0} max={100} step={5} onChange={setCollapsePct} />
          <Slider label={t.rhoLabel} value={rho} display={fmt(rho)}
            min={-0.95} max={0.95} step={0.05} onChange={setRho} />
          <Slider label={t.rotationLabel} value={rotation} display={`${rotation}°`}
            min={-75} max={75} step={5} onChange={setRotation} />
          <Slider label={t.scaleYLabel} value={scaleY} display={`${fmt(scaleY, 1)}×`}
            min={0.4} max={2.5} step={0.1} onChange={setScaleY} />
          <Slider label={t.nLabel} value={n} display={String(n)}
            min={60} max={400} step={20} onChange={setN} />
          <Toggle label={t.standardizeLabel} checked={standardized} onChange={setStandardized} />
          <Toggle label={t.showPc} checked={showPc} onChange={setShowPc} />
          <Toggle label={t.showSegments} checked={showSegments} onChange={setShowSegments} />
          <div className="button-row">
            <button type="button" className="btn small" onClick={() => setSeed((s) => s + 1)}>
              {t.newSampleBtn}
            </button>
            <button type="button" className="btn small" onClick={() => applyScenario(scenario)}>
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
