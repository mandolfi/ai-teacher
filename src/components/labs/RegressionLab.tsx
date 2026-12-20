"use client";

import {
  useEffect, useMemo, useRef, useState,
  type PointerEvent,
} from "react";
import {
  MIN_ACTIVE_POINTS, PASS_THRESHOLD, RIDGE_IMPROVEMENT, TARGET_VAL_MSE,
  fitLogistic1D, fitRidge, logisticProb, makeRegressionData, metrics,
  predict, ridgeValidationCurve, type RegPoint,
} from "../../lib/labs/regression";
import { clamp, mulberry32 } from "../../lib/sim";
import type { Lang } from "../../data/types";
import {
  LabIntro, Seg, Slider, Stats, Toggle, fmt, pct, type LabProps,
} from "./shared";

/* ------------------------------------------------------------------ */
/* Scenario: study hours -> exam score. The training set contains one */
/* extreme outlier that drags the OLS line; a validation set (never  */
/* fitted on) judges every choice. Ridge shrinkage can partly undo    */
/* the outlier's damage, but the honest fix is to deal with the       */
/* outlier itself. Optional logistic view: P(pass) vs hours.          */
/* ------------------------------------------------------------------ */

const X_MAX = 10, Y_MAX = 120;
const MAX_POINTS = 60;
const C_TRAIN = "#6c5ce7";
const C_OUTLIER = "#d81b60";
const C_VAL = "#00916e";
const C_PASS = "#00916e";
const C_FAIL = "#d81b60";

