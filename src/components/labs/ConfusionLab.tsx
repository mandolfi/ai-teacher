"use client";

import {
  useEffect, useMemo, useRef, useState,
  type KeyboardEvent, type PointerEvent,
} from "react";
import { clamp } from "../../lib/sim";
import {
  CONFUSION_SCENARIOS, asymmetryOk, auc, bestThreshold, confusionAt,
  datasetAtPrevalence, gaussianPdf, histogram, makeScores, metricsFrom,
  prCurve, rocCurve, totalCost, type Scored,
} from "../../lib/labs/confusion";
import type { Lang } from "../../data/types";
import { LabIntro, Seg, Slider, Stats, Toggle, fmt, pct, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Two scenarios with opposite error costs. The classifier only       */
/* outputs a score; YOU choose the threshold, the costs and (to       */
/* explore) the prevalence. Objective per scenario: hit the           */
/* precision/recall targets with a total cost within 1.25x of the     */
/* cheapest possible for your cost settings, at the scenario          */
/* prevalence. With equal FP/FN costs that is impossible in both      */
/* scenarios — the asymmetry has to come from you.                    */
/* ------------------------------------------------------------------ */

type ScenarioId = keyof typeof CONFUSION_SCENARIOS;
type CurveKind = "pr" | "roc";

const SCENARIOS = CONFUSION_SCENARIOS;

const TOTAL = 1000;
const MAX_COST_RATIO = 1.25;
const C_POS = "#00916e";
const C_NEG = "#d81b60";
const C_THR = "#6c5ce7";
const C_OPT = "#b8860b";

/* histogram geometry (SVG viewBox units) */
const W = 720, H = 360;
const M = { left: 46, right: 16, top: 30, bottom: 44 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const sx = (score: number) => M.left + score * PW;

/* curve geometry */
const CW = 340, CH = 300;
const CM = { left: 44, right: 14, top: 16, bottom: 40 };
const CPW = CW - CM.left - CM.right;
const CPH = CH - CM.top - CM.bottom;

interface Strings {
  intro: string;
  goal: string;
  medical: string;
  spam: string;
  posLabel: Record<ScenarioId, string>;
  negLabel: Record<ScenarioId, string>;
  thresholdLine: string;
  optimalLine: string;
  densityCaption: string;
  predNeg: string;
  predPos: string;
  scoreAxis: string;
  histAria: string;
  scenarioLabel: string;
  thresholdLabel: string;
  prevalenceLabel: string;
  costFPLabel: Record<ScenarioId, string>;
  costFNLabel: Record<ScenarioId, string>;
  curveLabel: string;
  showOptimal: string;
  resetBtn: string;
  statThreshold: string;
  statPrecision: string;
  statRecall: string;
  statF1: string;
  statAccuracy: string;
  statCost: string;
  statCostRatio: string;
  statCases: string;
  matrixTitle: string;
  actual: string;
  predicted: string;
  tp: string; fp: string; tn: string; fn: string;
  curveTitle: Record<CurveKind, string>;
  curveX: Record<CurveKind, string>;
  curveY: Record<CurveKind, string>;
  aucLabel: string;
  checklistTitle: string;
  checkMedical: string;
  checkSpam: string;
  checkConstraints: (sc: ScenarioId) => string;
  checkCost: string;
  checkAsymmetry: (sc: ScenarioId) => string;
  checkPrevalence: (sc: ScenarioId) => string;
  noteDefault: (fp: number, fn: number, costFP: number, costFN: number) => string;
  notePrevalence: (prev: string, precNow: string, precScenario: string, recNow: string) => string;
  noteCosts: Record<ScenarioId, string>;
  noteExtremeLow: string;
  noteExtremeHigh: string;
  noteClose: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "A classifier rarely says “yes” or “no”: it outputs a score between 0 and 1, and someone has to pick the threshold that turns scores into decisions. Below are 1,000 cases scored by a real (simulated) classifier — the two humps are the score distributions of the two classes, and they overlap, so no threshold is perfect. Drag the purple threshold line, set what each kind of mistake costs, and watch the confusion matrix, precision, recall and total cost react live.",
    goal:
      "Pass both scenarios. 🏥 Medical screening (8% are ill, a missed patient costs 40× a false alarm): recall ≥ 95% AND precision ≥ 35%. 📧 Spam filter (40% is spam, losing a real email costs 10× letting spam through): precision ≥ 95% AND recall ≥ 55%. In both cases your total cost must be within 1.25× of the cheapest possible for your cost settings, at the scenario prevalence, and your cost settings must reflect the story (medical: FN at least 10× FP; spam: FP at least 3× FN). Costs start equal (5 vs 5) — that will not work: you must encode the asymmetry yourself.",
    medical: "🏥 Medical screening",
    spam: "📧 Spam filter",
    posLabel: { medical: "Ill", spam: "Spam" },
    negLabel: { medical: "Healthy", spam: "Legitimate" },
    thresholdLine: "Your threshold (drag me)",
    optimalLine: "Cheapest threshold for your costs",
    densityCaption:
      "Bars: real counts, normalised per class so both humps are visible (equal areas). Curves: the underlying score distributions.",
    predNeg: "predicted negative",
    predPos: "predicted positive",
    scoreAxis: "Classifier score",
    histAria:
      "Histogram of classifier scores for the two classes, with a draggable decision threshold. Drag to move the threshold, or focus here and use the arrow keys.",
    scenarioLabel: "Scenario",
    thresholdLabel: "Decision threshold",
    prevalenceLabel: "Prevalence (share of positives)",
    costFPLabel: {
      medical: "Cost of a false alarm (FP)",
      spam: "Cost of losing a real email (FP)",
    },
    costFNLabel: {
      medical: "Cost of a missed patient (FN)",
      spam: "Cost of spam in the inbox (FN)",
    },
    curveLabel: "Curve",
    showOptimal: "Show cheapest threshold for your costs",
    resetBtn: "Reset scenario",
    statThreshold: "Threshold",
    statPrecision: "Precision",
    statRecall: "Recall",
    statF1: "F1",
    statAccuracy: "Accuracy",
    statCost: "Total cost",
    statCostRatio: "Cost vs minimum",
    statCases: "Cases (pos / neg)",
    matrixTitle: "Confusion matrix",
    actual: "actual",
    predicted: "predicted",
    tp: "TP", fp: "FP", tn: "TN", fn: "FN",
    curveTitle: { pr: "Precision–recall curve", roc: "ROC curve" },
    curveX: { pr: "Recall", roc: "False positive rate" },
    curveY: { pr: "Precision", roc: "True positive rate (recall)" },
    aucLabel: "AUC",
    checklistTitle: "Objective",
    checkMedical: "🏥 Medical screening passed",
    checkSpam: "📧 Spam filter passed",
    checkConstraints: (sc) =>
      sc === "medical" ? "Recall ≥ 95% and precision ≥ 35%" : "Precision ≥ 95% and recall ≥ 55%",
    checkCost: "Total cost ≤ 1.25× the minimum for your costs",
    checkAsymmetry: (sc) =>
      sc === "medical" ? "Costs reflect the story: FN at least 10× FP" : "Costs reflect the story: FP at least 3× FN",
    checkPrevalence: (sc) =>
      sc === "medical" ? "Prevalence back at 8% (scenario value)" : "Prevalence back at 40% (scenario value)",
    noteDefault: (fp, fn, costFP, costFN) =>
      `Right now you make ${fp} false positives (× ${costFP} each) and ${fn} false negatives (× ${costFN} each). Sliding the threshold left catches more positives (recall ↑) but flags more negatives (precision ↓); sliding right does the opposite. There is no “correct” threshold in the abstract — only one that matches what the two mistakes cost.`,
    notePrevalence: (prev, precNow, precScenario, recNow) =>
      `Prevalence is ${prev} instead of the scenario value. Same classifier, same threshold, recall is still ${recNow} — but precision is now ${precNow} instead of ${precScenario}. Precision depends on how common positives are; recall does not. That is why a screening test that looks great in a hospital can drown in false alarms when used on the general population. Put prevalence back to the scenario value for the objective to count.`,
    noteCosts: {
      medical:
        "Your costs say a missed patient is not much worse than a false alarm, so the cheapest threshold sits high — and then recall ≥ 95% is unaffordable. In this scenario a missed patient costs 40× a false alarm: make the FN cost much larger than the FP cost, and the cheap threshold moves left, where recall lives.",
      spam:
        "Your costs say losing a real email is not much worse than seeing spam, so the cheapest threshold sits low — and then precision ≥ 95% is unaffordable. In this scenario a lost email costs 10× a spam in the inbox: make the FP cost much larger than the FN cost, and the cheap threshold moves right, where precision lives.",
    },
    noteExtremeLow:
      "Threshold near 0: almost everyone is predicted positive. Recall is (nearly) 100% — you catch every positive — but precision collapses to roughly the prevalence, because most of your “positives” are wrong. A classifier that always says yes has perfect recall and is useless.",
    noteExtremeHigh:
      "Threshold near 1: almost nobody is predicted positive. The few you flag are almost certainly right, but recall collapses toward 0 — you miss nearly every positive. Accuracy can even look great if positives are rare: predicting “healthy” for everyone is 92% accurate here and catches nobody.",
    noteClose:
      "Precision and recall targets are met — only the cost is still too high. Nudge the threshold toward the gold “cheapest” line (or adjust the cost ratio) until your cost is within 1.25× of the minimum, without dropping below the targets.",
    win:
      "Both scenarios passed — with thresholds on opposite sides of 0.5. Same kind of classifier, opposite decisions, because the costs were opposite. The threshold is not a property of the model; it is a policy decision that encodes what each mistake costs, and precision additionally depends on prevalence. That is why “the model is 95% accurate” tells you almost nothing.",
  },
  it: {
    intro:
      "Un classificatore raramente dice «sì» o «no»: produce un punteggio tra 0 e 1, e qualcuno deve scegliere la soglia che trasforma i punteggi in decisioni. Qui sotto ci sono 1.000 casi valutati da un classificatore (simulato ma reale nei calcoli): le due gobbe sono le distribuzioni dei punteggi delle due classi e si sovrappongono, quindi nessuna soglia è perfetta. Trascina la linea viola della soglia, imposta quanto costa ciascun tipo di errore e osserva matrice di confusione, precision, recall e costo totale reagire in tempo reale.",
    goal:
      "Supera entrambi gli scenari. 🏥 Screening medico (l'8% è malato, un paziente mancato costa 40× un falso allarme): recall ≥ 95% E precision ≥ 35%. 📧 Filtro antispam (il 40% è spam, perdere una mail vera costa 10× far passare uno spam): precision ≥ 95% E recall ≥ 55%. In entrambi i casi il costo totale deve stare entro 1,25× del minimo possibile per i tuoi costi, con la prevalenza dello scenario, e i tuoi costi devono riflettere la storia (medico: FN almeno 10× FP; spam: FP almeno 3× FN). I costi partono uguali (5 contro 5): così non funziona, l'asimmetria devi inserirla tu.",
    medical: "🏥 Screening medico",
    spam: "📧 Filtro antispam",
    posLabel: { medical: "Malato", spam: "Spam" },
    negLabel: { medical: "Sano", spam: "Legittima" },
    thresholdLine: "La tua soglia (trascinami)",
    optimalLine: "Soglia più economica per i tuoi costi",
    densityCaption:
      "Barre: conteggi reali, normalizzati per classe così entrambe le gobbe si vedono (aree uguali). Curve: le distribuzioni dei punteggi sottostanti.",
    predNeg: "predetto negativo",
    predPos: "predetto positivo",
    scoreAxis: "Punteggio del classificatore",
    histAria:
      "Istogramma dei punteggi del classificatore per le due classi, con soglia di decisione trascinabile. Trascina per spostare la soglia, oppure metti il fuoco qui e usa le frecce.",
    scenarioLabel: "Scenario",
    thresholdLabel: "Soglia di decisione",
    prevalenceLabel: "Prevalenza (quota di positivi)",
    costFPLabel: {
      medical: "Costo di un falso allarme (FP)",
      spam: "Costo di perdere una mail vera (FP)",
    },
    costFNLabel: {
      medical: "Costo di un paziente mancato (FN)",
      spam: "Costo di uno spam in inbox (FN)",
    },
    curveLabel: "Curva",
    showOptimal: "Mostra la soglia più economica per i tuoi costi",
    resetBtn: "Ripristina scenario",
    statThreshold: "Soglia",
    statPrecision: "Precision",
    statRecall: "Recall",
    statF1: "F1",
    statAccuracy: "Accuracy",
    statCost: "Costo totale",
    statCostRatio: "Costo vs minimo",
    statCases: "Casi (pos / neg)",
    matrixTitle: "Matrice di confusione",
    actual: "reale",
    predicted: "predetto",
    tp: "TP", fp: "FP", tn: "TN", fn: "FN",
    curveTitle: { pr: "Curva precision–recall", roc: "Curva ROC" },
    curveX: { pr: "Recall", roc: "Tasso di falsi positivi" },
    curveY: { pr: "Precision", roc: "Tasso di veri positivi (recall)" },
    aucLabel: "AUC",
    checklistTitle: "Obiettivo",
    checkMedical: "🏥 Screening medico superato",
    checkSpam: "📧 Filtro antispam superato",
    checkConstraints: (sc) =>
      sc === "medical" ? "Recall ≥ 95% e precision ≥ 35%" : "Precision ≥ 95% e recall ≥ 55%",
    checkCost: "Costo totale ≤ 1,25× il minimo per i tuoi costi",
    checkAsymmetry: (sc) =>
      sc === "medical" ? "Costi coerenti con la storia: FN almeno 10× FP" : "Costi coerenti con la storia: FP almeno 3× FN",
    checkPrevalence: (sc) =>
      sc === "medical" ? "Prevalenza tornata all'8% (valore scenario)" : "Prevalenza tornata al 40% (valore scenario)",
    noteDefault: (fp, fn, costFP, costFN) =>
      `Ora fai ${fp} falsi positivi (× ${costFP} ciascuno) e ${fn} falsi negativi (× ${costFN} ciascuno). Spostando la soglia a sinistra catturi più positivi (recall ↑) ma segnali più negativi (precision ↓); a destra succede il contrario. Non esiste una soglia «corretta» in astratto: esiste quella coerente con quanto costano i due errori.`,
    notePrevalence: (prev, precNow, precScenario, recNow) =>
      `La prevalenza è ${prev} invece del valore dello scenario. Stesso classificatore, stessa soglia, recall ancora ${recNow} — ma la precision ora è ${precNow} invece di ${precScenario}. La precision dipende da quanto sono frequenti i positivi; la recall no. Ecco perché un test di screening ottimo in ospedale può affogare nei falsi allarmi sulla popolazione generale. Riporta la prevalenza al valore dello scenario perché l'obiettivo conti.`,
    noteCosts: {
      medical:
        "I tuoi costi dicono che un paziente mancato non è molto peggio di un falso allarme, quindi la soglia più economica sta in alto — e lì la recall ≥ 95% è inaccessibile. In questo scenario un paziente mancato costa 40× un falso allarme: rendi il costo FN molto più grande del costo FP e la soglia economica si sposta a sinistra, dove vive la recall.",
      spam:
        "I tuoi costi dicono che perdere una mail vera non è molto peggio di vedere uno spam, quindi la soglia più economica sta in basso — e lì la precision ≥ 95% è inaccessibile. In questo scenario una mail persa costa 10× uno spam in inbox: rendi il costo FP molto più grande del costo FN e la soglia economica si sposta a destra, dove vive la precision.",
    },
    noteExtremeLow:
      "Soglia vicino a 0: quasi tutti sono predetti positivi. La recall è (quasi) 100% — catturi ogni positivo — ma la precision crolla circa alla prevalenza, perché la maggior parte dei tuoi «positivi» è sbagliata. Un classificatore che dice sempre sì ha recall perfetta ed è inutile.",
    noteExtremeHigh:
      "Soglia vicino a 1: quasi nessuno è predetto positivo. I pochi segnalati sono quasi certamente giusti, ma la recall crolla verso 0: manchi quasi ogni positivo. L'accuracy può perfino sembrare ottima se i positivi sono rari: predire «sano» per tutti qui è accurato al 92% e non cattura nessuno.",
    noteClose:
      "Obiettivi di precision e recall raggiunti: manca solo il costo, ancora troppo alto. Avvicina la soglia alla linea dorata «più economica» (o regola il rapporto tra i costi) finché il costo sta entro 1,25× del minimo, senza scendere sotto gli obiettivi.",
    win:
      "Entrambi gli scenari superati, con soglie ai lati opposti di 0,5. Stesso tipo di classificatore, decisioni opposte, perché i costi erano opposti. La soglia non è una proprietà del modello: è una decisione di policy che codifica quanto costa ciascun errore, e la precision dipende in più dalla prevalenza. Ecco perché «il modello è accurato al 95%» non dice quasi nulla.",
  },
  de: {
    intro:
      "Ein Klassifikator sagt selten „ja“ oder „nein“: Er gibt einen Score zwischen 0 und 1 aus, und jemand muss die Schwelle wählen, die Scores in Entscheidungen verwandelt. Unten sind 1.000 Fälle, bewertet von einem (simulierten, aber echt rechnenden) Klassifikator: Die beiden Höcker sind die Score-Verteilungen der beiden Klassen, und sie überlappen — keine Schwelle ist perfekt. Ziehe die violette Schwellenlinie, stelle ein, was jede Fehlerart kostet, und beobachte, wie Konfusionsmatrix, Precision, Recall und Gesamtkosten live reagieren.",
    goal:
      "Bestehe beide Szenarien. 🏥 Medizinisches Screening (8 % sind krank, ein verpasster Patient kostet 40× einen Fehlalarm): Recall ≥ 95 % UND Precision ≥ 35 %. 📧 Spamfilter (40 % ist Spam, eine echte E-Mail zu verlieren kostet 10× durchgelassenen Spam): Precision ≥ 95 % UND Recall ≥ 55 %. In beiden Fällen müssen deine Gesamtkosten innerhalb von 1,25× des Minimums für deine Kosteneinstellungen liegen, bei der Szenario-Prävalenz, und deine Kosteneinstellungen müssen die Geschichte widerspiegeln (medizinisch: FN mindestens 10× FP; Spam: FP mindestens 3× FN). Die Kosten starten gleich (5 gegen 5) — so geht es nicht: Die Asymmetrie musst du selbst einbauen.",
    medical: "🏥 Medizinisches Screening",
    spam: "📧 Spamfilter",
    posLabel: { medical: "Krank", spam: "Spam" },
    negLabel: { medical: "Gesund", spam: "Echt" },
    thresholdLine: "Deine Schwelle (zieh mich)",
    optimalLine: "Günstigste Schwelle für deine Kosten",
    densityCaption:
      "Balken: echte Zählungen, pro Klasse normalisiert, damit beide Höcker sichtbar sind (gleiche Flächen). Kurven: die zugrunde liegenden Score-Verteilungen.",
    predNeg: "als negativ vorhergesagt",
    predPos: "als positiv vorhergesagt",
    scoreAxis: "Score des Klassifikators",
    histAria:
      "Histogramm der Klassifikator-Scores für die beiden Klassen mit ziehbarer Entscheidungsschwelle. Ziehen, um die Schwelle zu bewegen, oder hier fokussieren und die Pfeiltasten nutzen.",
    scenarioLabel: "Szenario",
    thresholdLabel: "Entscheidungsschwelle",
    prevalenceLabel: "Prävalenz (Anteil Positiver)",
    costFPLabel: {
      medical: "Kosten eines Fehlalarms (FP)",
      spam: "Kosten einer verlorenen echten E-Mail (FP)",
    },
    costFNLabel: {
      medical: "Kosten eines verpassten Patienten (FN)",
      spam: "Kosten von Spam im Posteingang (FN)",
    },
    curveLabel: "Kurve",
    showOptimal: "Günstigste Schwelle für deine Kosten zeigen",
    resetBtn: "Szenario zurücksetzen",
    statThreshold: "Schwelle",
    statPrecision: "Precision",
    statRecall: "Recall",
    statF1: "F1",
    statAccuracy: "Accuracy",
    statCost: "Gesamtkosten",
    statCostRatio: "Kosten vs. Minimum",
    statCases: "Fälle (pos / neg)",
    matrixTitle: "Konfusionsmatrix",
    actual: "tatsächlich",
    predicted: "vorhergesagt",
    tp: "TP", fp: "FP", tn: "TN", fn: "FN",
    curveTitle: { pr: "Precision-Recall-Kurve", roc: "ROC-Kurve" },
    curveX: { pr: "Recall", roc: "Falsch-Positiv-Rate" },
    curveY: { pr: "Precision", roc: "Richtig-Positiv-Rate (Recall)" },
    aucLabel: "AUC",
    checklistTitle: "Ziel",
    checkMedical: "🏥 Medizinisches Screening bestanden",
    checkSpam: "📧 Spamfilter bestanden",
    checkConstraints: (sc) =>
      sc === "medical" ? "Recall ≥ 95 % und Precision ≥ 35 %" : "Precision ≥ 95 % und Recall ≥ 55 %",
    checkCost: "Gesamtkosten ≤ 1,25× das Minimum für deine Kosten",
    checkAsymmetry: (sc) =>
      sc === "medical" ? "Kosten spiegeln die Geschichte: FN mindestens 10× FP" : "Kosten spiegeln die Geschichte: FP mindestens 3× FN",
    checkPrevalence: (sc) =>
      sc === "medical" ? "Prävalenz wieder bei 8 % (Szenariowert)" : "Prävalenz wieder bei 40 % (Szenariowert)",
    noteDefault: (fp, fn, costFP, costFN) =>
      `Gerade machst du ${fp} falsch Positive (× ${costFP} je) und ${fn} falsch Negative (× ${costFN} je). Schwelle nach links: mehr Positive erwischt (Recall ↑), aber mehr Negative markiert (Precision ↓); nach rechts umgekehrt. Es gibt keine abstrakt „richtige“ Schwelle — nur eine, die dazu passt, was die beiden Fehler kosten.`,
    notePrevalence: (prev, precNow, precScenario, recNow) =>
      `Die Prävalenz ist ${prev} statt des Szenariowerts. Gleicher Klassifikator, gleiche Schwelle, Recall immer noch ${recNow} — aber die Precision ist jetzt ${precNow} statt ${precScenario}. Precision hängt davon ab, wie häufig Positive sind; Recall nicht. Darum kann ein Screeningtest, der im Krankenhaus toll aussieht, in der Allgemeinbevölkerung in Fehlalarmen ertrinken. Stelle die Prävalenz auf den Szenariowert zurück, damit das Ziel zählt.`,
    noteCosts: {
      medical:
        "Deine Kosten sagen, ein verpasster Patient sei nicht viel schlimmer als ein Fehlalarm, also liegt die günstigste Schwelle hoch — und dort ist Recall ≥ 95 % unbezahlbar. In diesem Szenario kostet ein verpasster Patient 40× einen Fehlalarm: Mache die FN-Kosten viel größer als die FP-Kosten, dann wandert die günstige Schwelle nach links, wo der Recall lebt.",
      spam:
        "Deine Kosten sagen, eine verlorene echte E-Mail sei nicht viel schlimmer als Spam zu sehen, also liegt die günstigste Schwelle niedrig — und dort ist Precision ≥ 95 % unbezahlbar. In diesem Szenario kostet eine verlorene E-Mail 10× Spam im Posteingang: Mache die FP-Kosten viel größer als die FN-Kosten, dann wandert die günstige Schwelle nach rechts, wo die Precision lebt.",
    },
    noteExtremeLow:
      "Schwelle nahe 0: Fast alle werden als positiv vorhergesagt. Der Recall ist (fast) 100 % — du erwischst jeden Positiven — aber die Precision fällt ungefähr auf die Prävalenz, weil die meisten deiner „Positiven“ falsch sind. Ein Klassifikator, der immer ja sagt, hat perfekten Recall und ist nutzlos.",
    noteExtremeHigh:
      "Schwelle nahe 1: Fast niemand wird als positiv vorhergesagt. Die wenigen Markierten stimmen fast sicher, aber der Recall fällt gegen 0: Du verpasst fast jeden Positiven. Die Accuracy kann sogar toll aussehen, wenn Positive selten sind: Alle als „gesund“ vorherzusagen ist hier 92 % akkurat und erwischt niemanden.",
    noteClose:
      "Precision- und Recall-Ziele erreicht — nur die Kosten sind noch zu hoch. Bewege die Schwelle zur goldenen „günstigsten“ Linie (oder passe das Kostenverhältnis an), bis deine Kosten innerhalb von 1,25× des Minimums liegen, ohne unter die Ziele zu fallen.",
    win:
      "Beide Szenarien bestanden — mit Schwellen auf entgegengesetzten Seiten von 0,5. Gleicher Klassifikatortyp, entgegengesetzte Entscheidungen, weil die Kosten entgegengesetzt waren. Die Schwelle ist keine Eigenschaft des Modells, sondern eine Policy-Entscheidung, die kodiert, was jeder Fehler kostet — und die Precision hängt zusätzlich von der Prävalenz ab. Darum sagt „das Modell ist 95 % akkurat“ fast nichts aus.",
  },
};

export default function ConfusionLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [scenario, setScenario] = useState<ScenarioId>("medical");
  const [threshold, setThreshold] = useState(0.5);
  const [prevalencePct, setPrevalencePct] = useState(SCENARIOS.medical.prevalence * 100);
  const [costFP, setCostFP] = useState(5);
  const [costFN, setCostFN] = useState(5);
  const [curve, setCurve] = useState<CurveKind>("pr");
  const [showOptimal, setShowOptimal] = useState(true);
  const [done, setDone] = useState<Record<ScenarioId, boolean>>({ medical: false, spam: false });
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);
  const draggingRef = useRef(false);

  const cfg = SCENARIOS[scenario];

  const pools = useMemo(() => ({
    pos: makeScores(TOTAL, cfg.dist.muPos, cfg.dist.sdPos, 1, cfg.seed),
    neg: makeScores(TOTAL, cfg.dist.muNeg, cfg.dist.sdNeg, 0, cfg.seed + 1),
  }), [cfg]);

  const data: Scored[] = useMemo(
    () => datasetAtPrevalence(pools.pos, pools.neg, TOTAL, prevalencePct / 100),
    [pools, prevalencePct],
  );
  const scenarioData: Scored[] = useMemo(
    () => datasetAtPrevalence(pools.pos, pools.neg, TOTAL, cfg.prevalence),
    [pools, cfg],
  );

  const confusion = useMemo(() => confusionAt(data, threshold), [data, threshold]);
  const metrics = useMemo(() => metricsFrom(confusion), [confusion]);
  const cost = totalCost(confusion, costFP, costFN);
  const best = useMemo(() => bestThreshold(data, costFP, costFN), [data, costFP, costFN]);
  const costRatio = best.cost > 0 ? cost / best.cost : 1;
  const nPos = confusion.tp + confusion.fn;
  const nNeg = confusion.tn + confusion.fp;

  const curvePts = useMemo(
    () => (curve === "pr" ? prCurve(data) : rocCurve(data)),
    [data, curve],
  );
  const curveAuc = useMemo(() => auc(curvePts), [curvePts]);
  const currentPt = curve === "pr"
    ? { x: metrics.recall, y: confusion.tp + confusion.fp === 0 ? 1 : metrics.precision }
    : { x: metrics.fpr, y: metrics.recall };

  const hist = useMemo(() => histogram(data, 25), [data]);
  const maxDensity = useMemo(() => {
    const dens = (counts: number[], n: number) =>
      Math.max(...counts.map((c) => (n > 0 ? c / (n * 0.04) : 0)));
    return Math.max(dens(hist.pos, nPos), dens(hist.neg, nNeg), 0.1);
  }, [hist, nPos, nNeg]);
  const yOf = (density: number) => M.top + PH - (density / maxDensity) * PH;

  const pdfPath = (mu: number, sd: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const s = i / 60;
      pts.push(`${i === 0 ? "M" : "L"}${sx(s).toFixed(1)},${yOf(gaussianPdf(s, mu, sd)).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  /* objective conditions for the current scenario */
  const atScenarioPrevalence = prevalencePct === Math.round(cfg.prevalence * 100);
  const constraintsOk = metrics.recall >= cfg.minRecall && metrics.precision >= cfg.minPrecision;
  const costOk = costRatio <= MAX_COST_RATIO;
  const asymOk = asymmetryOk(cfg, costFP, costFN);

  useEffect(() => {
    if (constraintsOk && costOk && asymOk && atScenarioPrevalence && !done[scenario]) {
      setDone((d) => ({ ...d, [scenario]: true }));
    }
  }, [constraintsOk, costOk, asymOk, atScenarioPrevalence, done, scenario]);

  useEffect(() => {
    if (done.medical && done.spam && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [done, won, onComplete]);

  const applyScenario = (sc: ScenarioId) => {
    setScenario(sc);
    setThreshold(0.5);
    setPrevalencePct(Math.round(SCENARIOS[sc].prevalence * 100));
    setCostFP(5);
    setCostFN(5);
  };

  /* threshold dragging on the histogram */
  const thresholdFromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * W;
    setThreshold(clamp(Math.round(((lx - M.left) / PW) * 200) / 200, 0, 1));
  };
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    if (e.key === "ArrowLeft") { setThreshold(clamp(threshold - step, 0, 1)); e.preventDefault(); }
    else if (e.key === "ArrowRight") { setThreshold(clamp(threshold + step, 0, 1)); e.preventDefault(); }
  };

  const costsWrongDirection = !asymOk;

  let note: string;
  if (!atScenarioPrevalence) {
    const mScenario = metricsFrom(confusionAt(scenarioData, threshold));
    note = t.notePrevalence(
      pct(prevalencePct / 100), pct(metrics.precision), pct(mScenario.precision), pct(metrics.recall),
    );
  } else if (threshold <= 0.05) {
    note = t.noteExtremeLow;
  } else if (threshold >= 0.95) {
    note = t.noteExtremeHigh;
  } else if (constraintsOk && !costOk && asymOk) {
    note = t.noteClose;
  } else if (costsWrongDirection && !done[scenario]) {
    note = t.noteCosts[scenario];
  } else {
    note = t.noteDefault(confusion.fp, confusion.fn, costFP, costFN);
  }

  const dot = (color: string) => (
    <span aria-hidden style={{
      display: "inline-block", width: 12, height: 12, borderRadius: "50%",
      background: color, marginRight: 6, verticalAlign: -1,
    }} />
  );

  const cell = (label: string, value: number, bg: string) => (
    <td style={{ background: bg, fontWeight: 700, minWidth: 92 }}>
      <small style={{ display: "block", color: "#5b5f7a", fontWeight: 700 }}>{label}</small>
      <span style={{ fontSize: "1.25rem" }}>{value}</span>
    </td>
  );

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ margin: "0 0 8px", fontWeight: 600 }}>
            {dot(C_POS)}{t.posLabel[scenario]}{"   "}
            {dot(C_NEG)}{t.negLabel[scenario]}{"   "}
            <span aria-hidden style={{
              display: "inline-block", width: 4, height: 14, background: C_THR,
              marginRight: 6, verticalAlign: -2,
            }} />
            {t.thresholdLine}
            {showOptimal && (
              <>
                {"   "}
                <span aria-hidden style={{
                  display: "inline-block", width: 4, height: 14, background: C_OPT,
                  marginRight: 6, verticalAlign: -2,
                }} />
                {t.optimalLine} ({fmt(best.threshold)})
              </>
            )}
          </p>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="canvas-box"
            style={{ touchAction: "none", cursor: "ew-resize" }}
            tabIndex={0}
            role="img"
            aria-label={t.histAria}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              thresholdFromPointer(e);
            }}
            onPointerMove={(e) => { if (draggingRef.current) thresholdFromPointer(e); }}
            onPointerUp={() => { draggingRef.current = false; }}
            onPointerCancel={() => { draggingRef.current = false; }}
            onKeyDown={onKeyDown}
          >
            {/* predicted regions */}
            <rect x={M.left} y={M.top} width={threshold * PW} height={PH} fill="rgba(216,27,96,0.05)" />
            <rect x={sx(threshold)} y={M.top} width={(1 - threshold) * PW} height={PH} fill="rgba(0,145,110,0.06)" />
            <text x={M.left + 6} y={M.top + 16} fontSize={13} fill="#5b5f7a">← {t.predNeg}</text>
            <text x={M.left + PW - 6} y={M.top + 16} fontSize={13} fill="#5b5f7a" textAnchor="end">{t.predPos} →</text>

            {/* histogram bars (per-class density) */}
            {hist.neg.map((c, i) => {
              const d = nNeg > 0 ? c / (nNeg * 0.04) : 0;
              return (
                <rect key={`n${i}`} x={sx(i / 25) + 0.5} y={yOf(d)}
                  width={PW / 25 - 1} height={M.top + PH - yOf(d)}
                  fill={C_NEG} opacity={0.45} />
              );
            })}
            {hist.pos.map((c, i) => {
              const d = nPos > 0 ? c / (nPos * 0.04) : 0;
              return (
                <rect key={`p${i}`} x={sx(i / 25) + 0.5} y={yOf(d)}
                  width={PW / 25 - 1} height={M.top + PH - yOf(d)}
                  fill={C_POS} opacity={0.45} />
              );
            })}
            {/* idealised distributions */}
            <path d={pdfPath(cfg.dist.muNeg, cfg.dist.sdNeg)} fill="none" stroke={C_NEG} strokeWidth={2.5} />
            <path d={pdfPath(cfg.dist.muPos, cfg.dist.sdPos)} fill="none" stroke={C_POS} strokeWidth={2.5} />

            {/* cheapest threshold */}
            {showOptimal && (
              <line x1={sx(best.threshold)} x2={sx(best.threshold)} y1={M.top} y2={M.top + PH}
                stroke={C_OPT} strokeWidth={2.5} strokeDasharray="7 5" />
            )}
            {/* your threshold + handle */}
            <line x1={sx(threshold)} x2={sx(threshold)} y1={M.top - 6} y2={M.top + PH}
              stroke={C_THR} strokeWidth={3.5} />
            <circle cx={sx(threshold)} cy={M.top - 6} r={11} fill={C_THR} stroke="#fff" strokeWidth={2.5} />
            <text x={sx(threshold)} y={M.top - 22} fontSize={14} fontWeight={800}
              fill={C_THR} textAnchor="middle">{fmt(threshold)}</text>

            {/* axis */}
            <line x1={M.left} x2={M.left + PW} y1={M.top + PH} y2={M.top + PH} stroke="rgba(28,30,51,0.35)" />
            {[0, 0.25, 0.5, 0.75, 1].map((s) => (
              <text key={s} x={sx(s)} y={M.top + PH + 20} fontSize={13} fill="#5b5f7a" textAnchor="middle">
                {fmt(s)}
              </text>
            ))}
            <text x={M.left + PW / 2} y={H - 4} fontSize={14} fontWeight={700} fill="#1c1e33" textAnchor="middle">
              {t.scoreAxis}
            </text>
          </svg>
          <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>{t.densityCaption}</p>

          <Stats items={[
            [t.statThreshold, fmt(threshold)],
            [t.statPrecision, pct(metrics.precision)],
            [t.statRecall, pct(metrics.recall)],
            [t.statF1, pct(metrics.f1)],
            [t.statAccuracy, pct(metrics.accuracy)],
            [t.statCost, String(cost)],
            [t.statCostRatio, `${fmt(costRatio)}×`],
            [t.statCases, `${nPos} / ${nNeg}`],
          ]} />

          {([
            [t.statPrecision, metrics.precision],
            [t.statRecall, metrics.recall],
            [t.statF1, metrics.f1],
            [t.statAccuracy, metrics.accuracy],
          ] as [string, number][]).map(([label, v]) => (
            <div className="bar-row" key={label}>
              <span>{label}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: pct(v) }} />
              </div>
              <strong>{pct(v)}</strong>
            </div>
          ))}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start", marginTop: 18 }}>
            <div>
              <h3 style={{ margin: "0 0 6px" }}>{t.matrixTitle}</h3>
              <table className="matrix">
                <thead>
                  <tr>
                    <th>{t.actual} ↓ · {t.predicted} →</th>
                    <th>{t.posLabel[scenario]}</th>
                    <th>{t.negLabel[scenario]}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>{t.posLabel[scenario]}</th>
                    {cell(t.tp, confusion.tp, "#e2fbe9")}
                    {cell(t.fn, confusion.fn, "#ffe3e3")}
                  </tr>
                  <tr>
                    <th>{t.negLabel[scenario]}</th>
                    {cell(t.fp, confusion.fp, "#fff4e0")}
                    {cell(t.tn, confusion.tn, "#eef0fb")}
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h3 style={{ margin: "0 0 6px" }}>
                {t.curveTitle[curve]} · {t.aucLabel} {fmt(curveAuc, 3)}
              </h3>
              <svg viewBox={`0 0 ${CW} ${CH}`} className="canvas-box" style={{ maxWidth: CW }}
                role="img" aria-label={t.curveTitle[curve]}>
                {[0, 0.5, 1].map((g) => (
                  <g key={g}>
                    <line x1={CM.left + g * CPW} x2={CM.left + g * CPW} y1={CM.top} y2={CM.top + CPH}
                      stroke="rgba(28,30,51,0.12)" />
                    <line x1={CM.left} x2={CM.left + CPW} y1={CM.top + g * CPH} y2={CM.top + g * CPH}
                      stroke="rgba(28,30,51,0.12)" />
                    <text x={CM.left + g * CPW} y={CM.top + CPH + 18} fontSize={12} fill="#5b5f7a" textAnchor="middle">
                      {fmt(g, 1)}
                    </text>
                    <text x={CM.left - 6} y={CM.top + (1 - g) * CPH + 4} fontSize={12} fill="#5b5f7a" textAnchor="end">
                      {fmt(g, 1)}
                    </text>
                  </g>
                ))}
                {curve === "roc" && (
                  <line x1={CM.left} y1={CM.top + CPH} x2={CM.left + CPW} y2={CM.top}
                    stroke="#5b5f7a" strokeDasharray="5 5" />
                )}
                {curve === "pr" && (
                  <line x1={CM.left} y1={CM.top + CPH - (prevalencePct / 100) * CPH}
                    x2={CM.left + CPW} y2={CM.top + CPH - (prevalencePct / 100) * CPH}
                    stroke="#5b5f7a" strokeDasharray="5 5" />
                )}
                <polyline
                  points={curvePts.map((p) =>
                    `${(CM.left + p.x * CPW).toFixed(1)},${(CM.top + (1 - p.y) * CPH).toFixed(1)}`).join(" ")}
                  fill="none" stroke={C_THR} strokeWidth={2.5} />
                <circle cx={CM.left + currentPt.x * CPW} cy={CM.top + (1 - currentPt.y) * CPH}
                  r={7} fill={C_THR} stroke="#fff" strokeWidth={2.5} />
                <text x={CM.left + CPW / 2} y={CH - 4} fontSize={13} fontWeight={700}
                  fill="#1c1e33" textAnchor="middle">{t.curveX[curve]}</text>
                <text x={14} y={CM.top + CPH / 2} fontSize={13} fontWeight={700} fill="#1c1e33"
                  textAnchor="middle" transform={`rotate(-90 14 ${CM.top + CPH / 2})`}>
                  {t.curveY[curve]}
                </text>
              </svg>
            </div>
          </div>

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{done.medical ? "✅" : "⬜"} {t.checkMedical}</p>
          <p style={{ margin: "2px 0" }}>{done.spam ? "✅" : "⬜"} {t.checkSpam}</p>
          <p style={{ margin: "8px 0 2px", color: "#5b5f7a" }}>
            {constraintsOk ? "✅" : "⬜"} {t.checkConstraints(scenario)}<br />
            {costOk ? "✅" : "⬜"} {t.checkCost} ({fmt(costRatio)}×)<br />
            {asymOk ? "✅" : "⬜"} {t.checkAsymmetry(scenario)}<br />
            {atScenarioPrevalence ? "✅" : "⬜"} {t.checkPrevalence(scenario)}
          </p>
        </div>

        <div className="lab-controls">
          <Seg
            label={t.scenarioLabel}
            value={scenario}
            options={[
              { value: "medical" as const, label: t.medical },
              { value: "spam" as const, label: t.spam },
            ]}
            onChange={applyScenario}
          />
          <Slider label={t.thresholdLabel} value={threshold} display={fmt(threshold)}
            min={0} max={1} step={0.005} onChange={setThreshold} />
          <Slider label={t.costFNLabel[scenario]} value={costFN} display={String(costFN)}
            min={1} max={50} step={1} onChange={setCostFN} />
          <Slider label={t.costFPLabel[scenario]} value={costFP} display={String(costFP)}
            min={1} max={50} step={1} onChange={setCostFP} />
          <Slider label={t.prevalenceLabel} value={prevalencePct} display={pct(prevalencePct / 100)}
            min={1} max={60} step={1} onChange={setPrevalencePct} />
          <Seg
            label={t.curveLabel}
            value={curve}
            options={[
              { value: "pr" as const, label: "Precision–Recall" },
              { value: "roc" as const, label: "ROC" },
            ]}
            onChange={setCurve}
          />
          <Toggle label={t.showOptimal} checked={showOptimal} onChange={setShowOptimal} />
          <div className="button-row">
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
