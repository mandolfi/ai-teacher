"use client";

import {
  useEffect, useMemo, useRef, useState,
  type KeyboardEvent, type PointerEvent,
} from "react";
import {
  BAD_CENTROIDS, TARGET_INERTIA, TRAP_INERTIA,
  assignPoints, bestInertiaForK, initKMeansPlusPlus,
  initRandom, makeClusterData, purity, updateCentroids,
  type Vec,
} from "../../lib/labs/kmeans";
import { clamp } from "../../lib/sim";
import type { Lang } from "../../data/types";
import {
  LabIntro, Seg, Slider, Stats, Toggle, fmt, pct, useInterval, type LabProps,
} from "./shared";

/* ------------------------------------------------------------------ */
/* Scenario: 180 unlabelled points hiding 4 true clusters. The lab     */
/* starts from a deliberately bad initialisation (two centroids in    */
/* one cluster, one centroid shared by two clusters) so Lloyd's       */
/* algorithm converges to a local minimum with ~5x the good inertia.  */
/* The learner must first fall into the trap, then escape it.         */
/* ------------------------------------------------------------------ */

const COLORS = ["#00916e", "#d81b60", "#6c5ce7", "#e67e22", "#0984e3", "#00a8a8"];
const MIN = -0.6, MAX = 10.6;

