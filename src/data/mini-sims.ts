import type { Lang } from "./types";

/**
 * Mini-simulazioni manipolabili da inserire DENTRO le lezioni (una per
 * capitolo): un parametro (a volte due) -> risultato numerico immediato,
 * calcolato da un modello semplificato dichiarato nel testo introduttivo.
 * Niente quiz travestiti: si muove un parametro e si osserva l'effetto.
 *
 * I dati (testi, range, coefficienti) sono separati dal calcolo:
 * `computeSim(engine, params, coeffs)` è una funzione pura e deterministica,
 * così è testabile da scripts/test-mini-sims.mjs senza React.
 */

export type L3 = Record<Lang, string>;

const L = (en: string, it: string, de: string): L3 => ({ en, it, de });

/** Aggiunge a ogni intro la dichiarazione di modello semplificato. */
const intro = (en: string, it: string, de: string): L3 => ({
  en: `${en} Simplified model: the numbers illustrate the mechanism, they are not measurements of a real system.`,
  it: `${it} Modello semplificato: i numeri illustrano il meccanismo, non sono misure di un sistema reale.`,
  de: `${de} Vereinfachtes Modell: Die Zahlen veranschaulichen den Mechanismus, sie sind keine Messwerte eines echten Systems.`,
});

export interface MiniSimParam {
  label: L3;
  min: number;
  max: number;
  step: number;
  initial: number;
  unit?: string;
}

export interface MiniSimRegime {
  /** Fine del regime come frazione 0..1 del range del parametro principale. */
  upTo: number;
  /** Frase "cosa notare" mostrata in questo regime. */
  note: L3;
}

export interface MiniSim {
  id: string;
  chapterKey: string;
  icon: string;
  title: L3;
  intro: L3;
  param: MiniSimParam;
  secondParam?: MiniSimParam;
  /** Nome del motore di calcolo (vedi computeSim). */
  engine: string;
  /** Coefficienti numerici del modello semplificato. */
  coeffs: Record<string, number>;
  resultLabel: L3;
  resultUnit?: string;
  resultDecimals?: number;
  /** Scala 0..resultMax per la barra del risultato principale, se sensata. */
  resultMax?: number;
  secondaryLabel?: L3;
  secondaryUnit?: string;
  secondaryDecimals?: number;
  secondaryMax?: number;
  /** true se primario e secondario condividono la scala (curva doppia). */
  secondarySameScale?: boolean;
  /** Esattamente 3 regimi: basso / intermedio / alto. */
  regimes: [MiniSimRegime, MiniSimRegime, MiniSimRegime];
}

