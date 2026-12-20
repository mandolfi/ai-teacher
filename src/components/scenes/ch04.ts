import { L, type SceneMap } from "./types";

/**
 * Chapter 4 — neural network foundations.
 * (gradient-descent and backpropagation have bespoke flagship scenes.)
 * Each scene follows one concrete numeric example end to end.
 */
export const SCENES: SceneMap = {
  "perceptrons-neurons": {
    steps: [
      {
        caption: L(
          "One artificial neuron judging an email. Inputs say which words appear: 'free' = 1, 'lottery' = 1, 'meeting' = 1. Weights encode suspicion: +1.5 for 'free', +2.0 for 'lottery', −1.2 for 'meeting', plus a bias of −1.0. The weighted sum is z = 1.5 + 2.0 − 1.2 − 1.0 = 1.3.",
          "Un neurone artificiale che giudica un'email. Gli input dicono quali parole compaiono: 'gratis' = 1, 'lotteria' = 1, 'riunione' = 1. I pesi codificano il sospetto: +1,5 per 'gratis', +2,0 per 'lotteria', −1,2 per 'riunione', più un bias di −1,0. La somma pesata è z = 1,5 + 2,0 − 1,2 − 1,0 = 1,3.",
          "Ein künstliches Neuron beurteilt eine E-Mail. Die Eingaben sagen, welche Wörter vorkommen: 'gratis' = 1, 'Lotterie' = 1, 'Meeting' = 1. Gewichte kodieren Verdacht: +1,5 für 'gratis', +2,0 für 'Lotterie', −1,2 für 'Meeting', plus Bias −1,0. Die gewichtete Summe ist z = 1,5 + 2,0 − 1,2 − 1,0 = 1,3.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "z = w·x + b",
            "  = 1.5·1 + 2.0·1 + (−1.2)·1 + (−1.0)",
            "  = 1.3",
          ],
        },
      },
      {
        caption: L(
          "The activation turns z into an output. The original perceptron used a step: output 1 if z > 0, else 0 — here 1, 'spam'. A modern neuron might use the sigmoid: σ(1.3) ≈ 0.79, a graded score. The smooth version is what makes gradient-based learning possible, because a step function has derivative zero almost everywhere.",
          "L'attivazione trasforma z in un output. Il perceptron originale usava un gradino: output 1 se z > 0, altrimenti 0 — qui 1, 'spam'. Un neurone moderno potrebbe usare la sigmoide: σ(1,3) ≈ 0,79, un punteggio graduato. La versione regolare è ciò che rende possibile l'apprendimento basato sul gradiente, perché una funzione a gradino ha derivata zero quasi ovunque.",
          "Die Aktivierung verwandelt z in eine Ausgabe. Das ursprüngliche Perzeptron nutzte eine Stufe: Ausgabe 1, falls z > 0, sonst 0 — hier 1, 'Spam'. Ein modernes Neuron könnte die Sigmoidfunktion nutzen: σ(1,3) ≈ 0,79, ein abgestufter Score. Die glatte Version ermöglicht gradientenbasiertes Lernen, weil eine Stufenfunktion fast überall Ableitung null hat.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("perceptron (1958)", "perceptron (1958)", "Perzeptron (1958)"),
            lines: [L("step(1.3) = 1", "step(1.3) = 1", "step(1.3) = 1"), L("hard yes/no", "sì/no netto", "hartes Ja/Nein"), L("derivative 0 → no gradient", "derivata 0 → niente gradiente", "Ableitung 0 → kein Gradient")],
            tone: "warn",
          },
          right: {
            title: L("modern neuron", "neurone moderno", "modernes Neuron"),
            lines: [L("σ(1.3) ≈ 0.79", "σ(1.3) ≈ 0.79", "σ(1.3) ≈ 0.79"), L("graded score", "punteggio graduato", "abgestufter Score"), L("smooth → trainable", "regolare → addestrabile", "glatt → trainierbar")],
            tone: "good",
          },
        },
      },
      {
        caption: L(
          "One neuron draws one straight boundary, and that has a famous limit: XOR. Inputs (0,0) and (1,1) should output 0, while (0,1) and (1,0) output 1. No single line separates the purple corners from the pink ones — this 1969 observation stalled neural network research for a decade.",
          "Un neurone disegna un solo confine rettilineo, e questo ha un limite famoso: lo XOR. Gli input (0,0) e (1,1) devono dare 0, mentre (0,1) e (1,0) danno 1. Nessuna singola retta separa gli angoli viola da quelli rosa: questa osservazione del 1969 bloccò la ricerca sulle reti neurali per un decennio.",
          "Ein Neuron zieht eine einzige gerade Grenze, und das hat eine berühmte Grenze: XOR. Die Eingaben (0,0) und (1,1) sollen 0 ergeben, (0,1) und (1,0) dagegen 1. Keine einzelne Linie trennt die violetten Ecken von den rosa — diese Beobachtung von 1969 bremste die neuronale Netzforschung ein Jahrzehnt lang.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.15, y: 0.15, group: 0, label: "(0,0)→0", big: true },
            { x: 0.85, y: 0.85, group: 0, label: "(1,1)→0", big: true },
            { x: 0.15, y: 0.85, group: 1, label: "(0,1)→1", big: true },
            { x: 0.85, y: 0.15, group: 1, label: "(1,0)→1", big: true },
          ],
          xLabel: L("x₁", "x₁", "x₁"),
          yLabel: L("x₂", "x₂", "x₂"),
        },
      },
      {
        caption: L(
          "A hidden layer fixes XOR. Let h₁ = step(x₁+x₂−1.5) compute AND (fires only for (1,1)) and h₂ = step(x₁+x₂−0.5) compute OR (fires except for (0,0)). The output neuron computes step(h₂−h₁−0.5): for (0,1) that is step(1−0−0.5) = 1, for (1,1) step(1−1−0.5) = 0. Two simple boundaries, composed, solve what one could not.",
          "Uno strato nascosto risolve lo XOR. Sia h₁ = gradino(x₁+x₂−1,5) che calcola AND (si attiva solo per (1,1)) e h₂ = gradino(x₁+x₂−0,5) che calcola OR (si attiva tranne che per (0,0)). Il neurone di uscita calcola gradino(h₂−h₁−0,5): per (0,1) è gradino(1−0−0,5) = 1, per (1,1) gradino(1−1−0,5) = 0. Due confini semplici, composti, risolvono ciò che uno solo non poteva.",
          "Eine versteckte Schicht löst XOR. Sei h₁ = Stufe(x₁+x₂−1,5) das UND (feuert nur bei (1,1)) und h₂ = Stufe(x₁+x₂−0,5) das ODER (feuert außer bei (0,0)). Das Ausgabeneuron berechnet Stufe(h₂−h₁−0,5): für (0,1) also Stufe(1−0−0,5) = 1, für (1,1) Stufe(1−1−0,5) = 0. Zwei einfache Grenzen, komponiert, lösen, was eine allein nicht konnte.",
        ),
        viz: {
          kind: "network",
          layers: [2, 2, 1],
          layerLabels: [
            L("inputs x₁ x₂", "input x₁ x₂", "Eingaben x₁ x₂"),
            L("hidden: AND, OR", "nascosto: AND, OR", "versteckt: UND, ODER"),
            L("XOR", "XOR", "XOR"),
          ],
          activeLayer: 1,
        },
      },
      {
        caption: L(
          "That composition is the whole idea of deep learning: layer 1 detects simple features (edges, word pairs), later layers combine them into richer ones (faces, topics). But nonlinearity is essential — stack purely linear neurons and the whole network collapses algebraically into a single linear model, back to one straight boundary.",
          "Questa composizione è l'intera idea del deep learning: il primo strato rileva feature semplici (bordi, coppie di parole), gli strati successivi le combinano in feature più ricche (volti, argomenti). Ma la non linearità è essenziale: impila neuroni puramente lineari e l'intera rete collassa algebricamente in un unico modello lineare, di nuovo un solo confine rettilineo.",
          "Diese Komposition ist die ganze Idee des Deep Learning: Schicht 1 erkennt einfache Merkmale (Kanten, Wortpaare), spätere Schichten kombinieren sie zu reicheren (Gesichter, Themen). Nichtlinearität ist aber unverzichtbar — stapelt man rein lineare Neuronen, kollabiert das ganze Netz algebraisch zu einem einzigen linearen Modell, zurück zu einer geraden Grenze.",
        ),
        viz: {
          kind: "stack",
          layers: [
            { icon: "🖼️", label: L("pixels / words", "pixel / parole", "Pixel / Wörter"), tone: "muted" },
            { icon: "〰️", label: L("edges, word pairs", "bordi, coppie di parole", "Kanten, Wortpaare") },
            { icon: "👁️", label: L("eyes, phrases", "occhi, frasi", "Augen, Phrasen") },
            { icon: "🧑", label: L("face / topic", "volto / argomento", "Gesicht / Thema"), tone: "active" },
          ],
        },
        note: L(
          "Artificial neurons are a mathematical abstraction, not a simulation of brain cells — no spikes, no chemistry.",
          "I neuroni artificiali sono un'astrazione matematica, non una simulazione delle cellule cerebrali: niente spike, niente chimica.",
          "Künstliche Neuronen sind eine mathematische Abstraktion, keine Simulation von Gehirnzellen — keine Spikes, keine Chemie.",
        ),
      },
    ],
  },

  "weights-biases": {
    steps: [
      {
        caption: L(
          "A layer is a matrix of weights plus a bias per neuron. Here 3 inputs feed 2 neurons: neuron 1 has weights (0.8, −0.4, 0.2) and bias +0.1; neuron 2 has (−0.3, 0.9, 0.6) and bias −0.2. Green cells push the neuron up, pink cells push it down.",
          "Uno strato è una matrice di pesi più un bias per neurone. Qui 3 input alimentano 2 neuroni: il neurone 1 ha pesi (0,8, −0,4, 0,2) e bias +0,1; il neurone 2 ha (−0,3, 0,9, 0,6) e bias −0,2. Le celle verdi spingono il neurone in alto, quelle rosa in basso.",
          "Eine Schicht ist eine Gewichtsmatrix plus ein Bias pro Neuron. Hier speisen 3 Eingaben 2 Neuronen: Neuron 1 hat Gewichte (0,8, −0,4, 0,2) und Bias +0,1; Neuron 2 hat (−0,3, 0,9, 0,6) und Bias −0,2. Grüne Zellen drücken das Neuron nach oben, rosa nach unten.",
        ),
        viz: {
          kind: "matrix",
          rowLabels: [L("neuron 1", "neurone 1", "Neuron 1"), L("neuron 2", "neurone 2", "Neuron 2")],
          colLabels: [L("x₁", "x₁", "x₁"), L("x₂", "x₂", "x₂"), L("x₃", "x₃", "x₃"), L("bias", "bias", "bias")],
          cells: [[0.8, -0.4, 0.2, 0.1], [-0.3, 0.9, 0.6, -0.2]],
          heat: true,
        },
      },
      {
        caption: L(
          "Feed in x = (1, 0.5, −1). Neuron 1: z = 0.8·1 − 0.4·0.5 + 0.2·(−1) + 0.1 = 0.5, and ReLU passes it through as 0.5. Neuron 2: z = −0.3 + 0.45 − 0.6 − 0.2 = −0.65, and ReLU clips it to 0. Same input, two different feature detectors: one fires, one stays silent.",
          "Inserisci x = (1, 0,5, −1). Neurone 1: z = 0,8·1 − 0,4·0,5 + 0,2·(−1) + 0,1 = 0,5, e ReLU lo lascia passare come 0,5. Neurone 2: z = −0,3 + 0,45 − 0,6 − 0,2 = −0,65, e ReLU lo taglia a 0. Stesso input, due rilevatori di feature diversi: uno si attiva, l'altro resta in silenzio.",
          "x = (1, 0,5, −1) einspeisen. Neuron 1: z = 0,8·1 − 0,4·0,5 + 0,2·(−1) + 0,1 = 0,5, und ReLU lässt es als 0,5 durch. Neuron 2: z = −0,3 + 0,45 − 0,6 − 0,2 = −0,65, und ReLU kappt es auf 0. Dieselbe Eingabe, zwei verschiedene Merkmalsdetektoren: Einer feuert, einer bleibt still.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "z₁ = 0.8 − 0.2 − 0.2 + 0.1 = +0.50 → ReLU → 0.50",
            "z₂ = −0.3 + 0.45 − 0.6 − 0.2 = −0.65 → ReLU → 0",
          ],
        },
      },
      {
        caption: L(
          "The bias shifts the activation threshold. A sigmoid neuron σ(x + b) with b = +2 already outputs 0.88 at x = 0 — it fires almost by default; with b = −2 it outputs 0.12 and needs strong input evidence. Without biases, every neuron's boundary would be forced through the origin.",
          "Il bias sposta la soglia di attivazione. Un neurone sigmoide σ(x + b) con b = +2 produce già 0,88 a x = 0: si attiva quasi di default; con b = −2 produce 0,12 e richiede una forte evidenza in input. Senza bias, il confine di ogni neurone sarebbe costretto a passare per l'origine.",
          "Der Bias verschiebt die Aktivierungsschwelle. Ein Sigmoid-Neuron σ(x + b) mit b = +2 gibt bei x = 0 schon 0,88 aus — es feuert fast standardmäßig; mit b = −2 gibt es 0,12 aus und braucht starke Eingabeevidenz. Ohne Biases müsste die Grenze jedes Neurons durch den Ursprung laufen.",
        ),
        viz: {
          kind: "curve",
          series: [
            { label: L("b = +2", "b = +2", "b = +2"), points: [[0, 0.5], [0.25, 0.73], [0.5, 0.88], [0.75, 0.95], [1, 0.98]], tone: "good" },
            { label: L("b = 0", "b = 0", "b = 0"), points: [[0, 0.12], [0.25, 0.27], [0.5, 0.5], [0.75, 0.73], [1, 0.88]], tone: "muted", dashed: true },
            { label: L("b = −2", "b = −2", "b = −2"), points: [[0, 0.02], [0.25, 0.05], [0.5, 0.12], [0.75, 0.27], [1, 0.5]], tone: "bad" },
          ],
          xLabel: L("input x (−2 … +2)", "input x (−2 … +2)", "Eingabe x (−2 … +2)"),
          yLabel: L("σ(x + b)", "σ(x + b)", "σ(x + b)"),
        },
      },
      {
        caption: L(
          "Parameter counts multiply fast: a layer from 784 pixels (28×28 image) to 128 neurons has 784·128 = 100,352 weights plus 128 biases = 100,480 parameters — in one layer. Modern networks stack this to billions, all tuned by the same gradient rule, one small update at a time: w ← w − η·∂L/∂w, e.g. 0.50 − 0.1·(−0.2) = 0.52.",
          "I conteggi dei parametri si moltiplicano in fretta: uno strato da 784 pixel (immagine 28×28) a 128 neuroni ha 784·128 = 100.352 pesi più 128 bias = 100.480 parametri, in un solo strato. Le reti moderne accumulano miliardi di parametri, tutti regolati dalla stessa regola del gradiente, un piccolo aggiornamento alla volta: w ← w − η·∂L/∂w, per esempio 0,50 − 0,1·(−0,2) = 0,52.",
          "Parameterzahlen multiplizieren sich schnell: Eine Schicht von 784 Pixeln (28×28-Bild) auf 128 Neuronen hat 784·128 = 100.352 Gewichte plus 128 Biases = 100.480 Parameter — in einer Schicht. Moderne Netze stapeln das zu Milliarden, alle von derselben Gradientenregel eingestellt, ein kleines Update nach dem anderen: w ← w − η·∂L/∂w, etwa 0,50 − 0,1·(−0,2) = 0,52.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("weights 784×128", "pesi 784×128", "Gewichte 784×128"), value: 1, display: "100,352", tone: "active" },
            { label: L("biases", "bias", "Biases"), value: 0.02, display: "128", tone: "muted" },
          ],
        },
        stats: [[L("total parameters", "parametri totali", "Parameter gesamt"), "100,480"]],
      },
      {
        caption: L(
          "Initialisation matters: if all weights start at 0, every neuron computes the same thing, receives the same gradient, and stays an identical clone forever — the layer never diversifies. Random small weights break the symmetry so different neurons can specialise; biases usually start at 0, which is fine because the weights already differ.",
          "L'inizializzazione conta: se tutti i pesi partono da 0, ogni neurone calcola la stessa cosa, riceve lo stesso gradiente e resta un clone identico per sempre: lo strato non si diversifica mai. Pesi piccoli e casuali rompono la simmetria così neuroni diversi possono specializzarsi; i bias di solito partono da 0, e va bene perché i pesi sono già diversi.",
          "Initialisierung zählt: Starten alle Gewichte bei 0, berechnet jedes Neuron dasselbe, erhält denselben Gradienten und bleibt für immer ein identischer Klon — die Schicht diversifiziert nie. Kleine Zufallsgewichte brechen die Symmetrie, sodass sich Neuronen spezialisieren können; Biases starten meist bei 0, was in Ordnung ist, weil die Gewichte schon verschieden sind.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("all weights = 0", "tutti i pesi = 0", "alle Gewichte = 0"),
            lines: [
              L("identical neurons", "neuroni identici", "identische Neuronen"),
              L("identical gradients", "gradienti identici", "identische Gradienten"),
              L("clones forever ✗", "cloni per sempre ✗", "für immer Klone ✗"),
            ],
            tone: "bad",
          },
          right: {
            title: L("random small weights", "pesi piccoli casuali", "kleine Zufallsgewichte"),
            lines: [
              L("symmetry broken", "simmetria rotta", "Symmetrie gebrochen"),
              L("neurons specialise", "i neuroni si specializzano", "Neuronen spezialisieren sich"),
              L("different features ✓", "feature diverse ✓", "verschiedene Merkmale ✓"),
            ],
            tone: "good",
          },
        },
      },
    ],
  },

  "activation-functions": {
    steps: [
      {
        caption: L(
          "Three classic activations at five inputs. Sigmoid squashes into (0, 1): σ(−2) = 0.12, σ(0) = 0.50, σ(2) = 0.88. Tanh squashes into (−1, 1): tanh(2) = 0.96. ReLU is a hinge: max(0, z), so −2 → 0 and 2 → 2, unchanged. Each choice shapes what the next layer sees.",
          "Tre attivazioni classiche a cinque input. La sigmoide schiaccia in (0, 1): σ(−2) = 0,12, σ(0) = 0,50, σ(2) = 0,88. Tanh schiaccia in (−1, 1): tanh(2) = 0,96. ReLU è una cerniera: max(0, z), quindi −2 → 0 e 2 → 2, invariato. Ogni scelta modella ciò che vede lo strato successivo.",
          "Drei klassische Aktivierungen bei fünf Eingaben. Sigmoid presst in (0, 1): σ(−2) = 0,12, σ(0) = 0,50, σ(2) = 0,88. Tanh presst in (−1, 1): tanh(2) = 0,96. ReLU ist ein Scharnier: max(0, z), also −2 → 0 und 2 → 2, unverändert. Jede Wahl formt, was die nächste Schicht sieht.",
        ),
        viz: {
          kind: "table",
          headers: [L("z", "z", "z"), L("σ(z)", "σ(z)", "σ(z)"), L("tanh(z)", "tanh(z)", "tanh(z)"), L("ReLU(z)", "ReLU(z)", "ReLU(z)")],
          rows: [
            ["−2", "0.12", "−0.96", "0"],
            ["−1", "0.27", "−0.76", "0"],
            ["0", "0.50", "0", "0"],
            ["+1", "0.73", "0.76", "1"],
            ["+2", "0.88", "0.96", "2"],
          ],
          highlightRow: 2,
        },
      },
      {
        caption: L(
          "Sigmoid and tanh saturate: for large |z| the curve flattens, so the derivative shrinks towards 0. Sigmoid's derivative peaks at just 0.25 (at z = 0) and is only 0.018 at z = 4. Backpropagating through many saturated layers multiplies many tiny numbers — the vanishing-gradient problem that made deep nets hard to train before ~2010.",
          "Sigmoide e tanh saturano: per |z| grande la curva si appiattisce e la derivata tende a 0. La derivata della sigmoide ha un massimo di appena 0,25 (a z = 0) ed è solo 0,018 a z = 4. Propagare all'indietro attraverso molti strati saturi moltiplica molti numeri minuscoli: il problema dei gradienti evanescenti che rendeva le reti profonde difficili da addestrare prima del ~2010.",
          "Sigmoid und tanh sättigen: Für großes |z| flacht die Kurve ab, die Ableitung schrumpft gegen 0. Die Sigmoid-Ableitung gipfelt bei nur 0,25 (bei z = 0) und beträgt bei z = 4 nur 0,018. Rückwärts durch viele gesättigte Schichten zu propagieren multipliziert viele winzige Zahlen — das Problem verschwindender Gradienten, das tiefe Netze vor ~2010 schwer trainierbar machte.",
        ),
        viz: {
          kind: "curve",
          series: [
            { label: L("σ(z)", "σ(z)", "σ(z)"), points: [[0, 0.05], [0.17, 0.12], [0.33, 0.27], [0.5, 0.5], [0.67, 0.73], [0.83, 0.88], [1, 0.95]] },
            { label: L("tanh (rescaled)", "tanh (rescaled)", "tanh (rescaled)"), points: [[0, 0.02], [0.17, 0.02], [0.33, 0.12], [0.5, 0.5], [0.67, 0.88], [0.83, 0.98], [1, 0.98]], tone: "warn", dashed: true },
          ],
          xLabel: L("z  (−3 … +3)", "z  (−3 … +3)", "z  (−3 … +3)"),
          yLabel: L("output", "output", "Ausgabe"),
        },
      },
      {
        caption: L(
          "ReLU fixed the saturation: for z > 0 its derivative is exactly 1, so gradients flow through deep stacks undiminished, and it costs one comparison. That is why ReLU (and cousins like GELU) dominate hidden layers today, while sigmoid survives mainly at binary outputs where a probability is wanted.",
          "ReLU ha risolto la saturazione: per z > 0 la sua derivata vale esattamente 1, quindi i gradienti fluiscono attraverso pile profonde senza ridursi, e costa un solo confronto. Per questo ReLU (e cugine come GELU) domina oggi gli strati nascosti, mentre la sigmoide sopravvive soprattutto nelle uscite binarie dove serve una probabilità.",
          "ReLU behob die Sättigung: Für z > 0 ist ihre Ableitung exakt 1, Gradienten fließen also ungeschwächt durch tiefe Stapel, und sie kostet einen einzigen Vergleich. Darum dominiert ReLU (und Verwandte wie GELU) heute versteckte Schichten, während Sigmoid vor allem an binären Ausgängen überlebt, wo eine Wahrscheinlichkeit gewünscht ist.",
        ),
        viz: {
          kind: "curve",
          series: [
            { label: L("ReLU", "ReLU", "ReLU"), points: [[0, 0], [0.5, 0], [0.67, 0.33], [0.83, 0.67], [1, 1]], tone: "good" },
            { label: L("Leaky ReLU", "Leaky ReLU", "Leaky ReLU"), points: [[0, 0.02], [0.5, 0.1], [0.67, 0.33], [0.83, 0.67], [1, 1]], tone: "muted", dashed: true },
          ],
          xLabel: L("z  (−3 … +3)", "z  (−3 … +3)", "z  (−3 … +3)"),
          yLabel: L("output (÷3)", "output (÷3)", "Ausgabe (÷3)"),
        },
        stats: [[L("ReLU'(z>0) / ReLU'(z<0)", "ReLU'(z>0) / ReLU'(z<0)", "ReLU'(z>0) / ReLU'(z<0)"), "1 / 0"]],
      },
      {
        caption: L(
          "ReLU has its own failure: if a neuron's input is always negative (a big negative bias, a bad update), its output and gradient are always 0 and it never recovers — a 'dead' neuron. Leaky ReLU keeps a small slope, e.g. 0.01·z for z < 0, so a trickle of gradient always flows and the neuron can revive.",
          "ReLU ha un suo fallimento: se l'input di un neurone è sempre negativo (un bias molto negativo, un aggiornamento sfortunato), output e gradiente sono sempre 0 e non si riprende mai: un neurone 'morto'. Leaky ReLU mantiene una piccola pendenza, per esempio 0,01·z per z < 0, così un rivolo di gradiente fluisce sempre e il neurone può rinascere.",
          "ReLU hat ihr eigenes Versagen: Ist die Eingabe eines Neurons immer negativ (großer negativer Bias, ein schlechtes Update), sind Ausgabe und Gradient immer 0 und es erholt sich nie — ein 'totes' Neuron. Leaky ReLU behält eine kleine Steigung, etwa 0,01·z für z < 0, sodass immer ein Rinnsal Gradient fließt und das Neuron wiederbeleben kann.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("σ′ max (z=0)", "σ′ max (z=0)", "σ′ max (z=0)"), value: 0.25, display: "0.25", tone: "warn" },
            { label: L("σ′ at z=4", "σ′ a z=4", "σ′ bei z=4"), value: 0.018, display: "0.018", tone: "bad" },
            { label: L("ReLU′ (z>0)", "ReLU′ (z>0)", "ReLU′ (z>0)"), value: 1, display: "1", tone: "good" },
            { label: L("dead ReLU′", "ReLU morta′", "tote ReLU′"), value: 0, display: "0", tone: "bad" },
          ],
        },
      },
      {
        caption: L(
          "At the output layer the activation matches the task. For multi-class classification, softmax turns scores (2, 1, 0) into probabilities: e² = 7.39, e¹ = 2.72, e⁰ = 1, sum 11.11, giving (0.67, 0.25, 0.09) — they sum to 1 and preserve the ranking. Regression outputs often use no activation at all, so predictions can be any real number.",
          "Allo strato di uscita l'attivazione corrisponde al compito. Per la classificazione multiclasse, softmax trasforma i punteggi (2, 1, 0) in probabilità: e² = 7,39, e¹ = 2,72, e⁰ = 1, somma 11,11, dando (0,67, 0,25, 0,09): sommano a 1 e conservano l'ordinamento. Le uscite di regressione spesso non usano nessuna attivazione, così le previsioni possono essere qualsiasi numero reale.",
          "An der Ausgabeschicht passt die Aktivierung zur Aufgabe. Für Mehrklassen-Klassifikation verwandelt Softmax Scores (2, 1, 0) in Wahrscheinlichkeiten: e² = 7,39, e¹ = 2,72, e⁰ = 1, Summe 11,11, ergibt (0,67, 0,25, 0,09) — sie summieren sich zu 1 und bewahren die Rangfolge. Regressionsausgaben nutzen oft gar keine Aktivierung, damit Vorhersagen jede reelle Zahl sein können.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("class A (score 2)", "classe A (punteggio 2)", "Klasse A (Score 2)"), value: 0.67, display: "0.67", tone: "active" },
            { label: L("class B (score 1)", "classe B (punteggio 1)", "Klasse B (Score 1)"), value: 0.25, display: "0.25" },
            { label: L("class C (score 0)", "classe C (punteggio 0)", "Klasse C (Score 0)"), value: 0.09, display: "0.09", tone: "muted" },
          ],
        },
      },
    ],
  },

  "loss-functions": {
    steps: [
      {
        caption: L(
          "The loss turns 'how wrong are we?' into one differentiable number. For regression, mean squared error: predictions 12, 9, 20 against truths 10, 10, 18 give errors +2, −1, +2 and MSE = (4 + 1 + 4)/3 = 3. Training is then pure optimisation: find parameters that make this number small.",
          "La loss trasforma 'quanto stiamo sbagliando?' in un unico numero differenziabile. Per la regressione, l'errore quadratico medio: previsioni 12, 9, 20 contro verità 10, 10, 18 danno errori +2, −1, +2 e MSE = (4 + 1 + 4)/3 = 3. L'addestramento diventa pura ottimizzazione: trovare parametri che rendano piccolo questo numero.",
          "Die Loss verwandelt 'Wie falsch liegen wir?' in eine differenzierbare Zahl. Für Regression der mittlere quadratische Fehler: Vorhersagen 12, 9, 20 gegen Wahrheiten 10, 10, 18 geben Fehler +2, −1, +2 und MSE = (4 + 1 + 4)/3 = 3. Training wird dann reine Optimierung: Parameter finden, die diese Zahl klein machen.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "errors: +2, −1, +2",
            "MSE = (2² + (−1)² + 2²) / 3 = 9/3 = 3",
          ],
        },
      },
      {
        caption: L(
          "For classification the standard is cross-entropy, −log p(true class). Assigning the truth p = 0.9 costs 0.11, p = 0.5 costs 0.69, p = 0.1 costs 2.30 and a confidently wrong p = 0.01 costs 4.61. The loss grows without bound as p → 0, which is exactly the pressure that makes probabilities honest.",
          "Per la classificazione lo standard è la cross-entropy, −log p(classe vera). Assegnare alla verità p = 0,9 costa 0,11, p = 0,5 costa 0,69, p = 0,1 costa 2,30 e un p = 0,01 sbagliato con sicurezza costa 4,61. La loss cresce senza limite per p → 0: è esattamente la pressione che rende oneste le probabilità.",
          "Für Klassifikation ist Kreuzentropie der Standard, −log p(wahre Klasse). Der Wahrheit p = 0,9 zu geben kostet 0,11, p = 0,5 kostet 0,69, p = 0,1 kostet 2,30 und ein selbstsicher falsches p = 0,01 kostet 4,61. Die Loss wächst unbegrenzt für p → 0 — genau der Druck, der Wahrscheinlichkeiten ehrlich macht.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("p = 0.9", "p = 0.9", "p = 0.9"), value: 0.02, display: "0.11", tone: "good" },
            { label: L("p = 0.5", "p = 0.5", "p = 0.5"), value: 0.15, display: "0.69", tone: "warn" },
            { label: L("p = 0.1", "p = 0.1", "p = 0.1"), value: 0.5, display: "2.30", tone: "bad" },
            { label: L("p = 0.01", "p = 0.01", "p = 0.01"), value: 1, display: "4.61", tone: "bad" },
          ],
        },
      },
      {
        caption: L(
          "Loss choice encodes priorities. With errors 1, 1, 10 (one outlier), MSE = (1 + 1 + 100)/3 = 34 is dominated by the outlier, so the model will bend to fix it. Mean absolute error = (1 + 1 + 10)/3 = 4 treats it proportionally. If outliers are sensor glitches, MAE or Huber loss is the wiser choice; if big misses are truly catastrophic, MSE is right.",
          "La scelta della loss codifica le priorità. Con errori 1, 1, 10 (un outlier), MSE = (1 + 1 + 100)/3 = 34 è dominato dall'outlier, e il modello si piegherà per correggerlo. L'errore assoluto medio = (1 + 1 + 10)/3 = 4 lo tratta in proporzione. Se gli outlier sono guasti dei sensori, MAE o Huber sono più saggi; se gli errori grandi sono davvero catastrofici, MSE è giusto.",
          "Die Loss-Wahl kodiert Prioritäten. Bei Fehlern 1, 1, 10 (ein Ausreißer) wird MSE = (1 + 1 + 100)/3 = 34 vom Ausreißer dominiert, das Modell verbiegt sich, um ihn zu beheben. Der mittlere absolute Fehler = (1 + 1 + 10)/3 = 4 behandelt ihn proportional. Sind Ausreißer Sensorfehler, sind MAE oder Huber weiser; sind große Fehler wirklich katastrophal, ist MSE richtig.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("MSE = 34", "MSE = 34", "MSE = 34"),
            lines: [
              L("outlier contributes 100/102", "l'outlier contribuisce 100/102", "Ausreißer trägt 100/102 bei"),
              L("model chases the outlier", "il modello insegue l'outlier", "Modell jagt den Ausreißer"),
            ],
            tone: "warn",
          },
          right: {
            title: L("MAE = 4", "MAE = 4", "MAE = 4"),
            lines: [
              L("outlier contributes 10/12", "l'outlier contribuisce 10/12", "Ausreißer trägt 10/12 bei"),
              L("robust, median-like", "robusto, tipo mediana", "robust, medianartig"),
            ],
            tone: "good",
          },
        },
      },
      {
        caption: L(
          "Costs can be baked in directly. In a cancer classifier, weight the positive class by 10: missing a cancer (p = 0.1 for a true case) costs −10·log(0.1) = 23.0, while a false alarm at the same confidence costs −log(0.1) = 2.3. The optimiser now works ten times harder to avoid misses — the loss literally encodes the clinical trade-off.",
          "I costi possono essere incorporati direttamente. In un classificatore oncologico, pesa la classe positiva per 10: perdere un tumore (p = 0,1 per un caso vero) costa −10·log(0,1) = 23,0, mentre un falso allarme con la stessa sicurezza costa −log(0,1) = 2,3. L'ottimizzatore ora lavora dieci volte di più per evitare i casi persi: la loss codifica letteralmente il compromesso clinico.",
          "Kosten lassen sich direkt einbacken. In einem Krebsklassifikator die positive Klasse mit 10 gewichten: Einen Krebs zu übersehen (p = 0,1 für einen wahren Fall) kostet −10·log(0,1) = 23,0, ein Fehlalarm mit derselben Sicherheit kostet −log(0,1) = 2,3. Der Optimierer arbeitet nun zehnmal härter, um Übersehen zu vermeiden — die Loss kodiert buchstäblich den klinischen Kompromiss.",
        ),
        viz: {
          kind: "table",
          headers: [L("mistake", "errore", "Fehler"), L("weight", "peso", "Gewicht"), L("loss", "loss", "loss")],
          rows: [
            [L("missed cancer (p=0.1)", "tumore perso (p=0,1)", "übersehener Krebs (p=0,1)"), "×10", "23.0"],
            [L("false alarm (p=0.9)", "falso allarme (p=0,9)", "Fehlalarm (p=0,9)"), "×1", "2.3"],
          ],
          highlightRow: 0,
        },
      },
      {
        caption: L(
          "Finally, watch the right loss. Training loss can fall to near zero by memorisation while validation loss — on data the model never trained on — turns back up. That divergence is overfitting made visible, and it is why model selection uses validation loss, never training loss alone.",
          "Infine, osserva la loss giusta. La loss di training può scendere quasi a zero memorizzando, mentre la loss di validazione — su dati su cui il modello non si è mai addestrato — risale. Quella divergenza è l'overfitting reso visibile, ed è perché la selezione del modello usa la loss di validazione, mai solo quella di training.",
          "Schließlich die richtige Loss beobachten. Die Trainings-Loss kann durch Memorieren fast auf null fallen, während die Validierungs-Loss — auf Daten, auf denen das Modell nie trainierte — wieder steigt. Diese Divergenz ist sichtbar gemachte Überanpassung, und darum nutzt Modellauswahl die Validierungs-Loss, nie nur die Trainings-Loss.",
        ),
        viz: {
          kind: "curve",
          series: [
            { label: L("train loss", "loss training", "Trainings-Loss"), points: [[0, 0.9], [0.3, 0.45], [0.6, 0.18], [1, 0.03]], tone: "muted", dashed: true },
            { label: L("validation loss", "loss validazione", "Validierungs-Loss"), points: [[0, 0.92], [0.3, 0.5], [0.55, 0.34], [0.8, 0.4], [1, 0.55]], tone: "bad" },
          ],
          marker: [0.55, 0.34],
          xLabel: L("epochs →", "epoche →", "Epochen →"),
          yLabel: L("loss", "loss", "loss"),
        },
        note: L(
          "★ = best generalisation point, before memorisation takes over.",
          "★ = miglior punto di generalizzazione, prima che la memorizzazione prenda il sopravvento.",
          "★ = bester Generalisierungspunkt, bevor das Memorieren übernimmt.",
        ),
      },
    ],
  },

  "learning-rate": {
    steps: [
      {
        caption: L(
          "The learning rate η multiplies every gradient step: θ ← θ − η·∇L. Take the toy loss L(w) = (w−3)², minimum at w = 3, starting at w = 0 where the gradient is −6. With η = 0.1 the first step is w = 0 − 0.1·(−6) = 0.6 and the loss falls from 9 to 5.76.",
          "Il learning rate η moltiplica ogni passo del gradiente: θ ← θ − η·∇L. Prendi la loss giocattolo L(w) = (w−3)², minimo a w = 3, partendo da w = 0 dove il gradiente è −6. Con η = 0,1 il primo passo è w = 0 − 0,1·(−6) = 0,6 e la loss scende da 9 a 5,76.",
          "Die Lernrate η multipliziert jeden Gradientenschritt: θ ← θ − η·∇L. Nimm die Spielzeug-Loss L(w) = (w−3)², Minimum bei w = 3, Start bei w = 0 mit Gradient −6. Mit η = 0,1 ist der erste Schritt w = 0 − 0,1·(−6) = 0,6 und die Loss fällt von 9 auf 5,76.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "L(w) = (w − 3)²,   ∇L = 2(w − 3)",
            "w₀ = 0,  ∇L = −6",
            "w₁ = 0 − 0.1·(−6) = 0.6,   L: 9 → 5.76",
          ],
        },
      },
      {
        caption: L(
          "Same start, three learning rates. η = 0.05 crawls: after 4 steps w = 1.03, loss still 3.87. η = 0.4 converges fast: w = 2.4, 2.88, 2.98, loss 0.36 → 0.014 → 0.0006. η = 1.1 overshoots the valley entirely: w jumps to 6.6, then −1.32, and the loss explodes 9 → 13 → 19 → 27. Too large does not mean faster — it means divergence.",
          "Stessa partenza, tre learning rate. η = 0,05 avanza a fatica: dopo 4 passi w = 1,03, loss ancora 3,87. η = 0,4 converge in fretta: w = 2,4, 2,88, 2,98, loss 0,36 → 0,014 → 0,0006. η = 1,1 supera del tutto la valle: w salta a 6,6, poi −1,32, e la loss esplode 9 → 13 → 19 → 27. Troppo grande non significa più veloce: significa divergenza.",
          "Gleicher Start, drei Lernraten. η = 0,05 kriecht: Nach 4 Schritten w = 1,03, Loss noch 3,87. η = 0,4 konvergiert schnell: w = 2,4, 2,88, 2,98, Loss 0,36 → 0,014 → 0,0006. η = 1,1 schießt über das ganze Tal hinaus: w springt auf 6,6, dann −1,32, und die Loss explodiert 9 → 13 → 19 → 27. Zu groß heißt nicht schneller — es heißt Divergenz.",
        ),
        viz: {
          kind: "curve",
          series: [
            { label: L("η=0.05", "η=0.05", "η=0.05"), points: [[0, 0.23], [0.25, 0.18], [0.5, 0.15], [0.75, 0.12], [1, 0.1]], tone: "warn" },
            { label: L("η=0.4", "η=0.4", "η=0.4"), points: [[0, 0.23], [0.25, 0.01], [0.5, 0.001], [0.75, 0], [1, 0]], tone: "good" },
            { label: L("η=1.1", "η=1.1", "η=1.1"), points: [[0, 0.23], [0.25, 0.32], [0.5, 0.47], [0.75, 0.67], [1, 0.97]], tone: "bad" },
          ],
          xLabel: L("steps →", "passi →", "Schritte →"),
          yLabel: L("loss (÷40)", "loss (÷40)", "Loss (÷40)"),
        },
      },
      {
        caption: L(
          "In practice you find η with a range test: train briefly while increasing η exponentially (10⁻⁵, 10⁻⁴, …) and plot loss against η. The loss improves, reaches a sweet spot, then explodes. Pick an η a bit below the explosion point — often the single most valuable hyperparameter decision you will make.",
          "In pratica trovi η con un range test: addestra brevemente aumentando η in modo esponenziale (10⁻⁵, 10⁻⁴, …) e rappresenta la loss contro η. La loss migliora, raggiunge un punto ottimale, poi esplode. Scegli un η un po' sotto il punto di esplosione: spesso è la singola decisione sugli iperparametri più preziosa che prenderai.",
          "In der Praxis findet man η mit einem Range Test: kurz trainieren, während η exponentiell steigt (10⁻⁵, 10⁻⁴, …), und Loss gegen η auftragen. Die Loss bessert sich, erreicht einen Sweet Spot und explodiert dann. Ein η etwas unterhalb des Explosionspunkts wählen — oft die wertvollste einzelne Hyperparameterentscheidung überhaupt.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("loss vs η", "loss vs η", "Loss vs η"),
            points: [[0, 0.85], [0.2, 0.7], [0.4, 0.45], [0.55, 0.3], [0.68, 0.38], [0.8, 0.7], [1, 0.97]],
          }],
          marker: [0.55, 0.3],
          xLabel: L("η: 10⁻⁵ → 10⁰ (log)", "η: 10⁻⁵ → 10⁰ (log)", "η: 10⁻⁵ → 10⁰ (log)"),
          yLabel: L("loss", "loss", "loss"),
        },
      },
      {
        caption: L(
          "Then schedule it: warm up η from near zero (early gradients are huge and parameters random, so big steps would wreck the model), peak, then decay towards zero so late training can settle into a sharp minimum. This warmup + cosine decay shape is standard from image models to LLMs trained on billions of tokens.",
          "Poi programmalo nel tempo: fai salire η da quasi zero (all'inizio i gradienti sono enormi e i parametri casuali, passi grandi distruggerebbero il modello), raggiungi il picco, poi decadilo verso zero così la fase finale può assestarsi in un minimo preciso. Questa forma warmup + decadimento a coseno è standard dai modelli di immagini agli LLM addestrati su miliardi di token.",
          "Dann zeitlich planen: η von nahe null aufwärmen (frühe Gradienten sind riesig und Parameter zufällig, große Schritte würden das Modell zerstören), Höhepunkt erreichen, dann gegen null abfallen lassen, damit spätes Training in einem scharfen Minimum zur Ruhe kommt. Diese Form aus Warmup + Kosinusabfall ist Standard, von Bildmodellen bis zu LLMs auf Milliarden Tokens.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("η(t)", "η(t)", "η(t)"),
            points: [[0, 0.02], [0.08, 0.5], [0.15, 0.95], [0.4, 0.8], [0.7, 0.45], [0.9, 0.15], [1, 0.02]],
          }],
          xLabel: L("training progress →", "progresso training →", "Trainingsfortschritt →"),
          yLabel: L("η", "η", "η"),
        },
        stats: [[L("phases", "fasi", "Phasen"), "warmup → peak → decay"]],
      },
      {
        caption: L(
          "Diagnostics to remember: loss exploding or NaN → η too large, cut it by 10×. Loss barely moving → η too small. Loss oscillating wildly → η near the stability edge. And η interacts with batch size: doubling the batch roughly allows doubling η, because the gradient estimate is less noisy. Copying η from a paper with a different batch size is a classic failure.",
          "Diagnostica da ricordare: loss che esplode o NaN → η troppo grande, taglialo di 10×. Loss che si muove appena → η troppo piccolo. Loss che oscilla violentemente → η vicino al limite di stabilità. E η interagisce con la batch size: raddoppiare il batch permette circa di raddoppiare η, perché la stima del gradiente è meno rumorosa. Copiare η da un paper con batch size diversa è un classico fallimento.",
          "Diagnostik zum Merken: Loss explodiert oder NaN → η zu groß, um 10× senken. Loss bewegt sich kaum → η zu klein. Loss oszilliert wild → η nahe der Stabilitätsgrenze. Und η wechselwirkt mit der Batchgröße: Doppelte Batchgröße erlaubt grob doppeltes η, weil die Gradientenschätzung weniger verrauscht ist. η aus einem Paper mit anderer Batchgröße zu kopieren ist ein klassischer Fehler.",
        ),
        viz: {
          kind: "table",
          headers: [L("symptom", "sintomo", "Symptom"), L("diagnosis", "diagnosi", "Diagnose")],
          rows: [
            [L("loss → NaN", "loss → NaN", "Loss → NaN"), L("η far too large", "η molto troppo grande", "η viel zu groß")],
            [L("wild oscillation", "oscillazione violenta", "wilde Oszillation"), L("η too large", "η troppo grande", "η zu groß")],
            [L("barely improves", "migliora appena", "kaum Besserung"), L("η too small", "η troppo piccolo", "η zu klein")],
            [L("smooth decrease", "discesa regolare", "glatter Abstieg"), L("η about right ✓", "η circa giusto ✓", "η ungefähr richtig ✓")],
          ],
        },
      },
    ],
  },

  "batches-epochs": {
    steps: [
      {
        caption: L(
          "Training data is fed in mini-batches. With 50,000 images and batch size 100, one epoch — a full pass over the dataset — is 500 batches, hence 500 parameter updates. Twenty epochs means 10,000 updates and 20 views of every image, each time shuffled into different company.",
          "I dati di addestramento vengono serviti in mini-batch. Con 50.000 immagini e batch size 100, un'epoca — un passaggio completo sul dataset — equivale a 500 batch, quindi 500 aggiornamenti dei parametri. Venti epoche significano 10.000 aggiornamenti e 20 visioni di ogni immagine, ogni volta rimescolata in compagnia diversa.",
          "Trainingsdaten werden in Mini-Batches serviert. Bei 50.000 Bildern und Batchgröße 100 ist eine Epoche — ein vollständiger Durchlauf durch den Datensatz — 500 Batches, also 500 Parameter-Updates. Zwanzig Epochen bedeuten 10.000 Updates und 20 Ansichten jedes Bildes, jedes Mal in andere Gesellschaft gemischt.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "steps/epoch = 50,000 / 100 = 500",
            "20 epochs × 500 = 10,000 updates",
          ],
        },
      },
      {
        caption: L(
          "Why not compute the gradient on one example at a time? Four examples give gradients for one weight of +0.8, −0.2, +0.4, 0.0 — they disagree wildly. Averaging over the batch gives +0.25, a far more reliable direction. The batch gradient is the mean of per-example gradients, and the noise shrinks like 1/√B with batch size B.",
          "Perché non calcolare il gradiente su un esempio alla volta? Quattro esempi danno gradienti per un peso di +0,8, −0,2, +0,4, 0,0: sono in forte disaccordo. La media sul batch dà +0,25, una direzione molto più affidabile. Il gradiente del batch è la media dei gradienti per esempio, e il rumore si riduce come 1/√B con la batch size B.",
          "Warum den Gradienten nicht an einem Beispiel nach dem anderen berechnen? Vier Beispiele geben Gradienten für ein Gewicht von +0,8, −0,2, +0,4, 0,0 — sie widersprechen sich heftig. Der Batch-Mittelwert +0,25 ist eine weit zuverlässigere Richtung. Der Batch-Gradient ist das Mittel der Beispielgradienten, und das Rauschen schrumpft wie 1/√B mit Batchgröße B.",
        ),
        viz: {
          kind: "table",
          headers: [L("example", "esempio", "Beispiel"), L("∂L/∂w", "∂L/∂w", "∂L/∂w")],
          rows: [[L("1", "1", "1"), "+0.8"], ["2", "−0.2"], ["3", "+0.4"], ["4", "0.0"],
            [L("batch mean", "media batch", "Batch-Mittel"), "+0.25 ✓"]],
          highlightRow: 4,
        },
      },
      {
        caption: L(
          "Batch size is a trade-off. Small batches (32) give noisy gradients — noise that can actually regularise, bouncing the model out of sharp minima — but update often. Large batches (512) give smooth gradients (noise σ ≈ 0.04 if per-example σ = 1, versus 0.18 for batch 32) and use GPUs efficiently, but need a larger learning rate and more epochs to reach the same quality.",
          "La batch size è un compromesso. Batch piccoli (32) danno gradienti rumorosi — rumore che può perfino regolarizzare, facendo rimbalzare il modello fuori dai minimi acuti — ma aggiornano spesso. Batch grandi (512) danno gradienti regolari (rumore σ ≈ 0,04 se σ per esempio = 1, contro 0,18 per batch 32) e usano bene le GPU, ma richiedono learning rate più alto e più epoche per la stessa qualità.",
          "Die Batchgröße ist ein Kompromiss. Kleine Batches (32) geben verrauschte Gradienten — Rauschen, das sogar regularisieren kann, indem es das Modell aus scharfen Minima hüpfen lässt —, aktualisieren aber oft. Große Batches (512) geben glatte Gradienten (Rauschen σ ≈ 0,04 bei σ pro Beispiel = 1, gegenüber 0,18 bei Batch 32) und nutzen GPUs effizient, brauchen aber größere Lernrate und mehr Epochen für dieselbe Qualität.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("batch 32", "batch 32", "Batch 32"),
            lines: [
              L("gradient noise σ≈0.18", "rumore gradiente σ≈0,18", "Gradientenrauschen σ≈0,18"),
              L("many updates/epoch", "molti aggiornamenti/epoca", "viele Updates/Epoche"),
              L("noise regularises", "il rumore regolarizza", "Rauschen regularisiert"),
            ],
          },
          right: {
            title: L("batch 512", "batch 512", "Batch 512"),
            lines: [
              L("gradient noise σ≈0.04", "rumore gradiente σ≈0,04", "Gradientenrauschen σ≈0,04"),
              L("GPU-friendly", "ideale per GPU", "GPU-freundlich"),
              L("needs larger η", "richiede η più alto", "braucht größeres η"),
            ],
          },
        },
      },
      {
        caption: L(
          "One epoch, step by step: shuffle the data (so batches are not all cats then all dogs), then for each batch run forward pass, loss, backpropagation and one optimiser update. Reshuffle and repeat. Shuffling matters: sorted data would make consecutive gradients pull in systematically different directions.",
          "Un'epoca, passo per passo: rimescola i dati (così i batch non sono tutti gatti e poi tutti cani), poi per ogni batch esegui forward pass, loss, backpropagation e un aggiornamento dell'ottimizzatore. Rimescola e ripeti. Il rimescolamento conta: dati ordinati farebbero tirare i gradienti consecutivi in direzioni sistematicamente diverse.",
          "Eine Epoche, Schritt für Schritt: Daten mischen (damit Batches nicht erst alle Katzen, dann alle Hunde sind), dann pro Batch Forward Pass, Loss, Backpropagation und ein Optimierer-Update. Neu mischen und wiederholen. Mischen zählt: Sortierte Daten ließen aufeinanderfolgende Gradienten systematisch in verschiedene Richtungen ziehen.",
        ),
        viz: {
          kind: "timeline",
          events: [
            { icon: "🔀", label: L("shuffle dataset", "rimescola il dataset", "Datensatz mischen") },
            { icon: "📦", label: L("batch 1: forward → loss → backward → update", "batch 1: forward → loss → backward → update", "Batch 1: Forward → Loss → Backward → Update") },
            { icon: "📦", label: L("batch 2 … batch 500", "batch 2 … batch 500", "Batch 2 … Batch 500") },
            { icon: "🏁", label: L("epoch done — reshuffle", "epoca finita — rimescola", "Epoche fertig — neu mischen"), tone: "good" },
          ],
        },
      },
      {
        caption: L(
          "More epochs is not monotonically better. Validation accuracy might climb 78% → 86% → 89% over epochs 1–5, peak at 90% around epoch 8, then slip to 88% by epoch 15 as the model memorises training specifics. Early stopping keeps the epoch-8 weights. And when comparing runs, count total optimiser steps, not epochs — batch size changes what an epoch means.",
          "Più epoche non è sempre meglio. L'accuratezza di validazione potrebbe salire 78% → 86% → 89% nelle epoche 1–5, raggiungere il picco del 90% verso l'epoca 8, poi scivolare all'88% entro l'epoca 15 mentre il modello memorizza i dettagli del training. L'early stopping conserva i pesi dell'epoca 8. E quando confronti le run, conta gli step totali dell'ottimizzatore, non le epoche: la batch size cambia il significato di un'epoca.",
          "Mehr Epochen ist nicht monoton besser. Die Validierungsgenauigkeit könnte in den Epochen 1–5 von 78 % → 86 % → 89 % steigen, um Epoche 8 bei 90 % gipfeln und bis Epoche 15 auf 88 % rutschen, während das Modell Trainingsdetails memoriert. Early Stopping behält die Gewichte von Epoche 8. Und beim Vergleichen von Läufen die Gesamtzahl der Optimierer-Schritte zählen, nicht Epochen — die Batchgröße ändert, was eine Epoche bedeutet.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("validation accuracy", "accuratezza validazione", "Validierungsgenauigkeit"),
            points: [[0, 0.35], [0.15, 0.62], [0.3, 0.78], [0.5, 0.9], [0.75, 0.86], [1, 0.78]],
          }],
          marker: [0.5, 0.9],
          xLabel: L("epochs 1 → 15", "epoche 1 → 15", "Epochen 1 → 15"),
          yLabel: L("accuracy 78–90%", "accuratezza 78–90%", "Genauigkeit 78–90 %"),
        },
      },
    ],
  },

  "regularization-dropout": {
    steps: [
      {
        caption: L(
          "Regularisation is anything that trades a little training fit for better generalisation. The symptom it fights: training accuracy keeps climbing to 99% while validation accuracy peaks at 90% and slides back. The gap between the curves is the model memorising instead of learning.",
          "La regolarizzazione è tutto ciò che scambia un po' di adattamento al training con una migliore generalizzazione. Il sintomo che combatte: l'accuratezza di training continua a salire al 99% mentre quella di validazione raggiunge il picco del 90% e riscende. La distanza tra le curve è il modello che memorizza invece di imparare.",
          "Regularisierung ist alles, was etwas Trainingsanpassung gegen bessere Generalisierung tauscht. Das Symptom, das sie bekämpft: Die Trainingsgenauigkeit steigt weiter auf 99 %, während die Validierungsgenauigkeit bei 90 % gipfelt und zurückrutscht. Die Lücke zwischen den Kurven ist das Modell, das memoriert statt zu lernen.",
        ),
        viz: {
          kind: "curve",
          series: [
            { label: L("train acc.", "acc. training", "Trainingsgenauigkeit"), points: [[0, 0.4], [0.3, 0.75], [0.6, 0.92], [1, 0.99]], tone: "muted", dashed: true },
            { label: L("validation acc.", "acc. validazione", "Validierungsgenauigkeit"), points: [[0, 0.4], [0.3, 0.78], [0.55, 0.9], [1, 0.84]], tone: "bad" },
          ],
          xLabel: L("epochs →", "epoche →", "Epochen →"),
          yLabel: L("accuracy", "accuratezza", "Genauigkeit"),
        },
      },
      {
        caption: L(
          "Weight decay (L2) adds a penalty λ·Σw² to the loss. With weights (2, −1, 0.5) and λ = 0.01 the penalty is 0.01·(4 + 1 + 0.25) = 0.0525, and each weight feels an extra pull towards zero of 2λw — for w = 2 that is 0.04 per step. Large weights must now 'pay rent' by genuinely reducing the data loss.",
          "Il weight decay (L2) aggiunge alla loss una penalità λ·Σw². Con pesi (2, −1, 0,5) e λ = 0,01 la penalità è 0,01·(4 + 1 + 0,25) = 0,0525, e ogni peso sente una spinta extra verso zero di 2λw: per w = 2 è 0,04 a passo. I pesi grandi ora devono 'pagare l'affitto' riducendo davvero la loss sui dati.",
          "Weight Decay (L2) addiert eine Strafe λ·Σw² zur Loss. Mit Gewichten (2, −1, 0,5) und λ = 0,01 beträgt die Strafe 0,01·(4 + 1 + 0,25) = 0,0525, und jedes Gewicht spürt einen zusätzlichen Zug gegen null von 2λw — für w = 2 sind das 0,04 pro Schritt. Große Gewichte müssen jetzt 'Miete zahlen', indem sie die Daten-Loss wirklich senken.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "L_total = L_data + λ·Σw²",
            "penalty = 0.01·(4 + 1 + 0.25) = 0.0525",
            "extra gradient on w=2: 2λw = 0.04 → shrink",
          ],
        },
      },
      {
        caption: L(
          "Dropout attacks co-adaptation: during training, each neuron is randomly switched off with probability p (say 0.5) for every batch, with a fresh mask each time. No neuron can rely on a specific partner being present, so features must become redundant and robust — like training a team where random players sit out every practice.",
          "Il dropout attacca la co-adattamento: durante l'addestramento, ogni neurone viene spento casualmente con probabilità p (per esempio 0,5) a ogni batch, con una maschera nuova ogni volta. Nessun neurone può contare sulla presenza di un partner specifico, quindi le feature devono diventare ridondanti e robuste: come allenare una squadra dove giocatori casuali saltano ogni allenamento.",
          "Dropout greift die Koadaptation an: Während des Trainings wird jedes Neuron pro Batch zufällig mit Wahrscheinlichkeit p (etwa 0,5) abgeschaltet, jedes Mal mit frischer Maske. Kein Neuron kann sich darauf verlassen, dass ein bestimmter Partner da ist, Merkmale müssen also redundant und robust werden — wie ein Teamtraining, bei dem zufällige Spieler jede Einheit aussetzen.",
        ),
        viz: {
          kind: "grid",
          rows: ["🟣⚪🟣🟣⚪🟣", "⚪🟣🟣⚪🟣⚪", "🟣🟣⚪🟣⚪🟣"],
          legend: [
            { swatch: "🟣", label: L("active neuron", "neurone attivo", "aktives Neuron") },
            { swatch: "⚪", label: L("dropped (p=0.5)", "spento (p=0,5)", "abgeschaltet (p=0,5)") },
          ],
        },
      },
      {
        caption: L(
          "The bookkeeping: activations (2, 4, 1, 3) with mask (1, 0, 1, 0) and p = 0.5. Survivors are scaled up by 1/(1−p) = 2 ('inverted dropout'), giving (4, 0, 2, 0). In expectation each unit's output is preserved — 0.5·(2a) + 0.5·0 = a — so at test time dropout is simply switched off and the full network runs as-is.",
          "La contabilità: attivazioni (2, 4, 1, 3) con maschera (1, 0, 1, 0) e p = 0,5. I sopravvissuti vengono scalati di 1/(1−p) = 2 ('inverted dropout'), dando (4, 0, 2, 0). In valore atteso l'output di ogni unità è preservato — 0,5·(2a) + 0,5·0 = a — quindi al test il dropout viene semplicemente spento e la rete completa gira così com'è.",
          "Die Buchhaltung: Aktivierungen (2, 4, 1, 3) mit Maske (1, 0, 1, 0) und p = 0,5. Überlebende werden um 1/(1−p) = 2 hochskaliert ('inverted dropout'), ergibt (4, 0, 2, 0). Im Erwartungswert bleibt die Ausgabe jeder Einheit erhalten — 0,5·(2a) + 0,5·0 = a —, zur Testzeit wird Dropout also einfach abgeschaltet und das volle Netz läuft unverändert.",
        ),
        viz: {
          kind: "table",
          headers: [L("neuron", "neurone", "Neuron"), L("activation", "attivazione", "Aktivierung"), L("mask", "maschera", "Maske"), L("output ×2", "output ×2", "Ausgabe ×2")],
          rows: [
            ["1", "2", "1", "4"],
            ["2", "4", "0", "0"],
            ["3", "1", "1", "2"],
            ["4", "3", "0", "0"],
          ],
        },
      },
      {
        caption: L(
          "Each training step with a different mask is effectively a different sub-network; test-time behaviour approximates averaging all of them — dropout is a cheap ensemble. It sits alongside other regularisers: data augmentation (flips, crops), early stopping, label smoothing and simply more data. Too much of any of them underfits: the art is the dosage, tuned on validation accuracy.",
          "Ogni passo di training con una maschera diversa è effettivamente una sotto-rete diversa; il comportamento al test approssima la media di tutte: il dropout è un ensemble economico. Sta accanto ad altri regolarizzatori: data augmentation (ribaltamenti, ritagli), early stopping, label smoothing e semplicemente più dati. Troppo di ognuno causa underfitting: l'arte è il dosaggio, tarato sull'accuratezza di validazione.",
          "Jeder Trainingsschritt mit anderer Maske ist effektiv ein anderes Teilnetz; das Testverhalten approximiert deren Mittelwert — Dropout ist ein billiges Ensemble. Es steht neben anderen Regularisierern: Datenaugmentation (Spiegeln, Zuschneiden), Early Stopping, Label Smoothing und schlicht mehr Daten. Zu viel von jedem führt zu Unteranpassung: Die Kunst ist die Dosierung, eingestellt an der Validierungsgenauigkeit.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("training", "addestramento", "Training"),
            lines: [
              L("random mask each batch", "maschera casuale a ogni batch", "Zufallsmaske pro Batch"),
              L("survivors scaled ×1/(1−p)", "sopravvissuti scalati ×1/(1−p)", "Überlebende ×1/(1−p) skaliert"),
            ],
            tone: "active",
          },
          right: {
            title: L("test time", "al test", "Testzeit"),
            lines: [
              L("dropout off, full network", "dropout spento, rete completa", "Dropout aus, volles Netz"),
              L("≈ average of sub-networks", "≈ media delle sotto-reti", "≈ Mittel der Teilnetze"),
            ],
            tone: "good",
          },
        },
      },
    ],
  },

  "hyperparameters-optimization": {
    steps: [
      {
        caption: L(
          "Parameters (weights, biases) are learned by gradient descent; hyperparameters are the settings chosen before training — learning rate, depth, batch size, dropout rate. The model cannot tune them itself, so we search: train with candidate settings, score on validation data, keep the best.",
          "I parametri (pesi, bias) sono appresi dalla discesa del gradiente; gli iperparametri sono le impostazioni scelte prima dell'addestramento: learning rate, profondità, batch size, tasso di dropout. Il modello non può tararli da solo, quindi cerchiamo: addestra con impostazioni candidate, valuta sui dati di validazione, tieni le migliori.",
          "Parameter (Gewichte, Biases) lernt der Gradientenabstieg; Hyperparameter sind die Einstellungen vor dem Training — Lernrate, Tiefe, Batchgröße, Dropout-Rate. Das Modell kann sie nicht selbst einstellen, also suchen wir: mit Kandidateneinstellungen trainieren, auf Validierungsdaten bewerten, die besten behalten.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("parameters", "parametri", "Parameter"),
            lines: [
              L("weights & biases", "pesi e bias", "Gewichte & Biases"),
              L("learned by gradient descent", "appresi dalla discesa del gradiente", "vom Gradientenabstieg gelernt"),
              L("millions of them", "milioni", "Millionen davon"),
            ],
          },
          right: {
            title: L("hyperparameters", "iperparametri", "Hyperparameter"),
            lines: [
              L("η, depth, batch, dropout", "η, depth, batch, dropout", "η, depth, batch, dropout"),
              L("chosen by search", "scelti con la ricerca", "durch Suche gewählt"),
              L("a handful", "una manciata", "eine Handvoll"),
            ],
            tone: "active",
          },
        },
      },
      {
        caption: L(
          "Grid search tries every combination: 3 learning rates × 3 depths = 9 training runs. Validation accuracies reveal the landscape — η = 0.003 with depth 6 wins at 91.2%, while η = 0.01 is too hot at every depth. At 20 minutes per run, this grid costs 3 GPU-hours; grids explode combinatorially (5 values × 5 knobs = 3125 runs).",
          "La grid search prova ogni combinazione: 3 learning rate × 3 profondità = 9 run di addestramento. Le accuratezze di validazione rivelano il paesaggio: η = 0,003 con profondità 6 vince al 91,2%, mentre η = 0,01 è troppo alto a ogni profondità. A 20 minuti per run, questa griglia costa 3 ore-GPU; le griglie esplodono combinatoriamente (5 valori × 5 manopole = 3125 run).",
          "Grid Search probiert jede Kombination: 3 Lernraten × 3 Tiefen = 9 Trainingsläufe. Die Validierungsgenauigkeiten zeigen die Landschaft — η = 0,003 mit Tiefe 6 gewinnt mit 91,2 %, während η = 0,01 bei jeder Tiefe zu heiß ist. Bei 20 Minuten pro Lauf kostet dieses Gitter 3 GPU-Stunden; Gitter explodieren kombinatorisch (5 Werte × 5 Regler = 3125 Läufe).",
        ),
        viz: {
          kind: "matrix",
          rowLabels: [L("η=0.01", "η=0.01", "η=0.01"), L("η=0.003", "η=0.003", "η=0.003"), L("η=0.001", "η=0.001", "η=0.001")],
          colLabels: [L("depth 4", "prof. 4", "Tiefe 4"), L("depth 6", "prof. 6", "Tiefe 6"), L("depth 8", "prof. 8", "Tiefe 8")],
          cells: [[84.0, 86.0, 85.0], [88.0, 91.2, 90.0], [87.0, 89.0, 88.5]],
          highlight: [[1, 1]],
          heat: true,
        },
        stats: [[L("best (validation)", "migliore (validazione)", "beste (Validierung)"), "η=0.003, depth 6 → 91.2%"]],
      },
      {
        caption: L(
          "Random search samples settings instead of gridding them, and usually wins for the same budget: 9 grid runs test only 3 distinct learning rates, while 9 random runs test 9 distinct values of every knob. Since usually only a few hyperparameters really matter, random search explores the important ones far more finely.",
          "La random search campiona le impostazioni invece di metterle in griglia, e di solito vince a parità di budget: 9 run in griglia provano solo 3 learning rate distinti, mentre 9 run casuali provano 9 valori distinti di ogni manopola. Poiché di solito contano davvero solo pochi iperparametri, la random search esplora quelli importanti molto più finemente.",
          "Random Search sampelt Einstellungen statt sie zu vergittern und gewinnt meist bei gleichem Budget: 9 Grid-Läufe testen nur 3 verschiedene Lernraten, 9 Zufallsläufe dagegen 9 verschiedene Werte jedes Reglers. Da meist nur wenige Hyperparameter wirklich zählen, erkundet Random Search die wichtigen weit feiner.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("grid: distinct η tried", "griglia: η distinti provati", "Grid: verschiedene η getestet"), value: 3 / 9, display: "3", tone: "muted" },
            { label: L("random: distinct η tried", "random: η distinti provati", "Random: verschiedene η getestet"), value: 1, display: "9", tone: "active" },
          ],
        },
      },
      {
        caption: L(
          "Bayesian optimisation goes further: it models which settings are promising from past runs and picks the next trial to balance exploring unknown regions against exploiting known good ones. Best validation accuracy climbs 86% → 89% → 91.2% → 92.0% over successive trials, reaching in ~15 runs what a grid might need hundreds for.",
          "L'ottimizzazione bayesiana va oltre: modella quali impostazioni sono promettenti dai run passati e sceglie la prova successiva bilanciando esplorazione di regioni ignote e sfruttamento di quelle buone note. La migliore accuratezza di validazione sale 86% → 89% → 91,2% → 92,0% nelle prove successive, raggiungendo in ~15 run ciò per cui una griglia potrebbe richiederne centinaia.",
          "Bayessche Optimierung geht weiter: Sie modelliert aus vergangenen Läufen, welche Einstellungen vielversprechend sind, und wählt den nächsten Versuch im Ausgleich zwischen Erkunden unbekannter Regionen und Ausnutzen bekannter guter. Die beste Validierungsgenauigkeit steigt 86 % → 89 % → 91,2 % → 92,0 % über aufeinanderfolgende Versuche und erreicht in ~15 Läufen, wofür ein Gitter Hunderte brauchen könnte.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("best validation acc.", "migliore acc. validazione", "beste Validierungsgenauigkeit"),
            points: [[0, 0.3], [0.2, 0.55], [0.45, 0.78], [0.7, 0.88], [1, 0.95]],
          }],
          xLabel: L("trials →", "prove →", "Versuche →"),
          yLabel: L("86% → 92%", "86% → 92%", "86 % → 92 %"),
        },
      },
      {
        caption: L(
          "Discipline matters: tune on the validation set, then evaluate the winner once on a held-out test set. Trying 1000 configurations against the same validation set overfits it — the 'best' 92.0% may be partly luck, and the honest test score might be 90.5%. The test set is a final exam: peek at it repeatedly and it stops measuring anything.",
          "La disciplina conta: tara sul validation set, poi valuta il vincitore una sola volta su un test set separato. Provare 1000 configurazioni sullo stesso validation set lo sovraadatta: il 'migliore' 92,0% potrebbe essere in parte fortuna, e il punteggio onesto sul test potrebbe essere 90,5%. Il test set è un esame finale: sbirciarlo ripetutamente e smette di misurare qualsiasi cosa.",
          "Disziplin zählt: auf dem Validierungsset einstellen, dann den Gewinner einmal auf einem zurückgehaltenen Testset bewerten. 1000 Konfigurationen gegen dasselbe Validierungsset zu testen überanpasst es — die 'besten' 92,0 % sind teils Glück, der ehrliche Testwert vielleicht 90,5 %. Das Testset ist eine Abschlussprüfung: Wiederholtes Spicken, und es misst nichts mehr.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "🏋️", label: L("train set", "training set", "Trainingsset"), sub: L("fit weights", "stima i pesi", "Gewichte anpassen") },
            { icon: "🎛️", label: L("validation set", "validation set", "Validierungsset"), sub: L("tune hyperparameters", "tara gli iperparametri", "Hyperparameter einstellen"), tone: "active" },
            { icon: "🔒", label: L("test set", "test set", "Testset"), sub: L("evaluate once", "valuta una volta", "einmal bewerten"), tone: "good" },
          ],
        },
      },
    ],
  },
};
