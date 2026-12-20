"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { convolve } from "../../lib/sim";
import type { Lang } from "../../data/types";
import {
  LabIntro, Seg, Stats, Toggle, pct, useInterval, type LabProps,
} from "./shared";

/* ------------------------------------------------------------------ */
/* Convolution by hand: an 8x8 grayscale image (values 0 / 0.5 / 1),  */
/* a 3x3 kernel, zero padding, stride 1. The output (feature map) is  */
/* computed with the real convolve() engine; the scan reveals it one  */
/* pixel at a time and shows all 9 products behind each value.        */
/* ------------------------------------------------------------------ */

type PatternId = "vertical" | "diagonal" | "ring" | "letterT";
type PresetId = "sobelX" | "sobelY" | "blur" | "sharpen" | "identity";

/* '.' = 0, ':' = 0.5, '#' = 1 */
const PATTERNS: Record<PatternId, string[]> = {
  vertical: Array(8).fill(".:##:..." as string),
  diagonal: [
    "#:......",
    ":#:.....",
    ".:#:....",
    "..:#:...",
    "...:#:..",
    "....:#:.",
    ".....:#:",
    "......:#",
  ],
  ring: [
    "..:##:..",
    ".#....#.",
    "#......#",
    "#......#",
    "#......#",
    "#......#",
    ".#....#.",
    "..:##:..",
  ],
  letterT: [
    ".######.",
    ".######.",
    "...##...",
    "...##...",
    "...##...",
    "...##...",
    "...##...",
    "...##...",
  ],
};

const PRESETS: Record<PresetId, number[][]> = {
  sobelX: [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ],
  sobelY: [
    [-1, -2, -1],
    [0, 0, 0],
    [1, 2, 1],
  ],
  blur: [
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
  ],
  sharpen: [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0],
  ],
  identity: [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ],
};

const CYCLE = [-2, -1, -0.5, 0, 0.5, 1, 2];
const SIZE = 8;
const TOTAL = SIZE * SIZE;

const parsePattern = (rows: string[]): number[][] =>
  rows.map((row) =>
    [...row].map((ch) => (ch === "#" ? 1 : ch === ":" ? 0.5 : 0)),
  );

/** Compact number: at most `digits` decimals, no trailing zeros, no "-0". */
const fnum = (v: number, digits = 3) => {
  const r = Number(v.toFixed(digits));
  return String(r === 0 ? 0 : r);
};