const W = 680, H = 680;
const M = { left: 52, right: 14, top: 14, bottom: 46 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const px = (x: number) => M.left + ((x - MIN) / (MAX - MIN)) * PW;
const py = (y: number) => M.top + (1 - (y - MIN) / (MAX - MIN)) * PH;

interface Strings {
  intro: string;
  goal: string;
  canvasAria: string;
  hint: string;
  kLabel: string;
  initLabel: string;
  badBtn: string;
  randomBtn: string;
  kppBtn: string;
  stepAssign: string;
  stepUpdate: string;
  playBtn: string;
  pauseBtn: string;
  runBtn: string;
  converged: string;
  selectedLabel: string;
  centroidX: string;
  centroidY: string;
  linksLabel: string;
  statIteration: string;
  statNext: string;
  nextAssign: string;
  nextUpdate: string;
  nextDone: string;
  statInertia: string;
  statTarget: string;
  statSizes: string;
  statPurity: string;
  statSeed: string;
  emptyWarn: (n: number) => string;
  curveTitle: string;
  curveTarget: string;
  elbowTitle: string;
  elbowCaption: string;
  checklistTitle: string;
  partA: string;
  partB: string;
  noteStart: string;
  noteAssigned: string;
  noteUpdated: (shift: string) => string;
  noteTrap: (inertia: string) => string;
  noteGood: (inertia: string) => string;
  noteKSmall: string;
  noteKBig: string;
  noteEmpty: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "180 unlabelled points, hiding some number of natural groups. K-Means guesses K group centres (the big numbered diamonds), then alternates two steps: ASSIGN every point to its nearest centre, UPDATE each centre to the mean of its points. The score is the inertia — the sum of squared distances from points to their centre. Lower is tighter. The starting centres below are deliberately bad: two sit in the same group, and two groups share a single centre.",
    goal:
      "Two steps. ① Run the bad start to convergence (Step, Play, or Run to end) and watch it get stuck: converged inertia of at least 400. ② Escape the trap: with K = 4, reach a converged inertia of at most 170. Try different initialisations — or drag the centres yourself. Not every start works; that is the lesson.",
    canvasAria:
      "Scatter plot of 180 points with K-Means centroids. Drag a centroid to move it, click elsewhere to place the nearest centroid there, or focus here, select a centroid with the number keys and move it with the arrow keys.",
    hint:
      "Drag a diamond to move that centre, or click anywhere to move the nearest centre there. Moving a centre restarts the run from that configuration.",
    kLabel: "Number of clusters K",
    initLabel: "Initialisation",
    badBtn: "Bad start (the trap)",
    randomBtn: "Random points",
    kppBtn: "k-means++",
    stepAssign: "Step: ASSIGN points",
    stepUpdate: "Step: UPDATE centres",
    playBtn: "▶ Play",
    pauseBtn: "⏸ Pause",
    runBtn: "Run to convergence",
    converged: "Converged ✓",
    selectedLabel: "Selected centre",
    centroidX: "Centre x",
    centroidY: "Centre y",
    linksLabel: "Show point-to-centre links",
    statIteration: "Iteration",
    statNext: "Next step",
    nextAssign: "Assign",
    nextUpdate: "Update",
    nextDone: "Converged",
    statInertia: "Inertia",
    statTarget: "Target (K=4)",
    statSizes: "Cluster sizes",
    statPurity: "Purity vs hidden truth",
    statSeed: "Init seed",
    emptyWarn: (n) =>
      `⚠️ ${n} empty cluster${n > 1 ? "s" : ""}: a centre with no points never moves again.`,
    curveTitle: "Inertia per assignment step (it can never increase)",
    curveTarget: "target 170",
    elbowTitle: "Elbow chart: best converged inertia for each K (8 k-means++ restarts)",
    elbowCaption:
      "Inertia always drops when K grows — with K = 180 it would be zero. The elbow, where the drop suddenly flattens, hints at the natural number of groups.",
    checklistTitle: "Objective",
    partA: "Fall into the trap: bad start converged with inertia ≥ 400",
    partB: "Escape: K = 4 converged with inertia ≤ 170",
    noteStart:
      "Press “Step: ASSIGN” and watch every point take the colour of its nearest centre; then “Step: UPDATE” moves each centre to the mean of its points. Repeat. Each step can only lower (or keep) the inertia — so the algorithm always converges. Converges to what, though?",
    noteAssigned:
      "Assign step done: each point now belongs to its nearest centre, and the background shows which centre would win at every position (the Voronoi regions). Now update: each centre jumps to the mean of its points — the position that minimises the inertia for this assignment.",
    noteUpdated: (shift) =>
      `Update step done: the centres moved (largest jump ${shift}). Some points are now closer to a different centre, so assign again. Notice the inertia curve: it never goes up. That guarantee is why K-Means always stops — but only at a local minimum.`,
    noteTrap: (inertia) =>
      `Converged… at inertia ${inertia}. Look at the cluster sizes: one centre serves about 90 points (two real groups merged), while two centres split a single group of 45. No single assign or update step can improve this — it is a local minimum, roughly 5× worse than the good solution. The algorithm did nothing wrong; the starting position decided everything. Now escape: try k-means++, random restarts, or drag the centres apart.`,
    noteGood: (inertia) =>
      `Converged at inertia ${inertia} — each centre owns one natural group. Same algorithm, same data as the trap; only the initialisation changed. That is why real K-Means is run many times from different starts (or with k-means++) and the best inertia wins.`,
    noteKSmall:
      "K is smaller than the natural number of groups, so some centre is forced to serve two groups at once and the inertia stays high. The elbow chart below shows how much each extra cluster buys you.",
    noteKBig:
      "K is larger than the natural number of groups: inertia keeps dropping because real groups get split into pieces. Lower inertia is not automatically better — choosing K is a modelling decision, and the elbow chart is one guide.",
    noteEmpty:
      "An empty cluster: that centre lost all its points to nearer centres, and with no points to average it will never move again. You effectively have K − 1 clusters. Drag it somewhere useful or re-initialise.",
    win:
      "Exactly. K-Means is a local optimiser: assign and update steps guarantee the inertia never rises, but they cannot promise the global minimum. Initialisation is not a detail — k-means++ spreads the starting centres out precisely to avoid the trap you fell into, and practitioners still run several restarts and keep the best inertia.",
  },
  it: {
    intro:
      "180 punti senza etichetta, che nascondono un certo numero di gruppi naturali. K-Means ipotizza K centri (i grandi rombi numerati), poi alterna due passi: ASSEGNA ogni punto al centro più vicino, AGGIORNA ogni centro alla media dei suoi punti. Il punteggio è l'inerzia: la somma delle distanze al quadrato dai punti al loro centro. Più è bassa, più i cluster sono compatti. I centri iniziali qui sotto sono volutamente pessimi: due stanno nello stesso gruppo, e due gruppi condividono un unico centro.",
    goal:
      "Due passi. ① Porta la partenza pessima a convergenza (Passo, Play o Esegui fino a convergenza) e guardala restare intrappolata: inerzia a convergenza di almeno 400. ② Esci dalla trappola: con K = 4 raggiungi un'inerzia a convergenza di al massimo 170. Prova inizializzazioni diverse, o trascina tu i centri. Non ogni partenza funziona: è questa la lezione.",
    canvasAria:
      "Grafico a dispersione di 180 punti con i centroidi di K-Means. Trascina un centroide per spostarlo, clicca altrove per posizionare lì il centroide più vicino, oppure metti il fuoco qui, seleziona un centroide con i tasti numerici e spostalo con le frecce.",
    hint:
      "Trascina un rombo per spostare quel centro, o clicca ovunque per spostare lì il centro più vicino. Spostare un centro riavvia l'esecuzione da quella configurazione.",
    kLabel: "Numero di cluster K",
    initLabel: "Inizializzazione",
    badBtn: "Partenza pessima (la trappola)",
    randomBtn: "Punti casuali",
    kppBtn: "k-means++",
    stepAssign: "Passo: ASSEGNA i punti",
    stepUpdate: "Passo: AGGIORNA i centri",
    playBtn: "▶ Play",
    pauseBtn: "⏸ Pausa",
    runBtn: "Esegui fino a convergenza",
    converged: "Convergenza ✓",
    selectedLabel: "Centro selezionato",
    centroidX: "x del centro",
    centroidY: "y del centro",
    linksLabel: "Mostra i collegamenti punto-centro",
    statIteration: "Iterazione",
    statNext: "Prossimo passo",
    nextAssign: "Assegna",
    nextUpdate: "Aggiorna",
    nextDone: "Convergenza",
    statInertia: "Inerzia",
    statTarget: "Obiettivo (K=4)",
    statSizes: "Dimensioni cluster",
    statPurity: "Purezza vs verità nascosta",
    statSeed: "Seed init",
    emptyWarn: (n) =>
      `⚠️ ${n} cluster vuot${n > 1 ? "i" : "o"}: un centro senza punti non si muove più.`,
    curveTitle: "Inerzia a ogni passo di assegnazione (non può mai aumentare)",
    curveTarget: "obiettivo 170",
    elbowTitle: "Grafico del gomito: migliore inerzia a convergenza per ogni K (8 restart k-means++)",
    elbowCaption:
      "L'inerzia scende sempre quando K cresce: con K = 180 sarebbe zero. Il gomito, dove la discesa improvvisamente si appiattisce, suggerisce il numero naturale di gruppi.",
    checklistTitle: "Obiettivo",
    partA: "Cadi nella trappola: partenza pessima convergente con inerzia ≥ 400",
    partB: "Esci: K = 4 convergente con inerzia ≤ 170",
    noteStart:
      "Premi «Passo: ASSEGNA» e guarda ogni punto prendere il colore del centro più vicino; poi «Passo: AGGIORNA» sposta ogni centro sulla media dei suoi punti. Ripeti. Ogni passo può solo abbassare (o mantenere) l'inerzia: quindi l'algoritmo converge sempre. Ma converge a cosa?",
    noteAssigned:
      "Passo di assegnazione fatto: ogni punto appartiene ora al centro più vicino, e lo sfondo mostra quale centro vincerebbe in ogni posizione (le regioni di Voronoi). Ora aggiorna: ogni centro salta sulla media dei suoi punti, la posizione che minimizza l'inerzia per questa assegnazione.",
    noteUpdated: (shift) =>
      `Passo di aggiornamento fatto: i centri si sono mossi (salto massimo ${shift}). Alcuni punti ora sono più vicini a un altro centro, quindi assegna di nuovo. Nota la curva dell'inerzia: non sale mai. Questa garanzia è il motivo per cui K-Means si ferma sempre, ma solo in un minimo locale.`,
    noteTrap: (inertia) =>
      `Convergenza… a inerzia ${inertia}. Guarda le dimensioni dei cluster: un centro serve circa 90 punti (due gruppi veri fusi insieme), mentre due centri si dividono un unico gruppo di 45. Nessun singolo passo di assegnazione o aggiornamento può migliorare questa situazione: è un minimo locale, circa 5× peggiore della buona soluzione. L'algoritmo non ha sbagliato nulla: ha deciso tutto la posizione iniziale. Ora esci: prova k-means++, restart casuali, o trascina i centri lontano tra loro.`,
    noteGood: (inertia) =>
      `Convergenza a inerzia ${inertia}: ogni centro possiede un gruppo naturale. Stesso algoritmo, stessi dati della trappola; è cambiata solo l'inizializzazione. Ecco perché il K-Means reale viene eseguito molte volte da partenze diverse (o con k-means++) e vince l'inerzia migliore.`,
    noteKSmall:
      "K è più piccolo del numero naturale di gruppi, quindi qualche centro è costretto a servire due gruppi insieme e l'inerzia resta alta. Il grafico del gomito qui sotto mostra quanto ti compra ogni cluster in più.",
    noteKBig:
      "K è più grande del numero naturale di gruppi: l'inerzia continua a scendere perché i gruppi veri vengono spezzati in pezzi. Inerzia più bassa non significa automaticamente meglio: scegliere K è una decisione di modellazione, e il grafico del gomito è una guida.",
    noteEmpty:
      "Un cluster vuoto: quel centro ha perso tutti i suoi punti a favore di centri più vicini, e senza punti di cui fare la media non si muoverà mai più. In pratica hai K − 1 cluster. Trascinalo in un posto utile o reinizializza.",
    win:
      "Esatto. K-Means è un ottimizzatore locale: i passi di assegnazione e aggiornamento garantiscono che l'inerzia non salga mai, ma non possono promettere il minimo globale. L'inizializzazione non è un dettaglio: k-means++ sparpaglia i centri iniziali proprio per evitare la trappola in cui sei caduto, e chi lo usa in pratica fa comunque più restart e tiene l'inerzia migliore.",
  },
  de: {
    intro:
      "180 unbeschriftete Punkte, die eine unbekannte Anzahl natürlicher Gruppen verbergen. K-Means rät K Gruppenzentren (die großen nummerierten Rauten) und wechselt dann zwischen zwei Schritten: ZUWEISEN jedes Punktes zum nächsten Zentrum, AKTUALISIEREN jedes Zentrums auf den Mittelwert seiner Punkte. Die Punktzahl ist die Inertia — die Summe der quadrierten Abstände von den Punkten zu ihrem Zentrum. Niedriger heißt kompakter. Die Startzentren unten sind absichtlich schlecht: Zwei sitzen in derselben Gruppe, und zwei Gruppen teilen sich ein einziges Zentrum.",
    goal:
      "Zwei Schritte. ① Bringe den schlechten Start zur Konvergenz (Schritt, Play oder Bis zur Konvergenz ausführen) und sieh zu, wie er stecken bleibt: Inertia bei Konvergenz von mindestens 400. ② Entkomme der Falle: Erreiche mit K = 4 eine Inertia bei Konvergenz von höchstens 170. Probiere verschiedene Initialisierungen — oder ziehe die Zentren selbst. Nicht jeder Start funktioniert; das ist die Lektion.",
    canvasAria:
      "Streudiagramm von 180 Punkten mit K-Means-Zentroiden. Ziehe ein Zentroid, um es zu bewegen, klicke anderswo, um das nächste Zentroid dorthin zu setzen, oder fokussiere hier, wähle ein Zentroid mit den Zifferntasten und bewege es mit den Pfeiltasten.",
    hint:
      "Ziehe eine Raute, um dieses Zentrum zu bewegen, oder klicke irgendwo, um das nächste Zentrum dorthin zu setzen. Ein Zentrum zu bewegen startet den Lauf von dieser Konfiguration neu.",
    kLabel: "Anzahl der Cluster K",
    initLabel: "Initialisierung",
    badBtn: "Schlechter Start (die Falle)",
    randomBtn: "Zufällige Punkte",
    kppBtn: "k-means++",
    stepAssign: "Schritt: Punkte ZUWEISEN",
    stepUpdate: "Schritt: Zentren AKTUALISIEREN",
    playBtn: "▶ Play",
    pauseBtn: "⏸ Pause",
    runBtn: "Bis zur Konvergenz ausführen",
    converged: "Konvergiert ✓",
    selectedLabel: "Ausgewähltes Zentrum",
    centroidX: "Zentrum x",
    centroidY: "Zentrum y",
    linksLabel: "Punkt-Zentrum-Linien anzeigen",
    statIteration: "Iteration",
    statNext: "Nächster Schritt",
    nextAssign: "Zuweisen",
    nextUpdate: "Aktualisieren",
    nextDone: "Konvergiert",
    statInertia: "Inertia",
    statTarget: "Ziel (K=4)",
    statSizes: "Clustergrößen",
    statPurity: "Reinheit vs. verborgene Wahrheit",
    statSeed: "Init-Seed",
    emptyWarn: (n) =>
      `⚠️ ${n} leere${n > 1 ? " Cluster" : "s Cluster"}: Ein Zentrum ohne Punkte bewegt sich nie wieder.`,
    curveTitle: "Inertia pro Zuweisungsschritt (sie kann nie steigen)",
    curveTarget: "Ziel 170",
    elbowTitle: "Elbow-Diagramm: beste Inertia bei Konvergenz pro K (8 k-means++-Neustarts)",
    elbowCaption:
      "Die Inertia sinkt immer, wenn K wächst — bei K = 180 wäre sie null. Der Elbow, wo der Abfall plötzlich flach wird, deutet auf die natürliche Anzahl der Gruppen hin.",
    checklistTitle: "Ziel",
    partA: "In die Falle tappen: schlechter Start konvergiert mit Inertia ≥ 400",
    partB: "Entkommen: K = 4 konvergiert mit Inertia ≤ 170",
    noteStart:
      "Drücke „Schritt: ZUWEISEN“ und sieh zu, wie jeder Punkt die Farbe seines nächsten Zentrums annimmt; dann bewegt „Schritt: AKTUALISIEREN“ jedes Zentrum auf den Mittelwert seiner Punkte. Wiederhole das. Jeder Schritt kann die Inertia nur senken (oder halten) — der Algorithmus konvergiert also immer. Aber wogegen?",
    noteAssigned:
      "Zuweisungsschritt fertig: Jeder Punkt gehört jetzt zum nächsten Zentrum, und der Hintergrund zeigt, welches Zentrum an jeder Position gewinnen würde (die Voronoi-Regionen). Jetzt aktualisieren: Jedes Zentrum springt auf den Mittelwert seiner Punkte — die Position, die die Inertia für diese Zuweisung minimiert.",
    noteUpdated: (shift) =>
      `Aktualisierungsschritt fertig: Die Zentren haben sich bewegt (größter Sprung ${shift}). Manche Punkte sind jetzt näher an einem anderen Zentrum, also weise erneut zu. Beachte die Inertia-Kurve: Sie steigt nie. Diese Garantie ist der Grund, warum K-Means immer anhält — aber nur in einem lokalen Minimum.`,
    noteTrap: (inertia) =>
      `Konvergiert … bei Inertia ${inertia}. Sieh dir die Clustergrößen an: Ein Zentrum bedient etwa 90 Punkte (zwei echte Gruppen verschmolzen), während zwei Zentren sich eine einzige Gruppe von 45 teilen. Kein einzelner Zuweisungs- oder Aktualisierungsschritt kann das verbessern — es ist ein lokales Minimum, etwa 5× schlechter als die gute Lösung. Der Algorithmus hat nichts falsch gemacht; die Startposition hat alles entschieden. Jetzt entkomme: Probiere k-means++, Zufallsneustarts oder ziehe die Zentren auseinander.`,
    noteGood: (inertia) =>
      `Konvergiert bei Inertia ${inertia} — jedes Zentrum besitzt eine natürliche Gruppe. Gleicher Algorithmus, gleiche Daten wie in der Falle; nur die Initialisierung hat sich geändert. Deshalb wird echtes K-Means viele Male von verschiedenen Starts ausgeführt (oder mit k-means++), und die beste Inertia gewinnt.`,
    noteKSmall:
      "K ist kleiner als die natürliche Anzahl der Gruppen, also muss ein Zentrum zwei Gruppen zugleich bedienen, und die Inertia bleibt hoch. Das Elbow-Diagramm unten zeigt, was jedes zusätzliche Cluster bringt.",
    noteKBig:
      "K ist größer als die natürliche Anzahl der Gruppen: Die Inertia sinkt weiter, weil echte Gruppen in Stücke geschnitten werden. Niedrigere Inertia ist nicht automatisch besser — K zu wählen ist eine Modellierungsentscheidung, und das Elbow-Diagramm ist ein Wegweiser.",
    noteEmpty:
      "Ein leeres Cluster: Dieses Zentrum hat alle seine Punkte an nähere Zentren verloren, und ohne Punkte zum Mitteln bewegt es sich nie wieder. Effektiv hast du K − 1 Cluster. Ziehe es an einen nützlichen Ort oder initialisiere neu.",
    win:
      "Genau. K-Means ist ein lokaler Optimierer: Zuweisungs- und Aktualisierungsschritte garantieren, dass die Inertia nie steigt, aber sie können das globale Minimum nicht versprechen. Die Initialisierung ist kein Detail — k-means++ verteilt die Startzentren genau, um die Falle zu vermeiden, in die du getappt bist, und in der Praxis macht man trotzdem mehrere Neustarts und behält die beste Inertia.",
  },
};

