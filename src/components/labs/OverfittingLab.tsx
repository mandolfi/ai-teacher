"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  evaluateFit, makeRegressionData, predictPolynomial, trueFunction,
} from "../../lib/labs/overfitting";
import type { Lang } from "../../data/types";
import { LabIntro, Slider, Stats, Toggle, fmt, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Polynomial regression on y = sin(2*pi*x) + noise, x in [-1, 1].     */
/* The fit is exact ridge regression (normal equations, Chebyshev     */
/* basis — see src/lib/labs/overfitting.ts). Training points are the   */
/* first n of a fixed seeded pool, so raising n adds points; the       */
/* validation set is a separate seeded sample of 160 points.           */
/*                                                                     */
/* Objective (tuned numerically on the default seed):                  */
/*  1) degree 12, lambda ~ 0, n <= 25, noise >= 0.30 -> gap >= 0.40    */
/*     (default data: train MSE 0.036, validation MSE 2.26)            */
/*  2) noise >= 0.30, n <= 40, validation MSE <= 0.25, gap <= 0.15     */
/*     (degree 7-9, or degree 12 with lambda ~ 0.03 and n >= 25,       */
/*      or more data with a moderate degree)                           */
/* ------------------------------------------------------------------ */

const TRAIN_POOL = 80;
const VAL_N = 160;
const VAL_SEED = 999;
const DEFAULT_SEED = 12345;

const C_TRAIN = "#3867d6";
const C_VAL = "#e67e22";
const C_FIT = "#6c5ce7";
const C_TRUE = "#8a8fa8";

/* chart geometry (SVG logical units) */
const W = 720, H = 440;
const M = { left: 52, right: 16, top: 14, bottom: 44 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const Y_MAX = 2.4;
const px = (x: number) => M.left + ((x + 1) / 2) * PW;
const py = (y: number) =>
  M.top + (1 - (Math.max(-Y_MAX, Math.min(Y_MAX, y)) + Y_MAX) / (2 * Y_MAX)) * PH;

interface Strings {
  intro: string;
  goal: string;
  legendTrain: string;
  legendVal: string;
  legendFit: string;
  legendTrue: string;
  chartAria: string;
  degree: string;
  nTrain: string;
  noise: string;
  lambda: string;
  lambdaOff: string;
  showTrue: string;
  showVal: string;
  newData: string;
  reset: string;
  statTrainMse: string;
  statValMse: string;
  statGap: string;
  statParams: string;
  statWeights: string;
  barCaption: string;
  checklistTitle: string;
  partA: string;
  partB: string;
  noteDefault: string;
  noteUnderfit: string;
  noteOverfit: (train: string, val: string) => string;
  noteLambda: string;
  noteGoodButConstraints: string;
  noteGood: string;
  clipped: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "The blue dots are measurements of a hidden curve, y = sin(2πx), blurred by noise. The orange rings are 160 validation points the model never trains on. You fit a polynomial by exact ridge regression: choose its degree, how many training points it may use, how noisy the measurements are, and the regularisation strength λ, which penalises large coefficients. Watch the training error and the validation error move in opposite directions.",
    goal:
      "Two steps, with noise at least 0.30 throughout. ① Make it overfit: degree 12, λ = 0, at most 25 training points, until the gap (validation MSE − training MSE) reaches 0.40. ② Cure it: with at most 40 training points, get validation MSE ≤ 0.25 and gap ≤ 0.15 — by lowering the degree, by regularising with λ, by adding data, or a mix.",
    legendTrain: "Training points",
    legendVal: "Validation points",
    legendFit: "Fitted polynomial",
    legendTrue: "True curve sin(2πx)",
    chartAria:
      "Scatter plot with training points, validation points, the true sine curve and the fitted polynomial.",
    degree: "Polynomial degree",
    nTrain: "Training points",
    noise: "Noise σ (standard deviation)",
    lambda: "Regularisation λ (log scale)",
    lambdaOff: "0 (off)",
    showTrue: "Show the true curve",
    showVal: "Show validation points",
    newData: "New dataset (new seed)",
    reset: "Reset controls",
    statTrainMse: "Train MSE",
    statValMse: "Validation MSE",
    statGap: "Gap (val − train)",
    statParams: "Parameters",
    statWeights: "Σ w² (coeff. size)",
    barCaption:
      "Bar length grows with √MSE so both bars stay readable. The validation bar is the one that counts: it measures points the model has never seen.",
    checklistTitle: "Objective",
    partA: "Overfit: degree 12, λ ≈ 0, n ≤ 25, noise ≥ 0.30, gap ≥ 0.40",
    partB: "Cure: noise ≥ 0.30, n ≤ 40, validation MSE ≤ 0.25, gap ≤ 0.15",
    noteDefault:
      "Training MSE only ever rewards fitting the points you already have. The gap between the two errors is the price of flexibility: a model can memorise noise and still look perfect on its own training data.",
    noteUnderfit:
      "Underfitting: a degree this low cannot bend enough to follow two full sine waves, so both errors stay high. This is bias — the model is too simple for the pattern, and no amount of data fixes a shape it cannot express.",
    noteOverfit: (train, val) =>
      `There it is: training MSE ${train} looks excellent, but validation MSE is ${val}. The polynomial is threading itself through the noise, swinging wildly between and beyond the training points (watch the edges). Σ w² explodes: huge cancelling coefficients are the fingerprint of overfitting.`,
    noteLambda:
      "Strong λ shrinks every coefficient toward zero, so the curve can no longer chase individual noisy points. Too much λ and the curve flattens into underfitting again — regularisation is a dial, not a switch: find where validation MSE bottoms out.",
    noteGoodButConstraints:
      "The fit itself is good now — but the objective insists on noise ≥ 0.30 and at most 40 training points. Turning the noise down or flooding the model with data would dodge the problem instead of solving it.",
    noteGood:
      "That is the sweet spot: flexible enough for the sine, restrained enough to ignore the noise. Notice validation MSE cannot fall below roughly σ² — the noise in the validation points themselves is irreducible error.",
    clipped: "The fitted curve leaves the chart area — its values there are far outside ±2.4.",
    win:
      "Exactly the trade-off every ML practitioner tunes: capacity (degree), data (n) and regularisation (λ) all control the same gap. Training error alone would have told you the overfitted model was the best one — validation data is what exposes the lie.",
  },
  it: {
    intro:
      "I punti blu sono misure di una curva nascosta, y = sin(2πx), offuscate dal rumore. Gli anelli arancioni sono 160 punti di validazione su cui il modello non si allena mai. Tu adatti un polinomio con regressione ridge esatta: scegli il grado, quanti punti di training può usare, quanto sono rumorose le misure e la forza di regolarizzazione λ, che penalizza i coefficienti grandi. Osserva errore di training ed errore di validazione muoversi in direzioni opposte.",
    goal:
      "Due passi, con rumore almeno 0,30 per tutto il tempo. ① Fallo andare in overfitting: grado 12, λ = 0, al massimo 25 punti di training, finché il gap (MSE validazione − MSE training) raggiunge 0,40. ② Curarlo: con al massimo 40 punti di training, porta l'MSE di validazione ≤ 0,25 e il gap ≤ 0,15 — abbassando il grado, regolarizzando con λ, aggiungendo dati, o un misto.",
    legendTrain: "Punti di training",
    legendVal: "Punti di validazione",
    legendFit: "Polinomio adattato",
    legendTrue: "Curva vera sin(2πx)",
    chartAria:
      "Grafico a dispersione con punti di training, punti di validazione, la curva seno vera e il polinomio adattato.",
    degree: "Grado del polinomio",
    nTrain: "Punti di training",
    noise: "Rumore σ (deviazione standard)",
    lambda: "Regolarizzazione λ (scala log)",
    lambdaOff: "0 (spenta)",
    showTrue: "Mostra la curva vera",
    showVal: "Mostra i punti di validazione",
    newData: "Nuovo dataset (nuovo seed)",
    reset: "Ripristina controlli",
    statTrainMse: "MSE training",
    statValMse: "MSE validazione",
    statGap: "Gap (val − train)",
    statParams: "Parametri",
    statWeights: "Σ w² (dim. coeff.)",
    barCaption:
      "La lunghezza delle barre cresce con √MSE, così restano entrambe leggibili. La barra che conta è quella di validazione: misura punti che il modello non ha mai visto.",
    checklistTitle: "Obiettivo",
    partA: "Overfitting: grado 12, λ ≈ 0, n ≤ 25, rumore ≥ 0,30, gap ≥ 0,40",
    partB: "Cura: rumore ≥ 0,30, n ≤ 40, MSE validazione ≤ 0,25, gap ≤ 0,15",
    noteDefault:
      "L'MSE di training premia solo l'adattamento ai punti che hai già. Il gap tra i due errori è il prezzo della flessibilità: un modello può memorizzare il rumore e sembrare comunque perfetto sui propri dati di training.",
    noteUnderfit:
      "Underfitting: un grado così basso non può piegarsi abbastanza da seguire due onde seno complete, quindi entrambi gli errori restano alti. Questo è il bias: il modello è troppo semplice per il pattern, e nessun dato in più corregge una forma che non può esprimere.",
    noteOverfit: (train, val) =>
      `Eccolo: l'MSE di training ${train} sembra ottimo, ma l'MSE di validazione è ${val}. Il polinomio si infila nel rumore, oscillando selvaggiamente tra i punti di training e oltre (guarda i bordi). Σ w² esplode: coefficienti enormi che si cancellano sono l'impronta dell'overfitting.`,
    noteLambda:
      "Un λ forte restringe ogni coefficiente verso zero, così la curva non può più inseguire i singoli punti rumorosi. Troppo λ e la curva si appiattisce di nuovo in underfitting: la regolarizzazione è una manopola, non un interruttore — trova dove l'MSE di validazione tocca il minimo.",
    noteGoodButConstraints:
      "L'adattamento ora è buono — ma l'obiettivo insiste su rumore ≥ 0,30 e al massimo 40 punti di training. Abbassare il rumore o inondare il modello di dati aggirerebbe il problema invece di risolverlo.",
    noteGood:
      "Questo è il punto giusto: abbastanza flessibile per il seno, abbastanza contenuto da ignorare il rumore. Nota che l'MSE di validazione non può scendere sotto circa σ²: il rumore nei punti di validazione stessi è errore irriducibile.",
    clipped: "La curva adattata esce dall'area del grafico: là i suoi valori sono molto oltre ±2,4.",
    win:
      "Esattamente il compromesso che ogni praticante ML regola: capacità (grado), dati (n) e regolarizzazione (λ) controllano tutti lo stesso gap. L'errore di training da solo ti avrebbe detto che il modello in overfitting era il migliore: sono i dati di validazione a smascherare la bugia.",
  },
  de: {
    intro:
      "Die blauen Punkte sind Messungen einer verborgenen Kurve, y = sin(2πx), durch Rauschen verwischt. Die orangen Ringe sind 160 Validierungspunkte, auf denen das Modell nie trainiert. Du passt ein Polynom per exakter Ridge-Regression an: Wähle seinen Grad, wie viele Trainingspunkte es nutzen darf, wie verrauscht die Messungen sind und die Regularisierungsstärke λ, die große Koeffizienten bestraft. Beobachte, wie Trainingsfehler und Validierungsfehler sich in entgegengesetzte Richtungen bewegen.",
    goal:
      "Zwei Schritte, durchgehend mit Rauschen mindestens 0,30. ① Bringe es zum Overfitting: Grad 12, λ = 0, höchstens 25 Trainingspunkte, bis die Lücke (Validierungs-MSE − Trainings-MSE) 0,40 erreicht. ② Heile es: mit höchstens 40 Trainingspunkten, Validierungs-MSE ≤ 0,25 und Lücke ≤ 0,15 — durch niedrigeren Grad, Regularisierung mit λ, mehr Daten oder eine Mischung.",
    legendTrain: "Trainingspunkte",
    legendVal: "Validierungspunkte",
    legendFit: "Angepasstes Polynom",
    legendTrue: "Wahre Kurve sin(2πx)",
    chartAria:
      "Streudiagramm mit Trainingspunkten, Validierungspunkten, der wahren Sinuskurve und dem angepassten Polynom.",
    degree: "Polynomgrad",
    nTrain: "Trainingspunkte",
    noise: "Rauschen σ (Standardabweichung)",
    lambda: "Regularisierung λ (Log-Skala)",
    lambdaOff: "0 (aus)",
    showTrue: "Wahre Kurve zeigen",
    showVal: "Validierungspunkte zeigen",
    newData: "Neuer Datensatz (neuer Seed)",
    reset: "Regler zurücksetzen",
    statTrainMse: "Trainings-MSE",
    statValMse: "Validierungs-MSE",
    statGap: "Lücke (Val − Train)",
    statParams: "Parameter",
    statWeights: "Σ w² (Koeff.-Größe)",
    barCaption:
      "Die Balkenlänge wächst mit √MSE, damit beide Balken lesbar bleiben. Der Validierungsbalken zählt: Er misst Punkte, die das Modell nie gesehen hat.",
    checklistTitle: "Ziel",
    partA: "Overfitting: Grad 12, λ ≈ 0, n ≤ 25, Rauschen ≥ 0,30, Lücke ≥ 0,40",
    partB: "Heilung: Rauschen ≥ 0,30, n ≤ 40, Validierungs-MSE ≤ 0,25, Lücke ≤ 0,15",
    noteDefault:
      "Die Trainings-MSE belohnt nur das Anpassen an Punkte, die du schon hast. Die Lücke zwischen den beiden Fehlern ist der Preis der Flexibilität: Ein Modell kann sich Rauschen merken und auf seinen eigenen Trainingsdaten trotzdem perfekt aussehen.",
    noteUnderfit:
      "Underfitting: Ein so niedriger Grad kann sich nicht genug biegen, um zwei vollen Sinuswellen zu folgen, also bleiben beide Fehler hoch. Das ist Bias: Das Modell ist zu einfach für das Muster, und keine Datenmenge repariert eine Form, die es nicht ausdrücken kann.",
    noteOverfit: (train, val) =>
      `Da ist es: Die Trainings-MSE ${train} sieht hervorragend aus, aber die Validierungs-MSE ist ${val}. Das Polynom fädelt sich durch das Rauschen und schwingt wild zwischen und jenseits der Trainingspunkte (schau dir die Ränder an). Σ w² explodiert: Riesige, sich aufhebende Koeffizienten sind der Fingerabdruck des Overfitting.`,
    noteLambda:
      "Starkes λ schrumpft jeden Koeffizienten gegen null, sodass die Kurve einzelnen verrauschten Punkten nicht mehr nachjagen kann. Zu viel λ, und die Kurve flacht wieder ins Underfitting ab — Regularisierung ist ein Drehregler, kein Schalter: Finde, wo die Validierungs-MSE ihr Minimum hat.",
    noteGoodButConstraints:
      "Die Anpassung selbst ist jetzt gut — aber das Ziel besteht auf Rauschen ≥ 0,30 und höchstens 40 Trainingspunkten. Das Rauschen zu senken oder das Modell mit Daten zu fluten würde das Problem umgehen statt es zu lösen.",
    noteGood:
      "Das ist der Sweet Spot: flexibel genug für den Sinus, zurückhaltend genug, um das Rauschen zu ignorieren. Beachte: Die Validierungs-MSE kann nicht unter ungefähr σ² fallen — das Rauschen in den Validierungspunkten selbst ist irreduzibler Fehler.",
    clipped: "Die angepasste Kurve verlässt den Diagrammbereich — ihre Werte dort liegen weit außerhalb von ±2,4.",
    win:
      "Genau der Kompromiss, den jede ML-Praktikerin einstellt: Kapazität (Grad), Daten (n) und Regularisierung (λ) steuern alle dieselbe Lücke. Der Trainingsfehler allein hätte dir gesagt, das überangepasste Modell sei das beste — Validierungsdaten entlarven die Lüge.",
  },
};

export default function OverfittingLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [degree, setDegree] = useState(3);
  const [nTrain, setNTrain] = useState(20);
  const [noise, setNoise] = useState(0.35);
  const [lambdaExp, setLambdaExp] = useState(-7); // -7 encodes lambda = 0
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [showTrue, setShowTrue] = useState(true);
  const [showVal, setShowVal] = useState(true);
  const [partA, setPartA] = useState(false);
  const [partB, setPartB] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);

  const lambda = lambdaExp <= -6.75 ? 0 : Math.pow(10, lambdaExp);

  const train = useMemo(
    () => makeRegressionData(TRAIN_POOL, noise, seed).slice(0, nTrain),
    [noise, seed, nTrain],
  );
  const validation = useMemo(
    () => makeRegressionData(VAL_N, noise, VAL_SEED),
    [noise],
  );
  const fit = useMemo(
    () => evaluateFit(train, validation, degree, lambda),
    [train, validation, degree, lambda],
  );
  const weightSq = fit.coeffs.reduce((s, w) => s + w * w, 0);

  /* objective tracking */
  useEffect(() => {
    if (
      !partA && degree >= 12 && lambda <= 1e-4 && nTrain <= 25 &&
      noise >= 0.3 && fit.gap >= 0.4
    ) setPartA(true);
  }, [partA, degree, lambda, nTrain, noise, fit.gap]);

  useEffect(() => {
    if (
      !partB && noise >= 0.3 && nTrain <= 40 &&
      fit.valMse <= 0.25 && fit.gap <= 0.15
    ) setPartB(true);
  }, [partB, noise, nTrain, fit.valMse, fit.gap]);

  useEffect(() => {
    if (partA && partB && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [partA, partB, won, onComplete]);

  /* chart paths */
  const curve = (f: (x: number) => number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = -1 + (2 * i) / 160;
      pts.push(`${i === 0 ? "M" : "L"}${px(x).toFixed(1)},${py(f(x)).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const fitPath = curve((x) => predictPolynomial(fit.coeffs, x));
  const truePath = curve(trueFunction);
  const clipped = useMemo(() => {
    for (let i = 0; i <= 160; i++) {
      if (Math.abs(predictPolynomial(fit.coeffs, -1 + (2 * i) / 160)) > Y_MAX)
        return true;
    }
    return false;
  }, [fit.coeffs]);

  const goodFit = fit.valMse <= 0.25 && fit.gap <= 0.15;
  let note: string;
  if (fit.gap >= 0.4) note = t.noteOverfit(fmt(fit.trainMse, 3), fmt(fit.valMse, 3));
  else if (goodFit && (noise < 0.3 || nTrain > 40)) note = t.noteGoodButConstraints;
  else if (goodFit) note = t.noteGood;
  else if (degree <= 3) note = t.noteUnderfit;
  else if (lambda >= 0.05) note = t.noteLambda;
  else note = t.noteDefault;

  const dot = (color: string, hollow = false) => (
    <span
      aria-hidden
      style={{
        display: "inline-block", width: 12, height: 12, borderRadius: "50%",
        background: hollow ? "transparent" : color,
        border: `2px solid ${color}`,
        marginRight: 6, verticalAlign: -2,
      }}
    />
  );
  const barWidth = (mseVal: number) =>
    `${Math.min(100, Math.sqrt(Math.max(0, mseVal) / 2.5) * 100)}%`;

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ margin: "0 0 8px", fontWeight: 600 }}>
            {dot(C_TRAIN)}{t.legendTrain}{"   "}
            {dot(C_VAL, true)}{t.legendVal}{"   "}
            <span aria-hidden style={{ color: C_FIT, fontWeight: 900 }}>— </span>
            {t.legendFit}{"   "}
            <span aria-hidden style={{ color: C_TRUE, fontWeight: 900 }}>- - </span>
            {t.legendTrue}
          </p>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={t.chartAria}
            style={{
              width: "100%", height: "auto", display: "block",
              background: "#f7f8ff", border: "2px solid #dfe2f5",
              borderRadius: 16,
            }}
          >
            {[-2, -1, 0, 1, 2].map((y) => (
              <g key={y}>
                <line x1={M.left} x2={M.left + PW} y1={py(y)} y2={py(y)}
                  stroke="rgba(28,30,51,0.12)" />
                <text x={M.left - 8} y={py(y) + 4} textAnchor="end"
                  fontSize={13} fill="#5b5f7a">{y}</text>
              </g>
            ))}
            {[-1, -0.5, 0, 0.5, 1].map((x) => (
              <text key={x} x={px(x)} y={M.top + PH + 22} textAnchor="middle"
                fontSize={13} fill="#5b5f7a">{x}</text>
            ))}
            <rect x={M.left} y={M.top} width={PW} height={PH} fill="none"
              stroke="rgba(28,30,51,0.35)" />
            {showTrue && (
              <path d={truePath} fill="none" stroke={C_TRUE} strokeWidth={2}
                strokeDasharray="7 5" />
            )}
            {showVal && validation.map((p, i) => (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={3.5} fill="none"
                stroke={C_VAL} strokeWidth={1.6} opacity={0.75} />
            ))}
            <path d={fitPath} fill="none" stroke={C_FIT} strokeWidth={3}
              strokeLinejoin="round" />
            {train.map((p, i) => (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={5} fill={C_TRAIN}
                stroke="#fff" strokeWidth={1.5} />
            ))}
          </svg>
          {clipped && (
            <p style={{ color: "#b3541e", fontWeight: 600, margin: "6px 0 0" }}>
              ⚠ {t.clipped}
            </p>
          )}
          <Stats
            items={[
              [t.statTrainMse, fmt(fit.trainMse, 3)],
              [t.statValMse, fmt(fit.valMse, 3)],
              [t.statGap, fmt(fit.gap, 3)],
              [t.statParams, String(degree + 1)],
              [t.statWeights, fmt(weightSq, 2)],
            ]}
          />
          <div className="bar-row">
            <span>{dot(C_TRAIN)}{t.statTrainMse}</span>
            <div className="bar-track">
              <div className="bar-fill"
                style={{ width: barWidth(fit.trainMse), background: C_TRAIN }} />
            </div>
            <strong>{fmt(fit.trainMse, 3)}</strong>
          </div>
          <div className="bar-row">
            <span>{dot(C_VAL, true)}{t.statValMse}</span>
            <div className="bar-track">
              <div className="bar-fill"
                style={{ width: barWidth(fit.valMse), background: C_VAL }} />
            </div>
            <strong>{fmt(fit.valMse, 3)}</strong>
          </div>
          <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>{t.barCaption}</p>

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{partA ? "✅" : "⬜"} {t.partA}</p>
          <p style={{ margin: "2px 0" }}>{partB ? "✅" : "⬜"} {t.partB}</p>
        </div>

        <div className="lab-controls">
          <Slider label={t.degree} value={degree} display={String(degree)}
            min={1} max={12} step={1} onChange={setDegree} />
          <Slider label={t.nTrain} value={nTrain} display={String(nTrain)}
            min={10} max={80} step={5} onChange={setNTrain} />
          <Slider label={t.noise} value={noise} display={fmt(noise, 2)}
            min={0} max={0.6} step={0.05} onChange={setNoise} />
          <Slider
            label={t.lambda}
            value={lambdaExp}
            display={lambda === 0 ? t.lambdaOff : fmt(lambda, lambda < 0.01 ? 4 : 3)}
            min={-7} max={-0.5} step={0.25} onChange={setLambdaExp}
          />
          <Toggle label={t.showTrue} checked={showTrue} onChange={setShowTrue} />
          <Toggle label={t.showVal} checked={showVal} onChange={setShowVal} />
          <div className="button-row">
            <button type="button" className="btn small"
              onClick={() => setSeed((s) => s + 7919)}>
              {t.newData}
            </button>
            <button type="button" className="btn small"
              onClick={() => {
                setDegree(3); setNTrain(20); setNoise(0.35);
                setLambdaExp(-7); setSeed(DEFAULT_SEED);
              }}>
              {t.reset}
            </button>
          </div>
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