interface Strings {
  intro: string;
  goal: string;
  patternLabel: string;
  patternNames: Record<PatternId, string>;
  kernelLabel: string;
  presetNames: Record<PresetId, string>;
  customName: string;
  kernelHint: string;
  restartHint: string;
  reluLabel: string;
  speedLabel: string;
  speedSlow: string;
  speedNormal: string;
  speedFast: string;
  inputTitle: string;
  kernelTitle: string;
  outputTitle: string;
  inputAria: string;
  outputAria: string;
  kernelCellAria: (row: number, col: number, value: string) => string;
  play: string;
  pause: string;
  step: string;
  back: string;
  reset: string;
  progress: string;
  statPosition: string;
  rowWord: string;
  colWord: string;
  statValue: string;
  statMinMax: string;
  calcTitle: (row: number, col: number) => string;
  pad: string;
  padNote: string;
  checklistTitle: string;
  scansDone: string;
  notes: Record<PresetId | "custom", string>;
  kernelSumNote: (sum: string, kind: "zero" | "one" | "other") => string;
  reluNote: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "A convolutional layer slides one small 3×3 kernel over the whole image. At each position it multiplies the 9 covered pixels by the 9 kernel weights and adds everything up: that single number becomes one pixel of the feature map. Same 9 weights everywhere — that is weight sharing. (Technically CNNs compute cross-correlation, without flipping the kernel, but everyone calls it convolution.) Step through the scan and check every product yourself.",
    goal:
      "Complete a full 64-pixel scan with two different kernels — for example Sobel X, then Sobel Y on the same image — and compare the two feature maps. Editing kernel cells by tapping them counts too: any two different kernels.",
    patternLabel: "Input image",
    patternNames: {
      vertical: "Vertical bar",
      diagonal: "Diagonal",
      ring: "Ring",
      letterT: "Letter T",
    },
    kernelLabel: "Kernel preset",
    presetNames: {
      sobelX: "Sobel X",
      sobelY: "Sobel Y",
      blur: "Blur",
      sharpen: "Sharpen",
      identity: "Identity",
    },
    customName: "Custom kernel",
    kernelHint: "Tap a kernel cell to cycle its value (−2 … 2); right-click cycles backwards.",
    restartHint: "Changing the image or the kernel restarts the scan.",
    reluLabel: "ReLU after convolution (clip negatives to 0)",
    speedLabel: "Scan speed",
    speedSlow: "Slow",
    speedNormal: "Normal",
    speedFast: "Fast",
    inputTitle: "Input image (8×8)",
    kernelTitle: "Kernel (3×3)",
    outputTitle: "Feature map (output)",
    inputAria: "Input image, 8 by 8 grayscale pixels. The highlighted 3 by 3 patch is where the kernel currently sits.",
    outputAria: "Feature map being filled in pixel by pixel as the kernel scans the input.",
    kernelCellAria: (r, c, v) =>
      `Kernel row ${r}, column ${c}, value ${v}. Activate to cycle the value.`,
    play: "▶ Play",
    pause: "⏸ Pause",
    step: "Step ▶",
    back: "◀ Back",
    reset: "↺ Restart scan",
    progress: "Scan progress",
    statPosition: "Kernel position",
    rowWord: "row",
    colWord: "col",
    statValue: "Current output",
    statMinMax: "Output min…max so far",
    calcTitle: (r, c) => `Output pixel (row ${r}, col ${c}): the 9 products`,
    pad: "pad",
    padNote:
      "The kernel hangs over the border here: the missing pixels count as 0. That is zero padding — it lets the feature map keep the same 8×8 size as the input.",
    checklistTitle: "Objective",
    scansDone: "full scans with different kernels",
    notes: {
      sobelX:
        "Sobel X subtracts the left column of the patch from the right column (the centre row counts double). It fires where brightness changes from left to right — on vertical edges — and stays near zero on flat areas and horizontal edges. The sign tells you which side is brighter.",
      sobelY:
        "Sobel Y subtracts the top row of the patch from the bottom row (the centre column counts double). It fires where brightness changes from top to bottom — on horizontal edges — and stays near zero on flat areas and vertical edges. Compare its feature map with Sobel X on the same image.",
      blur:
        "Blur averages the 3×3 neighbourhood: every weight is 1/9, so each output pixel is a local mean. Sharp details soften and single bright pixels spread out — the feature map is a smoothed copy of the input.",
      sharpen:
        "Sharpen amplifies the centre pixel (×5) and subtracts its four direct neighbours. Where the patch is flat, the result equals the original; wherever the centre differs from its surroundings, the difference is exaggerated — edges pop, and you also get negative values next to bright regions.",
      identity:
        "Identity copies the centre pixel and ignores everything else: the feature map is exactly the input. A useful sanity check that the scanning machinery itself changes nothing — all the intelligence is in the 9 numbers.",
      custom:
        "Your own kernel: each output is the weighted sum of the patch with your weights. A positive weight rewards a bright pixel at that offset, a negative weight punishes it. You are hand-designing a pattern detector — in a trained CNN, gradient descent finds these 9 numbers for you.",
    },
    kernelSumNote: (sum, kind) =>
      kind === "zero"
        ? ` The weights sum to ${sum}, so a perfectly flat region gives exactly 0: this kernel reacts only to change.`
        : kind === "one"
          ? ` The weights sum to ${sum}, so a flat region keeps its brightness: overall intensity is preserved.`
          : ` The weights sum to ${sum}, so a flat region of brightness b comes out as ${sum}·b.`,
    reluNote:
      " ReLU is ON: negative outputs are clipped to 0. The layer keeps “edge in this direction” and throws away “edge in the opposite direction” — a second kernel with flipped signs would be needed to catch those.",
    win:
      "Two kernels, two completely different feature maps from the same image. That is the core of a CNN layer: many small kernels slide over the input (weight sharing — the same 9 numbers at every position), each hunting for a different pattern: vertical edges, horizontal edges, corners, textures. Stack such layers and simple edge detectors combine into detectors for shapes, parts and eventually whole objects.",
  },
  it: {
    intro:
      "Uno strato convoluzionale fa scorrere un piccolo kernel 3×3 su tutta l'immagine. A ogni posizione moltiplica i 9 pixel coperti per i 9 pesi del kernel e somma tutto: quel singolo numero diventa un pixel della feature map. Gli stessi 9 pesi ovunque: è il weight sharing. (Tecnicamente le CNN calcolano la correlazione incrociata, senza ribaltare il kernel, ma tutti la chiamano convoluzione.) Avanza nella scansione e verifica tu stesso ogni prodotto.",
    goal:
      "Completa una scansione intera di 64 pixel con due kernel diversi — per esempio Sobel X, poi Sobel Y sulla stessa immagine — e confronta le due feature map. Anche modificare le celle del kernel toccandole conta: due kernel diversi qualsiasi.",
    patternLabel: "Immagine di input",
    patternNames: {
      vertical: "Barra verticale",
      diagonal: "Diagonale",
      ring: "Anello",
      letterT: "Lettera T",
    },
    kernelLabel: "Preset del kernel",
    presetNames: {
      sobelX: "Sobel X",
      sobelY: "Sobel Y",
      blur: "Blur (media)",
      sharpen: "Sharpen",
      identity: "Identità",
    },
    customName: "Kernel personalizzato",
    kernelHint: "Tocca una cella del kernel per far ciclare il suo valore (−2 … 2); clic destro per andare indietro.",
    restartHint: "Cambiare immagine o kernel fa ripartire la scansione.",
    reluLabel: "ReLU dopo la convoluzione (negativi azzerati)",
    speedLabel: "Velocità di scansione",
    speedSlow: "Lenta",
    speedNormal: "Normale",
    speedFast: "Veloce",
    inputTitle: "Immagine di input (8×8)",
    kernelTitle: "Kernel (3×3)",
    outputTitle: "Feature map (output)",
    inputAria: "Immagine di input, 8 per 8 pixel in scala di grigi. La patch 3 per 3 evidenziata è dove si trova ora il kernel.",
    outputAria: "Feature map che si riempie pixel dopo pixel mentre il kernel scansiona l'input.",
    kernelCellAria: (r, c, v) =>
      `Kernel riga ${r}, colonna ${c}, valore ${v}. Attiva per far ciclare il valore.`,
    play: "▶ Play",
    pause: "⏸ Pausa",
    step: "Passo ▶",
    back: "◀ Indietro",
    reset: "↺ Riavvia scansione",
    progress: "Progresso scansione",
    statPosition: "Posizione kernel",
    rowWord: "riga",
    colWord: "col",
    statValue: "Output corrente",
    statMinMax: "Min…max output finora",
    calcTitle: (r, c) => `Pixel di output (riga ${r}, col ${c}): i 9 prodotti`,
    pad: "pad",
    padNote:
      "Qui il kernel sporge oltre il bordo: i pixel mancanti contano come 0. È lo zero padding: permette alla feature map di mantenere la stessa dimensione 8×8 dell'input.",
    checklistTitle: "Obiettivo",
    scansDone: "scansioni complete con kernel diversi",
    notes: {
      sobelX:
        "Sobel X sottrae la colonna sinistra della patch da quella destra (la riga centrale conta doppio). Si attiva dove la luminosità cambia da sinistra a destra — sui bordi verticali — e resta vicino a zero nelle zone piatte e sui bordi orizzontali. Il segno dice quale lato è più luminoso.",
      sobelY:
        "Sobel Y sottrae la riga superiore della patch da quella inferiore (la colonna centrale conta doppio). Si attiva dove la luminosità cambia dall'alto in basso — sui bordi orizzontali — e resta vicino a zero nelle zone piatte e sui bordi verticali. Confronta la sua feature map con quella di Sobel X sulla stessa immagine.",
      blur:
        "Blur fa la media del vicinato 3×3: ogni peso è 1/9, quindi ogni pixel di output è una media locale. I dettagli netti si ammorbidiscono e i singoli pixel luminosi si allargano: la feature map è una copia levigata dell'input.",
      sharpen:
        "Sharpen amplifica il pixel centrale (×5) e sottrae i suoi quattro vicini diretti. Dove la patch è piatta, il risultato è uguale all'originale; dove il centro differisce dai dintorni, la differenza viene esagerata: i bordi risaltano e compaiono anche valori negativi accanto alle zone luminose.",
      identity:
        "Identità copia il pixel centrale e ignora tutto il resto: la feature map è esattamente l'input. Un utile controllo che la macchina di scansione in sé non cambia nulla: tutta l'intelligenza sta nei 9 numeri.",
      custom:
        "Il tuo kernel: ogni output è la somma pesata della patch con i tuoi pesi. Un peso positivo premia un pixel luminoso in quella posizione, uno negativo lo punisce. Stai progettando a mano un rilevatore di pattern: in una CNN addestrata, la discesa del gradiente trova questi 9 numeri per te.",
    },
    kernelSumNote: (sum, kind) =>
      kind === "zero"
        ? ` I pesi sommano a ${sum}, quindi una zona perfettamente piatta dà esattamente 0: questo kernel reagisce solo al cambiamento.`
        : kind === "one"
          ? ` I pesi sommano a ${sum}, quindi una zona piatta conserva la sua luminosità: l'intensità complessiva è preservata.`
          : ` I pesi sommano a ${sum}, quindi una zona piatta di luminosità b esce come ${sum}·b.`,
    reluNote:
      " ReLU ATTIVA: gli output negativi sono azzerati. Lo strato conserva «bordo in questa direzione» e scarta «bordo nella direzione opposta»: per catturare quelli servirebbe un secondo kernel con segni ribaltati.",
    win:
      "Due kernel, due feature map completamente diverse dalla stessa immagine. È il cuore di uno strato CNN: molti piccoli kernel scorrono sull'input (weight sharing: gli stessi 9 numeri in ogni posizione), ciascuno a caccia di un pattern diverso: bordi verticali, bordi orizzontali, angoli, texture. Impilando strati così, semplici rilevatori di bordi si combinano in rilevatori di forme, parti e infine oggetti interi.",
  },
  de: {
    intro:
      "Eine Convolution-Schicht schiebt einen kleinen 3×3-Kernel über das gesamte Bild. An jeder Position multipliziert sie die 9 bedeckten Pixel mit den 9 Kernel-Gewichten und addiert alles: Diese eine Zahl wird ein Pixel der Feature Map. Überall dieselben 9 Gewichte — das ist Weight Sharing. (Technisch berechnen CNNs eine Kreuzkorrelation, ohne den Kernel zu spiegeln, aber alle nennen es Convolution.) Gehe die Abtastung Schritt für Schritt durch und prüfe jedes Produkt selbst.",
    goal:
      "Schließe eine vollständige Abtastung aller 64 Pixel mit zwei verschiedenen Kernels ab — zum Beispiel Sobel X, dann Sobel Y auf demselben Bild — und vergleiche die beiden Feature Maps. Auch das Ändern von Kernel-Zellen durch Antippen zählt: zwei beliebige verschiedene Kernels.",
    patternLabel: "Eingabebild",
    patternNames: {
      vertical: "Vertikaler Balken",
      diagonal: "Diagonale",
      ring: "Ring",
      letterT: "Buchstabe T",
    },
    kernelLabel: "Kernel-Preset",
    presetNames: {
      sobelX: "Sobel X",
      sobelY: "Sobel Y",
      blur: "Blur (Mittelwert)",
      sharpen: "Sharpen",
      identity: "Identität",
    },
    customName: "Eigener Kernel",
    kernelHint: "Tippe auf eine Kernel-Zelle, um ihren Wert zu durchlaufen (−2 … 2); Rechtsklick geht rückwärts.",
    restartHint: "Bild oder Kernel zu ändern startet die Abtastung neu.",
    reluLabel: "ReLU nach der Convolution (Negative werden 0)",
    speedLabel: "Abtastgeschwindigkeit",
    speedSlow: "Langsam",
    speedNormal: "Normal",
    speedFast: "Schnell",
    inputTitle: "Eingabebild (8×8)",
    kernelTitle: "Kernel (3×3)",
    outputTitle: "Feature Map (Ausgabe)",
    inputAria: "Eingabebild, 8 mal 8 Graustufenpixel. Der hervorgehobene 3-mal-3-Ausschnitt ist die aktuelle Kernel-Position.",
    outputAria: "Feature Map, die sich Pixel für Pixel füllt, während der Kernel die Eingabe abtastet.",
    kernelCellAria: (r, c, v) =>
      `Kernel Zeile ${r}, Spalte ${c}, Wert ${v}. Aktivieren, um den Wert zu durchlaufen.`,
    play: "▶ Play",
    pause: "⏸ Pause",
    step: "Schritt ▶",
    back: "◀ Zurück",
    reset: "↺ Abtastung neu starten",
    progress: "Fortschritt der Abtastung",
    statPosition: "Kernel-Position",
    rowWord: "Zeile",
    colWord: "Spalte",
    statValue: "Aktuelle Ausgabe",
    statMinMax: "Ausgabe min…max bisher",
    calcTitle: (r, c) => `Ausgabepixel (Zeile ${r}, Spalte ${c}): die 9 Produkte`,
    pad: "pad",
    padNote:
      "Hier ragt der Kernel über den Rand hinaus: Die fehlenden Pixel zählen als 0. Das ist Zero Padding — so behält die Feature Map dieselbe 8×8-Größe wie die Eingabe.",
    checklistTitle: "Ziel",
    scansDone: "vollständige Abtastungen mit verschiedenen Kernels",
    notes: {
      sobelX:
        "Sobel X zieht die linke Spalte des Ausschnitts von der rechten ab (die mittlere Zeile zählt doppelt). Er reagiert dort, wo sich die Helligkeit von links nach rechts ändert — an vertikalen Kanten — und bleibt in flachen Bereichen und an horizontalen Kanten nahe null. Das Vorzeichen verrät, welche Seite heller ist.",
      sobelY:
        "Sobel Y zieht die obere Zeile des Ausschnitts von der unteren ab (die mittlere Spalte zählt doppelt). Er reagiert dort, wo sich die Helligkeit von oben nach unten ändert — an horizontalen Kanten — und bleibt in flachen Bereichen und an vertikalen Kanten nahe null. Vergleiche seine Feature Map mit Sobel X auf demselben Bild.",
      blur:
        "Blur mittelt die 3×3-Nachbarschaft: Jedes Gewicht ist 1/9, also ist jedes Ausgabepixel ein lokaler Mittelwert. Scharfe Details werden weicher und einzelne helle Pixel breiten sich aus — die Feature Map ist eine geglättete Kopie der Eingabe.",
      sharpen:
        "Sharpen verstärkt das mittlere Pixel (×5) und zieht seine vier direkten Nachbarn ab. Wo der Ausschnitt flach ist, entspricht das Ergebnis dem Original; wo sich die Mitte von ihrer Umgebung unterscheidet, wird der Unterschied übertrieben — Kanten springen hervor, und neben hellen Bereichen entstehen auch negative Werte.",
      identity:
        "Identität kopiert das mittlere Pixel und ignoriert alles andere: Die Feature Map ist exakt die Eingabe. Eine nützliche Kontrolle, dass die Abtastmaschinerie selbst nichts verändert — die ganze Intelligenz steckt in den 9 Zahlen.",
      custom:
        "Dein eigener Kernel: Jede Ausgabe ist die gewichtete Summe des Ausschnitts mit deinen Gewichten. Ein positives Gewicht belohnt ein helles Pixel an dieser Stelle, ein negatives bestraft es. Du entwirfst von Hand einen Musterdetektor — in einer trainierten CNN findet der Gradientenabstieg diese 9 Zahlen für dich.",
    },
    kernelSumNote: (sum, kind) =>
      kind === "zero"
        ? ` Die Gewichte summieren sich zu ${sum}, also ergibt ein vollkommen flacher Bereich exakt 0: Dieser Kernel reagiert nur auf Veränderung.`
        : kind === "one"
          ? ` Die Gewichte summieren sich zu ${sum}, also behält ein flacher Bereich seine Helligkeit: Die Gesamtintensität bleibt erhalten.`
          : ` Die Gewichte summieren sich zu ${sum}, also wird ein flacher Bereich der Helligkeit b zu ${sum}·b.`,
    reluNote:
      " ReLU ist AN: Negative Ausgaben werden auf 0 beschnitten. Die Schicht behält „Kante in dieser Richtung“ und verwirft „Kante in der Gegenrichtung“ — für diese wäre ein zweiter Kernel mit umgekehrten Vorzeichen nötig.",
    win:
      "Zwei Kernels, zwei völlig verschiedene Feature Maps aus demselben Bild. Das ist der Kern einer CNN-Schicht: Viele kleine Kernels gleiten über die Eingabe (Weight Sharing — dieselben 9 Zahlen an jeder Position), jeder auf der Jagd nach einem anderen Muster: vertikale Kanten, horizontale Kanten, Ecken, Texturen. Stapelt man solche Schichten, verbinden sich einfache Kantendetektoren zu Detektoren für Formen, Teile und schließlich ganze Objekte.",
  },
};

