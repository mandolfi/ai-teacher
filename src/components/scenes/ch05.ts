import { L, type SceneMap } from "./types";

export const SCENES: SceneMap = {
  "multilayer-perceptrons": {
    steps: [
      {
        caption: L(
          "We predict a house price from three inputs: floor area, rooms and distance to the centre, each normalized to roughly 0–1. The MLP 3→8→8→1 is fully connected: every neuron talks to all neurons in the next layer. That gives 3·8+8·8+8·1 = 96 weights plus 17 biases, 113 parameters in total.",
          "Stimiamo il prezzo di una casa da tre input: superficie, stanze e distanza dal centro, normalizzati circa tra 0 e 1. L'MLP 3→8→8→1 è fully connected: ogni neurone parla con tutti quelli dello strato successivo. Risultano 3·8+8·8+8·1 = 96 pesi più 17 bias, 113 parametri in tutto.",
          "Wir schätzen einen Hauspreis aus drei Eingaben: Wohnfläche, Zimmerzahl und Entfernung zum Zentrum, jeweils etwa auf 0–1 normiert. Das MLP 3→8→8→1 ist vollständig verbunden: Jedes Neuron spricht mit allen der nächsten Schicht. Das ergibt 3·8+8·8+8·1 = 96 Gewichte plus 17 Bias-Terme, insgesamt 113 Parameter.",
        ),
        viz: {
          kind: "network",
          layers: [3, 8, 8, 1],
          layerLabels: [
            L("inputs", "input", "Eingaben"),
            L("hidden 1", "nascosto 1", "verborgen 1"),
            L("hidden 2", "nascosto 2", "verborgen 2"),
            L("price", "prezzo", "Preis"),
          ],
          activeLayer: 0,
        },
        stats: [[L("parameters", "parametri", "Parameter"), "113"]],
      },
      {
        caption: L(
          "One hidden neuron computes z = 0.9·area + 0.4·rooms − 1.2·distance + 0.1. For a large, central flat (0.8, 0.5, 0.2) that is 0.72 + 0.20 − 0.24 + 0.10 = 0.78. The negative weight on distance means 'far away' actively votes against this neuron firing.",
          "Un neurone nascosto calcola z = 0,9·superficie + 0,4·stanze − 1,2·distanza + 0,1. Per un appartamento grande e centrale (0,8; 0,5; 0,2) fa 0,72 + 0,20 − 0,24 + 0,10 = 0,78. Il peso negativo sulla distanza significa che 'lontano' vota attivamente contro l'attivazione di questo neurone.",
          "Ein verborgenes Neuron berechnet z = 0,9·Fläche + 0,4·Zimmer − 1,2·Entfernung + 0,1. Für eine große, zentrale Wohnung (0,8; 0,5; 0,2) ergibt das 0,72 + 0,20 − 0,24 + 0,10 = 0,78. Das negative Gewicht auf der Entfernung bedeutet: 'weit weg' stimmt aktiv gegen das Feuern dieses Neurons.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "z = 0.9·area + 0.4·rooms − 1.2·dist + 0.1",
            "z = 0.72 + 0.20 − 0.24 + 0.10 = 0.78",
            "a = ReLU(z) = max(0, z) = 0.78",
          ],
        },
        stats: [[L("weighted sum z", "somma pesata z", "gewichtete Summe z"), "0.78"]],
      },
      {
        caption: L(
          "ReLU passes positive sums unchanged and clips negative ones to exactly 0, switching those neurons off for this house. Of the 8 first-layer neurons, 3 are off and 5 carry different feature detectors, like 'large and central' or 'many rooms but far'. This on/off pattern is what lets the network carve the input space into regions.",
          "La ReLU lascia passare le somme positive e taglia quelle negative a esattamente 0, spegnendo quei neuroni per questa casa. Degli 8 neuroni del primo strato, 3 sono spenti e 5 portano rilevatori diversi, come 'grande e centrale' o 'molte stanze ma lontano'. Questo schema acceso/spento permette alla rete di dividere lo spazio degli input in regioni.",
          "ReLU lässt positive Summen unverändert durch und kappt negative auf exakt 0, schaltet diese Neuronen für dieses Haus also aus. Von den 8 Neuronen der ersten Schicht sind 3 aus und 5 tragen verschiedene Detektoren, etwa 'groß und zentral' oder 'viele Zimmer, aber weit'. Dieses An/Aus-Muster erlaubt dem Netz, den Eingaberaum in Regionen zu zerlegen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("large+central", "grande+centrale", "groß+zentral"), value: 0.78, display: "0.78", tone: "active" },
            { label: L("many rooms", "molte stanze", "viele Zimmer"), value: 0.52, display: "0.52" },
            { label: L("cheap suburb", "periferia econ.", "günst. Vorort"), value: 0, display: "0 (off)", tone: "muted" },
            { label: L("tiny studio", "monolocale", "Mini-Apartment"), value: 0, display: "0 (off)", tone: "muted" },
            { label: L("family size", "taglia famiglia", "Familiengröße"), value: 0.64, display: "0.64" },
            { label: L("luxury", "lusso", "Luxus"), value: 0.21, display: "0.21" },
            { label: L("remote", "isolata", "abgelegen"), value: 0, display: "0 (off)", tone: "muted" },
            { label: L("balanced", "equilibrata", "ausgewogen"), value: 0.45, display: "0.45" },
          ],
        },
      },
      {
        caption: L(
          "Remove every ReLU and the whole stack collapses: composing linear maps is still one linear map, so 10 layers would compute exactly what 1 layer can. A linear model must price 'large' and 'central' additively, but the MLP can learn that large AND central together are worth far more than the sum of the parts.",
          "Togli ogni ReLU e l'intera pila collassa: comporre mappe lineari dà ancora una mappa lineare, quindi 10 strati calcolerebbero esattamente ciò che può 1 strato. Un modello lineare deve prezzare 'grande' e 'centrale' in modo additivo, ma l'MLP può imparare che grande E centrale insieme valgono molto più della somma delle parti.",
          "Entferne jede ReLU, und der ganze Stapel kollabiert: Die Komposition linearer Abbildungen ist wieder linear, 10 Schichten könnten also exakt das, was 1 Schicht kann. Ein lineares Modell muss 'groß' und 'zentral' additiv bepreisen, das MLP kann aber lernen, dass groß UND zentral zusammen weit mehr wert ist als die Summe der Teile.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("No activation (linear)", "Senza attivazione (lineare)", "Ohne Aktivierung (linear)"),
            lines: [
              L("price = a·area + b·rooms + c·dist", "prezzo = a·sup. + b·stanze + c·dist.", "Preis = a·Fläche + b·Zimmer + c·Entf."),
              L("large+central: 300k + 100k = 400k", "grande+centrale: 300k + 100k = 400k", "groß+zentral: 300k + 100k = 400k"),
              L("depth adds nothing", "la profondità non aggiunge nulla", "Tiefe fügt nichts hinzu"),
            ],
            tone: "bad",
          },
          right: {
            title: L("With ReLU (MLP)", "Con ReLU (MLP)", "Mit ReLU (MLP)"),
            lines: [
              L("'large AND central' neuron fires: 0.78", "neurone 'grande E centrale' attivo: 0,78", "'groß UND zentral'-Neuron feuert: 0,78"),
              L("interaction bonus learned: ≈ 620k", "bonus di interazione appreso: ≈ 620k", "gelernter Interaktionsbonus: ≈ 620k"),
              L("curved, region-wise pricing", "prezzi curvi, per regioni", "gekrümmte, regionenweise Preise"),
            ],
            tone: "good",
          },
        },
      },
      {
        caption: L(
          "Capacity must match data. Trained on only 200 houses, this 113-parameter MLP generalizes, but a 3→512→512→1 version has about 265,000 parameters and can memorize noise: training error near 0, test error worse than the small net. Backpropagation adjusts all weights either way — the data decides whether that is learning or memorizing.",
          "La capacità deve essere proporzionata ai dati. Addestrato su sole 200 case, questo MLP da 113 parametri generalizza, ma una versione 3→512→512→1 ha circa 265.000 parametri e può memorizzare il rumore: errore di training quasi 0, errore di test peggiore della rete piccola. La backpropagation regola tutti i pesi in entrambi i casi: sono i dati a decidere se è apprendimento o memorizzazione.",
          "Die Kapazität muss zu den Daten passen. Auf nur 200 Häusern trainiert, generalisiert dieses MLP mit 113 Parametern, aber eine Version 3→512→512→1 hat etwa 265.000 Parameter und kann Rauschen memorieren: Trainingsfehler nahe 0, Testfehler schlechter als beim kleinen Netz. Backpropagation passt in beiden Fällen alle Gewichte an — die Daten entscheiden, ob das Lernen oder Memorieren ist.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("small MLP, train err.", "MLP piccolo, err. train", "kleines MLP, Train.-Fehler"), value: 0.3, display: "30k €" },
            { label: L("small MLP, test err.", "MLP piccolo, err. test", "kleines MLP, Testfehler"), value: 0.35, display: "35k €", tone: "good" },
            { label: L("huge MLP, train err.", "MLP enorme, err. train", "riesiges MLP, Train.-Fehler"), value: 0.02, display: "2k €", tone: "warn" },
            { label: L("huge MLP, test err.", "MLP enorme, err. test", "riesiges MLP, Testfehler"), value: 0.58, display: "58k €", tone: "bad" },
          ],
        },
        note: L(
          "Numbers are an illustrative worked example, not a measured benchmark.",
          "I numeri sono un esempio illustrativo, non un benchmark misurato.",
          "Die Zahlen sind ein illustratives Rechenbeispiel, kein gemessener Benchmark.",
        ),
      },
    ],
  },

  rnn: {
    steps: [
      {
        caption: L(
          "An RNN reads a sequence one token at a time and keeps a hidden state h, a fixed-size vector summarizing everything so far. Here it reads 'The cat sat on the …' and must predict the next word. The same weights are reused at every step, so sequences of any length fit the same network.",
          "Una RNN legge una sequenza un token alla volta e mantiene uno stato nascosto h, un vettore di dimensione fissa che riassume tutto finora. Qui legge 'Il gatto sedeva sul …' e deve prevedere la parola successiva. Gli stessi pesi sono riutilizzati a ogni passo, così sequenze di qualsiasi lunghezza entrano nella stessa rete.",
          "Ein RNN liest eine Sequenz Token für Token und führt einen verborgenen Zustand h, einen Vektor fester Größe, der alles Bisherige zusammenfasst. Hier liest es 'Die Katze saß auf der …' und muss das nächste Wort vorhersagen. Dieselben Gewichte werden bei jedem Schritt wiederverwendet, sodass Sequenzen beliebiger Länge in dasselbe Netz passen.",
        ),
        viz: {
          kind: "sequence",
          items: [
            { label: L("The", "Il", "Die"), tone: "done" },
            { label: L("cat", "gatto", "Katze"), tone: "done" },
            { label: L("sat", "sedeva", "saß"), tone: "done" },
            { label: L("on", "sul", "auf"), tone: "active" },
            { label: L("the …?", "…?", "der …?"), tone: "warn" },
          ],
          memory: { label: L("hidden state h₄", "stato nascosto h₄", "verborgener Zustand h₄"), value: 0.72 },
        },
      },
      {
        caption: L(
          "Each step mixes the new input with the old state: hₜ = tanh(W·xₜ + U·hₜ₋₁ + b). If one component of h was 0.90 ('subject is a cat') and the recurrent weight multiplies it by about 0.8 each step, after the next word it contributes 0.72, then 0.58 — the past is literally being multiplied down.",
          "Ogni passo mescola il nuovo input con il vecchio stato: hₜ = tanh(W·xₜ + U·hₜ₋₁ + b). Se una componente di h valeva 0,90 ('il soggetto è un gatto') e il peso ricorrente la moltiplica per circa 0,8 a ogni passo, dopo la parola successiva contribuisce 0,72, poi 0,58: il passato viene letteralmente moltiplicato verso il basso.",
          "Jeder Schritt mischt die neue Eingabe mit dem alten Zustand: hₜ = tanh(W·xₜ + U·hₜ₋₁ + b). War eine Komponente von h 0,90 ('Subjekt ist eine Katze') und multipliziert das rekurrente Gewicht sie jeden Schritt mit etwa 0,8, trägt sie nach dem nächsten Wort 0,72 bei, dann 0,58 — die Vergangenheit wird buchstäblich herunter multipliziert.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "hₜ = tanh(W·xₜ + U·hₜ₋₁ + b)",
            "0.90 → ×0.8 → 0.72 → ×0.8 → 0.58 → ×0.8 → 0.46",
          ],
        },
      },
      {
        caption: L(
          "Repeated multiplication is exponential decay: 0.8¹⁰ ≈ 0.11 and 0.8²⁰ ≈ 0.012. So after 20 words, the trace of 'cat' is about 1% of its original strength — far too weak to decide whether the sentence ends with 'mat' or 'roof'. New inputs also overwrite the same fixed-size vector.",
          "La moltiplicazione ripetuta è un decadimento esponenziale: 0,8¹⁰ ≈ 0,11 e 0,8²⁰ ≈ 0,012. Dopo 20 parole, la traccia di 'gatto' è circa l'1% della forza originale: troppo debole per decidere se la frase finisce con 'tappeto' o 'tetto'. Inoltre i nuovi input sovrascrivono lo stesso vettore di dimensione fissa.",
          "Wiederholte Multiplikation ist exponentieller Zerfall: 0,8¹⁰ ≈ 0,11 und 0,8²⁰ ≈ 0,012. Nach 20 Wörtern beträgt die Spur von 'Katze' etwa 1 % ihrer ursprünglichen Stärke — viel zu schwach, um zu entscheiden, ob der Satz mit 'Matte' oder 'Dach' endet. Neue Eingaben überschreiben zudem denselben Vektor fester Größe.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("after 0 steps", "dopo 0 passi", "nach 0 Schritten"), value: 1, display: "1.00", tone: "good" },
            { label: L("after 5 steps", "dopo 5 passi", "nach 5 Schritten"), value: 0.33, display: "0.33" },
            { label: L("after 10 steps", "dopo 10 passi", "nach 10 Schritten"), value: 0.11, display: "0.11", tone: "warn" },
            { label: L("after 20 steps", "dopo 20 passi", "nach 20 Schritten"), value: 0.012, display: "0.012", tone: "bad" },
            { label: L("after 40 steps", "dopo 40 passi", "nach 40 Schritten"), value: 0.0001, display: "0.0001", tone: "bad" },
          ],
        },
        stats: [[L("decay factor per step", "fattore di decadimento/passo", "Zerfallsfaktor/Schritt"), "0.8"]],
      },
      {
        caption: L(
          "Training unrolls the RNN over time (backpropagation through time), and the gradient travelling back to step 1 gets multiplied by the same factor at every step. With factor 0.8, the error signal reaching a word 30 steps back is scaled by 0.8³⁰ ≈ 0.0012 — vanishing gradients. If the factor were above 1, it would explode instead.",
          "L'addestramento srotola la RNN nel tempo (backpropagation through time) e il gradiente che torna al passo 1 viene moltiplicato per lo stesso fattore a ogni passo. Con fattore 0,8, il segnale di errore che raggiunge una parola 30 passi indietro è scalato di 0,8³⁰ ≈ 0,0012: gradienti evanescenti. Se il fattore fosse sopra 1, esploderebbe invece.",
          "Das Training entrollt das RNN über die Zeit (Backpropagation Through Time), und der Gradient zurück zu Schritt 1 wird bei jedem Schritt mit demselben Faktor multipliziert. Mit Faktor 0,8 wird das Fehlersignal zu einem Wort 30 Schritte zurück mit 0,8³⁰ ≈ 0,0012 skaliert — verschwindende Gradienten. Läge der Faktor über 1, würde er stattdessen explodieren.",
        ),
        viz: {
          kind: "curve",
          series: [
            {
              label: L("gradient scale 0.8ⁿ", "scala gradiente 0,8ⁿ", "Gradientenskala 0,8ⁿ"),
              points: [[0, 1], [0.125, 0.33], [0.25, 0.11], [0.5, 0.012], [0.75, 0.0012], [1, 0.00013]],
              tone: "bad",
            },
            {
              label: L("exploding, 1.2ⁿ (clipped)", "esplosione, 1,2ⁿ (tagliata)", "explodierend, 1,2ⁿ (gekappt)"),
              points: [[0, 0.05], [0.25, 0.14], [0.5, 0.36], [0.75, 0.9], [1, 1]],
              tone: "warn",
              dashed: true,
            },
          ],
          xLabel: L("steps back (0–40)", "passi indietro (0–40)", "Schritte zurück (0–40)"),
          yLabel: L("relative gradient", "gradiente relativo", "relativer Gradient"),
        },
      },
      {
        caption: L(
          "So a plain RNN is good at local patterns — agreement within a few words — but structurally forgetful over long spans. That is exactly the weakness LSTMs attack with gates, and Transformers later removed by letting every token attend to every other directly.",
          "Quindi una RNN semplice è brava nei pattern locali — concordanza entro poche parole — ma strutturalmente smemorata sulle lunghe distanze. È esattamente la debolezza che le LSTM attaccano con i gate, e che i Transformer hanno poi eliminato lasciando ogni token attendere direttamente a tutti gli altri.",
          "Ein einfaches RNN ist also gut bei lokalen Mustern — Kongruenz innerhalb weniger Wörter — aber strukturell vergesslich über lange Spannen. Genau diese Schwäche greifen LSTMs mit Gates an, und Transformer beseitigten sie später, indem jedes Token direkt auf jedes andere achten darf.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("Short range ✓", "Breve raggio ✓", "Kurze Reichweite ✓"),
            lines: [
              L("'the cats … were' (3 steps)", "'i gatti … erano' (3 passi)", "'die Katzen … waren' (3 Schritte)"),
              L("signal ≈ 0.8³ = 0.51, learnable", "segnale ≈ 0,8³ = 0,51, apprendibile", "Signal ≈ 0,8³ = 0,51, lernbar"),
            ],
            tone: "good",
          },
          right: {
            title: L("Long range ✗", "Lungo raggio ✗", "Lange Reichweite ✗"),
            lines: [
              L("'the cat, after … 30 words …, was'", "'il gatto, dopo … 30 parole …, era'", "'die Katze, nach … 30 Wörtern …, war'"),
              L("signal ≈ 0.8³⁰ = 0.0012, lost", "segnale ≈ 0,8³⁰ = 0,0012, perso", "Signal ≈ 0,8³⁰ = 0,0012, verloren"),
            ],
            tone: "bad",
          },
        },
      },
    ],
  },

  "lstm-gru": {
    steps: [
      {
        caption: L(
          "An LSTM adds a separate cell state c — a conveyor belt that runs through time — plus three gates, each a sigmoid output between 0 (closed) and 1 (open). The gates are computed from the current input and previous hidden state, so the network learns when to remember, write and read.",
          "Una LSTM aggiunge uno stato di cella c separato — un nastro trasportatore che corre nel tempo — più tre gate, ciascuno un output sigmoide tra 0 (chiuso) e 1 (aperto). I gate sono calcolati da input corrente e stato nascosto precedente, così la rete impara quando ricordare, scrivere e leggere.",
          "Ein LSTM fügt einen separaten Zellzustand c hinzu — ein Förderband durch die Zeit — plus drei Gates, jedes ein Sigmoid-Ausgang zwischen 0 (geschlossen) und 1 (offen). Die Gates werden aus aktueller Eingabe und vorherigem verborgenen Zustand berechnet, sodass das Netz lernt, wann es sich erinnern, schreiben und lesen soll.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "🚪", label: L("forget gate f", "forget gate f", "Forget-Gate f"), sub: L("keep old cell?", "tenere la cella?", "Zelle behalten?") },
            { icon: "✍️", label: L("input gate i", "input gate i", "Input-Gate i"), sub: L("write new?", "scrivere nuovo?", "Neues schreiben?") },
            { icon: "📦", label: L("cell state c", "stato cella c", "Zellzustand c"), sub: L("long-term memory", "memoria lunga", "Langzeitgedächtnis"), tone: "active" },
            { icon: "👁️", label: L("output gate o", "output gate o", "Output-Gate o"), sub: L("expose what?", "esporre cosa?", "was zeigen?") },
          ],
        },
      },
      {
        caption: L(
          "Suppose the cell holds c = 0.60 encoding 'subject is singular'. A filler word arrives: the forget gate outputs f = 0.95 (keep almost everything), the input gate i = 0.10 (write almost nothing of the candidate g = 0.50). The update is pure arithmetic: c ← 0.95·0.60 + 0.10·0.50 = 0.62.",
          "Supponi che la cella contenga c = 0,60 che codifica 'soggetto singolare'. Arriva una parola riempitiva: il forget gate dà f = 0,95 (tieni quasi tutto), l'input gate i = 0,10 (scrivi quasi nulla del candidato g = 0,50). L'aggiornamento è pura aritmetica: c ← 0,95·0,60 + 0,10·0,50 = 0,62.",
          "Die Zelle enthalte c = 0,60 für 'Subjekt ist Singular'. Ein Füllwort kommt: Das Forget-Gate gibt f = 0,95 (fast alles behalten), das Input-Gate i = 0,10 (fast nichts vom Kandidaten g = 0,50 schreiben). Das Update ist reine Arithmetik: c ← 0,95·0,60 + 0,10·0,50 = 0,62.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("forget f", "forget f", "Forget f"), value: 0.95, display: "0.95", tone: "good" },
            { label: L("input i", "input i", "Input i"), value: 0.1, display: "0.10", tone: "muted" },
            { label: L("candidate g", "candidato g", "Kandidat g"), value: 0.5, display: "0.50" },
            { label: L("output o", "output o", "Output o"), value: 0.8, display: "0.80", tone: "active" },
          ],
        },
        stats: [
          [L("cell before", "cella prima", "Zelle vorher"), "0.60"],
          [L("cell after", "cella dopo", "Zelle nachher"), "0.62"],
        ],
      },
      {
        caption: L(
          "What the rest of the network sees is h = o · tanh(c) = 0.80 · tanh(0.62) ≈ 0.80 · 0.55 = 0.44. The output gate can hide the memory while it is not needed (o near 0) without erasing it — reading and storing are separate decisions, unlike in a plain RNN.",
          "Ciò che il resto della rete vede è h = o · tanh(c) = 0,80 · tanh(0,62) ≈ 0,80 · 0,55 = 0,44. L'output gate può nascondere la memoria mentre non serve (o vicino a 0) senza cancellarla: leggere e conservare sono decisioni separate, a differenza di una RNN semplice.",
          "Was der Rest des Netzes sieht, ist h = o · tanh(c) = 0,80 · tanh(0,62) ≈ 0,80 · 0,55 = 0,44. Das Output-Gate kann das Gedächtnis verbergen, solange es nicht gebraucht wird (o nahe 0), ohne es zu löschen — Lesen und Speichern sind getrennte Entscheidungen, anders als bei einem einfachen RNN.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "c ← f·c + i·g = 0.95·0.60 + 0.10·0.50 = 0.62",
            "h = o·tanh(c) = 0.80 · 0.55 = 0.44",
          ],
        },
      },
      {
        caption: L(
          "Because f can stay near 1, the cell decays far slower than an RNN state: 0.95²⁰ ≈ 0.36 of the signal survives 20 steps, versus 0.8²⁰ ≈ 0.012. Gradients flow along the same protected path, so the network can actually learn to keep 'singular subject' until the verb arrives 20 words later.",
          "Poiché f può restare vicino a 1, la cella decade molto più lentamente di uno stato RNN: 0,95²⁰ ≈ 0,36 del segnale sopravvive a 20 passi, contro 0,8²⁰ ≈ 0,012. I gradienti fluiscono lungo lo stesso percorso protetto, così la rete può davvero imparare a tenere 'soggetto singolare' finché il verbo arriva 20 parole dopo.",
          "Weil f nahe 1 bleiben kann, zerfällt die Zelle weit langsamer als ein RNN-Zustand: 0,95²⁰ ≈ 0,36 des Signals überleben 20 Schritte, gegenüber 0,8²⁰ ≈ 0,012. Gradienten fließen denselben geschützten Pfad, sodass das Netz wirklich lernen kann, 'Singular-Subjekt' zu behalten, bis das Verb 20 Wörter später kommt.",
        ),
        viz: {
          kind: "curve",
          series: [
            {
              label: L("LSTM cell, f=0.95", "cella LSTM, f=0,95", "LSTM-Zelle, f=0,95"),
              points: [[0, 1], [0.25, 0.77], [0.5, 0.6], [0.75, 0.46], [1, 0.36]],
              tone: "good",
            },
            {
              label: L("plain RNN, ×0.8", "RNN semplice, ×0,8", "einfaches RNN, ×0,8"),
              points: [[0, 1], [0.25, 0.33], [0.5, 0.11], [0.75, 0.035], [1, 0.012]],
              tone: "bad",
            },
          ],
          xLabel: L("steps (0–20)", "passi (0–20)", "Schritte (0–20)"),
          yLabel: L("signal remaining", "segnale rimasto", "übriges Signal"),
        },
      },
      {
        caption: L(
          "A GRU merges forget and input into one update gate and drops the separate cell, giving 2 gates instead of 3 and roughly 25% fewer parameters, often with similar accuracy. But memory is still a fixed-size vector processed step by step — the limits that Transformers later broke with parallel attention.",
          "Una GRU fonde forget e input in un unico update gate ed elimina la cella separata: 2 gate invece di 3 e circa il 25% di parametri in meno, spesso con accuratezza simile. Ma la memoria resta un vettore di dimensione fissa elaborato passo dopo passo: i limiti che i Transformer hanno poi rotto con l'attention parallela.",
          "Ein GRU verschmilzt Forget- und Input-Gate zu einem Update-Gate und lässt die separate Zelle weg: 2 Gates statt 3 und rund 25 % weniger Parameter, oft bei ähnlicher Genauigkeit. Aber das Gedächtnis bleibt ein Vektor fester Größe, Schritt für Schritt verarbeitet — die Grenzen, die Transformer später mit paralleler Attention brachen.",
        ),
        viz: {
          kind: "table",
          headers: [L("", "", ""), L("LSTM", "LSTM", "LSTM"), L("GRU", "GRU", "GRU")],
          rows: [
            [L("gates", "gate", "Gates"), "3 (f, i, o)", "2 (update, reset)"],
            [L("separate cell state", "stato cella separato", "separater Zellzustand"), L("yes", "sì", "ja"), L("no", "no", "nein")],
            [L("parameters (rel.)", "parametri (rel.)", "Parameter (rel.)"), "100%", "≈ 75%"],
            [L("processing", "elaborazione", "Verarbeitung"), L("sequential", "sequenziale", "sequenziell"), L("sequential", "sequenziale", "sequenziell")],
          ],
        },
      },
    ],
  },

  autoencoders: {
    steps: [
      {
        caption: L(
          "Take a 28×28 handwritten digit: 784 pixel values. The encoder compresses 784 → 256 → 32, so the whole image must squeeze through a code of just 32 numbers — a 24.5× reduction. The decoder then expands 32 → 256 → 784, trying to redraw the digit from the code alone.",
          "Prendi una cifra scritta a mano 28×28: 784 valori di pixel. L'encoder comprime 784 → 256 → 32, così l'intera immagine deve passare per un codice di soli 32 numeri: una riduzione di 24,5×. Il decoder poi espande 32 → 256 → 784, cercando di ridisegnare la cifra dal solo codice.",
          "Nimm eine handgeschriebene Ziffer 28×28: 784 Pixelwerte. Der Encoder komprimiert 784 → 256 → 32, das ganze Bild muss also durch einen Code aus nur 32 Zahlen — eine Reduktion um 24,5×. Der Decoder erweitert dann 32 → 256 → 784 und versucht, die Ziffer allein aus dem Code neu zu zeichnen.",
        ),
        viz: {
          kind: "network",
          layers: [6, 4, 2, 4, 6],
          layerLabels: [
            L("784 px", "784 px", "784 Px"),
            L("256", "256", "256"),
            L("code: 32", "codice: 32", "Code: 32"),
            L("256", "256", "256"),
            L("784 px", "784 px", "784 Px"),
          ],
          activeLayer: 2,
        },
        stats: [[L("compression", "compressione", "Kompression"), "784 → 32 (24.5×)"]],
      },
      {
        caption: L(
          "Training needs no labels: the target is the input itself. The loss is the mean squared error between original and reconstruction — here 0.003 per pixel, meaning typical pixel values are off by about √0.003 ≈ 0.055 on a 0–1 scale. To achieve that through 32 numbers, the code must capture stroke shape, slant and thickness, not memorize pixels.",
          "L'addestramento non richiede etichette: il target è l'input stesso. La loss è l'errore quadratico medio tra originale e ricostruzione: qui 0,003 per pixel, cioè valori tipicamente sballati di circa √0,003 ≈ 0,055 su scala 0–1. Per riuscirci con 32 numeri, il codice deve catturare forma del tratto, inclinazione e spessore, non memorizzare i pixel.",
          "Das Training braucht keine Labels: Das Ziel ist die Eingabe selbst. Der Loss ist der mittlere quadratische Fehler zwischen Original und Rekonstruktion — hier 0,003 pro Pixel, typische Pixelwerte liegen also um etwa √0,003 ≈ 0,055 daneben (Skala 0–1). Um das mit 32 Zahlen zu schaffen, muss der Code Strichform, Neigung und Dicke erfassen statt Pixel zu memorieren.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "loss = MSE(x, x̂) = (1/784)·Σ (xᵢ − x̂ᵢ)²",
            "loss = 0.003   →   typical |error| ≈ 0.055",
          ],
        },
      },
      {
        caption: L(
          "Now feed something the autoencoder never saw — say a letter 'A' after training only on digits, or an arrhythmic heartbeat after training on healthy ECGs. The 32-number code has no way to express it, so reconstruction error jumps to 0.041, over 13× the normal 0.003. That gap is a ready-made anomaly detector.",
          "Ora dagli qualcosa che l'autoencoder non ha mai visto: una lettera 'A' dopo averlo addestrato solo su cifre, o un battito aritmico dopo ECG sani. Il codice da 32 numeri non ha modo di esprimerlo, così l'errore di ricostruzione salta a 0,041, oltre 13× il normale 0,003. Quel divario è un rilevatore di anomalie già pronto.",
          "Gib ihm nun etwas, das es nie gesehen hat — ein 'A' nach Training nur auf Ziffern, oder einen arrhythmischen Herzschlag nach gesunden EKGs. Der 32-Zahlen-Code kann es nicht ausdrücken, der Rekonstruktionsfehler springt auf 0,041, über 13× die normalen 0,003. Diese Lücke ist ein fertiger Anomaliedetektor.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("normal digit / ECG", "cifra/ECG normale", "normale Ziffer / EKG"), value: 0.07, display: "MSE 0.003", tone: "good" },
            { label: L("alarm threshold", "soglia di allarme", "Alarmschwelle"), value: 0.24, display: "0.010", tone: "warn" },
            { label: L("anomaly (unseen)", "anomalia (mai vista)", "Anomalie (ungesehen)"), value: 1, display: "MSE 0.041", tone: "bad" },
          ],
        },
      },
      {
        caption: L(
          "The bottleneck width is the whole trick. With a code of 784 or more, the network can learn the identity — copy input to output — and the code means nothing. Variants shape the code further: denoising autoencoders reconstruct a clean image from a corrupted one, and VAEs force codes into a smooth probability distribution you can sample new digits from.",
          "La larghezza del collo di bottiglia è tutto il trucco. Con un codice da 784 o più, la rete può imparare l'identità — copiare l'input nell'output — e il codice non significa nulla. Le varianti modellano ulteriormente il codice: i denoising autoencoder ricostruiscono un'immagine pulita da una corrotta, e i VAE forzano i codici in una distribuzione di probabilità regolare da cui campionare nuove cifre.",
          "Die Breite des Flaschenhalses ist der ganze Trick. Mit einem Code von 784 oder mehr kann das Netz die Identität lernen — Eingabe zur Ausgabe kopieren — und der Code bedeutet nichts. Varianten formen den Code weiter: Denoising-Autoencoder rekonstruieren ein sauberes Bild aus einem beschädigten, und VAEs zwingen Codes in eine glatte Wahrscheinlichkeitsverteilung, aus der man neue Ziffern samplen kann.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("Code = 800 (too wide)", "Codice = 800 (troppo largo)", "Code = 800 (zu weit)"),
            lines: [
              L("identity copy, MSE ≈ 0", "copia identità, MSE ≈ 0", "Identitätskopie, MSE ≈ 0"),
              L("code captures nothing", "il codice non cattura nulla", "Code erfasst nichts"),
              L("anomalies reconstruct fine ✗", "le anomalie si ricostruiscono ✗", "Anomalien rekonstruieren gut ✗"),
            ],
            tone: "bad",
          },
          right: {
            title: L("Code = 32 (bottleneck)", "Codice = 32 (collo di bottiglia)", "Code = 32 (Flaschenhals)"),
            lines: [
              L("forced to learn structure", "costretto a imparare la struttura", "gezwungen, Struktur zu lernen"),
              L("normal MSE 0.003, anomaly 0.041", "MSE normale 0,003, anomalia 0,041", "normal MSE 0,003, Anomalie 0,041"),
              L("useful code + anomaly signal ✓", "codice utile + segnale anomalia ✓", "nützlicher Code + Anomaliesignal ✓"),
            ],
            tone: "good",
          },
        },
      },
    ],
  },

  gans: {
    steps: [
      {
        caption: L(
          "A GAN is two networks in a duel. The generator G turns 100 random numbers (noise z) into a fake face; the discriminator D sees real photos and fakes mixed together and outputs a probability 'real'. Neither has labels beyond real/fake — the supervision comes from the opponent.",
          "Una GAN è due reti in duello. Il generatore G trasforma 100 numeri casuali (rumore z) in un volto falso; il discriminatore D vede foto reali e falsi mescolati e produce una probabilità 'reale'. Nessuna delle due ha etichette oltre reale/falso: la supervisione viene dall'avversario.",
          "Ein GAN ist zwei Netze im Duell. Der Generator G macht aus 100 Zufallszahlen (Rauschen z) ein falsches Gesicht; der Diskriminator D sieht echte Fotos und Fälschungen gemischt und gibt eine Wahrscheinlichkeit 'echt' aus. Keines hat Labels über echt/falsch hinaus — die Supervision kommt vom Gegner.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "🎲", label: L("noise z (100 dims)", "rumore z (100 dim.)", "Rauschen z (100 Dim.)") },
            { icon: "🎨", label: L("generator G", "generatore G", "Generator G"), sub: L("makes fakes", "crea falsi", "erzeugt Fälschungen"), tone: "active" },
            { icon: "🖼️", label: L("fake + real photos", "falsi + foto reali", "Fälschungen + echte Fotos") },
            { icon: "🕵️", label: L("discriminator D", "discriminatore D", "Diskriminator D"), sub: L("P(real) = ?", "P(reale) = ?", "P(echt) = ?"), tone: "warn" },
          ],
        },
      },
      {
        caption: L(
          "Early on, G produces blurry blobs and D easily scores them P(real) ≈ 0.05 while real photos get ≈ 0.95 — D's accuracy is 95%. D trains to push those apart; G trains in the opposite direction, to raise D's score on its fakes. Each network's loss is literally the other's failure.",
          "All'inizio G produce macchie sfocate e D le valuta facilmente P(reale) ≈ 0,05, mentre le foto reali ricevono ≈ 0,95: l'accuratezza di D è il 95%. D si addestra a separarle; G si addestra in direzione opposta, per alzare il punteggio di D sui suoi falsi. La loss di ciascuna rete è letteralmente il fallimento dell'altra.",
          "Anfangs erzeugt G unscharfe Kleckse, und D bewertet sie leicht mit P(echt) ≈ 0,05, während echte Fotos ≈ 0,95 bekommen — Ds Genauigkeit liegt bei 95 %. D trainiert, sie zu trennen; G trainiert in die Gegenrichtung, um Ds Wert für seine Fälschungen zu erhöhen. Der Loss jedes Netzes ist buchstäblich das Scheitern des anderen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("D score, real photo", "punteggio D, foto reale", "D-Wert, echtes Foto"), value: 0.95, display: "0.95", tone: "good" },
            { label: L("D score, early fake", "punteggio D, falso iniziale", "D-Wert, frühe Fälschung"), value: 0.05, display: "0.05", tone: "bad" },
            { label: L("D accuracy", "accuratezza D", "D-Genauigkeit"), value: 0.95, display: "95%", tone: "warn" },
          ],
        },
      },
      {
        caption: L(
          "As G improves, D's accuracy falls toward 50% and the two losses chase each other without ever settling — this is a minimax game, not a minimization. In the ideal equilibrium D outputs 0.5 for everything: fakes are statistically indistinguishable from real data, so D is reduced to guessing.",
          "Man mano che G migliora, l'accuratezza di D scende verso il 50% e le due loss si inseguono senza mai stabilizzarsi: è un gioco minimax, non una minimizzazione. Nell'equilibrio ideale D produce 0,5 per tutto: i falsi sono statisticamente indistinguibili dai dati reali, così D è ridotto a indovinare.",
          "Während G besser wird, fällt Ds Genauigkeit Richtung 50 %, und die beiden Losses jagen einander, ohne sich je zu beruhigen — das ist ein Minimax-Spiel, keine Minimierung. Im idealen Gleichgewicht gibt D für alles 0,5 aus: Fälschungen sind statistisch ununterscheidbar von echten Daten, D bleibt nur Raten.",
        ),
        viz: {
          kind: "curve",
          series: [
            {
              label: L("D accuracy", "accuratezza D", "D-Genauigkeit"),
              points: [[0, 0.95], [0.2, 0.88], [0.4, 0.74], [0.6, 0.63], [0.8, 0.56], [1, 0.52]],
              tone: "warn",
            },
            {
              label: L("G loss (illustrative)", "loss G (illustrativa)", "G-Loss (illustrativ)"),
              points: [[0, 0.95], [0.2, 0.7], [0.4, 0.78], [0.6, 0.55], [0.8, 0.62], [1, 0.5]],
              tone: "active",
            },
            {
              label: L("chance = 50%", "caso = 50%", "Zufall = 50 %"),
              points: [[0, 0.5], [1, 0.5]],
              tone: "muted",
              dashed: true,
            },
          ],
          xLabel: L("training progress", "avanzamento training", "Trainingsfortschritt"),
          yLabel: L("value", "valore", "Wert"),
        },
      },
      {
        caption: L(
          "The game can break: in mode collapse, G finds a few faces that reliably fool D and produces only those — say 90% of outputs are near-identical frontal faces with the same pose, ignoring the diversity of real photos. D's score looks fine while the generator has quietly given up on variety.",
          "Il gioco può rompersi: nel mode collapse, G trova pochi volti che ingannano D in modo affidabile e produce solo quelli: ad esempio il 90% degli output sono volti frontali quasi identici con la stessa posa, ignorando la diversità delle foto reali. Il punteggio di D sembra a posto mentre il generatore ha rinunciato in silenzio alla varietà.",
          "Das Spiel kann brechen: Beim Mode Collapse findet G wenige Gesichter, die D zuverlässig täuschen, und erzeugt nur diese — etwa 90 % der Ausgaben sind fast identische Frontalgesichter in derselben Pose, die Vielfalt echter Fotos wird ignoriert. Ds Wert sieht gut aus, während der Generator still die Vielfalt aufgegeben hat.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("real: frontal", "reali: frontale", "echt: frontal"), value: 0.3, display: "30%" },
            { label: L("real: profile", "reali: profilo", "echt: Profil"), value: 0.25, display: "25%" },
            { label: L("real: smiling", "reali: sorridente", "echt: lächelnd"), value: 0.25, display: "25%" },
            { label: L("real: other", "reali: altro", "echt: sonstige"), value: 0.2, display: "20%" },
            { label: L("G output: one pose", "output G: una posa", "G-Ausgabe: eine Pose"), value: 0.9, display: "90%", tone: "bad" },
          ],
        },
      },
      {
        caption: L(
          "When it works, a GAN generates a sharp sample in a single forward pass — no iterative denoising like diffusion models. The price is unstable training: if D becomes too strong too early, its gradients to G vanish (scores stuck near 0), and G learns nothing. Balancing the two players is the art.",
          "Quando funziona, una GAN genera un campione nitido in un singolo passaggio in avanti, senza denoising iterativo come i modelli di diffusione. Il prezzo è un addestramento instabile: se D diventa troppo forte troppo presto, i suoi gradienti verso G svaniscono (punteggi bloccati vicino a 0) e G non impara nulla. Bilanciare i due giocatori è l'arte.",
          "Wenn es funktioniert, erzeugt ein GAN eine scharfe Probe in einem einzigen Forward Pass — ohne iteratives Denoising wie Diffusionsmodelle. Der Preis ist instabiles Training: Wird D zu früh zu stark, verschwinden seine Gradienten zu G (Werte nahe 0 festgefahren), und G lernt nichts. Die beiden Spieler auszubalancieren ist die Kunst.",
        ),
        viz: {
          kind: "cycle",
          items: [
            { icon: "🎨", label: L("G improves fakes", "G migliora i falsi", "G verbessert Fälschungen") },
            { icon: "🕵️", label: L("D gets fooled", "D viene ingannato", "D wird getäuscht") },
            { icon: "📈", label: L("D retrains, sharper", "D si riaddestra, più acuto", "D trainiert nach, schärfer") },
            { icon: "🎯", label: L("G must improve again", "G deve migliorare ancora", "G muss erneut besser werden") },
          ],
          active: 0,
        },
      },
    ],
  },

  "mixture-of-experts": {
    steps: [
      {
        caption: L(
          "A mixture-of-experts layer replaces one big feed-forward network with, say, 8 expert subnetworks plus a small router. For each token the router computes a score per expert — here the token 'photosynthesis' scores expert 3 highest at 0.46, then expert 7 at 0.31, the rest far behind.",
          "Uno strato mixture-of-experts sostituisce un'unica grande rete feed-forward con, ad esempio, 8 sottoreti esperte più un piccolo router. Per ogni token il router calcola un punteggio per esperto: qui il token 'fotosintesi' dà il punteggio più alto all'esperto 3 con 0,46, poi all'esperto 7 con 0,31, gli altri molto dietro.",
          "Eine Mixture-of-Experts-Schicht ersetzt ein großes Feed-Forward-Netz durch etwa 8 Experten-Teilnetze plus einen kleinen Router. Für jedes Token berechnet der Router einen Wert pro Experte — hier erhält das Token 'Photosynthese' bei Experte 3 den höchsten Wert 0,46, dann Experte 7 mit 0,31, der Rest weit dahinter.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("expert 1", "esperto 1", "Experte 1"), value: 0.04, display: "0.04", tone: "muted" },
            { label: L("expert 2", "esperto 2", "Experte 2"), value: 0.02, display: "0.02", tone: "muted" },
            { label: L("expert 3", "esperto 3", "Experte 3"), value: 0.46, display: "0.46", tone: "active" },
            { label: L("expert 4", "esperto 4", "Experte 4"), value: 0.05, display: "0.05", tone: "muted" },
            { label: L("expert 5", "esperto 5", "Experte 5"), value: 0.03, display: "0.03", tone: "muted" },
            { label: L("expert 6", "esperto 6", "Experte 6"), value: 0.06, display: "0.06", tone: "muted" },
            { label: L("expert 7", "esperto 7", "Experte 7"), value: 0.31, display: "0.31", tone: "good" },
            { label: L("expert 8", "esperto 8", "Experte 8"), value: 0.03, display: "0.03", tone: "muted" },
          ],
        },
        stats: [[L("token", "token", "Token"), "“photosynthesis”"]],
      },
      {
        caption: L(
          "With top-2 routing, only experts 3 and 7 process this token; the other six do zero work for it. Their outputs are combined with renormalized weights 0.46/(0.46+0.31) ≈ 0.60 and 0.31/0.77 ≈ 0.40. The next token, 'poem', may go to entirely different experts.",
          "Con il routing top-2, solo gli esperti 3 e 7 elaborano questo token; gli altri sei fanno zero lavoro per esso. I loro output sono combinati con pesi rinormalizzati 0,46/(0,46+0,31) ≈ 0,60 e 0,31/0,77 ≈ 0,40. Il token successivo, 'poesia', può andare a esperti completamente diversi.",
          "Mit Top-2-Routing verarbeiten nur die Experten 3 und 7 dieses Token; die anderen sechs leisten dafür null Arbeit. Ihre Ausgaben werden mit renormierten Gewichten 0,46/(0,46+0,31) ≈ 0,60 und 0,31/0,77 ≈ 0,40 kombiniert. Das nächste Token, 'Gedicht', kann an ganz andere Experten gehen.",
        ),
        viz: {
          kind: "flow",
          items: [
            { label: L("token", "token", "Token"), sub: L("“photosynthesis”", "“fotosintesi”", "“Photosynthese”") },
            { icon: "🧭", label: L("router top-2", "router top-2", "Router Top-2"), tone: "active" },
            { label: L("expert 3 ×0.60", "esperto 3 ×0,60", "Experte 3 ×0,60"), tone: "good" },
            { label: L("expert 7 ×0.40", "esperto 7 ×0,40", "Experte 7 ×0,40"), tone: "good" },
            { label: L("weighted sum", "somma pesata", "gewichtete Summe") },
          ],
        },
      },
      {
        caption: L(
          "This sparsity decouples size from cost. A real design of this shape has about 47 billion total parameters but activates only about 13 billion per token — the compute of a 13B dense model with much of the capacity of a 47B one. The catch: all 47B must still fit in memory.",
          "Questa sparsità disaccoppia dimensione e costo. Un progetto reale di questa forma ha circa 47 miliardi di parametri totali ma ne attiva solo circa 13 miliardi per token: il calcolo di un modello denso da 13B con gran parte della capacità di uno da 47B. L'inghippo: tutti i 47B devono comunque stare in memoria.",
          "Diese Sparsity entkoppelt Größe und Kosten. Ein reales Design dieser Form hat etwa 47 Milliarden Parameter insgesamt, aktiviert aber nur etwa 13 Milliarden pro Token — die Rechenkosten eines dichten 13B-Modells mit viel Kapazität eines 47B-Modells. Der Haken: Alle 47B müssen trotzdem in den Speicher passen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("total parameters", "parametri totali", "Parameter gesamt"), value: 1, display: "47B", tone: "warn" },
            { label: L("active per token", "attivi per token", "aktiv pro Token"), value: 0.28, display: "13B", tone: "good" },
            { label: L("dense model, same compute", "modello denso, stesso calcolo", "dichtes Modell, gleiche Kosten"), value: 0.28, display: "13B total" },
          ],
        },
        stats: [[L("active fraction", "frazione attiva", "aktiver Anteil"), "13/47 ≈ 28%"]],
      },
      {
        caption: L(
          "Left alone, the router tends to send everything to a few favourite experts, which then get all the training while others starve — routing collapse. A load-balancing loss penalizes uneven assignment, pushing each of the 8 experts toward handling roughly 1/8 = 12.5% of tokens. Specialization still emerges, but it rarely matches neat human topics.",
          "Lasciato a sé, il router tende a mandare tutto a pochi esperti favoriti, che ricevono tutto l'addestramento mentre gli altri restano a digiuno: collasso del routing. Una load-balancing loss penalizza l'assegnazione squilibrata, spingendo ciascuno degli 8 esperti verso circa 1/8 = 12,5% dei token. La specializzazione emerge comunque, ma raramente corrisponde a temi umani puliti.",
          "Sich selbst überlassen schickt der Router gern alles an wenige Lieblingsexperten, die dann alles Training bekommen, während andere hungern — Routing-Kollaps. Ein Load-Balancing-Loss bestraft ungleiche Zuweisung und drängt jeden der 8 Experten Richtung etwa 1/8 = 12,5 % der Tokens. Spezialisierung entsteht trotzdem, entspricht aber selten sauberen menschlichen Themen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("expert 3, no balancing", "esperto 3, senza bilanciamento", "Experte 3, ohne Balancing"), value: 0.55, display: "55% of tokens", tone: "bad" },
            { label: L("expert 7, no balancing", "esperto 7, senza bilanciamento", "Experte 7, ohne Balancing"), value: 0.3, display: "30%", tone: "warn" },
            { label: L("other 6 combined", "altri 6 insieme", "andere 6 zusammen"), value: 0.15, display: "15%", tone: "muted" },
            { label: L("target with balancing", "obiettivo con bilanciamento", "Ziel mit Balancing"), value: 0.125, display: "12.5% each", tone: "good" },
          ],
        },
      },
    ],
  },
};
