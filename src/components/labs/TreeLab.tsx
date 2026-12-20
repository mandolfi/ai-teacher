"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { Lang } from "../../data/types";
import {
  accuracy, bestLeafSplit, candidateSplits, diverseCandidates,
  growTree, isLeaf, leafFor, leavesOf, makeRoot, makeTreeDataset, nodeBounds,
  predictProba, pruneTree, splitLeaf, treeDepth,
  type Criterion, type SplitCandidate, type TreeNode,
} from "../../lib/labs/tree";
import { LabIntro, Seg, Slider, Stats, Toggle, fmt, pct, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Scenario: 120 past students — hours studied per week, hours of      */
/* sleep, pass/fail. Grow a decision tree one split at a time (or      */
/* automatically), inspect the impurity/gain of every candidate       */
/* split, and watch train vs test accuracy (500 unseen students)      */
/* diverge when the tree grows too deep.                               */
/* ------------------------------------------------------------------ */

const TRAIN_N = 120, TEST_N = 500, TEST_SEED = 987;
const GOAL_TEST_ACC = 0.85, GOAL_MAX_LEAVES = 8;
const C_PASS = "#00916e", C_FAIL = "#d81b60", C_SEL = "#6c5ce7";

/* canvas geometry (logical units, rendered at 2x) */
const W = 720, H = 520;
const M = { left: 58, right: 16, top: 16, bottom: 52 };
const PW = W - M.left - M.right, PH = H - M.top - M.bottom;
const px = (study: number) => M.left + (study / 10) * PW;
const py = (sleep: number) => M.top + (1 - (sleep - 4) / 6) * PH;

interface Strings {
  intro: string; goal: string;
  pass: string; fail: string;
  studyAxis: string; sleepAxis: string; canvasAria: string;
  criterion: string; gini: string; entropy: string;
  maxDepth: string; minSamples: string; minGain: string; pruneAlpha: string;
  splitBest: string; growFull: string; prune: string; resetTree: string; newData: string;
  showTest: string;
  statTrain: string; statTest: string; statLeaves: string; statDepth: string;
  candidatesTitle: (leaf: string) => string;
  colSplit: string; colGain: string; colLeft: string; colRight: string; colWeighted: string;
  apply: string; bestTag: string;
  noCandidates: string; depthCapNote: string;
  treeTitle: string; leafWord: string; students: string;
  impurityWord: string; gainWord: string; predictWord: string;
  checklistTitle: string; partAcc: string; partLeaves: string;
  noteStump: string; noteDefault: string; noteOverfit: (gap: string) => string;
  noteTooMany: string; noteNear: string; notePruneHint: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "120 past students: hours studied per week, hours of sleep, and whether they passed. A decision tree asks a sequence of yes/no questions (“study ≤ 4.6 h?”) chosen to make the resulting groups as pure as possible. Click a region (or a leaf in the tree below) to select it, inspect the candidate splits with their impurity and information gain, then apply one — or let the greedy algorithm split the best leaf. The coloured background is the tree's prediction everywhere; accuracy is measured live on the 120 training students and on 500 unseen test students.",
    goal:
      "Reach at least 85% accuracy on the unseen test students with a tree of at most 8 leaves. A stump is far too simple and a very deep tree memorises the training students instead of learning the rule — find the sweet spot with depth, minimum samples, minimum gain and pruning.",
    pass: "Passed", fail: "Failed",
    studyAxis: "Hours studied / week", sleepAxis: "Hours of sleep / night",
    canvasAria: "Scatter plot of study hours against sleep hours with coloured decision regions. Click or tap a region to select that leaf.",
    criterion: "Impurity criterion", gini: "Gini", entropy: "Entropy",
    maxDepth: "Max depth (cap for growth)", minSamples: "Min. students per leaf",
    minGain: "Min. gain to split (pre-pruning)", pruneAlpha: "Pruning α (cost-complexity)",
    splitBest: "Split best leaf (greedy)", growFull: "Grow fully within caps",
    prune: "Prune with α", resetTree: "Reset to stump", newData: "New training students",
    showTest: "Show test students (small ×)",
    statTrain: "Train accuracy", statTest: "Test accuracy", statLeaves: "Leaves", statDepth: "Depth",
    candidatesTitle: (leaf) => `Candidate splits for selected leaf (${leaf})`,
    colSplit: "Question", colGain: "Gain", colLeft: "≤ side", colRight: "> side",
    colWeighted: "Weighted impurity after",
    apply: "Apply", bestTag: "best",
    noCandidates: "This leaf cannot be split further (pure, or too few students for the minimum). Select another leaf.",
    depthCapNote: "This leaf is at the max-depth cap. Raise the cap if you want to split it.",
    treeTitle: "The tree (click a leaf to select it)",
    leafWord: "leaf", students: "students",
    impurityWord: "impurity", gainWord: "gain", predictWord: "predicts",
    checklistTitle: "Objective",
    partAcc: "Test accuracy ≥ 85%", partLeaves: "At most 8 leaves (and at least 2)",
    noteStump:
      "Right now the tree is a stump: it predicts the majority class for everyone. Look at the candidate splits — the best first question already separates a lot. Apply it, or press “Split best leaf”.",
    noteDefault:
      "Every split is chosen greedily: among all features and thresholds, the one with the largest information gain (impurity before − weighted impurity after). Greedy is fast and usually good, but it never looks ahead — try applying a non-best split once and see whether the final tree suffers.",
    noteOverfit: (gap) =>
      `Overfitting: train accuracy beats test accuracy by ${gap}. The deep leaves are memorising individual training students (including the noisy ones who passed by luck), so the regions have become tiny rectangles that don't generalise. Raise min. students per leaf, cap the depth, or prune.`,
    noteTooMany:
      "Test accuracy is already there, but the tree has more than 8 leaves. Try pruning with a larger α, or regrow with a depth cap of 3 and at least 5 students per leaf: a smaller tree that says the same thing is the better model.",
    noteNear:
      "Close. One or two more good splits — or slightly different caps — should push test accuracy over 85% without exploding the leaf count. Watch the gain column: splits with tiny gain mostly fit noise.",
    notePruneHint:
      "Pruning works backwards: grow a big tree first, then collapse subtrees whose impurity improvement is not worth their extra leaves (cost = weighted impurity + α × leaves). It often recovers test accuracy that greedy growth threw away.",
    win:
      "That's the bias–variance trade-off in action: complex enough to capture the real rule (study and sleep both matter), simple enough not to memorise the noise. The same caps — depth, min. samples, pruning — are what you would tune on a real dataset, using a validation set exactly like the test students here.",
  },
  it: {
    intro:
      "120 studenti del passato: ore di studio a settimana, ore di sonno e se hanno superato l'esame. Un albero di decisione pone una sequenza di domande sì/no («studio ≤ 4,6 h?») scelte per rendere i gruppi risultanti il più puri possibile. Clicca una regione (o una foglia nell'albero sotto) per selezionarla, esamina gli split candidati con impurity e information gain, poi applicane uno — oppure lascia che l'algoritmo greedy divida la foglia migliore. Lo sfondo colorato è la predizione dell'albero ovunque; l'accuratezza è misurata in tempo reale sui 120 studenti di training e su 500 studenti di test mai visti.",
    goal:
      "Raggiungi almeno l'85% di accuratezza sugli studenti di test mai visti con un albero di al massimo 8 foglie. Un tronco senza split è troppo semplice e un albero molto profondo memorizza gli studenti di training invece di imparare la regola: trova il punto giusto con profondità, campioni minimi, gain minimo e pruning.",
    pass: "Promosso", fail: "Bocciato",
    studyAxis: "Ore di studio / settimana", sleepAxis: "Ore di sonno / notte",
    canvasAria: "Grafico a dispersione ore di studio contro ore di sonno con regioni di decisione colorate. Clicca o tocca una regione per selezionare quella foglia.",
    criterion: "Criterio di impurity", gini: "Gini", entropy: "Entropia",
    maxDepth: "Profondità max (limite di crescita)", minSamples: "Min. studenti per foglia",
    minGain: "Gain minimo per dividere (pre-pruning)", pruneAlpha: "α di pruning (cost-complexity)",
    splitBest: "Dividi la foglia migliore (greedy)", growFull: "Cresci tutto entro i limiti",
    prune: "Pota con α", resetTree: "Ripristina il tronco", newData: "Nuovi studenti di training",
    showTest: "Mostra studenti di test (piccole ×)",
    statTrain: "Accuratezza train", statTest: "Accuratezza test", statLeaves: "Foglie", statDepth: "Profondità",
    candidatesTitle: (leaf) => `Split candidati per la foglia selezionata (${leaf})`,
    colSplit: "Domanda", colGain: "Gain", colLeft: "Lato ≤", colRight: "Lato >",
    colWeighted: "Impurity pesata dopo",
    apply: "Applica", bestTag: "migliore",
    noCandidates: "Questa foglia non può essere divisa oltre (pura, o troppo pochi studenti per il minimo). Seleziona un'altra foglia.",
    depthCapNote: "Questa foglia è al limite di profondità massima. Alza il limite se vuoi dividerla.",
    treeTitle: "L'albero (clicca una foglia per selezionarla)",
    leafWord: "foglia", students: "studenti",
    impurityWord: "impurity", gainWord: "gain", predictWord: "predice",
    checklistTitle: "Obiettivo",
    partAcc: "Accuratezza test ≥ 85%", partLeaves: "Al massimo 8 foglie (e almeno 2)",
    noteStump:
      "Ora l'albero è un tronco: predice la classe di maggioranza per tutti. Guarda gli split candidati: la migliore prima domanda separa già molto. Applicala, o premi «Dividi la foglia migliore».",
    noteDefault:
      "Ogni split è scelto in modo greedy: tra tutte le feature e soglie, quello con il massimo information gain (impurity prima − impurity pesata dopo). Il greedy è veloce e di solito buono, ma non guarda mai avanti: prova una volta ad applicare uno split non migliore e vedi se l'albero finale ne risente.",
    noteOverfit: (gap) =>
      `Overfitting: l'accuratezza train supera quella test di ${gap}. Le foglie profonde memorizzano singoli studenti di training (inclusi quelli rumorosi promossi per fortuna), così le regioni sono diventate rettangolini che non generalizzano. Alza il minimo di studenti per foglia, limita la profondità, o pota.`,
    noteTooMany:
      "L'accuratezza test c'è già, ma l'albero ha più di 8 foglie. Prova a potare con un α più grande, o ricresci con profondità massima 3 e almeno 5 studenti per foglia: un albero più piccolo che dice la stessa cosa è il modello migliore.",
    noteNear:
      "Ci sei vicino. Uno o due buoni split in più — o limiti leggermente diversi — dovrebbero portare l'accuratezza test sopra l'85% senza far esplodere le foglie. Osserva la colonna gain: gli split con gain minuscolo per lo più si adattano al rumore.",
    notePruneHint:
      "Il pruning lavora all'indietro: prima fai crescere un albero grande, poi collassa i sottoalberi il cui miglioramento di impurity non vale le foglie extra (costo = impurity pesata + α × foglie). Spesso recupera accuratezza test che la crescita greedy aveva buttato via.",
    win:
      "È il compromesso bias–varianza in azione: abbastanza complesso da catturare la regola vera (contano sia studio sia sonno), abbastanza semplice da non memorizzare il rumore. Gli stessi limiti — profondità, campioni minimi, pruning — sono quelli che regoleresti su un dataset reale, usando un validation set esattamente come gli studenti di test qui.",
  },
  de: {
    intro:
      "120 frühere Studierende: Lernstunden pro Woche, Schlafstunden und ob sie bestanden haben. Ein Entscheidungsbaum stellt eine Folge von Ja/Nein-Fragen („Lernen ≤ 4,6 h?“), so gewählt, dass die entstehenden Gruppen möglichst rein werden. Klicke auf eine Region (oder ein Blatt im Baum unten), um sie auszuwählen, prüfe die Split-Kandidaten mit Impurity und Information Gain und wende einen an — oder lass den Greedy-Algorithmus das beste Blatt teilen. Der farbige Hintergrund ist die Vorhersage des Baums überall; die Genauigkeit wird live an den 120 Trainings-Studierenden und an 500 ungesehenen Test-Studierenden gemessen.",
    goal:
      "Erreiche mindestens 85 % Genauigkeit bei den ungesehenen Test-Studierenden mit einem Baum von höchstens 8 Blättern. Ein Stumpf ist viel zu einfach, und ein sehr tiefer Baum merkt sich die Trainings-Studierenden, statt die Regel zu lernen — finde den Sweet Spot mit Tiefe, Mindest-Studierenden, Mindest-Gain und Pruning.",
    pass: "Bestanden", fail: "Nicht bestanden",
    studyAxis: "Lernstunden / Woche", sleepAxis: "Schlafstunden / Nacht",
    canvasAria: "Streudiagramm Lernstunden gegen Schlafstunden mit farbigen Entscheidungsregionen. Klicke oder tippe auf eine Region, um dieses Blatt auszuwählen.",
    criterion: "Impurity-Kriterium", gini: "Gini", entropy: "Entropie",
    maxDepth: "Max. Tiefe (Wachstumsgrenze)", minSamples: "Min. Studierende pro Blatt",
    minGain: "Mindest-Gain zum Teilen (Pre-Pruning)", pruneAlpha: "Pruning-α (Cost-Complexity)",
    splitBest: "Bestes Blatt teilen (greedy)", growFull: "Voll wachsen innerhalb der Grenzen",
    prune: "Mit α beschneiden", resetTree: "Auf Stumpf zurücksetzen", newData: "Neue Trainings-Studierende",
    showTest: "Test-Studierende zeigen (kleine ×)",
    statTrain: "Train-Genauigkeit", statTest: "Test-Genauigkeit", statLeaves: "Blätter", statDepth: "Tiefe",
    candidatesTitle: (leaf) => `Split-Kandidaten für das ausgewählte Blatt (${leaf})`,
    colSplit: "Frage", colGain: "Gain", colLeft: "≤-Seite", colRight: ">-Seite",
    colWeighted: "Gewichtete Impurity danach",
    apply: "Anwenden", bestTag: "bester",
    noCandidates: "Dieses Blatt kann nicht weiter geteilt werden (rein oder zu wenige Studierende für das Minimum). Wähle ein anderes Blatt.",
    depthCapNote: "Dieses Blatt ist an der Grenze der maximalen Tiefe. Erhöhe die Grenze, wenn du es teilen willst.",
    treeTitle: "Der Baum (klicke auf ein Blatt, um es auszuwählen)",
    leafWord: "Blatt", students: "Studierende",
    impurityWord: "Impurity", gainWord: "Gain", predictWord: "sagt vorher",
    checklistTitle: "Ziel",
    partAcc: "Test-Genauigkeit ≥ 85 %", partLeaves: "Höchstens 8 Blätter (und mindestens 2)",
    noteStump:
      "Gerade ist der Baum ein Stumpf: Er sagt für alle die Mehrheitsklasse vorher. Sieh dir die Split-Kandidaten an — die beste erste Frage trennt schon viel. Wende sie an oder drücke „Bestes Blatt teilen“.",
    noteDefault:
      "Jeder Split wird greedy gewählt: unter allen Features und Schwellen der mit dem größten Information Gain (Impurity vorher − gewichtete Impurity nachher). Greedy ist schnell und meist gut, schaut aber nie voraus — wende einmal einen nicht besten Split an und sieh, ob der fertige Baum darunter leidet.",
    noteOverfit: (gap) =>
      `Overfitting: Die Train-Genauigkeit liegt ${gap} über der Test-Genauigkeit. Die tiefen Blätter merken sich einzelne Trainings-Studierende (auch die verrauschten, die mit Glück bestanden), sodass die Regionen zu winzigen Rechtecken geworden sind, die nicht generalisieren. Erhöhe die Mindest-Studierenden pro Blatt, begrenze die Tiefe oder beschneide.`,
    noteTooMany:
      "Die Test-Genauigkeit ist schon da, aber der Baum hat mehr als 8 Blätter. Beschneide mit größerem α oder wachse neu mit Tiefengrenze 3 und mindestens 5 Studierenden pro Blatt: Ein kleinerer Baum, der dasselbe sagt, ist das bessere Modell.",
    noteNear:
      "Nah dran. Ein oder zwei gute Splits mehr — oder leicht andere Grenzen — sollten die Test-Genauigkeit über 85 % bringen, ohne die Blattzahl explodieren zu lassen. Achte auf die Gain-Spalte: Splits mit winzigem Gain passen meist nur Rauschen an.",
    notePruneHint:
      "Pruning arbeitet rückwärts: Lass erst einen großen Baum wachsen und klappe dann Teilbäume ein, deren Impurity-Verbesserung ihre zusätzlichen Blätter nicht wert ist (Kosten = gewichtete Impurity + α × Blätter). Es holt oft Test-Genauigkeit zurück, die das Greedy-Wachstum weggeworfen hat.",
    win:
      "Das ist der Bias-Varianz-Kompromiss in Aktion: komplex genug, um die echte Regel zu erfassen (Lernen und Schlaf zählen beide), einfach genug, um das Rauschen nicht auswendig zu lernen. Dieselben Grenzen — Tiefe, Mindest-Studierende, Pruning — würdest du an einem echten Datensatz einstellen, mit einem Validierungsset genau wie den Test-Studierenden hier.",
  },
};