const W = 720, H = 540;
const M = { left: 56, right: 16, top: 16, bottom: 52 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const px = (x: number) => M.left + (x / X_MAX) * PW;
const py = (y: number) => M.top + (1 - y / Y_MAX) * PH;

interface LabPoint extends RegPoint {
  excluded: boolean;
  isOutlier: boolean;
  added: boolean;
}

type Mode = "move" | "add" | "exclude";

interface Strings {
  intro: string;
  goal: string;
  canvasAria: string;
  hint: string;
  legendTrain: string;
  legendOutlier: string;
  legendVal: string;
  legendExcluded: string;
  xAxis: string;
  yAxis: string;
  modeLabel: string;
  modeMove: string;
  modeAdd: string;
  modeExclude: string;
  lambdaLabel: string;
  residualsLabel: string;
  validationLabel: string;
  logisticLabel: string;
  addOutlierBtn: string;
  resetBtn: string;
  statEquation: string;
  statSlope: string;
  statTrainMse: string;
  statValMse: string;
  statValR2: string;
  statActive: string;
  statImprovement: string;
  statAccuracy: string;
  mseBarsTitle: string;
  barTrain: string;
  barVal: string;
  curveTitle: string;
  curveCaption: string;
  curveTarget: string;
  checklistTitle: string;
  partA: string;
  partB: string;
  noteOutlier: (slope: string, valMse: string) => string;
  noteRidgeGood: (lambda: number, improvement: string) => string;
  noteRidgeTooMuch: (slope: string) => string;
  noteClean: (valMse: string) => string;
  noteLogistic: (accuracy: string) => string;
  noteDefault: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "Study hours versus exam score for 29 students — plus 40 validation students (green diamonds) the model never trains on, so they can judge it honestly. The purple line is the least-squares fit: it minimises the sum of squared vertical residuals (the thin lines). One student is extreme: 9.5 hours and a score of 110. Watch what that single point does to the line, then try the ridge slider λ, which shrinks the slope towards zero.",
    goal:
      "Two steps. ① Keep the outlier in the data and use ridge (λ ≥ 10) to cut the validation MSE by at least 12% compared with λ = 0 — find the sweet spot on the U-curve. ② Then deal with the outlier itself (exclude it, or drag it onto the trend), set λ ≤ 10, and reach a validation MSE of at most 16 with at least 22 active points.",
    canvasAria:
      "Scatter plot of study hours against exam score with the fitted regression line, residuals and validation points. Use the mode buttons to drag points, add points, or exclude points from the fit.",
    hint:
      "Move mode: drag any point. Add mode: tap to add a point. Exclude mode: tap a point to remove it from the fit (tap again to bring it back). Double-click also toggles exclusion.",
    legendTrain: "Training",
    legendOutlier: "Outlier",
    legendVal: "Validation (never fitted)",
    legendExcluded: "Excluded",
    xAxis: "Study hours",
    yAxis: "Exam score",
    modeLabel: "Pointer mode",
    modeMove: "✋ Move",
    modeAdd: "➕ Add",
    modeExclude: "🚫 Exclude",
    lambdaLabel: "Ridge λ (shrinks the slope)",
    residualsLabel: "Show residuals",
    validationLabel: "Show validation points",
    logisticLabel: "Logistic view: P(pass, score ≥ 60)",
    addOutlierBtn: "Add another outlier",
    resetBtn: "Reset data",
    statEquation: "Fitted line ŷ",
    statSlope: "Slope",
    statTrainMse: "Train MSE",
    statValMse: "Validation MSE",
    statValR2: "Validation R²",
    statActive: "Active points",
    statImprovement: "Val MSE vs λ=0",
    statAccuracy: "Pass/fail accuracy",
    mseBarsTitle: "Mean squared error: training vs validation",
    barTrain: "Train",
    barVal: "Validation",
    curveTitle: "Validation MSE as a function of λ",
    curveCaption:
      "The U-curve: a little shrinkage can help on unseen data, too much flattens the line towards the mean and hurts. The dashed line is the λ = 0 (plain OLS) validation MSE.",
    curveTarget: "target 16",
    checklistTitle: "Objective",
    partA: "Outlier included, λ ≥ 10, validation MSE ≥ 12% below its λ = 0 value",
    partB: "Outlier handled, λ ≤ 10, validation MSE ≤ 16, ≥ 22 active points",
    noteOutlier: (slope, valMse) =>
      `Plain OLS with the outlier included: slope ${slope}, validation MSE ${valMse}. Least squares squares the residuals, so one far-away point shouts louder than dozens of normal ones — the line tilts up towards it and predicts too high for everyone else. Two defences: shrink the slope with ridge, or question the point itself.`,
    noteRidgeGood: (lambda, improvement) =>
      `λ = ${lambda}: the slope is shrunk towards zero, partly cancelling the outlier's upward pull, and validation MSE is ${improvement} better than plain OLS. Ridge trades a little bias for less variance. But notice: it treats the symptom. The outlier is still in there, still pulling.`,
    noteRidgeTooMuch: (slope) =>
      `Too much shrinkage: the slope has collapsed to ${slope} and the line is heading for the flat mean of y. Training and validation error both rise — this is underfitting. The U-curve below shows where the sweet spot was.`,
    noteClean: (valMse) =>
      `With the outlier out of the fit, plain OLS already reaches validation MSE ${valMse} — better than ridge ever managed with the outlier included. Excluding data must always be justified (a recording error? a different population?), never done just to make the numbers pretty; here the point is physically implausible, so it goes.`,
    noteLogistic: (accuracy) =>
      `Logistic view: instead of predicting the score, the model predicts P(pass) as an S-curve in study hours, trained by gradient descent on the pass/fail labels (score ≥ 60). Accuracy on the active points: ${accuracy}. The curve crosses 50% where passing becomes more likely than failing. Same data, different question: regression asks “how much?”, classification asks “which side?”.`,
    noteDefault:
      "Every change refits instantly: OLS is a closed-form calculation, not a search. Drag points around and watch the residuals — the line balances squared vertical distances, so points far above or below it dominate the fit.",
    win:
      "Exactly. Ridge regularisation is a real defence against variance and leverage points — shrinking the slope bought you a double-digit validation improvement without touching the data. But the best model came from understanding the data: one implausible point was distorting everything, and no amount of λ fixes that as well as dealing with it directly. Judge both moves on validation data the model never saw.",
  },
  it: {
    intro:
      "Ore di studio contro voto d'esame per 29 studenti, più 40 studenti di validazione (rombi verdi) su cui il modello non si allena mai, così possono giudicarlo onestamente. La retta viola è il fit ai minimi quadrati: minimizza la somma dei residui verticali al quadrato (le linee sottili). Uno studente è estremo: 9,5 ore e un voto di 110. Guarda cosa fa quel singolo punto alla retta, poi prova lo slider ridge λ, che restringe la pendenza verso zero.",
    goal:
      "Due passi. ① Tieni l'outlier nei dati e usa la ridge (λ ≥ 10) per tagliare la MSE di validazione di almeno il 12% rispetto a λ = 0: trova il punto dolce sulla curva a U. ② Poi occupati dell'outlier stesso (escludilo, o trascinalo sulla tendenza), metti λ ≤ 10 e raggiungi una MSE di validazione di al massimo 16 con almeno 22 punti attivi.",
    canvasAria:
      "Grafico a dispersione ore di studio contro voto d'esame, con la retta di regressione, i residui e i punti di validazione. Usa i pulsanti di modalità per trascinare punti, aggiungerli o escluderli dal fit.",
    hint:
      "Modalità Sposta: trascina qualsiasi punto. Modalità Aggiungi: tocca per aggiungere un punto. Modalità Escludi: tocca un punto per toglierlo dal fit (tocca di nuovo per rimetterlo). Anche il doppio clic attiva/disattiva l'esclusione.",
    legendTrain: "Training",
    legendOutlier: "Outlier",
    legendVal: "Validazione (mai usata nel fit)",
    legendExcluded: "Escluso",
    xAxis: "Ore di studio",
    yAxis: "Voto d'esame",
    modeLabel: "Modalità puntatore",
    modeMove: "✋ Sposta",
    modeAdd: "➕ Aggiungi",
    modeExclude: "🚫 Escludi",
    lambdaLabel: "Ridge λ (restringe la pendenza)",
    residualsLabel: "Mostra i residui",
    validationLabel: "Mostra i punti di validazione",
    logisticLabel: "Vista logistica: P(promosso, voto ≥ 60)",
    addOutlierBtn: "Aggiungi un altro outlier",
    resetBtn: "Ripristina dati",
    statEquation: "Retta stimata ŷ",
    statSlope: "Pendenza",
    statTrainMse: "MSE training",
    statValMse: "MSE validazione",
    statValR2: "R² validazione",
    statActive: "Punti attivi",
    statImprovement: "MSE val vs λ=0",
    statAccuracy: "Accuratezza promosso/bocciato",
    mseBarsTitle: "Errore quadratico medio: training contro validazione",
    barTrain: "Training",
    barVal: "Validazione",
    curveTitle: "MSE di validazione in funzione di λ",
    curveCaption:
      "La curva a U: un po' di restringimento può aiutare sui dati mai visti, troppo appiattisce la retta verso la media e fa danni. La linea tratteggiata è la MSE di validazione con λ = 0 (OLS puro).",
    curveTarget: "obiettivo 16",
    checklistTitle: "Obiettivo",
    partA: "Outlier incluso, λ ≥ 10, MSE di validazione ≥ 12% sotto il valore con λ = 0",
    partB: "Outlier gestito, λ ≤ 10, MSE di validazione ≤ 16, ≥ 22 punti attivi",
    noteOutlier: (slope, valMse) =>
      `OLS puro con l'outlier incluso: pendenza ${slope}, MSE di validazione ${valMse}. I minimi quadrati elevano i residui al quadrato, quindi un punto lontano grida più forte di decine di punti normali: la retta si inclina verso di lui e prevede troppo per tutti gli altri. Due difese: restringere la pendenza con la ridge, o mettere in discussione il punto stesso.`,
    noteRidgeGood: (lambda, improvement) =>
      `λ = ${lambda}: la pendenza è ristretta verso zero, cancellando in parte la trazione verso l'alto dell'outlier, e la MSE di validazione è migliore del ${improvement} rispetto all'OLS puro. La ridge scambia un po' di bias con meno varianza. Ma nota: cura il sintomo. L'outlier è ancora lì, e tira ancora.`,
    noteRidgeTooMuch: (slope) =>
      `Restringimento eccessivo: la pendenza è crollata a ${slope} e la retta sta andando verso la media piatta di y. Errore di training e di validazione salgono entrambi: questo è underfitting. La curva a U qui sotto mostra dov'era il punto dolce.`,
    noteClean: (valMse) =>
      `Con l'outlier fuori dal fit, l'OLS puro raggiunge già una MSE di validazione di ${valMse}: meglio di quanto la ridge abbia mai ottenuto con l'outlier incluso. Escludere dati va sempre giustificato (un errore di registrazione? una popolazione diversa?), mai fatto solo per abbellire i numeri; qui il punto è fisicamente implausibile, quindi esce.`,
    noteLogistic: (accuracy) =>
      `Vista logistica: invece di prevedere il voto, il modello prevede P(promosso) come una curva a S nelle ore di studio, allenata con gradient descent sulle etichette promosso/bocciato (voto ≥ 60). Accuratezza sui punti attivi: ${accuracy}. La curva attraversa il 50% dove essere promossi diventa più probabile che bocciati. Stessi dati, domanda diversa: la regressione chiede «quanto?», la classificazione chiede «da che parte?».`,
    noteDefault:
      "Ogni modifica riadatta il modello all'istante: l'OLS è un calcolo in forma chiusa, non una ricerca. Trascina i punti e osserva i residui: la retta bilancia le distanze verticali al quadrato, quindi i punti molto sopra o sotto dominano il fit.",
    win:
      "Esatto. La regolarizzazione ridge è una vera difesa contro varianza e punti di leva: restringere la pendenza ti ha comprato un miglioramento a due cifre sulla validazione senza toccare i dati. Ma il modello migliore è venuto dal capire i dati: un punto implausibile stava distorcendo tutto, e nessuna quantità di λ lo sistema quanto occuparsene direttamente. Giudica entrambe le mosse su dati di validazione che il modello non ha mai visto.",
  },
  de: {
    intro:
      "Lernstunden gegen Prüfungsnote für 29 Studierende — plus 40 Validierungsstudierende (grüne Rauten), auf denen das Modell nie trainiert, sodass sie es ehrlich beurteilen können. Die violette Linie ist der Kleinste-Quadrate-Fit: Sie minimiert die Summe der quadrierten vertikalen Residuen (die dünnen Linien). Ein Studierender ist extrem: 9,5 Stunden und eine Note von 110. Sieh zu, was dieser eine Punkt mit der Linie macht, und probiere dann den Ridge-Regler λ, der die Steigung gegen null schrumpft.",
    goal:
      "Zwei Schritte. ① Lasse den Ausreißer in den Daten und nutze Ridge (λ ≥ 10), um die Validierungs-MSE um mindestens 12 % gegenüber λ = 0 zu senken — finde den Sweet Spot auf der U-Kurve. ② Kümmere dich dann um den Ausreißer selbst (schließe ihn aus oder ziehe ihn auf den Trend), stelle λ ≤ 10 ein und erreiche eine Validierungs-MSE von höchstens 16 mit mindestens 22 aktiven Punkten.",
    canvasAria:
      "Streudiagramm Lernstunden gegen Prüfungsnote mit der gefitteten Regressionslinie, Residuen und Validierungspunkten. Nutze die Modus-Schaltflächen, um Punkte zu ziehen, hinzuzufügen oder vom Fit auszuschließen.",
    hint:
      "Modus Bewegen: Ziehe jeden Punkt. Modus Hinzufügen: Tippe, um einen Punkt hinzuzufügen. Modus Ausschließen: Tippe auf einen Punkt, um ihn aus dem Fit zu nehmen (erneut tippen bringt ihn zurück). Doppelklick schaltet den Ausschluss ebenfalls um.",
    legendTrain: "Training",
    legendOutlier: "Ausreißer",
    legendVal: "Validierung (nie gefittet)",
    legendExcluded: "Ausgeschlossen",
    xAxis: "Lernstunden",
    yAxis: "Prüfungsnote",
    modeLabel: "Zeigermodus",
    modeMove: "✋ Bewegen",
    modeAdd: "➕ Hinzufügen",
    modeExclude: "🚫 Ausschließen",
    lambdaLabel: "Ridge λ (schrumpft die Steigung)",
    residualsLabel: "Residuen anzeigen",
    validationLabel: "Validierungspunkte anzeigen",
    logisticLabel: "Logistische Ansicht: P(bestehen, Note ≥ 60)",
    addOutlierBtn: "Weiteren Ausreißer hinzufügen",
    resetBtn: "Daten zurücksetzen",
    statEquation: "Gefittete Linie ŷ",
    statSlope: "Steigung",
    statTrainMse: "Trainings-MSE",
    statValMse: "Validierungs-MSE",
    statValR2: "Validierungs-R²",
    statActive: "Aktive Punkte",
    statImprovement: "Val-MSE vs. λ=0",
    statAccuracy: "Bestehen/Nichtbestehen-Genauigkeit",
    mseBarsTitle: "Mittlerer quadratischer Fehler: Training gegen Validierung",
    barTrain: "Training",
    barVal: "Validierung",
    curveTitle: "Validierungs-MSE als Funktion von λ",
    curveCaption:
      "Die U-Kurve: Ein wenig Schrumpfung kann bei ungesehenen Daten helfen, zu viel flacht die Linie gegen den Mittelwert ab und schadet. Die gestrichelte Linie ist die Validierungs-MSE bei λ = 0 (reines OLS).",
    curveTarget: "Ziel 16",
    checklistTitle: "Ziel",
    partA: "Ausreißer enthalten, λ ≥ 10, Validierungs-MSE ≥ 12 % unter dem Wert bei λ = 0",
    partB: "Ausreißer behandelt, λ ≤ 10, Validierungs-MSE ≤ 16, ≥ 22 aktive Punkte",
    noteOutlier: (slope, valMse) =>
      `Reines OLS mit enthaltenem Ausreißer: Steigung ${slope}, Validierungs-MSE ${valMse}. Kleinste Quadrate quadriert die Residuen, also schreit ein weit entfernter Punkt lauter als Dutzende normale — die Linie kippt zu ihm hin und sagt für alle anderen zu viel vorher. Zwei Verteidigungen: die Steigung mit Ridge schrumpfen oder den Punkt selbst infrage stellen.`,
    noteRidgeGood: (lambda, improvement) =>
      `λ = ${lambda}: Die Steigung ist gegen null geschrumpft und hebt den Zug des Ausreißers nach oben teilweise auf, und die Validierungs-MSE ist um ${improvement} besser als reines OLS. Ridge tauscht ein wenig Bias gegen weniger Varianz. Aber beachte: Es behandelt das Symptom. Der Ausreißer ist immer noch da und zieht immer noch.`,
    noteRidgeTooMuch: (slope) =>
      `Zu viel Schrumpfung: Die Steigung ist auf ${slope} zusammengebrochen, und die Linie strebt zum flachen Mittelwert von y. Trainings- und Validierungsfehler steigen beide — das ist Underfitting. Die U-Kurve unten zeigt, wo der Sweet Spot war.`,
    noteClean: (valMse) =>
      `Mit dem Ausreißer außerhalb des Fits erreicht reines OLS bereits eine Validierungs-MSE von ${valMse} — besser, als Ridge mit enthaltenem Ausreißer je geschafft hat. Daten auszuschließen muss immer begründet sein (ein Aufzeichnungsfehler? eine andere Population?), nie nur, um die Zahlen hübsch zu machen; hier ist der Punkt physikalisch unplausibel, also fliegt er raus.`,
    noteLogistic: (accuracy) =>
      `Logistische Ansicht: Statt die Note vorherzusagen, sagt das Modell P(bestehen) als S-Kurve in den Lernstunden vorher, trainiert per Gradientenabstieg auf den Bestehen/Nichtbestehen-Labels (Note ≥ 60). Genauigkeit auf den aktiven Punkten: ${accuracy}. Die Kurve kreuzt 50 % dort, wo Bestehen wahrscheinlicher wird als Durchfallen. Gleiche Daten, andere Frage: Regression fragt „wie viel?“, Klassifikation fragt „welche Seite?“.`,
    noteDefault:
      "Jede Änderung fittet sofort neu: OLS ist eine geschlossene Formel, keine Suche. Ziehe Punkte herum und beobachte die Residuen — die Linie balanciert quadrierte vertikale Abstände, also dominieren Punkte weit über oder unter ihr den Fit.",
    win:
      "Genau. Ridge-Regularisierung ist eine echte Verteidigung gegen Varianz und Hebelpunkte — die Steigung zu schrumpfen brachte dir eine zweistellige Validierungsverbesserung, ohne die Daten anzurühren. Aber das beste Modell kam vom Verstehen der Daten: Ein unplausibler Punkt verzerrte alles, und keine Menge λ repariert das so gut wie der direkte Umgang damit. Beurteile beide Züge an Validierungsdaten, die das Modell nie gesehen hat.",
  },
};