export default function KMeansLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const data = useMemo(() => makeClusterData(), []);
  const [k, setK] = useState(4);
  const [centroids, setCentroids] = useState<Vec[]>(BAD_CENTROIDS);
  const [labels, setLabels] = useState<number[] | null>(null);
  const [phase, setPhase] = useState<"assign" | "update">("assign");
  const [iteration, setIteration] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [converged, setConverged] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [seed, setSeed] = useState(1);
  const [selected, setSelected] = useState(0);
  const [showLinks, setShowLinks] = useState(false);
  const [trails, setTrails] = useState<Vec[][]>(BAD_CENTROIDS.map((c) => [c]));
  const [emptyCount, setEmptyCount] = useState(0);
  const [lastShift, setLastShift] = useState<number | null>(null);
  const [partA, setPartA] = useState(false);
  const [partB, setPartB] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<number | null>(null);

  const preview = useMemo(() => assignPoints(data, centroids), [data, centroids]);
  const inertia = preview.inertia;
  const shownLabels = labels ?? preview.labels;
  const elbow = useMemo(
    () => [2, 3, 4, 5, 6].map((kk) => ({ k: kk, inertia: bestInertiaForK(data, kk) })),
    [data],
  );

  const startRun = (cents: Vec[]) => {
    setCentroids(cents);
    setLabels(null);
    setPhase("assign");
    setIteration(0);
    setHistory([]);
    setConverged(false);
    setPlaying(false);
    setEmptyCount(0);
    setLastShift(null);
    setTrails(cents.map((c) => [c]));
    setSelected((s) => Math.min(s, cents.length - 1));
  };

  const doStep = () => {
    if (converged) return;
    if (phase === "assign") {
      const a = assignPoints(data, centroids);
      const unchanged =
        labels !== null && iteration > 0 &&
        a.labels.every((l, i) => l === labels[i]);
      setLabels(a.labels);
      setHistory((h) => [...h, a.inertia]);
      setEmptyCount(a.sizes.filter((s) => s === 0).length);
      if (unchanged) {
        setConverged(true);
        setPlaying(false);
      } else {
        setPhase("update");
      }
    } else if (labels) {
      const upd = updateCentroids(data, labels, centroids);
      setCentroids(upd.centroids);
      setTrails((tr) => tr.map((path, j) => [...path, upd.centroids[j]]));
      setIteration((i) => i + 1);
      setLastShift(upd.maxShift);
      setEmptyCount(upd.empty.length);
      setPhase("assign");
      if (upd.maxShift < 1e-6) {
        setConverged(true);
        setPlaying(false);
      }
    }
  };
  useInterval(doStep, 750, playing && !converged);

  const runToEnd = () => {
    let cents = centroids;
    let labs = labels;
    let ph = phase;
    let iter = iteration;
    const hist = [...history];
    const tr = trails.map((p) => [...p]);
    for (let guard = 0; guard < 200; guard++) {
      if (ph === "assign") {
        const a = assignPoints(data, cents);
        const unchanged =
          labs !== null && iter > 0 && a.labels.every((l, i) => l === labs![i]);
        labs = a.labels;
        hist.push(a.inertia);
        if (unchanged) break;
        ph = "update";
      } else if (labs) {
        const upd = updateCentroids(data, labs, cents);
        cents = upd.centroids;
        cents.forEach((c, j) => tr[j].push(c));
        iter++;
        ph = "assign";
        if (upd.maxShift < 1e-6) break;
      } else break;
    }
    setCentroids(cents);
    setLabels(labs);
    setHistory(hist);
    setTrails(tr);
    setIteration(iter);
    setPhase("assign");
    setConverged(true);
    setPlaying(false);
    setEmptyCount(assignPoints(data, cents).sizes.filter((s) => s === 0).length);
  };

  const moveCentroid = (idx: number, pos: Vec) => {
    const next = centroids.map((c, j) =>
      j === idx
        ? { x: clamp(pos.x, 0, 10), y: clamp(pos.y, 0, 10) }
        : c);
    const a = assignPoints(data, next);
    setCentroids(next);
    setLabels(a.labels); // live preview while placing
    setPhase("assign");
    setIteration(0);
    setHistory([a.inertia]);
    setConverged(false);
    setPlaying(false);
    setEmptyCount(a.sizes.filter((s) => s === 0).length);
    setTrails(next.map((c) => [c]));
  };

  /* objective tracking */
  useEffect(() => {
    if (converged && k === 4 && inertia >= TRAP_INERTIA) setPartA(true);
    if (converged && k === 4 && inertia <= TARGET_INERTIA) setPartB(true);
  }, [converged, k, inertia]);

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

    /* Voronoi regions of the current centroids */
    const GX = 76, GY = 76;
    const cw = PW / GX, ch = PH / GY;
    for (let gy = 0; gy < GY; gy++) {
      for (let gx = 0; gx < GX; gx++) {
        const x = MIN + ((gx + 0.5) / GX) * (MAX - MIN);
        const y = MAX - ((gy + 0.5) / GY) * (MAX - MIN);
        let best = 0, bestD = Infinity;
        centroids.forEach((c, j) => {
          const d = (x - c.x) ** 2 + (y - c.y) ** 2;
          if (d < bestD) { bestD = d; best = j; }
        });
        ctx.fillStyle = COLORS[best] + "22";
        ctx.fillRect(M.left + gx * cw, M.top + gy * ch, cw + 0.5, ch + 0.5);
      }
    }

    /* gridlines + ticks */
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillStyle = "#5b5f7a";
    ctx.strokeStyle = "rgba(28,30,51,0.12)";
    ctx.lineWidth = 1;
    for (let v = 0; v <= 10; v += 2) {
      ctx.textAlign = "center";
      ctx.beginPath(); ctx.moveTo(px(v), M.top); ctx.lineTo(px(v), M.top + PH); ctx.stroke();
      ctx.fillText(String(v), px(v), M.top + PH + 20);
      ctx.textAlign = "right";
      ctx.beginPath(); ctx.moveTo(M.left, py(v)); ctx.lineTo(M.left + PW, py(v)); ctx.stroke();
      ctx.fillText(String(v), M.left - 8, py(v) + 4);
    }
    ctx.strokeStyle = "rgba(28,30,51,0.35)";
    ctx.strokeRect(M.left, M.top, PW, PH);

    /* point-to-centre links */
    if (showLinks && labels) {
      ctx.lineWidth = 1;
      data.forEach((p, i) => {
        ctx.strokeStyle = COLORS[labels[i]] + "55";
        ctx.beginPath();
        ctx.moveTo(px(p.x), py(p.y));
        ctx.lineTo(px(centroids[labels[i]].x), py(centroids[labels[i]].y));
        ctx.stroke();
      });
    }

    /* centroid trails */
    trails.forEach((path, j) => {
      if (path.length < 2) return;
      ctx.strokeStyle = COLORS[j];
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      path.forEach((c, i) => {
        if (i === 0) ctx.moveTo(px(c.x), py(c.y));
        else ctx.lineTo(px(c.x), py(c.y));
      });
      ctx.stroke();
      ctx.setLineDash([]);
    });

    /* points */
    data.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(px(p.x), py(p.y), 4.2, 0, Math.PI * 2);
      ctx.fillStyle = labels ? COLORS[labels[i]] : "#9aa0b5";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    /* centroids: big numbered diamonds */
    centroids.forEach((c, j) => {
      const cx = px(c.x), cy = py(c.y), r = 15;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fillStyle = COLORS[j];
      ctx.fill();
      ctx.strokeStyle = j === selected ? "#1c1e33" : "#fff";
      ctx.lineWidth = j === selected ? 3.5 : 2.5;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(j + 1), cx, cy + 5);
    });
  }, [data, centroids, labels, trails, showLinks, selected]);

  /* ---------------- interaction ---------------- */
  const dataFromPointer = (e: PointerEvent<HTMLCanvasElement>): Vec => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * W;
    const ly = ((e.clientY - rect.top) / rect.height) * H;
    return {
      x: MIN + ((lx - M.left) / PW) * (MAX - MIN),
      y: MIN + (1 - (ly - M.top) / PH) * (MAX - MIN),
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const pos = dataFromPointer(e);
    let best = 0, bestD = Infinity;
    centroids.forEach((c, j) => {
      const d = Math.hypot(px(c.x) - px(pos.x), py(c.y) - py(pos.y));
      if (d < bestD) { bestD = d; best = j; }
    });
    dragRef.current = best;
    setSelected(best);
    e.currentTarget.setPointerCapture(e.pointerId);
    moveCentroid(best, pos);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const num = Number(e.key);
    if (num >= 1 && num <= centroids.length) { setSelected(num - 1); return; }
    const step = e.shiftKey ? 0.5 : 0.1;
    const c = centroids[selected];
    if (!c) return;
    if (e.key === "ArrowLeft") { moveCentroid(selected, { x: c.x - step, y: c.y }); e.preventDefault(); }
    else if (e.key === "ArrowRight") { moveCentroid(selected, { x: c.x + step, y: c.y }); e.preventDefault(); }
    else if (e.key === "ArrowUp") { moveCentroid(selected, { x: c.x, y: c.y + step }); e.preventDefault(); }
    else if (e.key === "ArrowDown") { moveCentroid(selected, { x: c.x, y: c.y - step }); e.preventDefault(); }
  };

  const initWith = (kind: "bad" | "random" | "kpp") => {
    if (kind === "bad") {
      setK(4);
      startRun(BAD_CENTROIDS.map((c) => ({ ...c })));
      return;
    }
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    startRun(
      kind === "random"
        ? initRandom(data, k, nextSeed * 104729)
        : initKMeansPlusPlus(data, k, nextSeed * 104729),
    );
  };

  const changeK = (newK: number) => {
    setK(newK);
    startRun(initKMeansPlusPlus(data, newK, seed * 104729 + newK));
  };

  /* inertia curve geometry */
  const curveMax = Math.max(200, ...history) * 1.08;
  const curvePts = history.map((v, i) => {
    const x = history.length <= 1 ? 160 : 24 + (i / (history.length - 1)) * 272;
    const y = 104 - (v / curveMax) * 92;
    return `${x},${y}`;
  }).join(" ");
  const targetY = 104 - (TARGET_INERTIA / curveMax) * 92;

  let note: string;
  if (converged && k === 4 && inertia >= TRAP_INERTIA) note = t.noteTrap(fmt(inertia, 0));
  else if (converged && k === 4 && inertia <= TARGET_INERTIA) note = t.noteGood(fmt(inertia, 0));
  else if (emptyCount > 0 && labels) note = t.noteEmpty;
  else if (k < 4) note = t.noteKSmall;
  else if (k > 4) note = t.noteKBig;
  else if (labels && phase === "update") note = t.noteAssigned;
  else if (iteration > 0 && lastShift !== null) note = t.noteUpdated(fmt(lastShift));
  else note = t.noteStart;

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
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
              if (dragRef.current !== null) moveCentroid(dragRef.current, dataFromPointer(e));
            }}
            onPointerUp={() => { dragRef.current = null; }}
            onPointerCancel={() => { dragRef.current = null; }}
            onKeyDown={onKeyDown}
          />
          <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>{t.hint}</p>
          <Stats
            items={[
              [t.statIteration, String(iteration)],
              [t.statNext, converged ? t.nextDone : phase === "assign" ? t.nextAssign : t.nextUpdate],
              [t.statInertia, fmt(inertia, 0)],
              [t.statTarget, `≤ ${TARGET_INERTIA}`],
              [t.statSizes, preview.sizes.join(" · ")],
              [t.statPurity, pct(purity(data, shownLabels, k))],
              [t.statSeed, String(seed)],
            ]}
          />
          {emptyCount > 0 && labels && (
            <p style={{ color: "#c0392b", fontWeight: 700, margin: "4px 0" }}>
              {t.emptyWarn(emptyCount)}
            </p>
          )}

          <h3 style={{ margin: "16px 0 4px" }}>{t.curveTitle}</h3>
          <svg viewBox="0 0 320 118" style={{ width: "100%", maxWidth: 480, display: "block" }}
            role="img" aria-label={t.curveTitle}>
            <line x1={24} y1={104} x2={304} y2={104} stroke="rgba(28,30,51,0.3)" />
            <line x1={24} y1={targetY} x2={304} y2={targetY}
              stroke="#00916e" strokeDasharray="5 4" strokeWidth={1.5} />
            <text x={300} y={targetY - 4} textAnchor="end" fontSize={11} fill="#00916e">
              {t.curveTarget}
            </text>
            {history.length > 1 && (
              <polyline points={curvePts} fill="none" stroke="#6c5ce7" strokeWidth={2.5} />
            )}
            {history.map((v, i) => {
              const x = history.length <= 1 ? 160 : 24 + (i / (history.length - 1)) * 272;
              const y = 104 - (v / curveMax) * 92;
              return <circle key={i} cx={x} cy={y} r={3.5} fill="#6c5ce7" />;
            })}
            {history.length > 0 && (
              <text x={24} y={14} fontSize={11} fill="#5b5f7a">
                {fmt(history[0], 0)} → {fmt(history[history.length - 1], 0)}
              </text>
            )}
          </svg>

          <h3 style={{ margin: "16px 0 6px" }}>{t.elbowTitle}</h3>
          {elbow.map((e) => (
            <div className="bar-row" key={e.k}>
              <span style={{ fontWeight: e.k === k ? 800 : 400 }}>K = {e.k}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{
                  width: `${Math.max(3, (e.inertia / elbow[0].inertia) * 100)}%`,
                  background: e.k === k ? "#6c5ce7" : "#b9bde0",
                }} />
              </div>
              <strong>{fmt(e.inertia, 0)}</strong>
            </div>
          ))}
          <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>{t.elbowCaption}</p>

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{partA ? "✅" : "⬜"} {t.partA}</p>
          <p style={{ margin: "2px 0" }}>{partB ? "✅" : "⬜"} {t.partB}</p>
        </div>

        <div className="lab-controls">
          <Slider
            label={t.kLabel}
            value={k}
            display={String(k)}
            min={2}
            max={6}
            step={1}
            onChange={changeK}
          />
          <div className="control">
            <span className="control-label">{t.initLabel}</span>
            <div className="button-row" style={{ marginTop: 0 }}>
              <button type="button" className="btn small" onClick={() => initWith("bad")}>
                {t.badBtn}
              </button>
              <button type="button" className="btn small" onClick={() => initWith("random")}>
                {t.randomBtn}
              </button>
              <button type="button" className="btn small primary" onClick={() => initWith("kpp")}>
                {t.kppBtn}
              </button>
            </div>
          </div>
          <div className="button-row">
            <button type="button" className="btn small primary" disabled={converged}
              onClick={doStep}>
              {converged ? t.converged : phase === "assign" ? t.stepAssign : t.stepUpdate}
            </button>
            <button type="button" className="btn small" disabled={converged}
              onClick={() => setPlaying((p) => !p)}>
              {playing ? t.pauseBtn : t.playBtn}
            </button>
            <button type="button" className="btn small" disabled={converged}
              onClick={runToEnd}>
              {t.runBtn}
            </button>
          </div>
          <Seg
            label={t.selectedLabel}
            value={selected}
            options={centroids.map((_, j) => ({ value: j, label: String(j + 1) }))}
            onChange={setSelected}
          />
          {centroids[selected] && (
            <>
              <Slider
                label={t.centroidX}
                value={centroids[selected].x}
                display={fmt(centroids[selected].x, 1)}
                min={0} max={10} step={0.1}
                onChange={(v) => moveCentroid(selected, { x: v, y: centroids[selected].y })}
              />
              <Slider
                label={t.centroidY}
                value={centroids[selected].y}
                display={fmt(centroids[selected].y, 1)}
                min={0} max={10} step={0.1}
                onChange={(v) => moveCentroid(selected, { x: centroids[selected].x, y: v })}
              />
            </>
          )}
          <Toggle label={t.linksLabel} checked={showLinks} onChange={setShowLinks} />
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