export default function TreeLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const featureName = [t.studyAxis.split(" /")[0], t.sleepAxis.split(" /")[0]];
  const [seed, setSeed] = useState(42);
  const [criterion, setCriterion] = useState<Criterion>("gini");
  const train = useMemo(() => makeTreeDataset(TRAIN_N, seed), [seed]);
  const test = useMemo(() => makeTreeDataset(TEST_N, TEST_SEED), []);
  const [tree, setTree] = useState<TreeNode>(() => makeRoot(makeTreeDataset(TRAIN_N, 42), "gini"));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [maxDepth, setMaxDepth] = useState(6);
  const [minSamples, setMinSamples] = useState(2);
  const [minGain, setMinGain] = useState(0);
  const [pruneAlpha, setPruneAlpha] = useState(0.008);
  const [showTest, setShowTest] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const opts = { criterion, maxDepth, minSamples, minGain };
  const leaves = leavesOf(tree);
  const nLeaves = leaves.length;
  const trainAcc = accuracy(tree, train);
  const testAcc = accuracy(tree, test);
  const selected = leaves.find((l) => l.id === selectedId) ?? leaves[0];

  const candidates = useMemo(
    () => (selected && selected.depth < maxDepth
      ? diverseCandidates(candidateSplits(train, selected.indices, criterion, minSamples), 6)
      : []),
    [train, selected, criterion, minSamples, maxDepth],
  );

  const goalAcc = testAcc >= GOAL_TEST_ACC;
  const goalLeaves = nLeaves >= 2 && nLeaves <= GOAL_MAX_LEAVES;

  useEffect(() => {
    if (goalAcc && goalLeaves && !won) {
      setWon(true);
      if (!doneRef.current) { doneRef.current = true; onComplete?.(); }
    }
  }, [goalAcc, goalLeaves, won, onComplete]);

  const resetTree = (data = train, crit = criterion) => {
    const root = makeRoot(data, crit);
    setTree(root);
    setSelectedId(root.id);
  };

  const applySplit = (leafId: number, cand: SplitCandidate) => {
    const next = splitLeaf(train, tree, leafId, cand, criterion);
    setTree(next);
    // select the left child of the newly split node
    const find = (n: TreeNode): TreeNode | null =>
      n.id === leafId ? n : isLeaf(n) ? null : find(n.left!) ?? find(n.right!);
    const node = find(next);
    if (node && !isLeaf(node)) setSelectedId(node.left!.id);
  };

  const splitBest = () => {
    const best = bestLeafSplit(train, tree, opts);
    if (best) applySplit(best.leafId, best.candidate);
  };

  /* ---------------- canvas ---------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, W, H);

    /* decision regions, alpha = leaf confidence */
    const GX = 64, GY = 44, cw = PW / GX, ch = PH / GY;
    for (let gy = 0; gy < GY; gy++) {
      for (let gx = 0; gx < GX; gx++) {
        const study = ((gx + 0.5) / GX) * 10;
        const sleep = 10 - ((gy + 0.5) / GY) * 6;
        const p = predictProba(tree, [study, sleep]);
        const conf = Math.abs(p - 0.5) * 2;
        ctx.fillStyle = p >= 0.5
          ? `rgba(0,184,148,${0.07 + 0.3 * conf})`
          : `rgba(232,67,147,${0.07 + 0.3 * conf})`;
        ctx.fillRect(M.left + gx * cw, M.top + gy * ch, cw + 0.5, ch + 0.5);
      }
    }

    /* gridlines + ticks */
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillStyle = "#5b5f7a";
    ctx.strokeStyle = "rgba(28,30,51,0.12)";
    ctx.lineWidth = 1;
    ctx.textAlign = "center";
    for (const s of [0, 2, 4, 6, 8, 10]) {
      ctx.beginPath(); ctx.moveTo(px(s), M.top); ctx.lineTo(px(s), M.top + PH); ctx.stroke();
      ctx.fillText(String(s), px(s), M.top + PH + 20);
    }
    ctx.textAlign = "right";
    for (const s of [4, 5, 6, 7, 8, 9, 10]) {
      ctx.beginPath(); ctx.moveTo(M.left, py(s)); ctx.lineTo(M.left + PW, py(s)); ctx.stroke();
      ctx.fillText(String(s), M.left - 8, py(s) + 4);
    }
    ctx.fillStyle = "#1c1e33";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(t.studyAxis, M.left + PW / 2, H - 8);
    ctx.save();
    ctx.translate(16, M.top + PH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(t.sleepAxis, 0, 0);
    ctx.restore();
    ctx.strokeStyle = "rgba(28,30,51,0.35)";
    ctx.strokeRect(M.left, M.top, PW, PH);

    /* selected leaf rectangle */
    if (selected) {
      const b = nodeBounds(tree, selected.id);
      if (b) {
        ctx.strokeStyle = C_SEL;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 5]);
        ctx.strokeRect(px(b.lo[0]), py(b.hi[1]), px(b.hi[0]) - px(b.lo[0]), py(b.lo[1]) - py(b.hi[1]));
        ctx.setLineDash([]);
      }
    }

    /* test points as small crosses, under the train points */
    if (showTest) {
      ctx.lineWidth = 1.4;
      for (const p of test) {
        const x = px(p.f[0]), y = py(p.f[1]);
        ctx.strokeStyle = p.y === 1 ? "rgba(0,110,85,0.55)" : "rgba(170,20,80,0.55)";
        ctx.beginPath();
        ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3);
        ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3);
        ctx.stroke();
      }
    }

    /* training points; misclassified ones get a dark ring */
    for (const p of train) {
      const x = px(p.f[0]), y = py(p.f[1]);
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = p.y === 1 ? C_PASS : C_FAIL;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (predictProba(tree, p.f) >= 0.5 !== (p.y === 1)) {
        ctx.beginPath();
        ctx.arc(x, y, 7.5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(28,30,51,0.75)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  }, [tree, train, test, showTest, selected, t]);

  const onCanvasTap = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * W;
    const ly = ((e.clientY - rect.top) / rect.height) * H;
    const study = ((lx - M.left) / PW) * 10;
    const sleep = 4 + (1 - (ly - M.top) / PH) * 6;
    if (study < 0 || study > 10 || sleep < 4 || sleep > 10) return;
    setSelectedId(leafFor(tree, [study, sleep]).id);
  };

  /* ---------------- tree outline ---------------- */
  const renderNode = (node: TreeNode): ReactNode => {
    const counts = `${node.pos}✓ / ${node.count - node.pos}✗`;
    if (isLeaf(node)) {
      const isSel = selected?.id === node.id;
      return (
        <button
          key={node.id}
          type="button"
          onClick={() => setSelectedId(node.id)}
          aria-pressed={isSel}
          style={{
            display: "block", textAlign: "left", margin: "3px 0 3px 18px",
            padding: "7px 12px", minHeight: 40, borderRadius: 10, cursor: "pointer",
            border: `2px solid ${isSel ? C_SEL : "#dfe2f5"}`,
            background: isSel ? "#efeaff" : "#fff", font: "inherit",
          }}
        >
          🍃 {t.leafWord}: {node.count} {t.students} ({counts}) · {t.impurityWord}{" "}
          {fmt(node.impurity, 3)} · {t.predictWord}{" "}
          <strong style={{ color: node.prediction === 1 ? C_PASS : C_FAIL }}>
            {node.prediction === 1 ? t.pass : t.fail}
          </strong>
        </button>
      );
    }
    return (
      <div key={node.id} style={{ marginLeft: 18 }}>
        <p style={{ margin: "6px 0 2px", fontWeight: 700 }}>
          {featureName[node.feature!]} ≤ {fmt(node.threshold!, 1)} h?{" "}
          <span style={{ color: "#5b5f7a", fontWeight: 600 }}>
            ({node.count} {t.students}, {counts}, {t.impurityWord} {fmt(node.impurity, 3)},{" "}
            {t.gainWord} {fmt(node.gain ?? 0, 3)})
          </span>
        </p>
        <div style={{ borderLeft: "2px solid #dfe2f5", paddingLeft: 6 }}>
          {renderNode(node.left!)}
          {renderNode(node.right!)}
        </div>
      </div>
    );
  };

  let note: string;
  if (nLeaves === 1) note = t.noteStump;
  else if (trainAcc - testAcc > 0.08 && nLeaves > GOAL_MAX_LEAVES) {
    note = t.noteOverfit(`${Math.round((trainAcc - testAcc) * 100)} ${lang === "en" ? "points" : lang === "it" ? "punti" : "Punkte"}`);
  } else if (goalAcc && !goalLeaves) note = t.noteTooMany;
  else if (testAcc >= 0.8 && !goalAcc) note = t.noteNear;
  else if (pruneAlpha >= 0.012) note = t.notePruneHint;
  else note = t.noteDefault;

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
            {dot(C_PASS)}{t.pass}{"   "}{dot(C_FAIL)}{t.fail}
          </p>
          <canvas
            ref={canvasRef}
            className="canvas-box"
            width={W * 2}
            height={H * 2}
            role="img"
            aria-label={t.canvasAria}
            onPointerDown={onCanvasTap}
          />
          <Stats items={[
            [t.statTrain, pct(trainAcc)],
            [t.statTest, pct(testAcc)],
            [t.statLeaves, String(nLeaves)],
            [t.statDepth, String(treeDepth(tree))],
          ]} />
          <div className="bar-row">
            <span>{t.statTrain}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: pct(trainAcc), background: "#6c5ce7" }} />
            </div>
            <strong>{pct(trainAcc)}</strong>
          </div>
          <div className="bar-row">
            <span>{t.statTest}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: pct(testAcc), background: C_PASS }} />
            </div>
            <strong>{pct(testAcc)}</strong>
          </div>

          <h3 style={{ margin: "18px 0 6px" }}>
            {t.candidatesTitle(selected
              ? `${selected.count} ${t.students}, ${selected.pos}✓/${selected.count - selected.pos}✗, ${t.impurityWord} ${fmt(selected.impurity, 3)}`
              : "")}
          </h3>
          {selected && selected.depth >= maxDepth ? (
            <p style={{ color: "#5b5f7a" }}>{t.depthCapNote}</p>
          ) : candidates.length === 0 ? (
            <p style={{ color: "#5b5f7a" }}>{t.noCandidates}</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="matrix">
                <thead>
                  <tr>
                    <th>{t.colSplit}</th><th>{t.colGain}</th>
                    <th>{t.colLeft}</th><th>{t.colRight}</th>
                    <th>{t.colWeighted}</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((c, i) => (
                    <tr key={`${c.feature}-${c.threshold}`}>
                      <td>
                        {featureName[c.feature]} ≤ {fmt(c.threshold, 1)} h
                        {i === 0 ? ` ⭐ ${t.bestTag}` : ""}
                      </td>
                      <td><strong>{fmt(c.gain, 3)}</strong></td>
                      <td>{c.leftCount} ({c.leftPos}✓/{c.leftCount - c.leftPos}✗, {fmt(c.leftImpurity, 2)})</td>
                      <td>{c.rightCount} ({c.rightPos}✓/{c.rightCount - c.rightPos}✗, {fmt(c.rightImpurity, 2)})</td>
                      <td>{fmt(c.weightedImpurity, 3)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn small primary"
                          style={{ minHeight: 40 }}
                          onClick={() => selected && applySplit(selected.id, c)}
                        >
                          {t.apply}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3 style={{ margin: "18px 0 6px" }}>{t.treeTitle}</h3>
          <div style={{ marginLeft: -18 }}>{renderNode(tree)}</div>

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{goalAcc ? "✅" : "⬜"} {t.partAcc} ({pct(testAcc)})</p>
          <p style={{ margin: "2px 0" }}>{goalLeaves ? "✅" : "⬜"} {t.partLeaves} ({nLeaves})</p>
        </div>

        <div className="lab-controls">
          <Seg
            label={t.criterion}
            value={criterion}
            options={[
              { value: "gini" as const, label: t.gini },
              { value: "entropy" as const, label: t.entropy },
            ]}
            onChange={(c) => { setCriterion(c); resetTree(train, c); }}
          />
          <Slider label={t.maxDepth} value={maxDepth} display={String(maxDepth)}
            min={1} max={8} step={1} onChange={setMaxDepth} />
          <Slider label={t.minSamples} value={minSamples} display={String(minSamples)}
            min={1} max={20} step={1} onChange={setMinSamples} />
          <Slider label={t.minGain} value={minGain} display={fmt(minGain, 3)}
            min={0} max={0.05} step={0.005} onChange={setMinGain} />
          <Slider label={t.pruneAlpha} value={pruneAlpha} display={fmt(pruneAlpha, 3)}
            min={0} max={0.02} step={0.001} onChange={setPruneAlpha} />
          <Toggle label={t.showTest} checked={showTest} onChange={setShowTest} />
          <div className="button-row">
            <button type="button" className="btn small primary" style={{ minHeight: 44 }}
              onClick={splitBest}>
              {t.splitBest}
            </button>
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => {
                const grown = growTree(train, tree, opts);
                setTree(grown);
                setSelectedId(leavesOf(grown)[0]?.id ?? null);
              }}>
              {t.growFull}
            </button>
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => {
                const pruned = pruneTree(tree, pruneAlpha);
                setTree(pruned);
                setSelectedId(leavesOf(pruned)[0]?.id ?? null);
              }}>
              {t.prune}
            </button>
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => resetTree()}>
              {t.resetTree}
            </button>
            <button type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => {
                const nextSeed = seed + 1;
                setSeed(nextSeed);
                resetTree(makeTreeDataset(TRAIN_N, nextSeed), criterion);
              }}>
              {t.newData}
            </button>
          </div>
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