export interface SimResult {
  primary: number;
  secondary?: number;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const sigmoid = (v: number) => 1 / (1 + Math.exp(-v));

/**
 * Calcolo puro e deterministico. `params[0]` è il parametro principale,
 * `params[1]` l'eventuale secondo parametro. Lancia un errore per motori
 * sconosciuti; i valori in ingresso vengono resi finiti e limitati dove serve.
 */
export function computeSim(
  engine: string,
  params: number[],
  coeffs: Record<string, number>,
): SimResult {
  const x = Number.isFinite(params[0]) ? params[0] : 0;
  const y = Number.isFinite(params[1]) ? params[1] : 0;
  const c = (name: string, fallback: number) =>
    Number.isFinite(coeffs[name]) ? coeffs[name] : fallback;

  switch (engine) {
    // adv-0 Fondamenti e dati: etichette sbagliate -> accuratezza.
    case "label-noise": {
      const noise = clamp(x, 0, 100);
      const accuracy = clamp(
        c("ceiling", 92) - c("slope", 0.55) * noise - c("quad", 0.008) * noise * noise,
        5, 99,
      );
      return { primary: accuracy, secondary: c("gapBase", 2) + c("gapSlope", 0.3) * noise };
    }
    // adv-1 Paradigmi: dimensione training set (in migliaia) -> errore.
    case "training-size": {
      const n = Math.max(0.01, x);
      const err = (v: number) => c("floor", 7) + c("scale", 9) / Math.sqrt(v);
      return { primary: err(n), secondary: err(n) - err(2 * n) };
    }
    // adv-2 Algoritmi classici: K in KNN -> accuratezza (ottimo interno) e varianza del voto.
    case "knn-k": {
      const k = Math.max(1, x);
      const accuracy = clamp(
        c("peak", 88) - c("curv", 3) * Math.log(k / c("opt", 9)) ** 2, 5, 99,
      );
      return { primary: accuracy, secondary: c("varScale", 18) / Math.sqrt(k) };
    }
    // adv-3 Basi NN: learning rate -> passi a convergenza su una quadratica.
    // fattore per passo |1 - gain*lr|: oltre 2/gain diverge.
    case "learning-rate": {
      const lr = Math.max(0, x);
      const factor = Math.abs(1 - c("gain", 5) * lr);
      const cap = c("cap", 300);
      const steps =
        factor >= 1
          ? cap
          : factor === 0
            ? c("base", 6)
            : Math.min(cap, c("base", 6) + Math.log(c("target", 0.01)) / Math.log(factor));
      const finalLoss = Math.min(
        c("lossCap", 200), 100 * factor ** c("horizon", 30),
      );
      return { primary: steps, secondary: finalLoss };
    }
    // adv-4 Architetture: profondità (+ larghezza) -> accuratezza e parametri.
    case "depth": {
      const layers = Math.max(1, x);
      const width = y > 0 ? y : c("refWidth", 512);
      const accuracy = clamp(
        c("peak", 89) - c("curv", 2.5) * Math.log(layers / c("opt", 16)) ** 2 +
          c("widthGain", 1.5) * Math.log(width / c("refWidth", 512)),
        5, 99,
      );
      const paramsM =
        c("embedM", 20) + layers * c("perLayerM", 0.52) * (width / c("refWidth", 512)) ** 2;
      return { primary: accuracy, secondary: paramsM };
    }
    // adv-5 Language models: temperatura -> entropia e probabilità del token top.
    // Distribuzione: un token favorito, `alternatives` alternative equiprobabili.
    case "temperature": {
      const t = Math.max(0, x);
      const alt = c("alternatives", 7);
      const pTop = t === 0 ? 1 : 1 / (1 + alt * Math.exp(-c("gap", 1.6) / t));
      const pOther = (1 - pTop) / alt;
      const entropy =
        (pTop > 0 ? -pTop * Math.log2(pTop) : 0) +
        (pOther > 0 ? -(1 - pTop) * Math.log2(pOther) : 0);
      return { primary: entropy, secondary: pTop * 100 };
    }
    // adv-6 Agenti: budget di passi (+ affidabilità) -> successo e costo.
    case "agent-budget": {
      const steps = Math.max(0, x);
      const reliability = y > 0 ? clamp(y, 1, 100) : 90;
      const success =
        c("maxSuccess", 97) *
        (1 - Math.exp((-steps * (reliability / 100)) / c("tau", 8)));
      return { primary: success, secondary: steps * c("costPerStep", 0.06) };
    }
    // adv-7 RAG: chunk size (+ top-k) -> recall e token di contesto.
    case "rag-chunk": {
      const chunk = Math.max(10, x);
      const k = Math.max(1, y || 4);
      const recall = clamp(
        c("base", 78) - c("curv", 6) * Math.log(chunk / c("opt", 500)) ** 2 +
          c("topkGain", 4) * Math.log2(k),
        2, 97,
      );
      return { primary: recall, secondary: chunk * k };
    }
    // adv-8 Percezione: soglia di detection -> precision / recall.
    case "detection-threshold": {
      const t = clamp(x, 0, 1);
      const precision =
        c("pMin", 52) + (c("pMax", 99) - c("pMin", 52)) *
          sigmoid((t - c("pMid", 0.45)) / c("pWidth", 0.12));
      const recall = c("rMax", 99) * sigmoid(-(t - c("rMid", 0.62)) / c("rWidth", 0.11));
      return { primary: precision, secondary: recall };
    }
    // adv-9 Sicurezza: soglia di moderazione -> falsi positivi / contenuti dannosi persi.
    case "moderation-threshold": {
      const t = clamp(x, 0, 1);
      const falsePositives = c("fpScale", 16) * Math.exp(-c("fpDecay", 3.5) * t);
      const missed =
        c("fnBase", 0.5) + c("fnScale", 32) * sigmoid((t - c("fnMid", 0.55)) / c("fnWidth", 0.1));
      return { primary: falsePositives, secondary: missed };
    }
    // base-0: quantità di esempi -> bravura.
    case "base-examples": {
      const n = Math.max(0, x);
      const skill =
        c("base", 5) + (c("ceiling", 95) - c("base", 5)) * (1 - Math.exp(-n / c("tau", 90)));
      return { primary: skill, secondary: 20 * (1 - skill / 100) };
    }
    // base-1: giri di allenamento -> errori (con overfitting alla fine).
    case "base-epochs": {
      const rounds = Math.max(0, x);
      const errors =
        c("floor", 5) + c("scale", 34) * Math.exp(-rounds / c("tau", 7)) +
        c("overfit", 0.012) * Math.max(0, rounds - c("opt", 24)) ** 2;
      const memorized = 100 * (1 - Math.exp(-rounds / c("memTau", 18)));
      return { primary: errors, secondary: memorized };
    }
    // base-2: quanti vicini votano -> risposte giuste e stabilità del voto.
    case "base-neighbors": {
      const k = Math.max(1, x);
      const accuracy = clamp(
        c("peak", 90) - c("curv", 4) * Math.log(k / c("opt", 5)) ** 2, 5, 99,
      );
      return { primary: accuracy, secondary: 100 - c("varScale", 45) / Math.sqrt(k) };
    }
    // base-3: neuroni per strato (+ strati) -> capacità e connessioni.
    case "base-neurons": {
      const neurons = Math.max(1, x);
      const layers = Math.max(1, y || 3);
      const accuracy = clamp(
        c("ceiling", 93) - c("scale", 42) * Math.exp(-neurons / c("tau", 50)) +
          c("layerGain", 2) * Math.log(layers) -
          Math.max(0, neurons - c("overfitFrom", 160)) / 40 * (layers / 3),
        5, 99,
      );
      const connections = Math.round((layers - 1) * neurons * neurons + 10 * neurons);
      return { primary: accuracy, secondary: connections };
    }
    // base-4: dettagli nel prompt -> qualità della risposta.
    case "base-prompt": {
      const details = Math.max(0, x);
      const quality =
        c("base", 35) + c("gain", 60) * (1 - Math.exp(-details / c("tau", 3))) -
        c("verbosity", 0.8) * Math.max(0, details - 8) ** 2;
      const misunderstandings = Math.max(0.3, c("misScale", 6) * Math.exp(-details / 3.5));
      return { primary: clamp(quality, 0, 100), secondary: misunderstandings };
    }
    default:
      throw new Error(`computeSim: unknown engine "${engine}"`);
  }
}

/** Regime (0, 1 o 2) per un valore del parametro principale. */
export function regimeIndex(sim: MiniSim, value: number): 0 | 1 | 2 {
  const { min, max } = sim.param;
  const frac = max > min ? (value - min) / (max - min) : 0;
  if (frac <= sim.regimes[0].upTo) return 0;
  if (frac <= sim.regimes[1].upTo) return 1;
  return 2;
}

export const MINI_SIMS: MiniSim[] = [
  {
    id: "label-noise", chapterKey: "adv-0", icon: "🏷️",
    title: L("Wrong labels poison the model", "Le etichette sbagliate avvelenano il modello", "Falsche Labels vergiften das Modell"),
    intro: intro(
      "Move the share of wrongly labelled training examples and watch test accuracy.",
      "Muovi la quota di esempi di training etichettati male e osserva l'accuratezza sul test.",
      "Verschiebe den Anteil falsch beschrifteter Trainingsbeispiele und beobachte die Testgenauigkeit.",
    ),
    param: { label: L("Wrong labels", "Etichette sbagliate", "Falsche Labels"), min: 0, max: 50, step: 1, initial: 10, unit: "%" },
    engine: "label-noise",
    coeffs: { ceiling: 92, slope: 0.55, quad: 0.008, gapBase: 2, gapSlope: 0.3 },
    resultLabel: L("Test accuracy", "Accuratezza sul test", "Testgenauigkeit"),
    resultUnit: "%", resultDecimals: 1, resultMax: 100,
    secondaryLabel: L("Train–test gap", "Divario train–test", "Train–Test-Abstand"),
    secondaryUnit: " pp", secondaryDecimals: 1, secondaryMax: 20,
    regimes: [
      { upTo: 0.24, note: L("Notice: a few wrong labels barely hurt — the correct majority still dominates the pattern.", "Nota: poche etichette sbagliate fanno poco danno — la maggioranza corretta domina ancora lo schema.", "Beachte: Wenige falsche Labels schaden kaum — die korrekte Mehrheit dominiert noch das Muster.") },
      { upTo: 0.6, note: L("Notice: damage accelerates. The model starts learning the mistakes as if they were rules.", "Nota: il danno accelera. Il modello inizia a imparare gli errori come se fossero regole.", "Beachte: Der Schaden beschleunigt sich. Das Modell lernt die Fehler, als wären sie Regeln.") },
      { upTo: 1, note: L("Notice: with this much noise, more data of the same quality would not save it — fix the labels first.", "Nota: con così tanto rumore, altri dati della stessa qualità non lo salverebbero — prima si correggono le etichette.", "Beachte: Bei so viel Rauschen retten auch mehr Daten gleicher Qualität nichts — zuerst die Labels korrigieren.") },
    ],
  },
  {
    id: "training-size", chapterKey: "adv-1", icon: "📈",
    title: L("More data, diminishing returns", "Più dati, rendimenti decrescenti", "Mehr Daten, abnehmender Ertrag"),
    intro: intro(
      "Grow the training set and watch the test error fall — then flatten.",
      "Fai crescere il training set e osserva l'errore sul test scendere — poi appiattirsi.",
      "Lass die Trainingsmenge wachsen und beobachte, wie der Testfehler sinkt — und dann abflacht.",
    ),
    param: { label: L("Training examples", "Esempi di training", "Trainingsbeispiele"), min: 0.1, max: 10, step: 0.1, initial: 1, unit: "k" },
    engine: "training-size",
    coeffs: { floor: 7, scale: 9 },
    resultLabel: L("Test error", "Errore sul test", "Testfehler"),
    resultUnit: "%", resultDecimals: 1, resultMax: 40,
    secondaryLabel: L("Gain from doubling data", "Guadagno raddoppiando i dati", "Gewinn durch Verdopplung"),
    secondaryUnit: " pp", secondaryDecimals: 1, secondaryMax: 12,
    regimes: [
      { upTo: 0.18, note: L("Notice: at the start every extra batch of examples helps a lot — the curve is steep.", "Nota: all'inizio ogni gruppo di esempi in più aiuta molto — la curva è ripida.", "Beachte: Am Anfang hilft jede zusätzliche Beispielmenge stark — die Kurve ist steil.") },
      { upTo: 0.55, note: L("Notice: doubling the data now buys much less than the first doubling did.", "Nota: raddoppiare i dati ora rende molto meno del primo raddoppio.", "Beachte: Eine Verdopplung bringt jetzt viel weniger als die erste.") },
      { upTo: 1, note: L("Notice: the error approaches a floor. Past this point, better data or a better model beat more data.", "Nota: l'errore si avvicina a un pavimento. Oltre questo punto, dati migliori o un modello migliore battono più dati.", "Beachte: Der Fehler nähert sich einer Untergrenze. Ab hier schlagen bessere Daten oder ein besseres Modell mehr Daten.") },
    ],
  },
  {
    id: "knn-k", chapterKey: "adv-2", icon: "👥",
    title: L("K in KNN: how many neighbours vote?", "K in KNN: quanti vicini votano?", "K bei KNN: Wie viele Nachbarn stimmen ab?"),
    intro: intro(
      "Change how many nearest neighbours vote on each new point.",
      "Cambia quanti vicini più prossimi votano su ogni nuovo punto.",
      "Ändere, wie viele nächste Nachbarn über jeden neuen Punkt abstimmen.",
    ),
    param: { label: L("Neighbours K", "Vicini K", "Nachbarn K"), min: 1, max: 51, step: 2, initial: 9 },
    engine: "knn-k",
    coeffs: { peak: 88, opt: 9, curv: 3, varScale: 18 },
    resultLabel: L("Accuracy", "Accuratezza", "Genauigkeit"),
    resultUnit: "%", resultDecimals: 1, resultMax: 100,
    secondaryLabel: L("Vote variance", "Varianza del voto", "Abstimmungsvarianz"),
    secondaryUnit: " pp", secondaryDecimals: 1, secondaryMax: 20,
    regimes: [
      { upTo: 0.12, note: L("Notice: tiny K means one odd neighbour can flip the answer — high variance.", "Nota: K piccolo significa che un vicino strano può ribaltare la risposta — varianza alta.", "Beachte: Kleines K heißt: Ein einzelner Ausreißer kann die Antwort kippen — hohe Varianz.") },
      { upTo: 0.45, note: L("Notice: the sweet spot. Enough neighbours to cancel noise, few enough to stay local.", "Nota: il punto giusto. Abbastanza vicini per cancellare il rumore, pochi per restare locali.", "Beachte: Der Sweet Spot. Genug Nachbarn gegen Rauschen, wenige genug, um lokal zu bleiben.") },
      { upTo: 1, note: L("Notice: too many neighbours vote: distant classes outvote the local pattern — bias grows.", "Nota: votano troppi vicini: classi lontane superano lo schema locale — il bias cresce.", "Beachte: Zu viele Nachbarn stimmen ab: Ferne Klassen überstimmen das lokale Muster — der Bias wächst.") },
    ],
  },
  {
    id: "learning-rate", chapterKey: "adv-3", icon: "⛰️",
    title: L("Learning rate: steps to converge", "Learning rate: passi per convergere", "Lernrate: Schritte bis zur Konvergenz"),
    intro: intro(
      "Gradient descent on a quadratic bowl. Move the learning rate and watch the step count.",
      "Discesa del gradiente su una conca quadratica. Muovi il learning rate e osserva il numero di passi.",
      "Gradientenabstieg in einer quadratischen Senke. Verschiebe die Lernrate und beobachte die Schrittzahl.",
    ),
    param: { label: L("Learning rate", "Learning rate", "Lernrate"), min: 0.01, max: 0.5, step: 0.01, initial: 0.08 },
    engine: "learning-rate",
    coeffs: { gain: 5, base: 6, target: 0.01, cap: 300, horizon: 30, lossCap: 200 },
    resultLabel: L("Steps to converge", "Passi per convergere", "Schritte bis zur Konvergenz"),
    resultDecimals: 0, resultMax: 300,
    secondaryLabel: L("Loss after 30 steps", "Loss dopo 30 passi", "Loss nach 30 Schritten"),
    secondaryUnit: "%", secondaryDecimals: 1, secondaryMax: 200,
    regimes: [
      { upTo: 0.14, note: L("Notice: tiny steps always work but crawl — most of the budget is spent just getting there.", "Nota: passi minuscoli funzionano sempre ma strisciano — quasi tutto il budget va solo per arrivare.", "Beachte: Winzige Schritte funktionieren immer, kriechen aber — fast das ganze Budget geht für den Weg drauf.") },
      { upTo: 0.62, note: L("Notice: the useful zone. Bigger steps converge fast; past the optimum the loss starts oscillating.", "Nota: la zona utile. Passi più grandi convergono in fretta; oltre l'ottimo la loss inizia a oscillare.", "Beachte: Die nützliche Zone. Größere Schritte konvergieren schnell; jenseits des Optimums beginnt die Loss zu oszillieren.") },
      { upTo: 1, note: L("Notice: divergence. Each step overshoots further than the last — training explodes instead of learning.", "Nota: divergenza. Ogni passo supera il bersaglio più del precedente — il training esplode invece di imparare.", "Beachte: Divergenz. Jeder Schritt schießt weiter über das Ziel hinaus — das Training explodiert statt zu lernen.") },
    ],
  },
  {
    id: "depth", chapterKey: "adv-4", icon: "🏗️",
    title: L("Deeper network, better?", "Rete più profonda, migliore?", "Tieferes Netz, besser?"),
    intro: intro(
      "Add layers (and optionally width) and compare accuracy against parameter count.",
      "Aggiungi strati (e volendo larghezza) e confronta accuratezza e numero di parametri.",
      "Füge Schichten hinzu (optional auch Breite) und vergleiche Genauigkeit und Parameterzahl.",
    ),
    param: { label: L("Layers", "Strati", "Schichten"), min: 2, max: 48, step: 1, initial: 12 },
    secondParam: { label: L("Width (neurons per layer)", "Larghezza (neuroni per strato)", "Breite (Neuronen pro Schicht)"), min: 128, max: 1024, step: 64, initial: 512 },
    engine: "depth",
    coeffs: { peak: 89, opt: 16, curv: 2.5, widthGain: 1.5, refWidth: 512, embedM: 20, perLayerM: 0.52 },
    resultLabel: L("Validation accuracy", "Accuratezza di validazione", "Validierungsgenauigkeit"),
    resultUnit: "%", resultDecimals: 1, resultMax: 100,
    secondaryLabel: L("Parameters", "Parametri", "Parameter"),
    secondaryUnit: " M", secondaryDecimals: 1, secondaryMax: 120,
    regimes: [
      { upTo: 0.2, note: L("Notice: too shallow to compose complex features — accuracy is limited by capacity.", "Nota: troppo poco profonda per comporre feature complesse — l'accuratezza è limitata dalla capacità.", "Beachte: Zu flach, um komplexe Features zu komponieren — die Genauigkeit ist durch Kapazität begrenzt.") },
      { upTo: 0.62, note: L("Notice: depth pays off here, and width adds a little more — at a quadratic parameter cost.", "Nota: qui la profondità rende, e la larghezza aggiunge qualcosa — a un costo quadratico in parametri.", "Beachte: Hier zahlt sich Tiefe aus, und Breite bringt etwas mehr — zu quadratischen Parameterkosten.") },
      { upTo: 1, note: L("Notice: extra layers now mostly add parameters and overfitting risk, not accuracy.", "Nota: gli strati extra ora aggiungono soprattutto parametri e rischio di overfitting, non accuratezza.", "Beachte: Zusätzliche Schichten bringen jetzt vor allem Parameter und Overfitting-Risiko, keine Genauigkeit.") },
    ],
  },
  {
    id: "temperature", chapterKey: "adv-5", icon: "🎲",
    title: L("Temperature: predictable or wild?", "Temperatura: prevedibile o sfrenata?", "Temperatur: vorhersehbar oder wild?"),
    intro: intro(
      "Sampling temperature reshapes the next-token distribution. Watch entropy and the top token's share.",
      "La temperatura di sampling rimodella la distribuzione del prossimo token. Osserva entropia e quota del token favorito.",
      "Die Sampling-Temperatur formt die Verteilung des nächsten Tokens. Beobachte Entropie und Anteil des Top-Tokens.",
    ),
    param: { label: L("Temperature", "Temperatura", "Temperatur"), min: 0, max: 2, step: 0.05, initial: 0.8 },
    engine: "temperature",
    coeffs: { alternatives: 7, gap: 1.6 },
    resultLabel: L("Entropy", "Entropia", "Entropie"),
    resultUnit: " bit", resultDecimals: 2, resultMax: 3,
    secondaryLabel: L("Top-token probability", "Probabilità del token favorito", "Wahrscheinlichkeit des Top-Tokens"),
    secondaryUnit: "%", secondaryDecimals: 0, secondaryMax: 100,
    regimes: [
      { upTo: 0.2, note: L("Notice: near zero the model almost always picks its favourite token — safe, but repetitive.", "Nota: vicino a zero il modello sceglie quasi sempre il token favorito — sicuro, ma ripetitivo.", "Beachte: Nahe null wählt das Modell fast immer sein Lieblingstoken — sicher, aber repetitiv.") },
      { upTo: 0.65, note: L("Notice: the creative zone. Alternatives get a real chance while the favourite still leads.", "Nota: la zona creativa. Le alternative hanno una vera possibilità, ma il favorito resta in testa.", "Beachte: Die kreative Zone. Alternativen bekommen eine echte Chance, der Favorit führt aber noch.") },
      { upTo: 1, note: L("Notice: the distribution flattens toward uniform — variety turns into incoherence and hallucination risk.", "Nota: la distribuzione si appiattisce verso l'uniforme — la varietà diventa incoerenza e rischio di allucinazione.", "Beachte: Die Verteilung wird fast gleichförmig — Vielfalt kippt in Inkohärenz und Halluzinationsrisiko.") },
    ],
  },
  {
    id: "agent-budget", chapterKey: "adv-6", icon: "🤖",
    title: L("Agent step budget: success vs cost", "Budget di passi dell'agente: successo vs costo", "Schrittbudget des Agenten: Erfolg vs. Kosten"),
    intro: intro(
      "Give the agent more steps (and more reliable tools) and watch success saturate while cost grows linearly.",
      "Dai all'agente più passi (e strumenti più affidabili) e osserva il successo saturare mentre il costo cresce in modo lineare.",
      "Gib dem Agenten mehr Schritte (und zuverlässigere Tools) und beobachte, wie der Erfolg sättigt, während die Kosten linear wachsen.",
    ),
    param: { label: L("Step budget", "Budget di passi", "Schrittbudget"), min: 1, max: 40, step: 1, initial: 10 },
    secondParam: { label: L("Tool reliability", "Affidabilità degli strumenti", "Tool-Zuverlässigkeit"), min: 70, max: 99, step: 1, initial: 90, unit: "%" },
    engine: "agent-budget",
    coeffs: { maxSuccess: 97, tau: 8, costPerStep: 0.06 },
    resultLabel: L("Task success", "Successo del compito", "Aufgabenerfolg"),
    resultUnit: "%", resultDecimals: 1, resultMax: 100,
    secondaryLabel: L("Cost per task", "Costo per compito", "Kosten pro Aufgabe"),
    secondaryUnit: " $", secondaryDecimals: 2, secondaryMax: 2.4,
    regimes: [
      { upTo: 0.2, note: L("Notice: too few steps and the agent runs out of budget before finishing — failures are mostly 'gave up'.", "Nota: troppi pochi passi e l'agente finisce il budget prima di completare — i fallimenti sono soprattutto 'si è arreso'.", "Beachte: Zu wenige Schritte, und dem Agenten geht das Budget aus — Fehlschläge sind meist 'aufgegeben'.") },
      { upTo: 0.6, note: L("Notice: each extra step still buys real success, especially with reliable tools.", "Nota: ogni passo extra compra ancora successo vero, soprattutto con strumenti affidabili.", "Beachte: Jeder zusätzliche Schritt kauft noch echten Erfolg, besonders mit zuverlässigen Tools.") },
      { upTo: 1, note: L("Notice: success is saturated but the bill is not — the last steps cost as much as the first and add almost nothing.", "Nota: il successo è saturo, il conto no — gli ultimi passi costano come i primi e aggiungono quasi nulla.", "Beachte: Der Erfolg ist gesättigt, die Rechnung nicht — die letzten Schritte kosten wie die ersten und bringen fast nichts.") },
    ],
  },
  {
    id: "rag-chunk", chapterKey: "adv-7", icon: "📚",
    title: L("RAG chunk size and top-k", "Dimensione dei chunk RAG e top-k", "RAG-Chunkgröße und Top-k"),
    intro: intro(
      "Tune how big each retrieved chunk is and how many chunks are fetched.",
      "Regola quanto è grande ogni chunk recuperato e quanti chunk vengono presi.",
      "Stelle ein, wie groß jeder abgerufene Chunk ist und wie viele Chunks geholt werden.",
    ),
    param: { label: L("Chunk size", "Dimensione chunk", "Chunkgröße"), min: 100, max: 2000, step: 50, initial: 500, unit: " tok" },
    secondParam: { label: L("Chunks retrieved (top-k)", "Chunk recuperati (top-k)", "Abgerufene Chunks (Top-k)"), min: 1, max: 10, step: 1, initial: 4 },
    engine: "rag-chunk",
    coeffs: { base: 78, opt: 500, curv: 6, topkGain: 4 },
    resultLabel: L("Recall of the right passage", "Recall del passaggio giusto", "Recall der richtigen Passage"),
    resultUnit: "%", resultDecimals: 1, resultMax: 100,
    secondaryLabel: L("Context tokens sent", "Token di contesto inviati", "Gesendete Kontext-Tokens"),
    secondaryDecimals: 0, secondaryMax: 20000,
    regimes: [
      { upTo: 0.25, note: L("Notice: tiny chunks are precise but often cut the answer in half — context is missing.", "Nota: chunk minuscoli sono precisi ma spesso tagliano la risposta a metà — manca il contesto.", "Beachte: Winzige Chunks sind präzise, schneiden die Antwort aber oft entzwei — Kontext fehlt.") },
      { upTo: 0.65, note: L("Notice: the balanced zone. Raising top-k lifts recall, but watch the context bill grow.", "Nota: la zona equilibrata. Alzare top-k migliora il recall, ma guarda crescere il conto del contesto.", "Beachte: Die ausgeglichene Zone. Höheres Top-k hebt den Recall, aber die Kontextrechnung wächst.") },
      { upTo: 1, note: L("Notice: huge chunks dilute the relevant passage in noise — recall falls while tokens explode.", "Nota: chunk enormi diluiscono il passaggio rilevante nel rumore — il recall cala mentre i token esplodono.", "Beachte: Riesige Chunks verdünnen die relevante Passage in Rauschen — der Recall sinkt, die Tokens explodieren.") },
    ],
  },
  {
    id: "detection-threshold", chapterKey: "adv-8", icon: "🎯",
    title: L("Detection threshold: precision vs recall", "Soglia di detection: precision vs recall", "Erkennungsschwelle: Precision vs. Recall"),
    intro: intro(
      "The detector only reports objects above this confidence. Move the threshold and trade precision against recall.",
      "Il detector segnala solo oggetti sopra questa confidenza. Muovi la soglia e scambia precision con recall.",
      "Der Detektor meldet nur Objekte über dieser Konfidenz. Verschiebe die Schwelle und tausche Precision gegen Recall.",
    ),
    param: { label: L("Confidence threshold", "Soglia di confidenza", "Konfidenzschwelle"), min: 0.05, max: 0.95, step: 0.01, initial: 0.5 },
    engine: "detection-threshold",
    coeffs: { pMin: 52, pMax: 99, pMid: 0.45, pWidth: 0.12, rMax: 99, rMid: 0.62, rWidth: 0.11 },
    resultLabel: L("Precision", "Precision", "Precision"),
    resultUnit: "%", resultDecimals: 1, resultMax: 100,
    secondaryLabel: L("Recall", "Recall", "Recall"),
    secondaryUnit: "%", secondaryDecimals: 1, secondaryMax: 100,
    secondarySameScale: true,
    regimes: [
      { upTo: 0.33, note: L("Notice: low threshold — almost nothing is missed, but many alarms are false.", "Nota: soglia bassa — non si perde quasi nulla, ma molti allarmi sono falsi.", "Beachte: Niedrige Schwelle — fast nichts wird verpasst, aber viele Alarme sind falsch.") },
      { upTo: 0.67, note: L("Notice: the crossing zone, where precision and recall are both decent. Most systems live here.", "Nota: la zona di incrocio, dove precision e recall sono entrambi decenti. La maggior parte dei sistemi vive qui.", "Beachte: Die Kreuzungszone, in der Precision und Recall beide ordentlich sind. Die meisten Systeme leben hier.") },
      { upTo: 1, note: L("Notice: high threshold — every report is trustworthy, but real objects slip through unreported.", "Nota: soglia alta — ogni segnalazione è affidabile, ma oggetti veri passano senza essere segnalati.", "Beachte: Hohe Schwelle — jede Meldung ist vertrauenswürdig, aber echte Objekte rutschen ungemeldet durch.") },
    ],
  },
  {
    id: "moderation-threshold", chapterKey: "adv-9", icon: "🚧",
    title: L("Moderation threshold: two kinds of error", "Soglia di moderazione: due tipi di errore", "Moderationsschwelle: zwei Fehlerarten"),
    intro: intro(
      "Content scoring above the threshold gets blocked. There is no setting with zero errors on both sides.",
      "I contenuti con punteggio sopra la soglia vengono bloccati. Non esiste un'impostazione con zero errori da entrambi i lati.",
      "Inhalte über der Schwelle werden blockiert. Es gibt keine Einstellung mit null Fehlern auf beiden Seiten.",
    ),
    param: { label: L("Blocking threshold", "Soglia di blocco", "Blockierschwelle"), min: 0.05, max: 0.95, step: 0.01, initial: 0.5 },
    engine: "moderation-threshold",
    coeffs: { fpScale: 16, fpDecay: 3.5, fnBase: 0.5, fnScale: 32, fnMid: 0.55, fnWidth: 0.1 },
    resultLabel: L("Harmless content blocked", "Contenuti innocui bloccati", "Harmlose Inhalte blockiert"),
    resultUnit: "%", resultDecimals: 1, resultMax: 20,
    secondaryLabel: L("Harmful content missed", "Contenuti dannosi persi", "Schädliche Inhalte verpasst"),
    secondaryUnit: "%", secondaryDecimals: 1, secondaryMax: 35,
    secondarySameScale: true,
    regimes: [
      { upTo: 0.33, note: L("Notice: strict blocking catches almost everything harmful — and silences plenty of harmless speech.", "Nota: il blocco severo cattura quasi tutto ciò che è dannoso — e mette a tacere molti contenuti innocui.", "Beachte: Strenges Blockieren fängt fast alles Schädliche — und bringt viele harmlose Inhalte zum Schweigen.") },
      { upTo: 0.67, note: L("Notice: the policy zone. Choosing here is a values decision, not a purely technical one.", "Nota: la zona delle scelte di policy. Decidere qui è una questione di valori, non solo tecnica.", "Beachte: Die Policy-Zone. Die Wahl hier ist eine Werteentscheidung, keine rein technische.") },
      { upTo: 1, note: L("Notice: permissive settings protect speech, but a growing share of harmful content gets through.", "Nota: impostazioni permissive proteggono la libertà di espressione, ma una quota crescente di contenuti dannosi passa.", "Beachte: Erlaubende Einstellungen schützen die Meinungsfreiheit, aber ein wachsender Anteil schädlicher Inhalte kommt durch.") },
    ],
  },
  {
    id: "base-examples", chapterKey: "base-0", icon: "🗄️",
    title: L("More examples, smarter AI", "Più esempi, AI più brava", "Mehr Beispiele, klügere KI"),
    intro: intro(
      "An AI learns to tell cats from dogs. Give it more example photos and see how good it gets.",
      "Un'AI impara a distinguere gatti e cani. Dalle più foto di esempio e guarda quanto diventa brava.",
      "Eine KI lernt, Katzen von Hunden zu unterscheiden. Gib ihr mehr Beispielbilder und sieh, wie gut sie wird.",
    ),
    param: { label: L("Example photos", "Foto di esempio", "Beispielbilder"), min: 5, max: 500, step: 5, initial: 50 },
    engine: "base-examples",
    coeffs: { base: 5, ceiling: 95, tau: 90 },
    resultLabel: L("Correct answers", "Risposte corrette", "Richtige Antworten"),
    resultUnit: "%", resultDecimals: 0, resultMax: 100,
    secondaryLabel: L("Mistakes in 20 tries", "Errori in 20 prove", "Fehler in 20 Versuchen"),
    secondaryDecimals: 1, secondaryMax: 20,
    regimes: [
      { upTo: 0.18, note: L("Notice: with few examples the AI guesses a lot. The first examples help the most.", "Nota: con pochi esempi l'AI indovina molto. I primi esempi aiutano di più.", "Beachte: Mit wenigen Beispielen rät die KI viel. Die ersten Beispiele helfen am meisten.") },
      { upTo: 0.6, note: L("Notice: it keeps improving, but each new photo adds less than the ones before.", "Nota: continua a migliorare, ma ogni nuova foto aggiunge meno delle precedenti.", "Beachte: Sie wird weiter besser, aber jedes neue Bild bringt weniger als die davor.") },
      { upTo: 1, note: L("Notice: almost perfect — but never quite 100%. Tricky photos can still fool it.", "Nota: quasi perfetta — ma mai proprio al 100%. Le foto difficili possono ancora ingannarla.", "Beachte: Fast perfekt — aber nie ganz 100 %. Knifflige Bilder können sie immer noch täuschen.") },
    ],
  },
  {
    id: "base-epochs", chapterKey: "base-1", icon: "🏋️",
    title: L("Training rounds: practice makes perfect?", "Giri di allenamento: la pratica rende perfetti?", "Trainingsrunden: Übung macht den Meister?"),
    intro: intro(
      "Each round the AI practises on the same exercises. Watch its errors on new exercises it has never seen.",
      "A ogni giro l'AI si allena sugli stessi esercizi. Osserva i suoi errori su esercizi nuovi, mai visti.",
      "In jeder Runde übt die KI mit denselben Aufgaben. Beobachte ihre Fehler bei neuen, nie gesehenen Aufgaben.",
    ),
    param: { label: L("Training rounds", "Giri di allenamento", "Trainingsrunden"), min: 1, max: 50, step: 1, initial: 10 },
    engine: "base-epochs",
    coeffs: { floor: 5, scale: 34, tau: 7, overfit: 0.012, opt: 24, memTau: 18 },
    resultLabel: L("Errors on new exercises (of 100)", "Errori su esercizi nuovi (su 100)", "Fehler bei neuen Aufgaben (von 100)"),
    resultDecimals: 1, resultMax: 40,
    secondaryLabel: L("Training exercises memorised", "Esercizi di allenamento memorizzati", "Trainingsaufgaben auswendig"),
    secondaryUnit: "%", secondaryDecimals: 0, secondaryMax: 100,
    regimes: [
      { upTo: 0.2, note: L("Notice: early practice helps fast — errors drop quickly.", "Nota: la pratica iniziale aiuta in fretta — gli errori scendono rapidamente.", "Beachte: Frühes Üben hilft schnell — die Fehler sinken rasch.") },
      { upTo: 0.55, note: L("Notice: the best zone. It has learned the pattern, not just the answers.", "Nota: la zona migliore. Ha imparato lo schema, non solo le risposte.", "Beachte: Die beste Zone. Sie hat das Muster gelernt, nicht nur die Antworten.") },
      { upTo: 1, note: L("Notice: too much practice on the same exercises: it memorises them and gets worse on new ones. This is overfitting!", "Nota: troppa pratica sugli stessi esercizi: li memorizza e peggiora su quelli nuovi. Questo è l'overfitting!", "Beachte: Zu viel Üben mit denselben Aufgaben: Sie lernt sie auswendig und wird bei neuen schlechter. Das ist Overfitting!") },
    ],
  },
  {
    id: "base-neighbors", chapterKey: "base-2", icon: "👥",
    title: L("Ask the neighbours", "Chiedi ai vicini", "Frag die Nachbarn"),
    intro: intro(
      "To guess if a fruit is an apple or a pear, the AI asks its most similar neighbours to vote.",
      "Per indovinare se un frutto è una mela o una pera, l'AI fa votare i vicini più simili.",
      "Um zu raten, ob eine Frucht Apfel oder Birne ist, lässt die KI ihre ähnlichsten Nachbarn abstimmen.",
    ),
    param: { label: L("Neighbours who vote", "Vicini che votano", "Nachbarn, die abstimmen"), min: 1, max: 21, step: 2, initial: 5 },
    engine: "base-neighbors",
    coeffs: { peak: 90, opt: 5, curv: 4, varScale: 45 },
    resultLabel: L("Correct guesses", "Indovinelli corretti", "Richtige Tipps"),
    resultUnit: "%", resultDecimals: 0, resultMax: 100,
    secondaryLabel: L("Vote stability", "Stabilità del voto", "Abstimmungsstabilität"),
    secondaryUnit: "%", secondaryDecimals: 0, secondaryMax: 100,
    regimes: [
      { upTo: 0.2, note: L("Notice: asking just one neighbour is risky — that one might be the odd one out.", "Nota: chiedere a un solo vicino è rischioso — potrebbe essere proprio quello strano.", "Beachte: Nur einen Nachbarn zu fragen ist riskant — er könnte der Ausreißer sein.") },
      { upTo: 0.6, note: L("Notice: a small group votes well. Weird neighbours get outvoted.", "Nota: un piccolo gruppo vota bene. I vicini strani vengono superati in voto.", "Beachte: Eine kleine Gruppe stimmt gut ab. Seltsame Nachbarn werden überstimmt.") },
      { upTo: 1, note: L("Notice: asking the whole town: far-away fruits outvote the similar ones nearby.", "Nota: chiedere a tutta la città: i frutti lontani superano in voto quelli simili vicini.", "Beachte: Die ganze Stadt fragen: Ferne Früchte überstimmen die ähnlichen in der Nähe.") },
    ],
  },
  {
    id: "base-neurons", chapterKey: "base-3", icon: "🧠",
    title: L("Bigger brain, better brain?", "Cervello più grande, cervello migliore?", "Größeres Gehirn, besseres Gehirn?"),
    intro: intro(
      "A neural network recognises shapes. Add neurons (and layers) and see how capable it gets.",
      "Una rete neurale riconosce le forme. Aggiungi neuroni (e strati) e guarda quanto diventa capace.",
      "Ein neuronales Netz erkennt Formen. Füge Neuronen (und Schichten) hinzu und sieh, wie fähig es wird.",
    ),
    param: { label: L("Neurons per layer", "Neuroni per strato", "Neuronen pro Schicht"), min: 4, max: 256, step: 4, initial: 64 },
    secondParam: { label: L("Layers", "Strati", "Schichten"), min: 1, max: 6, step: 1, initial: 3 },
    engine: "base-neurons",
    coeffs: { ceiling: 93, scale: 42, tau: 50, layerGain: 2, overfitFrom: 160 },
    resultLabel: L("Shapes recognised", "Forme riconosciute", "Erkannte Formen"),
    resultUnit: "%", resultDecimals: 0, resultMax: 100,
    secondaryLabel: L("Connections", "Connessioni", "Verbindungen"),
    secondaryDecimals: 0, secondaryMax: 400000,
    regimes: [
      { upTo: 0.25, note: L("Notice: a tiny network can only learn simple patterns — it misses a lot.", "Nota: una rete minuscola impara solo schemi semplici — si perde molto.", "Beachte: Ein winziges Netz lernt nur einfache Muster — es verpasst viel.") },
      { upTo: 0.65, note: L("Notice: now it has room to learn. More neurons still help, but less and less.", "Nota: ora ha spazio per imparare. Altri neuroni aiutano ancora, ma sempre meno.", "Beachte: Jetzt hat es Raum zum Lernen. Mehr Neuronen helfen noch, aber immer weniger.") },
      { upTo: 1, note: L("Notice: huge networks need huge data and computers — connections explode faster than skill.", "Nota: reti enormi richiedono dati e computer enormi — le connessioni esplodono più in fretta dell'abilità.", "Beachte: Riesige Netze brauchen riesige Daten und Computer — die Verbindungen explodieren schneller als die Fähigkeit.") },
    ],
  },
  {
    id: "base-prompt", chapterKey: "base-4", icon: "💬",
    title: L("Better prompt, better answer", "Prompt migliore, risposta migliore", "Besserer Prompt, bessere Antwort"),
    intro: intro(
      "Add helpful details to your request — who it is for, how long, what style — and watch the answer quality.",
      "Aggiungi dettagli utili alla tua richiesta — per chi è, quanto lunga, che stile — e osserva la qualità della risposta.",
      "Füge hilfreiche Details zu deiner Anfrage hinzu — für wen, wie lang, welcher Stil — und beobachte die Antwortqualität.",
    ),
    param: { label: L("Helpful details in the prompt", "Dettagli utili nel prompt", "Hilfreiche Details im Prompt"), min: 0, max: 10, step: 1, initial: 4 },
    engine: "base-prompt",
    coeffs: { base: 35, gain: 60, tau: 3, verbosity: 0.8, misScale: 6 },
    resultLabel: L("Answer quality", "Qualità della risposta", "Antwortqualität"),
    resultUnit: "%", resultDecimals: 0, resultMax: 100,
    secondaryLabel: L("Misunderstandings in 10 answers", "Fraintendimenti in 10 risposte", "Missverständnisse in 10 Antworten"),
    secondaryDecimals: 1, secondaryMax: 6,
    regimes: [
      { upTo: 0.3, note: L("Notice: a vague request forces the AI to guess what you meant — often wrong.", "Nota: una richiesta vaga costringe l'AI a indovinare cosa intendevi — spesso sbagliando.", "Beachte: Eine vage Anfrage zwingt die KI zu raten, was du meintest — oft falsch.") },
      { upTo: 0.7, note: L("Notice: a few good details fix most misunderstandings. This is the sweet spot.", "Nota: pochi dettagli buoni correggono quasi tutti i fraintendimenti. È il punto giusto.", "Beachte: Wenige gute Details beheben fast alle Missverständnisse. Das ist der Sweet Spot.") },
      { upTo: 1, note: L("Notice: endless instructions stop helping — the important details get buried.", "Nota: istruzioni infinite smettono di aiutare — i dettagli importanti restano sepolti.", "Beachte: Endlose Anweisungen helfen nicht mehr — die wichtigen Details gehen unter.") },
    ],
  },
];

export const MINI_SIMS_BY_KEY: Record<string, MiniSim> = Object.fromEntries(
  MINI_SIMS.map((s) => [s.chapterKey, s]),
);

export function getMiniSim(chapterKey: string): MiniSim | undefined {
  return MINI_SIMS_BY_KEY[chapterKey];
}