export default function CnnLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [patternId, setPatternId] = useState<PatternId>("vertical");
  const [kernel, setKernel] = useState<number[][]>(() =>
    PRESETS.sobelX.map((row) => [...row]),
  );
  const [relu, setRelu] = useState(false);
  const [count, setCount] = useState(1); // output pixels revealed, 1..64
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(160);
  const [done, setDone] = useState<{ sig: string; kind: PresetId | "custom" }[]>([]);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);

  const img = useMemo(() => parsePattern(PATTERNS[patternId]), [patternId]);
  const rawOut = useMemo(() => convolve(img, kernel), [img, kernel]);
  const out = useMemo(
    () => (relu ? rawOut.map((row) => row.map((v) => Math.max(0, v))) : rawOut),
    [rawOut, relu],
  );

  const activePreset: PresetId | "custom" = useMemo(() => {
    for (const id of Object.keys(PRESETS) as PresetId[]) {
      const p = PRESETS[id];
      if (p.every((row, y) => row.every((v, x) => Math.abs(v - kernel[y][x]) < 1e-9))) {
        return id;
      }
    }
    return "custom";
  }, [kernel]);

  const idx = count - 1;
  const cy = Math.floor(idx / SIZE), cx = idx % SIZE;
  const atBorder = cy === 0 || cy === SIZE - 1 || cx === 0 || cx === SIZE - 1;

  const terms = useMemo(() => {
    const list: { imgVal: number; kVal: number; prod: number; pad: boolean }[] = [];
    for (let ky = 0; ky < 3; ky++) {
      for (let kx = 0; kx < 3; kx++) {
        const iy = cy + ky - 1, ix = cx + kx - 1;
        const pad = iy < 0 || iy >= SIZE || ix < 0 || ix >= SIZE;
        const imgVal = pad ? 0 : img[iy][ix];
        const kVal = kernel[ky][kx];
        list.push({ imgVal, kVal, prod: imgVal * kVal, pad });
      }
    }
    return list;
  }, [img, kernel, cy, cx]);

  const sum = rawOut[cy][cx];
  const outVal = out[cy][cx];
  const kernelSum = kernel.flat().reduce((s, v) => s + v, 0);
  const maxAbs = Math.max(0.0001, ...out.flat().map((v) => Math.abs(v)));
  const revealed = out.flat().slice(0, count);
  const minOut = Math.min(...revealed);
  const maxOut = Math.max(...revealed);

  const restartScan = () => {
    setCount(1);
    setPlaying(false);
  };
  const changeKernel = (next: number[][]) => {
    setKernel(next);
    restartScan();
  };
  const cycleCell = (y: number, x: number, dir: 1 | -1) => {
    const cur = kernel[y][x];
    let nearest = 0;
    CYCLE.forEach((v, i) => {
      if (Math.abs(v - cur) < Math.abs(CYCLE[nearest] - cur)) nearest = i;
    });
    const nextVal = CYCLE[(nearest + dir + CYCLE.length) % CYCLE.length];
    changeKernel(
      kernel.map((row, ry) =>
        row.map((v, rx) => (ry === y && rx === x ? nextVal : v)),
      ),
    );
  };

  useInterval(
    () => {
      if (count >= TOTAL) setPlaying(false);
      else setCount(count + 1);
    },
    speed,
    playing,
  );

  /* record a completed scan per distinct kernel */
  useEffect(() => {
    if (count !== TOTAL) return;
    const sig = kernel.flat().map((v) => v.toFixed(4)).join(",");
    setDone((prev) =>
      prev.some((d) => d.sig === sig)
        ? prev
        : [...prev, { sig, kind: activePreset }],
    );
  }, [count, kernel, activePreset]);

  useEffect(() => {
    if (done.length >= 2 && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [done, won, onComplete]);

  const equation =
    terms
      .map((term, i) =>
        i === 0
          ? fnum(term.prod)
          : `${term.prod >= 0 ? "+" : "−"} ${fnum(Math.abs(term.prod))}`,
      )
      .join(" ") + ` = ${fnum(sum)}`;

  const sumKind =
    Math.abs(kernelSum) < 1e-9 ? "zero" : Math.abs(kernelSum - 1) < 1e-9 ? "one" : "other";
  const note =
    t.notes[activePreset] +
    t.kernelSumNote(fnum(kernelSum), sumKind) +
    (relu ? t.reluNote : "");

  const figureStyle = {
    margin: 0,
    flex: "1 1 190px",
    maxWidth: 270,
    minWidth: 0,
  } as const;
  const captionStyle = { fontWeight: 700, marginBottom: 6 } as const;

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <div
            style={{
              display: "flex", flexWrap: "wrap", gap: 16,
              alignItems: "flex-start",
            }}
          >
            <figure style={figureStyle}>
              <figcaption style={captionStyle}>{t.inputTitle}</figcaption>
              <div
                className="pixel-grid"
                role="img"
                aria-label={t.inputAria}
                style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}
              >
                {img.map((row, y) =>
                  row.map((v, x) => {
                    const inPatch = Math.abs(y - cy) <= 1 && Math.abs(x - cx) <= 1;
                    const centre = y === cy && x === cx;
                    const grey = Math.round(255 * (1 - v));
                    return (
                      <div
                        key={`${y}-${x}`}
                        className="pixel"
                        style={{
                          background: `rgb(${grey},${grey},${grey})`,
                          color: v > 0.6 ? "#fff" : "#1c1e33",
                          fontSize: "0.65rem",
                          boxShadow: centre
                            ? "inset 0 0 0 3px #6c5ce7, inset 0 0 0 6px rgba(108,92,231,0.45)"
                            : inPatch
                              ? "inset 0 0 0 3px rgba(108,92,231,0.8)"
                              : undefined,
                        }}
                      >
                        {fnum(v, 1)}
                      </div>
                    );
                  }),
                )}
              </div>
            </figure>

            <figure style={{ margin: 0, flex: "0 1 152px", minWidth: 132 }}>
              <figcaption style={captionStyle}>{t.kernelTitle}</figcaption>
              <div
                className="pixel-grid"
                style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: 5 }}
              >
                {kernel.map((row, y) =>
                  row.map((v, x) => {
                    const strength = Math.min(Math.abs(v) / 2, 1);
                    return (
                      <button
                        key={`${y}-${x}`}
                        type="button"
                        aria-label={t.kernelCellAria(y + 1, x + 1, fnum(v))}
                        onClick={() => cycleCell(y, x, 1)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          cycleCell(y, x, -1);
                        }}
                        style={{
                          aspectRatio: "1",
                          minHeight: 44,
                          border: "2px solid #dfe2f5",
                          borderRadius: 8,
                          fontWeight: 800,
                          fontSize: "0.85rem",
                          color: "#1c1e33",
                          background:
                            v > 0
                              ? `rgba(0,184,148,${0.15 + 0.5 * strength})`
                              : v < 0
                                ? `rgba(232,67,147,${0.15 + 0.5 * strength})`
                                : "#eef0fb",
                        }}
                      >
                        {fnum(v)}
                      </button>
                    );
                  }),
                )}
              </div>
              <p style={{ color: "#5b5f7a", fontSize: "0.85rem", margin: "8px 0 0" }}>
                {t.kernelHint}
              </p>
            </figure>

            <figure style={figureStyle}>
              <figcaption style={captionStyle}>{t.outputTitle}</figcaption>
              <div
                className="pixel-grid"
                role="img"
                aria-label={t.outputAria}
                style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}
              >
                {out.map((row, y) =>
                  row.map((v, x) => {
                    const cellIdx = y * SIZE + x;
                    const revealedCell = cellIdx < count;
                    const current = cellIdx === idx;
                    const alpha = 0.15 + 0.75 * (Math.abs(v) / maxAbs);
                    return (
                      <div
                        key={`${y}-${x}`}
                        className="pixel"
                        style={{
                          background: !revealedCell
                            ? "#eef0fb"
                            : v > 0
                              ? `rgba(0,184,148,${alpha})`
                              : v < 0
                                ? `rgba(232,67,147,${alpha})`
                                : "#f7f8ff",
                          color: !revealedCell
                            ? "#9aa0c3"
                            : alpha > 0.62
                              ? "#fff"
                              : "#1c1e33",
                          fontSize: "0.6rem",
                          boxShadow: current
                            ? "inset 0 0 0 3px #6c5ce7"
                            : undefined,
                        }}
                      >
                        {revealedCell ? fnum(v, 2) : "·"}
                      </div>
                    );
                  }),
                )}
              </div>
            </figure>
          </div>

          <div className="button-row" style={{ marginTop: 16 }}>
            <button type="button" className="btn small" onClick={restartScan}>
              {t.reset}
            </button>
            <button
              type="button"
              className="btn small"
              disabled={count <= 1}
              onClick={() => {
                setPlaying(false);
                setCount(Math.max(1, count - 1));
              }}
            >
              {t.back}
            </button>
            <button
              type="button"
              className="btn small primary"
              onClick={() => {
                if (playing) {
                  setPlaying(false);
                } else {
                  if (count >= TOTAL) setCount(1);
                  setPlaying(true);
                }
              }}
            >
              {playing ? t.pause : t.play}
            </button>
            <button
              type="button"
              className="btn small"
              disabled={count >= TOTAL}
              onClick={() => {
                setPlaying(false);
                setCount(Math.min(TOTAL, count + 1));
              }}
            >
              {t.step}
            </button>
          </div>
          <div className="bar-row">
            <span>{t.progress}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: pct(count / TOTAL) }} />
            </div>
            <strong>{count}/{TOTAL}</strong>
          </div>

          <Stats
            items={[
              [t.statPosition, `${t.rowWord} ${cy + 1} · ${t.colWord} ${cx + 1}`],
              [
                t.statValue,
                relu && sum < 0 ? `${fnum(sum)} → 0` : fnum(outVal),
              ],
              [t.statMinMax, `${fnum(minOut, 2)} … ${fnum(maxOut, 2)}`],
            ]}
          />

          <h3 style={{ margin: "14px 0 8px" }}>{t.calcTitle(cy + 1, cx + 1)}</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 6,
              maxWidth: 440,
            }}
          >
            {terms.map((term, i) => (
              <div
                key={i}
                style={{
                  background: "#f7f8ff",
                  border: term.pad ? "2px dashed #c9cdf0" : "2px solid #dfe2f5",
                  borderRadius: 8,
                  padding: "6px 4px",
                  textAlign: "center",
                  fontSize: "0.85rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {fnum(term.imgVal, 1)} × {fnum(term.kVal)}
                {term.pad && (
                  <span style={{ color: "#5b5f7a" }}> ({t.pad})</span>
                )}
                <br />
                <strong>= {fnum(term.prod)}</strong>
              </div>
            ))}
          </div>
          <p
            style={{
              fontFamily: "ui-monospace, Menlo, Consolas, monospace",
              fontSize: "0.95rem",
              margin: "10px 0 0",
              overflowWrap: "anywhere",
            }}
          >
            Σ = {equation}
            {relu && (
              <>
                {"  →  "}ReLU({fnum(sum)}) = <strong>{fnum(outVal)}</strong>
              </>
            )}
          </p>
          {atBorder && (
            <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>{t.padNote}</p>
          )}
        </div>

        <div className="lab-controls">
          <Seg
            label={t.patternLabel}
            value={patternId}
            options={(Object.keys(PATTERNS) as PatternId[]).map((id) => ({
              value: id,
              label: t.patternNames[id],
            }))}
            onChange={(id) => {
              setPatternId(id);
              restartScan();
            }}
          />
          <Seg
            label={t.kernelLabel}
            value={activePreset}
            options={(Object.keys(PRESETS) as PresetId[]).map((id) => ({
              value: id as PresetId | "custom",
              label: t.presetNames[id],
            }))}
            onChange={(id) => {
              if (id !== "custom") {
                changeKernel(PRESETS[id].map((row) => [...row]));
              }
            }}
          />
          <p style={{ color: "#5b5f7a", fontSize: "0.9rem", margin: 0 }}>
            {t.restartHint}
          </p>
          <Toggle label={t.reluLabel} checked={relu} onChange={setRelu} />
          <Seg
            label={t.speedLabel}
            value={speed}
            options={[
              { value: 340, label: t.speedSlow },
              { value: 160, label: t.speedNormal },
              { value: 60, label: t.speedFast },
            ]}
            onChange={setSpeed}
          />
          <div>
            <p style={{ fontWeight: 700, margin: "4px 0" }}>
              {t.checklistTitle}
            </p>
            <p style={{ margin: "2px 0" }}>
              {done.length >= 2 ? "✅" : "⬜"} {Math.min(done.length, 2)}/2{" "}
              {t.scansDone}
            </p>
            {done.map((d) => (
              <p key={d.sig} style={{ margin: "2px 0 2px 26px" }}>
                ✓ {d.kind === "custom" ? t.customName : t.presetNames[d.kind]}
              </p>
            ))}
          </div>
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