function initialPoints(): LabPoint[] {
  const { train, outlierIndex } = makeRegressionData();
  return train.map((p, i) => ({
    ...p,
    excluded: false,
    isOutlier: i === outlierIndex,
    added: false,
  }));
}

export default function RegressionLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const validation = useMemo(() => makeRegressionData().validation, []);
  const [points, setPoints] = useState<LabPoint[]>(initialPoints);
  const [lambda, setLambda] = useState(0);
  const [mode, setMode] = useState<Mode>("move");
  const [showResiduals, setShowResiduals] = useState(true);
  const [showValidation, setShowValidation] = useState(true);
  const [logisticView, setLogisticView] = useState(false);
  const [partA, setPartA] = useState(false);
  const [partB, setPartB] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<number | null>(null);
  const outlierSeedRef = useRef(1);

  const active = useMemo(() => points.filter((p) => !p.excluded), [points]);
  const model = useMemo(() => fitRidge(active, lambda), [active, lambda]);
  const model0 = useMemo(() => fitRidge(active, 0), [active]);
  const trainM = useMemo(() => metrics(active, model), [active, model]);
  const valM = useMemo(() => metrics(validation, model), [validation, model]);
  const valMse0 = useMemo(() => metrics(validation, model0).mse, [validation, model0]);
  const improvement = valMse0 > 0 ? 1 - valM.mse / valMse0 : 0;
  const outlier = points.find((p) => p.isOutlier);
  const outlierActive = !!outlier && !outlier.excluded;
  const outlierResidual = outlier ? outlier.y - predict(model, outlier.x) : 0;
  const outlierHandled = !!outlier && (outlier.excluded || Math.abs(outlierResidual) < 15);
  const logistic = useMemo(
    () => (logisticView ? fitLogistic1D(active) : null),
    [logisticView, active],
  );
  const curve = useMemo(
    () => ridgeValidationCurve(
      active, validation,
      Array.from({ length: 31 }, (_, i) => i * 4),
    ),
    [active, validation],
  );

  /* objective tracking */
  useEffect(() => {
    if (outlierActive && lambda >= 10 && improvement >= RIDGE_IMPROVEMENT) {
      setPartA(true);
    }
    if (
      outlierHandled && lambda <= 10 &&
      valM.mse <= TARGET_VAL_MSE && active.length >= MIN_ACTIVE_POINTS
    ) {
      setPartB(true);
    }
  }, [outlierActive, outlierHandled, lambda, improvement, valM.mse, active.length]);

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

    /* gridlines + ticks */
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillStyle = "#5b5f7a";
    ctx.strokeStyle = "rgba(28,30,51,0.12)";
    ctx.lineWidth = 1;
    ctx.textAlign = "center";
    for (let v = 0; v <= 10; v += 2) {
      ctx.beginPath(); ctx.moveTo(px(v), M.top); ctx.lineTo(px(v), M.top + PH); ctx.stroke();
      ctx.fillText(String(v), px(v), M.top + PH + 20);
    }
    ctx.textAlign = "right";
    for (let v = 0; v <= 120; v += 20) {
      ctx.beginPath(); ctx.moveTo(M.left, py(v)); ctx.lineTo(M.left + PW, py(v)); ctx.stroke();
      ctx.fillText(String(v), M.left - 8, py(v) + 4);
    }
    ctx.fillStyle = "#1c1e33";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(t.xAxis, M.left + PW / 2, H - 8);
    ctx.save();
    ctx.translate(16, M.top + PH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(t.yAxis, 0, 0);
    ctx.restore();
    ctx.strokeStyle = "rgba(28,30,51,0.35)";
    ctx.strokeRect(M.left, M.top, PW, PH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(M.left, M.top, PW, PH);
    ctx.clip();

    if (logisticView && logistic) {
      /* pass threshold + sigmoid scaled to plot height (p=1 at top) */
      ctx.strokeStyle = "rgba(28,30,51,0.45)";
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(M.left, py(PASS_THRESHOLD));
      ctx.lineTo(M.left + PW, py(PASS_THRESHOLD));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#6c5ce7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = (i / 100) * X_MAX;
        const y = logisticProb(logistic, x) * Y_MAX;
        if (i === 0) ctx.moveTo(px(x), py(y));
        else ctx.lineTo(px(x), py(y));
      }
      ctx.stroke();
      ctx.fillStyle = "#6c5ce7";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("P(pass) = 1", M.left + 8, M.top + 16);
      ctx.fillText("P(pass) = 0.5", M.left + 8, py(Y_MAX / 2) - 8);
      ctx.fillText("P(pass) = 0", M.left + 8, M.top + PH - 8);
    } else {
      /* mean of y: where the line ends up as lambda -> infinity */
      if (lambda > 0 && active.length > 0) {
        const meanY = active.reduce((s, p) => s + p.y, 0) / active.length;
        ctx.strokeStyle = "rgba(28,30,51,0.35)";
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(M.left, py(meanY));
        ctx.lineTo(M.left + PW, py(meanY));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      /* plain OLS line for comparison when ridge is on */
      if (lambda > 0) {
        ctx.strokeStyle = "rgba(28,30,51,0.45)";
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(px(0), py(predict(model0, 0)));
        ctx.lineTo(px(X_MAX), py(predict(model0, X_MAX)));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      /* residuals */
      if (showResiduals) {
        ctx.lineWidth = 1.2;
        for (const p of active) {
          ctx.strokeStyle = p.isOutlier ? C_OUTLIER + "aa" : "rgba(108,92,231,0.45)";
          ctx.beginPath();
          ctx.moveTo(px(p.x), py(p.y));
          ctx.lineTo(px(p.x), py(predict(model, p.x)));
          ctx.stroke();
        }
      }
      /* fitted line */
      ctx.strokeStyle = C_TRAIN;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px(0), py(predict(model, 0)));
      ctx.lineTo(px(X_MAX), py(predict(model, X_MAX)));
      ctx.stroke();
    }

    /* validation points */
    if (showValidation) {
      for (const p of validation) {
        const cx = px(p.x), cy = py(p.y), r = 5;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy);
        ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy);
        ctx.closePath();
        ctx.fillStyle = C_VAL + "bb";
        ctx.fill();
      }
    }

    /* training points */
    for (const p of points) {
      const cx = px(p.x), cy = py(p.y);
      if (p.excluded) {
        ctx.strokeStyle = "#9aa0b5";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx + 6, cy + 6);
        ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy + 6);
        ctx.stroke();
        continue;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, p.isOutlier ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = logisticView
        ? (p.y >= PASS_THRESHOLD ? C_PASS : C_FAIL)
        : p.isOutlier ? C_OUTLIER : C_TRAIN;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      if (p.isOutlier) {
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.strokeStyle = C_OUTLIER;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }, [points, active, model, model0, lambda, validation, showResiduals,
      showValidation, logisticView, logistic, t]);

  /* ---------------- interaction ---------------- */
  const dataFromPointer = (
    e: { clientX: number; clientY: number; currentTarget: HTMLCanvasElement },
  ): RegPoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * W;
    const ly = ((e.clientY - rect.top) / rect.height) * H;
    return {
      x: clamp(((lx - M.left) / PW) * X_MAX, 0, X_MAX),
      y: clamp((1 - (ly - M.top) / PH) * Y_MAX, 0, Y_MAX),
    };
  };

  const nearestPoint = (pos: RegPoint): number => {
    let best = -1, bestD = Infinity;
    points.forEach((p, i) => {
      const d = Math.hypot(px(p.x) - px(pos.x), py(p.y) - py(pos.y));
      if (d < bestD) { bestD = d; best = i; }
    });
    return bestD <= 30 ? best : -1;
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const pos = dataFromPointer(e);
    if (mode === "add") {
      if (points.length < MAX_POINTS) {
        setPoints((prev) => [...prev, { ...pos, excluded: false, isOutlier: false, added: true }]);
      }
      return;
    }
    const idx = nearestPoint(pos);
    if (idx < 0) return;
    if (mode === "exclude") {
      setPoints((prev) => prev.map((p, i) =>
        i === idx ? { ...p, excluded: !p.excluded } : p));
      return;
    }
    dragRef.current = idx;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const addOutlier = () => {
    if (points.length >= MAX_POINTS) return;
    const rnd = mulberry32(5000 + outlierSeedRef.current++ * 131);
    const x = 1 + rnd() * 8.5;
    const y = rnd() < 0.5 ? 4 + rnd() * 14 : 96 + rnd() * 20;
    setPoints((prev) => [...prev, { x, y, excluded: false, isOutlier: false, added: true }]);
  };

  const reset = () => {
    setPoints(initialPoints());
    setLambda(0);
  };

  /* lambda curve geometry */
  const curveMax = Math.max(TARGET_VAL_MSE * 1.4, valMse0, ...curve.map((c) => c.valMse)) * 1.05;
  const cxOf = (lam: number) => 24 + (lam / 120) * 272;
  const cyOf = (v: number) => 104 - (v / curveMax) * 92;
  const curvePts = curve.map((c) => `${cxOf(c.lambda)},${cyOf(c.valMse)}`).join(" ");

  let note: string;
  if (logisticView && logistic) note = t.noteLogistic(pct(logistic.accuracy));
  else if (outlierHandled && lambda <= 10 && valM.mse <= TARGET_VAL_MSE) {
    note = t.noteClean(fmt(valM.mse, 1));
  } else if (lambda >= 60) note = t.noteRidgeTooMuch(fmt(model.slope));
  else if (outlierActive && lambda >= 10 && improvement > 0.03) {
    note = t.noteRidgeGood(lambda, pct(improvement));
  } else if (outlierActive && lambda < 10) {
    note = t.noteOutlier(fmt(model.slope), fmt(valM.mse, 1));
  } else note = t.noteDefault;

  const dot = (color: string) => (
    <span aria-hidden style={{
      display: "inline-block", width: 12, height: 12, borderRadius: "50%",
      background: color, marginRight: 6, verticalAlign: -1,
    }} />
  );

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ margin: "0 0 8px", fontWeight: 600 }}>
            {dot(C_TRAIN)}{t.legendTrain}{"   "}
            {dot(C_OUTLIER)}{t.legendOutlier}{"   "}
            <span aria-hidden style={{
              display: "inline-block", width: 11, height: 11, background: C_VAL,
              transform: "rotate(45deg)", marginRight: 8, verticalAlign: -1,
            }} />
            {t.legendVal}{"   "}
            <span aria-hidden style={{ color: "#9aa0b5", fontWeight: 800 }}>✕ </span>
            {t.legendExcluded}
          </p>
          <canvas
            ref={canvasRef}
            className="canvas-box"
            width={W * 2}
            height={H * 2}
            tabIndex={0}
            role="img"
            aria-label={t.canvasAria}
            onPointerDown={onPointerDown}
            onPointerMove={(e) => {
              if (dragRef.current === null) return;
              const pos = dataFromPointer(e);
              const idx = dragRef.current;
              setPoints((prev) => prev.map((p, i) =>
                i === idx ? { ...p, x: pos.x, y: pos.y } : p));
            }}
            onPointerUp={() => { dragRef.current = null; }}
            onPointerCancel={() => { dragRef.current = null; }}
            onDoubleClick={(e) => {
              const idx = nearestPoint(dataFromPointer(e));
              if (idx >= 0) {
                setPoints((prev) => prev.map((p, i) =>
                  i === idx ? { ...p, excluded: !p.excluded } : p));
              }
            }}
          />
          <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>{t.hint}</p>
          <Stats
            items={[
              [t.statEquation, `${fmt(model.intercept, 1)} ${model.slope >= 0 ? "+" : "−"} ${fmt(Math.abs(model.slope))}·x`],
              [t.statSlope, fmt(model.slope)],
              [t.statTrainMse, fmt(trainM.mse, 1)],
              [t.statValMse, fmt(valM.mse, 1)],
              [t.statValR2, fmt(valM.r2, 3)],
              [t.statActive, `${active.length} / ${points.length}`],
              [t.statImprovement, lambda === 0 ? "—" : `${improvement >= 0 ? "−" : "+"}${pct(Math.abs(improvement))}`],
              ...(logisticView && logistic
                ? [[t.statAccuracy, pct(logistic.accuracy)] as [string, string]]
                : []),
            ]}
          />

          <h3 style={{ margin: "16px 0 6px" }}>{t.mseBarsTitle}</h3>
          {([
            [t.barTrain, trainM.mse, C_TRAIN],
            [t.barVal, valM.mse, C_VAL],
          ] as [string, number, string][]).map(([label, v, color]) => (
            <div className="bar-row" key={label}>
              <span>{label}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{
                  width: `${clamp((v / 70) * 100, 2, 100)}%`, background: color,
                }} />
              </div>
              <strong>{fmt(v, 1)}</strong>
            </div>
          ))}

          <h3 style={{ margin: "16px 0 4px" }}>{t.curveTitle}</h3>
          <svg viewBox="0 0 320 118" style={{ width: "100%", maxWidth: 480, display: "block" }}
            role="img" aria-label={t.curveTitle}>
            <line x1={24} y1={104} x2={304} y2={104} stroke="rgba(28,30,51,0.3)" />
            <line x1={24} y1={cyOf(valMse0)} x2={304} y2={cyOf(valMse0)}
              stroke="rgba(28,30,51,0.45)" strokeDasharray="5 4" />
            <line x1={24} y1={cyOf(TARGET_VAL_MSE)} x2={304} y2={cyOf(TARGET_VAL_MSE)}
              stroke="#00916e" strokeDasharray="2 3" />
            <text x={300} y={cyOf(TARGET_VAL_MSE) - 4} textAnchor="end" fontSize={11} fill="#00916e">
              {t.curveTarget}
            </text>
            <polyline points={curvePts} fill="none" stroke="#6c5ce7" strokeWidth={2.5} />
            <circle cx={cxOf(lambda)} cy={cyOf(valM.mse)} r={5}
              fill="#d81b60" stroke="#fff" strokeWidth={2} />
            <text x={24} y={116} fontSize={11} fill="#5b5f7a">λ = 0</text>
            <text x={304} y={116} fontSize={11} fill="#5b5f7a" textAnchor="end">λ = 120</text>
          </svg>
          <p style={{ color: "#5b5f7a", margin: "2px 0 0" }}>{t.curveCaption}</p>

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{partA ? "✅" : "⬜"} {t.partA}</p>
          <p style={{ margin: "2px 0" }}>{partB ? "✅" : "⬜"} {t.partB}</p>
        </div>

        <div className="lab-controls">
          <Seg
            label={t.modeLabel}
            value={mode}
            options={[
              { value: "move" as const, label: t.modeMove },
              { value: "add" as const, label: t.modeAdd },
              { value: "exclude" as const, label: t.modeExclude },
            ]}
            onChange={setMode}
          />
          <Slider
            label={t.lambdaLabel}
            value={lambda}
            display={`λ = ${lambda}`}
            min={0}
            max={120}
            step={1}
            onChange={setLambda}
          />
          <Toggle label={t.residualsLabel} checked={showResiduals} onChange={setShowResiduals} />
          <Toggle label={t.validationLabel} checked={showValidation} onChange={setShowValidation} />
          <Toggle label={t.logisticLabel} checked={logisticView} onChange={setLogisticView} />
          <div className="button-row">
            <button type="button" className="btn small" onClick={addOutlier}
              disabled={points.length >= MAX_POINTS}>
              {t.addOutlierBtn}
            </button>
            <button type="button" className="btn small" onClick={reset}>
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
