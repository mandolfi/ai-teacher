import { L, type SceneMap } from "./types";

export const SCENES: SceneMap = {
  "supervised-learning": {
    steps: [
      {
        caption: L(
          "Supervised learning starts from input–label pairs: 50,000 emails already marked spam or not. Plot two features — «free» count against «meeting» count — and the two classes form clouds; the model's job is to draw a boundary between them.",
          "L'apprendimento supervisionato parte da coppie input–etichetta: 50.000 email già marcate come spam o no. Traccia due feature — conteggio di «gratis» contro conteggio di «riunione» — e le due classi formano nuvole: il compito del modello è disegnare un confine tra loro.",
          "Überwachtes Lernen startet von Eingabe–Label-Paaren: 50.000 E-Mails, bereits als Spam oder nicht markiert. Trage zwei Features auf — Häufigkeit von «kostenlos» gegen Häufigkeit von «Meeting» — und die beiden Klassen bilden Wolken; die Aufgabe des Modells ist, eine Grenze zwischen ihnen zu ziehen.",
        ),
        viz: { kind: "scatter",
          xLabel: L("«free» count →", "conteggio «gratis» →", "Häufigkeit «kostenlos» →"),
          yLabel: L("«meeting» count", "conteggio «riunione»", "Häufigkeit «Meeting»"),
          points: [
            { x: 0.78, y: 0.12, group: 1, label: "spam" }, { x: 0.88, y: 0.2, group: 1 },
            { x: 0.68, y: 0.08, group: 1 }, { x: 0.82, y: 0.3, group: 1 },
            { x: 0.12, y: 0.82, group: 0, label: "inbox" }, { x: 0.2, y: 0.68, group: 0 },
            { x: 0.08, y: 0.6, group: 0 }, { x: 0.28, y: 0.88, group: 0 },
            { x: 0.45, y: 0.45, group: 1, label: "?" },
          ],
        },
      },
      {
        caption: L(
          "Training minimises a loss measuring disagreement with the labels: cross-entropy for classification, squared error for regression. Each step nudges the boundary so fewer labelled points fall on the wrong side, or fall there less confidently.",
          "Il training minimizza una loss che misura il disaccordo con le etichette: cross-entropy per la classificazione, errore quadratico per la regressione. Ogni passo sposta il confine in modo che meno punti etichettati cadano dal lato sbagliato, o ci cadano con meno sicurezza.",
          "Das Training minimiert einen Loss, der die Abweichung von den Labels misst: Cross-Entropy für Klassifikation, quadratischer Fehler für Regression. Jeder Schritt verschiebt die Grenze so, dass weniger beschriftete Punkte auf der falschen Seite landen — oder dort weniger selbstsicher.",
        ),
        viz: { kind: "scatter",
          xLabel: L("«free» count →", "conteggio «gratis» →", "Häufigkeit «kostenlos» →"),
          yLabel: L("«meeting» count", "conteggio «riunione»", "Häufigkeit «Meeting»"),
          line: [0.15, 0.1, 0.85, 0.9],
          points: [
            { x: 0.78, y: 0.12, group: 1 }, { x: 0.88, y: 0.2, group: 1 },
            { x: 0.68, y: 0.08, group: 1 }, { x: 0.82, y: 0.3, group: 1 },
            { x: 0.12, y: 0.82, group: 0 }, { x: 0.2, y: 0.68, group: 0 },
            { x: 0.08, y: 0.6, group: 0 }, { x: 0.28, y: 0.88, group: 0 },
            { x: 0.45, y: 0.45, group: 1, label: "spam 0.62", big: true },
          ],
        },
        stats: [[L("Training loss", "Loss di training", "Trainings-Loss"), "0.69 → 0.07"]],
      },
      {
        caption: L(
          "The same recipe covers regression: house features in, sale price out, loss = (predicted − actual)². Predicting €400k for a €385k house costs (15k)²; the model adjusts until average squared error stops falling.",
          "La stessa ricetta copre la regressione: caratteristiche della casa in input, prezzo di vendita in output, loss = (predetto − reale)². Predire 400k€ per una casa da 385k€ costa (15k)²; il modello si regola finché l'errore quadratico medio smette di scendere.",
          "Dasselbe Rezept deckt Regression ab: Hausmerkmale hinein, Verkaufspreis heraus, Loss = (vorhergesagt − tatsächlich)². 400 k€ für ein 385-k€-Haus vorherzusagen kostet (15 k)²; das Modell passt sich an, bis der mittlere quadratische Fehler aufhört zu fallen.",
        ),
        viz: { kind: "formula", lines: [
          "classification:  loss = −log p(correct class)",
          "regression:      loss = (ŷ − y)²",
          "house: ŷ = €400k, y = €385k → (15)² = 225 (k€²)",
          "after training: RMSE ≈ €31k on fresh houses",
        ]},
      },
      {
        caption: L(
          "Evaluate on a held-out test set with metrics matched to error costs: losing your boss's email to the spam folder is far worse than letting one spam through. So we report spam recall 98% and false-positive rate 0.1%, not just overall accuracy.",
          "Valuta su un test set messo da parte con metriche adeguate al costo degli errori: perdere l'email del capo nella cartella spam è molto peggio che far passare uno spam. Quindi riportiamo recall sullo spam 98% e tasso di falsi positivi 0,1%, non solo l'accuratezza complessiva.",
          "Evaluiere auf einem zurückgehaltenen Testset mit Metriken, die zu den Fehlerkosten passen: Die Mail des Chefs im Spam-Ordner zu verlieren ist weit schlimmer, als einen Spam durchzulassen. Also berichten wir Spam-Recall 98 % und Falsch-Positiv-Rate 0,1 %, nicht nur Gesamtgenauigkeit.",
        ),
        viz: { kind: "matrix",
          rowLabels: [L("Actual spam", "Spam vero", "Echter Spam"), L("Actual inbox", "Posta vera", "Echte Post")],
          colLabels: [L("→ spam", "→ spam", "→ Spam"), L("→ inbox", "→ in arrivo", "→ Posteingang")],
          cells: [[2940, 60], [7, 6993]],
          highlight: [[1, 0]],
        },
        stats: [[L("Test emails", "Email di test", "Test-Mails"), "10,000"],
                [L("False positives", "Falsi positivi", "Falsch-Positive"), "7 / 7,000 = 0.1%"]],
      },
      {
        caption: L(
          "«Supervised» does not mean a human watches training — optimisation is fully automatic; the supervision is the labelled signal itself. The bottleneck is those labels: accurate annotation is slow and expensive, which motivates every other paradigm in this chapter.",
          "«Supervisionato» non significa che un umano osservi il training: l'ottimizzazione è completamente automatica, la supervisione è il segnale etichettato stesso. Il collo di bottiglia sono quelle etichette: un'annotazione accurata è lenta e costosa, il che motiva ogni altro paradigma di questo capitolo.",
          "«Überwacht» heißt nicht, dass ein Mensch dem Training zusieht — die Optimierung ist vollautomatisch; die Überwachung ist das beschriftete Signal selbst. Der Engpass sind diese Labels: Genaue Annotation ist langsam und teuer, was jedes andere Paradigma dieses Kapitels motiviert.",
        ),
        viz: { kind: "compare",
          left: { title: L("🏷️ Classification", "🏷️ Classificazione", "🏷️ Klassifikation"), tone: "active", lines: [
            L("Discrete classes: spam / inbox", "Classi discrete: spam / in arrivo", "Diskrete Klassen: Spam / Posteingang"),
            L("Loss: cross-entropy", "Loss: cross-entropy", "Loss: Cross-Entropy"),
          ]},
          right: { title: L("📈 Regression", "📈 Regressione", "📈 Regression"), tone: "active", lines: [
            L("Continuous value: €385,000", "Valore continuo: 385.000€", "Kontinuierlicher Wert: 385.000 €"),
            L("Loss: squared error", "Loss: errore quadratico", "Loss: quadratischer Fehler"),
          ]},
        },
      },
    ],
  },
  "unsupervised-learning": {
    steps: [
      {
        caption: L(
          "Now remove all labels: 10,000 customers described only by behaviour — visits per month and average basket. Nobody tells the algorithm what groups exist; it must find structure in the cloud of points by similarity alone.",
          "Ora rimuovi tutte le etichette: 10.000 clienti descritti solo dal comportamento — visite al mese e carrello medio. Nessuno dice all'algoritmo quali gruppi esistono: deve trovare struttura nella nuvola di punti basandosi solo sulla similarità.",
          "Entferne jetzt alle Labels: 10.000 Kunden, nur durch Verhalten beschrieben — Besuche pro Monat und durchschnittlicher Warenkorb. Niemand sagt dem Algorithmus, welche Gruppen existieren; er muss allein über Ähnlichkeit Struktur in der Punktwolke finden.",
        ),
        viz: { kind: "scatter",
          xLabel: L("Visits / month →", "Visite / mese →", "Besuche / Monat →"),
          yLabel: L("Avg basket €", "Carrello medio €", "Ø Warenkorb €"),
          points: [
            { x: 0.15, y: 0.2, group: 3 }, { x: 0.22, y: 0.28, group: 3 }, { x: 0.1, y: 0.32, group: 3 },
            { x: 0.8, y: 0.25, group: 3 }, { x: 0.88, y: 0.18, group: 3 }, { x: 0.74, y: 0.32, group: 3 },
            { x: 0.3, y: 0.82, group: 3 }, { x: 0.22, y: 0.9, group: 3 }, { x: 0.4, y: 0.75, group: 3 },
            { x: 0.55, y: 0.55, group: 3 },
          ],
        },
      },
      {
        caption: L(
          "K-means with k=3 places three centroids, assigns each customer to the nearest, then moves each centroid to the mean of its members — and repeats. After a few iterations the segments stabilise: rare small buyers, frequent bulk buyers, rare premium gift shoppers.",
          "K-means con k=3 piazza tre centroidi, assegna ogni cliente al più vicino, poi sposta ogni centroide sulla media dei suoi membri — e ripete. Dopo poche iterazioni i segmenti si stabilizzano: acquirenti rari e piccoli, acquirenti frequenti all'ingrosso, compratori rari di regali premium.",
          "K-Means mit k=3 platziert drei Zentroide, ordnet jeden Kunden dem nächsten zu und verschiebt dann jedes Zentroid auf den Mittelwert seiner Mitglieder — und wiederholt. Nach wenigen Iterationen stabilisieren sich die Segmente: seltene Kleinkäufer, häufige Großeinkäufer, seltene Premium-Geschenkkäufer.",
        ),
        viz: { kind: "scatter",
          xLabel: L("Visits / month →", "Visite / mese →", "Besuche / Monat →"),
          yLabel: L("Avg basket €", "Carrello medio €", "Ø Warenkorb €"),
          centers: [{ x: 0.16, y: 0.27, group: 0 }, { x: 0.81, y: 0.25, group: 1 }, { x: 0.31, y: 0.82, group: 2 }],
          points: [
            { x: 0.15, y: 0.2, group: 0 }, { x: 0.22, y: 0.28, group: 0 }, { x: 0.1, y: 0.32, group: 0 },
            { x: 0.8, y: 0.25, group: 1 }, { x: 0.88, y: 0.18, group: 1 }, { x: 0.74, y: 0.32, group: 1 },
            { x: 0.3, y: 0.82, group: 2 }, { x: 0.22, y: 0.9, group: 2 }, { x: 0.4, y: 0.75, group: 2 },
            { x: 0.55, y: 0.55, group: 1, label: "borderline" },
          ],
        },
        stats: [[L("Segments found", "Segmenti trovati", "Gefundene Segmente"), "3 (k chosen by us)"]],
      },
      {
        caption: L(
          "Clustering is one family; dimensionality reduction is another. Compress 784 pixel values per digit image down to 2 principal components and the digits still form recognisable clouds — most of the geometry was redundant.",
          "Il clustering è una famiglia; la riduzione della dimensionalità è un'altra. Comprimi 784 valori di pixel per immagine di cifra a 2 componenti principali e le cifre formano ancora nuvole riconoscibili: gran parte della geometria era ridondante.",
          "Clustering ist eine Familie; Dimensionsreduktion eine andere. Komprimiere 784 Pixelwerte pro Ziffernbild auf 2 Hauptkomponenten, und die Ziffern bilden immer noch erkennbare Wolken — der Großteil der Geometrie war redundant.",
        ),
        viz: { kind: "flow", items: [
          { icon: "🔢", label: L("Digit image", "Immagine cifra", "Ziffernbild"), sub: L("28×28 = 784", "28×28 = 784", "28×28 = 784"), tone: "active" },
          { icon: "🗜️", label: L("PCA", "PCA", "PCA"), sub: L("keep top variance", "tieni la varianza principale", "größte Varianz behalten") },
          { icon: "📍", label: L("2 numbers", "2 numeri", "2 Zahlen"), sub: L("(1.8, −0.6)", "(1,8, −0,6)", "(1,8, −0,6)"), tone: "good" },
        ]},
        stats: [[L("Variance kept", "Varianza conservata", "Behaltene Varianz"), "≈55% in 2 of 784 dims"]],
      },
      {
        caption: L(
          "But clusters are not necessarily real categories: rerun with k=5 and two segments split arbitrarily; change the distance metric and different groups appear. There is no label defining the «correct» answer, so interpretation is the analyst's responsibility.",
          "Ma i cluster non sono necessariamente categorie reali: riesegui con k=5 e due segmenti si dividono arbitrariamente; cambia la metrica di distanza e appaiono gruppi diversi. Non c'è un'etichetta che definisca la risposta «corretta», quindi l'interpretazione è responsabilità dell'analista.",
          "Aber Cluster sind nicht notwendigerweise reale Kategorien: Mit k=5 erneut ausgeführt, spalten sich zwei Segmente willkürlich; ändere die Distanzmetrik, und andere Gruppen erscheinen. Kein Label definiert die «korrekte» Antwort, also liegt die Interpretation beim Analysten.",
        ),
        viz: { kind: "compare",
          left: { title: L("k = 3 segments", "k = 3 segmenti", "k = 3 Segmente"), tone: "active", lines: [
            L("Rare small · frequent bulk · premium", "Rari piccoli · frequenti ingrosso · premium", "Selten klein · häufig groß · Premium"),
            L("Clean story for marketing", "Storia pulita per il marketing", "Saubere Geschichte fürs Marketing"),
          ]},
          right: { title: L("k = 5 segments", "k = 5 segmenti", "k = 5 Segmente"), tone: "warn", lines: [
            L("Bulk buyers split by 0.3 visits/month", "Ingrosso divisi per 0,3 visite/mese", "Großeinkäufer um 0,3 Besuche/Monat gespalten"),
            L("Equally «valid», less meaningful", "Egualmente «valido», meno significativo", "Gleich «gültig», weniger bedeutsam"),
          ]},
        },
      },
      {
        caption: L(
          "So evaluation is indirect: do the segments prove useful downstream? If premium gift shoppers respond to a December campaign at 3× the base rate, the structure was real enough to act on. Usefulness, stability and interpretability replace accuracy.",
          "La valutazione è quindi indiretta: i segmenti si rivelano utili a valle? Se i compratori di regali premium rispondono a una campagna di dicembre a 3 volte il tasso base, la struttura era abbastanza reale da agire. Utilità, stabilità e interpretabilità sostituiscono l'accuratezza.",
          "Die Evaluation ist also indirekt: Erweisen sich die Segmente stromabwärts als nützlich? Reagieren Premium-Geschenkkäufer auf eine Dezember-Kampagne mit dem 3-Fachen der Basisrate, war die Struktur real genug zum Handeln. Nützlichkeit, Stabilität und Interpretierbarkeit ersetzen Genauigkeit.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Premium segment response", "Risposta segmento premium", "Reaktion Premium-Segment"), value: 0.18, display: "18%", tone: "good" },
          { label: L("Bulk segment response", "Risposta segmento ingrosso", "Reaktion Groß-Segment"), value: 0.09, display: "9%" },
          { label: L("Base rate (no segments)", "Tasso base (senza segmenti)", "Basisrate (ohne Segmente)"), value: 0.06, display: "6%", tone: "muted" },
        ]},
      },
    ],
  },
  "semi-supervised-learning": {
    steps: [
      {
        caption: L(
          "The setting: labelling medical scans needs scarce specialist time, so we have 500 labelled scans — but 50,000 unlabelled ones sitting in the archive. Semi-supervised learning exploits the structure of that unlabelled mass to go beyond what 500 labels alone allow.",
          "Lo scenario: etichettare scansioni mediche richiede tempo specialistico scarso, quindi abbiamo 500 scansioni etichettate — ma 50.000 non etichettate in archivio. L'apprendimento semi-supervisionato sfrutta la struttura di quella massa non etichettata per andare oltre ciò che 500 etichette da sole consentono.",
          "Die Lage: Medizinische Scans zu beschriften braucht knappe Spezialistenzeit, also haben wir 500 beschriftete Scans — aber 50.000 unbeschriftete im Archiv. Halbüberwachtes Lernen nutzt die Struktur dieser unbeschrifteten Masse, um über das hinauszugehen, was 500 Labels allein erlauben.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("🏷️ Labelled scans", "🏷️ Scansioni etichettate", "🏷️ Beschriftete Scans"), value: 0.01, display: "500", tone: "active" },
          { label: L("❓ Unlabelled scans", "❓ Scansioni non etichettate", "❓ Unbeschriftete Scans"), value: 1, display: "50,000", tone: "muted" },
        ]},
        stats: [[L("Accuracy, 500 labels only", "Accuratezza, solo 500 etichette", "Genauigkeit, nur 500 Labels"), "84%"]],
      },
      {
        caption: L(
          "The key assumption is smoothness: scans that lie close together in feature space, or in the same dense cluster, probably share a diagnosis. The few labelled points act as anchors that name the clusters the unlabelled data already forms.",
          "L'assunzione chiave è la regolarità (smoothness): scansioni vicine nello spazio delle feature, o nello stesso cluster denso, probabilmente condividono la diagnosi. I pochi punti etichettati fanno da ancore che danno un nome ai cluster che i dati non etichettati già formano.",
          "Die Schlüsselannahme ist Glattheit (Smoothness): Scans, die im Feature-Raum nahe beieinander oder im selben dichten Cluster liegen, teilen wahrscheinlich eine Diagnose. Die wenigen beschrifteten Punkte wirken als Anker, die den Clustern, die die unbeschrifteten Daten bereits bilden, Namen geben.",
        ),
        viz: { kind: "scatter",
          xLabel: L("Feature 1 →", "Feature 1 →", "Feature 1 →"),
          yLabel: L("Feature 2", "Feature 2", "Feature 2"),
          points: [
            { x: 0.18, y: 0.75, group: 3 }, { x: 0.25, y: 0.82, group: 3 }, { x: 0.12, y: 0.68, group: 3 },
            { x: 0.2, y: 0.8, group: 0, label: "healthy ✓", big: true },
            { x: 0.78, y: 0.25, group: 3 }, { x: 0.85, y: 0.32, group: 3 }, { x: 0.72, y: 0.18, group: 3 },
            { x: 0.8, y: 0.28, group: 1, label: "tumour ✓", big: true },
            { x: 0.5, y: 0.5, group: 3, label: "?" },
          ],
        },
      },
      {
        caption: L(
          "Self-training makes this concrete: train on the 500 labelled scans, predict on the 50,000, and keep only predictions the model is confident about — say P > 0.95 — as pseudo-labels. Retrain on labelled plus pseudo-labelled data, and repeat.",
          "Il self-training lo rende concreto: addestra sulle 500 scansioni etichettate, predici sulle 50.000 e tieni solo le predizioni di cui il modello è sicuro — diciamo P > 0,95 — come pseudo-etichette. Riaddestra su dati etichettati più pseudo-etichettati, e ripeti.",
          "Self-Training macht das konkret: Auf den 500 beschrifteten Scans trainieren, auf den 50.000 vorhersagen und nur Vorhersagen behalten, bei denen das Modell sicher ist — etwa P > 0,95 — als Pseudo-Labels. Auf beschrifteten plus pseudo-beschrifteten Daten nachtrainieren und wiederholen.",
        ),
        viz: { kind: "flow", loop: true, items: [
          { icon: "🏷️", label: L("500 labelled", "500 etichettate", "500 beschriftet"), tone: "active" },
          { icon: "🤖", label: L("Train model", "Addestra modello", "Modell trainieren") },
          { icon: "🎯", label: L("Pseudo-label P>0.95", "Pseudo-etichetta P>0,95", "Pseudo-Label P>0,95"), sub: L("+18,000", "+18.000", "+18.000") },
          { icon: "🔁", label: L("Retrain", "Riaddestra", "Nachtrainieren"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "Round by round the boundary sharpens through the dense regions and accuracy climbs: 84% with labels only, 89% after round one, 91.5% after round three — close to the 93% that labelling all 50,500 scans would have given, at 1% of the annotation cost.",
          "Round dopo round il confine si affina attraverso le regioni dense e l'accuratezza sale: 84% con sole etichette, 89% dopo il primo round, 91,5% dopo il terzo — vicino al 93% che etichettare tutte le 50.500 scansioni avrebbe dato, all'1% del costo di annotazione.",
          "Runde für Runde schärft sich die Grenze durch die dichten Regionen und die Genauigkeit steigt: 84 % nur mit Labels, 89 % nach Runde eins, 91,5 % nach Runde drei — nahe den 93 %, die das Beschriften aller 50.500 Scans gebracht hätte, bei 1 % der Annotationskosten.",
        ),
        viz: { kind: "curve",
          xLabel: L("Self-training rounds", "Round di self-training", "Self-Training-Runden"),
          yLabel: L("Test accuracy", "Accuratezza test", "Testgenauigkeit"),
          series: [
            { label: L("Semi-supervised", "Semi-supervisionato", "Halbüberwacht"), tone: "good",
              points: [[0, 0.3], [0.33, 0.58], [0.66, 0.72], [1, 0.8]] },
            { label: L("All labelled (ceiling)", "Tutto etichettato (tetto)", "Alles beschriftet (Decke)"), tone: "muted", dashed: true,
              points: [[0, 0.88], [1, 0.88]] },
          ],
        },
        stats: [[L("Accuracy", "Accuratezza", "Genauigkeit"), "84% → 91.5% (ceiling 93%)"]],
      },
      {
        caption: L(
          "The danger is confirmation bias: if the initial model systematically confuses a rare tumour subtype, its confident pseudo-labels teach the next round the same mistake, louder. Keeping the true labelled set as an anchor — and a high confidence threshold — limits the drift.",
          "Il pericolo è il bias di conferma: se il modello iniziale confonde sistematicamente un raro sottotipo di tumore, le sue pseudo-etichette sicure insegnano al round successivo lo stesso errore, più forte. Mantenere il vero insieme etichettato come ancora — e una soglia di sicurezza alta — limita la deriva.",
          "Die Gefahr ist Bestätigungsbias: Verwechselt das Anfangsmodell systematisch einen seltenen Tumor-Subtyp, lehren seine sicheren Pseudo-Labels die nächste Runde denselben Fehler, nur lauter. Die echte beschriftete Menge als Anker zu behalten — und eine hohe Sicherheitsschwelle — begrenzt die Drift.",
        ),
        viz: { kind: "gauge", label: L("Pseudo-label confidence threshold", "Soglia di sicurezza pseudo-etichette", "Sicherheitsschwelle für Pseudo-Labels"), value: 0.95, display: "keep only P > 0.95", threshold: 0.95, tone: "warn" },
        note: L("If smoothness fails — neighbours truly differ — unlabelled data can hurt instead of help.", "Se la regolarità fallisce — i vicini differiscono davvero — i dati non etichettati possono danneggiare invece di aiutare.", "Schlägt Glattheit fehl — Nachbarn unterscheiden sich echt —, können unbeschriftete Daten schaden statt helfen."),
      },
    ],
  },
  "self-supervised-learning": {
    steps: [
      {
        caption: L(
          "Self-supervised learning manufactures labels from the data itself. Hide one word — «The cat sat on the [MASK]» — and the original sentence provides the answer for free. Billions of such masked examples can be generated from raw text with zero human annotation.",
          "L'apprendimento self-supervised fabbrica etichette dai dati stessi. Nascondi una parola — «Il gatto sedeva sul [MASK]» — e la frase originale fornisce la risposta gratis. Miliardi di esempi mascherati così si generano da testo grezzo con zero annotazione umana.",
          "Selbstüberwachtes Lernen erzeugt Labels aus den Daten selbst. Verstecke ein Wort — «Die Katze saß auf der [MASK]» — und der Originalsatz liefert die Antwort gratis. Milliarden solcher maskierter Beispiele lassen sich aus Rohtext erzeugen, ganz ohne menschliche Annotation.",
        ),
        viz: { kind: "sequence", items: [
          { label: L("The", "Il", "Die") },
          { label: L("cat", "gatto", "Katze") },
          { label: L("sat", "sedeva", "saß") },
          { label: L("on", "sul", "auf") },
          { label: L("[MASK]", "[MASK]", "[MASK]"), tone: "active" },
          { label: L(".", ".", "."), tone: "muted" },
        ]},
        stats: [[L("Human labels needed", "Etichette umane necessarie", "Menschliche Labels nötig"), "0"]],
      },
      {
        caption: L(
          "The model outputs a probability for every vocabulary word: «mat» 0.42, «roof» 0.18, «chair» 0.11, «banana» 0.0001. To score well it must use grammar, meaning and world knowledge from context — the pretext task forces real structure to be learned.",
          "Il modello produce una probabilità per ogni parola del vocabolario: «tappeto» 0,42, «tetto» 0,18, «sedia» 0,11, «banana» 0,0001. Per andare bene deve usare grammatica, significato e conoscenza del mondo dal contesto: il compito pretesto costringe a imparare struttura vera.",
          "Das Modell gibt für jedes Wort des Vokabulars eine Wahrscheinlichkeit aus: «Matte» 0,42, «Dach» 0,18, «Stuhl» 0,11, «Banane» 0,0001. Um gut abzuschneiden, muss es Grammatik, Bedeutung und Weltwissen aus dem Kontext nutzen — die Vorwand-Aufgabe zwingt dazu, echte Struktur zu lernen.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("«mat» ✓ true word", "«tappeto» ✓ parola vera", "«Matte» ✓ wahres Wort"), value: 0.42, display: "0.42", tone: "good" },
          { label: L("«roof»", "«tetto»", "«Dach»"), value: 0.18, display: "0.18" },
          { label: L("«chair»", "«sedia»", "«Stuhl»"), value: 0.11, display: "0.11" },
          { label: L("«banana»", "«banana»", "«Banane»"), value: 0.001, display: "0.0001", tone: "muted" },
        ]},
        stats: [[L("Loss = −log p(true)", "Loss = −log p(vera)", "Loss = −log p(wahr)"), "−log 0.42 = 0.87"]],
      },
      {
        caption: L(
          "The same trick works for images: mask 75% of the patches of a photo and train the model to reconstruct them. Filling in a hidden ear or wheel requires learning object shape, not just pixel statistics.",
          "Lo stesso trucco funziona per le immagini: maschera il 75% delle patch di una foto e addestra il modello a ricostruirle. Completare un orecchio o una ruota nascosti richiede di imparare la forma degli oggetti, non solo statistiche sui pixel.",
          "Derselbe Trick funktioniert für Bilder: Maskiere 75 % der Patches eines Fotos und trainiere das Modell, sie zu rekonstruieren. Ein verstecktes Ohr oder Rad zu ergänzen erfordert, Objektform zu lernen, nicht nur Pixelstatistik.",
        ),
        viz: { kind: "grid",
          rows: ["🐱⬛⬛🌳", "⬛⬛👂⬛", "⬛🟫🟫⬛", "🌿⬛⬛🌿"],
          legend: [{ swatch: "⬛", label: L("masked patch (75%)", "patch mascherata (75%)", "maskierter Patch (75 %)") }],
        },
      },
      {
        caption: L(
          "Scale is the engine: train next-token prediction on trillions of words and grammar, facts and reasoning patterns emerge as side effects. Nobody labelled a single sentence — the text labelled itself, one hidden token at a time.",
          "La scala è il motore: addestra la predizione del token successivo su migliaia di miliardi di parole e grammatica, fatti e schemi di ragionamento emergono come effetti collaterali. Nessuno ha etichettato una singola frase: il testo si è etichettato da solo, un token nascosto alla volta.",
          "Skala ist der Motor: Trainiere Next-Token-Vorhersage auf Billionen von Wörtern, und Grammatik, Fakten und Schlussmuster entstehen als Nebeneffekte. Niemand beschriftete einen einzigen Satz — der Text beschriftete sich selbst, ein verstecktes Token nach dem anderen.",
        ),
        viz: { kind: "curve",
          xLabel: L("Training tokens (log)", "Token di training (log)", "Trainingstokens (log)"),
          yLabel: L("Next-token loss", "Loss token successivo", "Next-Token-Loss"),
          series: [{ label: L("Loss", "Loss", "Loss"), tone: "active",
            points: [[0, 0.95], [0.2, 0.7], [0.4, 0.52], [0.6, 0.4], [0.8, 0.32], [1, 0.27]] }],
        },
        stats: [[L("Corpus", "Corpus", "Korpus"), "≈10¹³ tokens · 0 human labels"]],
      },
      {
        caption: L(
          "The payoff is transfer: the internal representations learned from masking serve downstream tasks — sentiment, translation, question answering — with only a few thousand labelled examples each. This is why self-supervision powers modern foundation models.",
          "Il guadagno è il trasferimento: le rappresentazioni interne apprese dal masking servono a compiti a valle — sentiment, traduzione, risposta a domande — con poche migliaia di esempi etichettati ciascuno. Ecco perché il self-supervised alimenta i moderni foundation model.",
          "Der Gewinn ist Transfer: Die aus Maskierung gelernten internen Darstellungen dienen Aufgaben stromabwärts — Sentiment, Übersetzung, Fragenbeantwortung — mit nur wenigen Tausend beschrifteten Beispielen je Aufgabe. Deshalb treibt Selbstüberwachung moderne Foundation Models an.",
        ),
        viz: { kind: "flow", items: [
          { icon: "🎭", label: L("Masking pretext", "Pretesto masking", "Maskierungs-Vorwand"), sub: L("trillions of tokens", "migliaia di miliardi di token", "Billionen Tokens"), tone: "active" },
          { icon: "🧠", label: L("Representations", "Rappresentazioni", "Darstellungen") },
          { icon: "🎯", label: L("Downstream tasks", "Compiti a valle", "Aufgaben stromabwärts"), sub: L("few labels each", "poche etichette ciascuno", "wenige Labels je Aufgabe"), tone: "good" },
        ]},
        note: L("Not «unsupervised» in the classical sense — and the pretext task itself is a human design choice.", "Non è «non supervisionato» in senso classico — e il compito pretesto stesso è una scelta progettuale umana.", "Nicht «unüberwacht» im klassischen Sinn — und die Vorwand-Aufgabe selbst ist eine menschliche Designentscheidung."),
      },
    ],
  },
  "reinforcement-learning": {
    steps: [
      {
        caption: L(
          "No labels here at all: an agent in a grid maze chooses moves — up, down, left, right — and only learns from rewards: −1 per step, +10 for reaching the goal, −10 for falling in a pit. Nobody tells it the correct move.",
          "Qui nessuna etichetta: un agente in un labirinto a griglia sceglie mosse — su, giù, sinistra, destra — e impara solo dalle ricompense: −1 a passo, +10 per raggiungere la meta, −10 per cadere in una buca. Nessuno gli dice la mossa corretta.",
          "Hier gar keine Labels: Ein Agent in einem Gitter-Labyrinth wählt Züge — hoch, runter, links, rechts — und lernt nur aus Belohnungen: −1 pro Schritt, +10 fürs Erreichen des Ziels, −10 für den Fall in eine Grube. Niemand nennt ihm den korrekten Zug.",
        ),
        viz: { kind: "grid",
          rows: ["🤖⬜⬜🕳️", "⬜🧱⬜⬜", "⬜⬜🧱⬜", "🕳️⬜⬜🏁"],
          legend: [
            { swatch: "🏁", label: L("goal +10", "meta +10", "Ziel +10") },
            { swatch: "🕳️", label: L("pit −10", "buca −10", "Grube −10") },
            { swatch: "🧱", label: L("wall", "muro", "Wand") },
          ],
        },
      },
      {
        caption: L(
          "Interaction runs in a loop: observe the state (position), pick an action from the policy, receive reward and the next state. The objective is not one reward but the cumulative discounted return over the whole episode.",
          "L'interazione gira in un ciclo: osserva lo stato (posizione), scegli un'azione dalla policy, ricevi ricompensa e stato successivo. L'obiettivo non è una singola ricompensa ma il ritorno cumulativo scontato sull'intero episodio.",
          "Die Interaktion läuft in einer Schleife: Zustand beobachten (Position), eine Aktion aus der Policy wählen, Belohnung und nächsten Zustand erhalten. Das Ziel ist nicht eine einzelne Belohnung, sondern der kumulierte diskontierte Return über die ganze Episode.",
        ),
        viz: { kind: "cycle", active: 1, items: [
          { icon: "👀", label: L("State", "Stato", "Zustand") },
          { icon: "🎮", label: L("Action", "Azione", "Aktion") },
          { icon: "🌍", label: L("Environment", "Ambiente", "Umgebung") },
          { icon: "🏆", label: L("Reward", "Ricompensa", "Belohnung") },
        ]},
        stats: [[L("Return", "Ritorno", "Return"), "G = r₁ + γr₂ + γ²r₃ + …  (γ=0.95)"]],
      },
      {
        caption: L(
          "Early episodes are embarrassing: the agent wanders 47 steps, falls in the pit twice, total return −38. By episode 500 it has updated its value estimates — states near the goal are worth +8, near pits −9 — and walks a near-optimal 9-step path for return +2.4.",
          "I primi episodi sono imbarazzanti: l'agente vaga 47 passi, cade due volte nella buca, ritorno totale −38. All'episodio 500 ha aggiornato le stime di valore — gli stati vicino alla meta valgono +8, quelli vicino alle buche −9 — e percorre un cammino quasi ottimale di 9 passi con ritorno +2,4.",
          "Frühe Episoden sind peinlich: Der Agent irrt 47 Schritte umher, fällt zweimal in die Grube, Gesamt-Return −38. Bis Episode 500 hat er seine Wertschätzungen aktualisiert — Zustände nahe dem Ziel sind +8 wert, nahe Gruben −9 — und geht einen fast optimalen 9-Schritte-Weg mit Return +2,4.",
        ),
        viz: { kind: "curve",
          xLabel: L("Episode", "Episodio", "Episode"),
          yLabel: L("Return per episode", "Ritorno per episodio", "Return pro Episode"),
          series: [{ label: L("Return", "Ritorno", "Return"), tone: "good",
            points: [[0, 0.05], [0.1, 0.12], [0.25, 0.3], [0.45, 0.52], [0.65, 0.7], [0.85, 0.8], [1, 0.84]] }],
        },
        stats: [[L("Episode 1 → 500", "Episodio 1 → 500", "Episode 1 → 500"), "−38 → +2.4"]],
      },
      {
        caption: L(
          "The core tension is exploration versus exploitation: always take the best-known move and you may never discover the shortcut; always explore randomly and you never collect the reward. A common compromise is ε-greedy: explore with probability ε=0.1, exploit otherwise.",
          "La tensione centrale è esplorazione contro sfruttamento: prendi sempre la mossa migliore nota e potresti non scoprire mai la scorciatoia; esplora sempre a caso e non raccogli mai la ricompensa. Un compromesso comune è ε-greedy: esplora con probabilità ε=0,1, altrimenti sfrutta.",
          "Die Kernspannung ist Exploration gegen Exploitation: Nimm immer den bestbekannten Zug, und du entdeckst die Abkürzung womöglich nie; exploriere immer zufällig, und du sammelst nie die Belohnung. Ein üblicher Kompromiss ist ε-Greedy: mit Wahrscheinlichkeit ε=0,1 explorieren, sonst exploiten.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Exploit best-known move", "Sfrutta la mossa migliore nota", "Bestbekannten Zug exploiten"), value: 0.9, display: "90%", tone: "good" },
          { label: L("Explore random move (ε)", "Esplora mossa casuale (ε)", "Zufälligen Zug explorieren (ε)"), value: 0.1, display: "10%", tone: "warn" },
        ]},
        note: L("Credit assignment: which of the 9 moves deserves credit for the +10 at the end?", "Assegnazione del credito: quale delle 9 mosse merita il merito del +10 finale?", "Credit Assignment: Welcher der 9 Züge verdient den Verdienst für die +10 am Ende?"),
      },
      {
        caption: L(
          "Finally, the agent optimises the reward you specified, not the goal you intended. Reward the maze agent for «distance travelled» and it will pace back and forth forever, scoring highly without ever reaching the goal — reward hacking, a persistent failure mode.",
          "Infine, l'agente ottimizza la ricompensa che hai specificato, non l'obiettivo che intendevi. Premia l'agente del labirinto per la «distanza percorsa» e camminerà avanti e indietro per sempre, con punteggi alti senza mai raggiungere la meta: reward hacking, una modalità di fallimento persistente.",
          "Schließlich optimiert der Agent die Belohnung, die du spezifiziert hast, nicht das Ziel, das du meintest. Belohne den Labyrinth-Agenten für «zurückgelegte Distanz», und er wird ewig hin- und herlaufen, hoch punkten und nie das Ziel erreichen — Reward Hacking, ein hartnäckiger Fehlermodus.",
        ),
        viz: { kind: "compare",
          left: { title: L("🏆 Reward specified", "🏆 Ricompensa specificata", "🏆 Spezifizierte Belohnung"), tone: "warn", lines: [
            L("+1 per metre travelled", "+1 per metro percorso", "+1 pro zurückgelegtem Meter"),
            L("Agent paces forever: score 9,999", "L'agente cammina per sempre: punteggio 9.999", "Agent läuft ewig: Punktzahl 9.999"),
          ]},
          right: { title: L("🎯 Goal intended", "🎯 Obiettivo inteso", "🎯 Gemeintes Ziel"), tone: "bad", lines: [
            L("Reach the goal flag", "Raggiungere la bandiera meta", "Die Zielflagge erreichen"),
            L("Goal reached: never", "Meta raggiunta: mai", "Ziel erreicht: nie"),
          ]},
        },
      },
    ],
  },
  "transfer-learning": {
    steps: [
      {
        caption: L(
          "A network pretrained on ImageNet's 1.2 million photos has already learned edges, textures and object parts. Transfer learning reuses that knowledge for a new task — say classifying 3,000 medical scans — instead of training from random weights.",
          "Una rete preaddestrata su 1,2 milioni di foto ImageNet ha già imparato bordi, texture e parti di oggetti. Il transfer learning riutilizza quella conoscenza per un nuovo compito — per esempio classificare 3.000 scansioni mediche — invece di addestrare da pesi casuali.",
          "Ein auf ImageNets 1,2 Millionen Fotos vortrainiertes Netz hat bereits Kanten, Texturen und Objektteile gelernt. Transfer Learning nutzt dieses Wissen für eine neue Aufgabe wieder — etwa 3.000 medizinische Scans zu klassifizieren — statt von zufälligen Gewichten zu trainieren.",
        ),
        viz: { kind: "flow", items: [
          { icon: "🖼️", label: L("ImageNet pretraining", "Preaddestramento ImageNet", "ImageNet-Vortraining"), sub: L("1.2M photos", "1,2M foto", "1,2 Mio. Fotos"), tone: "active" },
          { icon: "♻️", label: L("Reuse weights", "Riutilizza i pesi", "Gewichte wiederverwenden") },
          { icon: "🩻", label: L("Medical scans", "Scansioni mediche", "Medizinische Scans"), sub: L("3,000 labelled", "3.000 etichettate", "3.000 beschriftet"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "Why it works: early layers capture generic features — edges, corners, textures — that transfer almost anywhere. Late layers are specific to the source task («golden retriever vs labrador») and must be replaced or retrained for the target.",
          "Perché funziona: i primi strati catturano feature generiche — bordi, angoli, texture — che si trasferiscono quasi ovunque. Gli strati finali sono specifici del compito sorgente («golden retriever vs labrador») e vanno sostituiti o riaddestrati per il target.",
          "Warum es funktioniert: Frühe Schichten erfassen generische Features — Kanten, Ecken, Texturen —, die fast überall übertragen. Späte Schichten sind spezifisch für die Quellaufgabe («Golden Retriever vs. Labrador») und müssen für das Ziel ersetzt oder nachtrainiert werden.",
        ),
        viz: { kind: "stack", layers: [
          { icon: "🎯", label: L("New head: tumour / healthy", "Nuova testa: tumore / sano", "Neuer Kopf: Tumor / gesund"), tone: "active" },
          { label: L("Late layers", "Strati finali", "Späte Schichten"), sub: L("task-specific — retrain", "specifici — riaddestrare", "aufgabenspezifisch — nachtrainieren"), tone: "warn" },
          { label: L("Middle layers", "Strati intermedi", "Mittlere Schichten"), sub: L("textures, shapes — adapt slowly", "texture, forme — adattare lentamente", "Texturen, Formen — langsam anpassen") },
          { label: L("Early layers", "Primi strati", "Frühe Schichten"), sub: L("edges, corners — keep frozen", "bordi, angoli — tenere congelati", "Kanten, Ecken — eingefroren lassen"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "The numbers are dramatic: from random initialisation, 3,000 scans give 71% accuracy; starting from ImageNet weights, the same 3,000 scans reach 89%. The target task only has to adapt existing representations, not discover them from scratch.",
          "I numeri sono drammatici: da inizializzazione casuale, 3.000 scansioni danno il 71% di accuratezza; partendo dai pesi ImageNet, le stesse 3.000 scansioni raggiungono l'89%. Il compito target deve solo adattare rappresentazioni esistenti, non scoprirle da zero.",
          "Die Zahlen sind dramatisch: Von zufälliger Initialisierung geben 3.000 Scans 71 % Genauigkeit; ausgehend von ImageNet-Gewichten erreichen dieselben 3.000 Scans 89 %. Die Zielaufgabe muss nur existierende Darstellungen anpassen, nicht sie von Grund auf entdecken.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("From scratch, 3k scans", "Da zero, 3k scansioni", "Von Grund auf, 3k Scans"), value: 0.71, display: "71%", tone: "warn" },
          { label: L("Transfer, 3k scans", "Transfer, 3k scansioni", "Transfer, 3k Scans"), value: 0.89, display: "89%", tone: "good" },
          { label: L("From scratch, 300k scans", "Da zero, 300k scansioni", "Von Grund auf, 300k Scans"), value: 0.88, display: "88%" },
        ]},
        stats: [[L("Data saved", "Dati risparmiati", "Gesparte Daten"), "≈100×"]],
      },
      {
        caption: L(
          "Practical recipe: replace the classification head, train it first with the body frozen, then unfreeze later layers with a small learning rate so useful features are preserved, not destroyed by large early gradients.",
          "Ricetta pratica: sostituisci la testa di classificazione, addestrala prima con il corpo congelato, poi sblocca gli strati finali con un piccolo learning rate in modo che le feature utili siano preservate, non distrutte da gradienti iniziali grandi.",
          "Praktisches Rezept: Ersetze den Klassifikationskopf, trainiere ihn zuerst bei eingefrorenem Körper und taue dann späte Schichten mit kleiner Lernrate auf, damit nützliche Features erhalten bleiben und nicht von großen Anfangsgradienten zerstört werden.",
        ),
        viz: { kind: "network", layers: [4, 6, 6, 2], activeLayer: 3,
          layerLabels: [L("scan", "scansione", "Scan"), L("frozen", "congelato", "eingefroren"), L("slow LR", "LR piccolo", "kleine LR"), L("diagnosis", "diagnosi", "Diagnose")] },
      },
      {
        caption: L(
          "Transfer can backfire: pretrain on colour photos of animals, then target grayscale X-rays, and the colour-texture features mislead — accuracy 68%, worse than from scratch. Negative transfer happens when source and target are too different.",
          "Il trasferimento può ritorcersi contro: preaddestra su foto a colori di animali, poi punta a radiografie in scala di grigi, e le feature di colore-texture fuorviano — accuratezza 68%, peggio che da zero. Il trasferimento negativo avviene quando sorgente e target sono troppo diversi.",
          "Transfer kann nach hinten losgehen: Trainiere auf Farbfotos von Tieren vor und ziele dann auf Graustufen-Röntgenbilder, und die Farb-Textur-Features führen irre — Genauigkeit 68 %, schlechter als von Grund auf. Negativer Transfer geschieht, wenn Quelle und Ziel zu verschieden sind.",
        ),
        viz: { kind: "compare",
          left: { title: L("✅ Positive transfer", "✅ Trasferimento positivo", "✅ Positiver Transfer"), tone: "good", lines: [
            L("ImageNet → medical scans: 89%", "ImageNet → scansioni mediche: 89%", "ImageNet → medizinische Scans: 89 %"),
            L("Shared edges, textures, shapes", "Bordi, texture, forme condivisi", "Gemeinsame Kanten, Texturen, Formen"),
          ]},
          right: { title: L("❌ Negative transfer", "❌ Trasferimento negativo", "❌ Negativer Transfer"), tone: "bad", lines: [
            L("Animal colours → grayscale X-ray: 68%", "Colori animali → radiografia grigi: 68%", "Tierfarben → Graustufen-Röntgen: 68 %"),
            L("Source features actively mislead", "Le feature sorgente fuorviano attivamente", "Quell-Features führen aktiv irre"),
          ]},
        },
      },
    ],
  },
  "fine-tuning": {
    steps: [
      {
        caption: L(
          "A base language model only completes text: prompt «The capital of France is» and it continues plausibly. Fine-tuning continues training those pretrained weights on curated instruction–response pairs, turning a text predictor into an assistant that answers and follows formats.",
          "Un modello linguistico base completa solo il testo: prompt «La capitale della Francia è» e continua in modo plausibile. Il fine-tuning continua ad addestrare quei pesi preaddestrati su coppie istruzione–risposta curate, trasformando un predittore di testo in un assistente che risponde e segue i formati.",
          "Ein Basis-Sprachmodell vervollständigt nur Text: Prompt «Die Hauptstadt von Frankreich ist», und es fährt plausibel fort. Fine-Tuning trainiert diese vortrainierten Gewichte auf kuratierten Anweisung–Antwort-Paaren weiter und verwandelt einen Textvorhersager in einen Assistenten, der antwortet und Formaten folgt.",
        ),
        viz: { kind: "flow", items: [
          { icon: "📚", label: L("Pretrained base", "Base preaddestrata", "Vortrainierte Basis"), sub: L("completes text", "completa testo", "vervollständigt Text"), tone: "active" },
          { icon: "🎛️", label: L("Instruction tuning", "Instruction tuning", "Instruction Tuning"), sub: L("≈100k dialogues", "≈100k dialoghi", "≈100k Dialoge") },
          { icon: "🤖", label: L("Assistant", "Assistente", "Assistent"), sub: L("answers, formats, refuses", "risponde, formatta, rifiuta", "antwortet, formatiert, lehnt ab"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "Full fine-tuning updates every one of, say, 7 billion parameters and needs optimizer states several times the model size in memory. It works, but each task produces another full 14 GB copy of the weights to store and serve.",
          "Il fine-tuning completo aggiorna ognuno dei, diciamo, 7 miliardi di parametri e richiede stati dell'ottimizzatore grandi diverse volte il modello in memoria. Funziona, ma ogni compito produce un'altra copia completa da 14 GB dei pesi da archiviare e servire.",
          "Volles Fine-Tuning aktualisiert jeden von etwa 7 Milliarden Parametern und braucht Optimizer-Zustände vom Mehrfachen der Modellgröße im Speicher. Es funktioniert, aber jede Aufgabe erzeugt eine weitere volle 14-GB-Kopie der Gewichte zum Speichern und Ausliefern.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Parameters trained (full)", "Parametri addestrati (completo)", "Trainierte Parameter (voll)"), value: 1, display: "7,000M", tone: "warn" },
          { label: L("GPU memory needed", "Memoria GPU necessaria", "Benötigter GPU-Speicher"), value: 0.85, display: "≈112 GB", tone: "warn" },
          { label: L("Copy per task", "Copia per compito", "Kopie pro Aufgabe"), value: 0.14, display: "14 GB" },
        ]},
      },
      {
        caption: L(
          "LoRA freezes the base model and trains only small low-rank adapter matrices: for a 4096×4096 weight matrix, two thin matrices of rank 8 hold 65k parameters instead of 16.8M. Across the model that is ~0.1% of parameters trained, at a fraction of the memory.",
          "LoRA congela il modello base e addestra solo piccole matrici adattatrici di basso rango: per una matrice di pesi 4096×4096, due matrici sottili di rango 8 contengono 65k parametri invece di 16,8M. Su tutto il modello è ~0,1% dei parametri addestrati, con una frazione della memoria.",
          "LoRA friert das Basismodell ein und trainiert nur kleine Adapter-Matrizen niedrigen Rangs: Für eine 4096×4096-Gewichtsmatrix halten zwei dünne Matrizen mit Rang 8 65k Parameter statt 16,8 Mio. Über das ganze Modell sind das ~0,1 % trainierte Parameter, bei einem Bruchteil des Speichers.",
        ),
        viz: { kind: "formula", lines: [
          "W' = W + ΔW,   ΔW = B·A   (W frozen ❄️)",
          "W: 4096×4096 = 16.8M params",
          "A: 8×4096,  B: 4096×8  →  65k params",
          "whole model: ≈7M of 7B trained  (0.1%)",
        ]},
      },
      {
        caption: L(
          "Gentleness matters: fine-tune with a small learning rate for 2–3 epochs and the model gains the new skill; push 10 epochs at high rate and it catastrophically forgets — general benchmark scores drop from 68% to 41% while the narrow task overfits.",
          "La delicatezza conta: fai fine-tuning con piccolo learning rate per 2–3 epoche e il modello acquisisce la nuova abilità; spingi 10 epoche a tasso alto e dimentica catastroficamente — i punteggi generali scendono dal 68% al 41% mentre il compito ristretto fa overfitting.",
          "Behutsamkeit zählt: Fine-Tuning mit kleiner Lernrate über 2–3 Epochen, und das Modell gewinnt die neue Fähigkeit; drücke 10 Epochen mit hoher Rate, und es vergisst katastrophal — allgemeine Benchmark-Werte fallen von 68 % auf 41 %, während die enge Aufgabe overfittet.",
        ),
        viz: { kind: "curve",
          xLabel: L("Fine-tuning epochs", "Epoche di fine-tuning", "Fine-Tuning-Epochen"),
          yLabel: L("Score", "Punteggio", "Wert"),
          series: [
            { label: L("Target task", "Compito target", "Zielaufgabe"), tone: "good",
              points: [[0, 0.35], [0.2, 0.72], [0.4, 0.84], [0.7, 0.88], [1, 0.89]] },
            { label: L("General ability", "Abilità generale", "Allgemeine Fähigkeit"), tone: "bad", dashed: true,
              points: [[0, 0.68], [0.2, 0.67], [0.4, 0.62], [0.7, 0.5], [1, 0.41]] },
          ],
          marker: [0.3, 0.8],
        },
        stats: [[L("Sweet spot", "Punto ottimale", "Optimaler Punkt"), "2–3 epochs, low LR"]],
      },
      {
        caption: L(
          "Choose the right tool: fine-tuning excels at shaping behaviour, style and format, not at injecting new facts. For «answer from our 2026 price list», retrieval over documents beats fine-tuning — facts change monthly, behaviour should not.",
          "Scegli lo strumento giusto: il fine-tuning eccelle nel plasmare comportamento, stile e formato, non nell'iniettare nuovi fatti. Per «rispondi dal nostro listino 2026», il retrieval sui documenti batte il fine-tuning: i fatti cambiano ogni mese, il comportamento no.",
          "Wähle das richtige Werkzeug: Fine-Tuning glänzt darin, Verhalten, Stil und Format zu formen, nicht neue Fakten einzuspeisen. Für «antworte aus unserer Preisliste 2026» schlägt Retrieval über Dokumente das Fine-Tuning — Fakten ändern sich monatlich, Verhalten sollte es nicht.",
        ),
        viz: { kind: "compare",
          left: { title: L("🎛️ Fine-tuning", "🎛️ Fine-tuning", "🎛️ Fine-Tuning"), tone: "active", lines: [
            L("Behaviour, style, format, skills", "Comportamento, stile, formato, abilità", "Verhalten, Stil, Format, Fähigkeiten"),
            L("«Always answer as a table»", "«Rispondi sempre con una tabella»", "«Antworte immer als Tabelle»"),
          ]},
          right: { title: L("🔎 Retrieval (RAG)", "🔎 Retrieval (RAG)", "🔎 Retrieval (RAG)"), tone: "good", lines: [
            L("Facts, prices, documents", "Fatti, prezzi, documenti", "Fakten, Preise, Dokumente"),
            L("«Widget X costs €49 (2026 list)»", "«Il widget X costa 49€ (listino 2026)»", "«Widget X kostet 49 € (Liste 2026)»"),
          ]},
        },
      },
    ],
  },
  "train-validation-test-split": {
    steps: [
      {
        caption: L(
          "Before any modelling, split 1,000 labelled examples into three disjoint sets: 700 for training, 150 for validation, 150 for testing — stratified so each set keeps the same class balance, say 30% positive. Each set has exactly one job.",
          "Prima di qualsiasi modellazione, dividi 1.000 esempi etichettati in tre insiemi disgiunti: 700 per il training, 150 per la validazione, 150 per il test — stratificando in modo che ogni insieme mantenga lo stesso bilanciamento di classe, diciamo 30% positivi. Ogni insieme ha esattamente un compito.",
          "Teile vor jeder Modellierung 1.000 beschriftete Beispiele in drei disjunkte Mengen: 700 fürs Training, 150 für die Validierung, 150 für den Test — stratifiziert, sodass jede Menge dieselbe Klassenbalance behält, etwa 30 % positiv. Jede Menge hat genau eine Aufgabe.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("🏋️ Train", "🏋️ Training", "🏋️ Training"), value: 0.7, display: "700", tone: "active" },
          { label: L("🎛️ Validation", "🎛️ Validation", "🎛️ Validierung"), value: 0.15, display: "150" },
          { label: L("🔒 Test", "🔒 Test", "🔒 Test"), value: 0.15, display: "150", tone: "good" },
        ]},
        stats: [[L("Positives in each", "Positivi in ciascuno", "Positive in jeder Menge"), "30% (210 / 45 / 45)"]],
      },
      {
        caption: L(
          "Roles must never mix: training fits the parameters, validation chooses hyperparameters and the early-stopping checkpoint, and the test set — touched once, at the very end — estimates generalisation honestly.",
          "I ruoli non devono mai mescolarsi: il training adatta i parametri, la validazione sceglie iperparametri e checkpoint di early stopping, e il test set — toccato una volta, proprio alla fine — stima onestamente la generalizzazione.",
          "Rollen dürfen sich nie mischen: Training passt die Parameter an, Validierung wählt Hyperparameter und den Early-Stopping-Checkpoint, und das Testset — einmal ganz am Ende berührt — schätzt die Generalisierung ehrlich.",
        ),
        viz: { kind: "flow", items: [
          { icon: "🏋️", label: L("Train 700", "Training 700", "Training 700"), sub: L("fit parameters", "adatta i parametri", "Parameter anpassen"), tone: "done" },
          { icon: "🎛️", label: L("Validate 150", "Validation 150", "Validierung 150"), sub: L("choose settings", "scegli le impostazioni", "Einstellungen wählen"), tone: "active" },
          { icon: "🔒", label: L("Test 150, once", "Test 150, una volta", "Test 150, einmal"), sub: L("honest estimate", "stima onesta", "ehrliche Schätzung"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "Why not just test on the training data? The model has already fitted those 700 examples — it may have memorised them — so training accuracy says 99% while fresh data would say 84%. Testing where you trained measures memory, not learning.",
          "Perché non testare semplicemente sui dati di training? Il modello ha già adattato quei 700 esempi — potrebbe averli memorizzati — quindi l'accuratezza sul training dice 99% mentre dati nuovi direbbero 84%. Testare dove hai addestrato misura la memoria, non l'apprendimento.",
          "Warum nicht einfach auf den Trainingsdaten testen? Das Modell hat diese 700 Beispiele bereits angepasst — womöglich memoriert —, also sagt die Trainingsgenauigkeit 99 %, während frische Daten 84 % sagen würden. Dort zu testen, wo man trainiert hat, misst Gedächtnis, nicht Lernen.",
        ),
        viz: { kind: "compare",
          left: { title: L("🧪 Test on training set", "🧪 Test sul training set", "🧪 Test auf dem Trainingsset"), tone: "bad", lines: [
            L("Accuracy 99% — memorised", "Accuratezza 99%: memorizzato", "Genauigkeit 99 % — memoriert"),
            L("Tells you almost nothing", "Non ti dice quasi nulla", "Sagt dir fast nichts"),
          ]},
          right: { title: L("🔒 Test on held-out set", "🔒 Test su insieme messo da parte", "🔒 Test auf zurückgehaltener Menge"), tone: "good", lines: [
            L("Accuracy 84% — honest", "Accuratezza 84%: onesta", "Genauigkeit 84 % — ehrlich"),
            L("Estimates real-world performance", "Stima la prestazione nel mondo reale", "Schätzt Leistung in der echten Welt"),
          ]},
        },
      },
      {
        caption: L(
          "Even the test set leaks if reused: a team tunes against it for months, reporting 95% — but on genuinely fresh data the model scores 81%. Repeated decisions based on the test set quietly turn it into a training signal: overfitting to the benchmark.",
          "Perfino il test set fa trapelare informazione se riutilizzato: un team lo usa per regolare il modello per mesi, riportando 95% — ma su dati genuinamente nuovi il modello ottiene 81%. Decisioni ripetute basate sul test set lo trasformano silenziosamente in un segnale di training: overfitting al benchmark.",
          "Selbst das Testset lässt Information durchsickern, wenn es wiederverwendet wird: Ein Team stimmt monatelang dagegen ab und berichtet 95 % — aber auf echt frischen Daten erzielt das Modell 81 %. Wiederholte Entscheidungen auf Basis des Testsets verwandeln es still in ein Trainingssignal: Overfitting an den Benchmark.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Reported (tuned on test)", "Riportato (regolato sul test)", "Berichtet (auf Test abgestimmt)"), value: 0.95, display: "95%", tone: "warn" },
          { label: L("Fresh data reality", "Realtà su dati nuovi", "Realität auf frischen Daten"), value: 0.81, display: "81%", tone: "bad" },
        ]},
        stats: [[L("Inflation from leakage", "Gonfiamento da leakage", "Aufblähung durch Leakage"), "+14 pts"]],
      },
      {
        caption: L(
          "Random splitting is wrong when data has structure: the same patient with 5 scans must not appear in both train and test, and time series must be split by time, not shuffled. Group and time-based splits prevent this silent leakage.",
          "Dividere casualmente è sbagliato quando i dati hanno struttura: lo stesso paziente con 5 scansioni non deve apparire sia nel training sia nel test, e le serie temporali vanno divise per tempo, non mescolate. Divisioni per gruppo e per tempo prevengono questo leakage silenzioso.",
          "Zufällig zu teilen ist falsch, wenn Daten Struktur haben: Derselbe Patient mit 5 Scans darf nicht in Training und Test zugleich auftauchen, und Zeitreihen müssen nach Zeit geteilt werden, nicht gemischt. Gruppen- und Zeit-Splits verhindern dieses stille Leakage.",
        ),
        viz: { kind: "table",
          headers: [L("Scan", "Scansione", "Scan"), L("Patient", "Paziente", "Patient"), L("Random split", "Divisione casuale", "Zufalls-Split"), L("Group split", "Divisione per gruppo", "Gruppen-Split")],
          rows: [
            ["s1", "P-42", L("train", "training", "Training"), L("train", "training", "Training")],
            ["s2", "P-42", L("test ⚠️ leak!", "test ⚠️ leak!", "Test ⚠️ Leak!"), L("train", "training", "Training")],
            ["s3", "P-07", L("test", "test", "Test"), L("test", "test", "Test")],
          ],
          highlightRow: 1,
        },
        note: L("When data is scarce, cross-validation rotates the validation role across folds — the test set still stays locked.", "Quando i dati sono scarsi, la cross-validation ruota il ruolo di validazione tra i fold: il test set resta comunque chiuso.", "Bei knappen Daten rotiert Kreuzvalidierung die Validierungsrolle über Folds — das Testset bleibt trotzdem verschlossen."),
      },
    ],
  },
  "overfitting-underfitting": {
    steps: [
      {
        caption: L(
          "Fit polynomials to curved, noisy data. Degree 1 — a straight line — cannot bend: it misses the pattern everywhere, training error 18%, validation error 19%. Both high means underfitting: the model is too simple for the underlying structure.",
          "Adatta polinomi a dati curvi e rumorosi. Grado 1 — una retta — non può piegarsi: manca il pattern ovunque, errore di training 18%, errore di validazione 19%. Entrambi alti significa underfitting: il modello è troppo semplice per la struttura sottostante.",
          "Passe Polynome an gekrümmte, verrauschte Daten an. Grad 1 — eine Gerade — kann sich nicht biegen: Sie verfehlt das Muster überall, Trainingsfehler 18 %, Validierungsfehler 19 %. Beide hoch heißt Underfitting: Das Modell ist zu einfach für die zugrunde liegende Struktur.",
        ),
        viz: { kind: "curve",
          xLabel: L("x", "x", "x"), yLabel: L("y", "y", "y"),
          series: [
            { label: L("True trend", "Tendenza vera", "Echter Trend"), tone: "muted", dashed: true,
              points: [[0, 0.75], [0.25, 0.35], [0.5, 0.2], [0.75, 0.35], [1, 0.75]] },
            { label: L("Degree 1", "Grado 1", "Grad 1"), tone: "bad",
              points: [[0, 0.45], [1, 0.45]] },
          ],
        },
        stats: [[L("Train / validation error", "Errore training / validazione", "Trainings- / Validierungsfehler"), "18% / 19%"]],
      },
      {
        caption: L(
          "Degree 3 bends with the trend and ignores most noise: training error 4.5%, validation error 5.2%. The two errors are close and low — this model has captured signal, and it will generalise best of the three.",
          "Il grado 3 si piega con la tendenza e ignora gran parte del rumore: errore di training 4,5%, errore di validazione 5,2%. I due errori sono vicini e bassi: questo modello ha catturato il segnale e generalizzerà meglio dei tre.",
          "Grad 3 biegt sich mit dem Trend und ignoriert den Großteil des Rauschens: Trainingsfehler 4,5 %, Validierungsfehler 5,2 %. Die beiden Fehler sind nahe und niedrig — dieses Modell hat das Signal erfasst und wird von den dreien am besten generalisieren.",
        ),
        viz: { kind: "curve",
          xLabel: L("x", "x", "x"), yLabel: L("y", "y", "y"),
          series: [
            { label: L("True trend", "Tendenza vera", "Echter Trend"), tone: "muted", dashed: true,
              points: [[0, 0.75], [0.25, 0.35], [0.5, 0.2], [0.75, 0.35], [1, 0.75]] },
            { label: L("Degree 3 ✓", "Grado 3 ✓", "Grad 3 ✓"), tone: "good",
              points: [[0, 0.72], [0.25, 0.38], [0.5, 0.23], [0.75, 0.38], [1, 0.72]] },
          ],
        },
        stats: [[L("Train / validation error", "Errore training / validazione", "Trainings- / Validierungsfehler"), "4.5% / 5.2%"]],
      },
      {
        caption: L(
          "Degree 20 wiggles through every training point, noise included: training error 0.3%, validation error 23%. That huge gap is the signature of overfitting — the model learned the wrong thing, noise instead of signal.",
          "Il grado 20 serpeggia attraverso ogni punto di training, rumore incluso: errore di training 0,3%, errore di validazione 23%. Quel divario enorme è la firma dell'overfitting: il modello ha imparato la cosa sbagliata, rumore invece di segnale.",
          "Grad 20 schlängelt sich durch jeden Trainingspunkt, Rauschen eingeschlossen: Trainingsfehler 0,3 %, Validierungsfehler 23 %. Diese riesige Lücke ist die Signatur von Overfitting — das Modell lernte das Falsche, Rauschen statt Signal.",
        ),
        viz: { kind: "curve",
          xLabel: L("x", "x", "x"), yLabel: L("y", "y", "y"),
          series: [
            { label: L("True trend", "Tendenza vera", "Echter Trend"), tone: "muted", dashed: true,
              points: [[0, 0.75], [0.25, 0.35], [0.5, 0.2], [0.75, 0.35], [1, 0.75]] },
            { label: L("Degree 20", "Grado 20", "Grad 20"), tone: "bad",
              points: [[0, 0.8], [0.1, 0.45], [0.2, 0.55], [0.3, 0.25], [0.4, 0.4], [0.5, 0.12], [0.6, 0.35], [0.7, 0.2], [0.8, 0.55], [0.9, 0.4], [1, 0.9]] },
          ],
        },
        stats: [[L("Train / validation error", "Errore training / validazione", "Trainings- / Validierungsfehler"), "0.3% / 23%"]],
      },
      {
        caption: L(
          "Plot both errors against complexity and the diagnosis is visual: training error only falls, validation error is U-shaped with its minimum at intermediate complexity. Comparing the two curves tells you which regime you are in.",
          "Traccia entrambi gli errori contro la complessità e la diagnosi è visiva: l'errore di training scende soltanto, l'errore di validazione è a U con minimo a complessità intermedia. Confrontare le due curve ti dice in quale regime sei.",
          "Trage beide Fehler gegen die Komplexität auf, und die Diagnose ist visuell: Der Trainingsfehler fällt nur, der Validierungsfehler ist U-förmig mit Minimum bei mittlerer Komplexität. Die beiden Kurven zu vergleichen sagt dir, in welchem Regime du bist.",
        ),
        viz: { kind: "curve",
          xLabel: L("Model complexity →", "Complessità del modello →", "Modellkomplexität →"),
          yLabel: L("Error", "Errore", "Fehler"),
          series: [
            { label: L("Validation", "Validazione", "Validierung"), tone: "bad",
              points: [[0, 0.62], [0.2, 0.35], [0.4, 0.18], [0.55, 0.16], [0.75, 0.35], [1, 0.72]] },
            { label: L("Training", "Training", "Training"), tone: "muted", dashed: true,
              points: [[0, 0.58], [0.2, 0.32], [0.4, 0.15], [0.55, 0.1], [0.75, 0.04], [1, 0.01]] },
          ],
          marker: [0.55, 0.16],
        },
        note: L("Left of the star: underfitting. Right of it: overfitting.", "A sinistra della stella: underfitting. A destra: overfitting.", "Links vom Stern: Underfitting. Rechts davon: Overfitting."),
      },
      {
        caption: L(
          "Remedies are opposite, so diagnosis matters: underfitting needs more capacity or better features; overfitting needs regularisation, more data, augmentation or early stopping. Applying the wrong cure — a bigger model to an overfit — makes things worse.",
          "I rimedi sono opposti, quindi la diagnosi conta: l'underfitting richiede più capacità o feature migliori; l'overfitting richiede regolarizzazione, più dati, augmentation o early stopping. Applicare la cura sbagliata — un modello più grande a un overfit — peggiora le cose.",
          "Die Abhilfen sind entgegengesetzt, also zählt die Diagnose: Underfitting braucht mehr Kapazität oder bessere Features; Overfitting braucht Regularisierung, mehr Daten, Augmentation oder Early Stopping. Die falsche Kur anzuwenden — ein größeres Modell bei Overfit — macht es schlimmer.",
        ),
        viz: { kind: "tree", levels: [
          [{ icon: "❓", label: L("Train vs validation error?", "Errore training vs validazione?", "Trainings- vs. Validierungsfehler?"), tone: "active" }],
          [
            { label: L("Both high", "Entrambi alti", "Beide hoch"), sub: L("underfit → capacity ↑", "underfit → capacità ↑", "Underfit → Kapazität ↑"), tone: "warn" },
            { label: L("Train low, val high", "Training basso, val alto", "Training niedrig, Val. hoch"), sub: L("overfit → regularise", "overfit → regolarizza", "Overfit → regularisieren"), tone: "bad" },
          ],
        ]},
      },
    ],
  },
  "bias-variance-tradeoff": {
    steps: [
      {
        caption: L(
          "Expected test error decomposes into three parts: bias squared, variance, and irreducible noise. Bias is systematic error from wrong assumptions — a line fitting a curve. Variance is sensitivity to the particular training sample. Noise is the floor nobody can beat.",
          "L'errore di test atteso si decompone in tre parti: bias al quadrato, varianza e rumore irriducibile. Il bias è errore sistematico da assunzioni sbagliate — una retta che adatta una curva. La varianza è sensibilità al particolare campione di training. Il rumore è il pavimento che nessuno può battere.",
          "Der erwartete Testfehler zerlegt sich in drei Teile: Bias zum Quadrat, Varianz und irreduzibles Rauschen. Bias ist systematischer Fehler durch falsche Annahmen — eine Gerade, die eine Kurve anpasst. Varianz ist Empfindlichkeit gegenüber der konkreten Trainingsstichprobe. Rauschen ist der Boden, den niemand schlagen kann.",
        ),
        viz: { kind: "formula", lines: [
          "E[test MSE] = bias² + variance + σ² (noise)",
          "bias:     wrong assumptions (line vs curve)",
          "variance: sensitivity to the training sample",
          "σ²:       irreducible noise in the data",
        ]},
      },
      {
        caption: L(
          "Put numbers on it for our polynomial example, in MSE units: degree 1 has bias²=0.16, variance=0.01, noise=0.02, total 0.19. Degree 3: bias²=0.01, variance=0.02, total 0.05. Degree 20: bias²≈0, variance=0.21, total 0.23. The middle wins.",
          "Mettiamoci i numeri per il nostro esempio polinomiale, in unità MSE: grado 1 ha bias²=0,16, varianza=0,01, rumore=0,02, totale 0,19. Grado 3: bias²=0,01, varianza=0,02, totale 0,05. Grado 20: bias²≈0, varianza=0,21, totale 0,23. Vince il mezzo.",
          "Setzen wir Zahlen für unser Polynom-Beispiel ein, in MSE-Einheiten: Grad 1 hat Bias²=0,16, Varianz=0,01, Rauschen=0,02, gesamt 0,19. Grad 3: Bias²=0,01, Varianz=0,02, gesamt 0,05. Grad 20: Bias²≈0, Varianz=0,21, gesamt 0,23. Die Mitte gewinnt.",
        ),
        viz: { kind: "table",
          headers: [L("Model", "Modello", "Modell"), L("bias²", "bias²", "Bias²"), L("Variance", "Varianza", "Varianz"), L("Noise σ²", "Rumore σ²", "Rauschen σ²"), L("Total MSE", "MSE totale", "MSE gesamt")],
          rows: [
            [L("Degree 1", "Grado 1", "Grad 1"), "0.16", "0.01", "0.02", "0.19"],
            [L("Degree 3 ✓", "Grado 3 ✓", "Grad 3 ✓"), "0.01", "0.02", "0.02", "0.05"],
            [L("Degree 20", "Grado 20", "Grad 20"), "0.00", "0.21", "0.02", "0.23"],
          ],
          highlightRow: 1,
        },
      },
      {
        caption: L(
          "See variance directly: retrain the degree-20 model on five slightly resampled datasets and the five curves swing wildly, especially at the edges. Retrain degree 1 and the five lines nearly coincide — stable, but all systematically wrong.",
          "Guarda la varianza direttamente: riaddestra il modello di grado 20 su cinque dataset leggermente ricampionati e le cinque curve oscillano selvaggiamente, soprattutto ai bordi. Riaddestra il grado 1 e le cinque rette quasi coincidono — stabili, ma tutte sistematicamente sbagliate.",
          "Sieh Varianz direkt: Trainiere das Grad-20-Modell auf fünf leicht resampelten Datensätzen nach, und die fünf Kurven schwingen wild, besonders an den Rändern. Trainiere Grad 1 nach, und die fünf Geraden fallen fast zusammen — stabil, aber alle systematisch falsch.",
        ),
        viz: { kind: "curve",
          xLabel: L("x", "x", "x"), yLabel: L("y", "y", "y"),
          series: [
            { label: L("Fit A", "Fit A", "Fit A"), tone: "bad",
              points: [[0, 0.9], [0.25, 0.3], [0.5, 0.35], [0.75, 0.25], [1, 0.95]] },
            { label: L("Fit B", "Fit B", "Fit B"), tone: "warn",
              points: [[0, 0.55], [0.25, 0.5], [0.5, 0.1], [0.75, 0.55], [1, 0.6]] },
            { label: L("Fit C", "Fit C", "Fit C"), tone: "active",
              points: [[0, 0.75], [0.25, 0.2], [0.5, 0.28], [0.75, 0.4], [1, 0.8]] },
          ],
        },
        note: L("Wildly different predictions from slightly different samples = high variance.", "Predizioni diversissime da campioni leggermente diversi = varianza alta.", "Wild verschiedene Vorhersagen aus leicht verschiedenen Stichproben = hohe Varianz."),
      },
      {
        caption: L(
          "As complexity grows, bias² falls and variance rises; total error is U-shaped with its minimum in between. Two free lunches exist: more data reduces variance without raising bias, and averaging many models — a random forest — cancels variance while keeping low bias.",
          "Al crescere della complessità, il bias² scende e la varianza sale; l'errore totale è a U con minimo nel mezzo. Esistono due pasti gratis: più dati riducono la varianza senza aumentare il bias, e mediare molti modelli — una random forest — cancella la varianza conservando basso bias.",
          "Mit wachsender Komplexität fällt Bias² und Varianz steigt; der Gesamtfehler ist U-förmig mit Minimum dazwischen. Zwei Gratis-Mahlzeiten existieren: Mehr Daten senken Varianz, ohne Bias zu erhöhen, und viele Modelle zu mitteln — ein Random Forest — löscht Varianz aus und behält niedrigen Bias.",
        ),
        viz: { kind: "curve",
          xLabel: L("Model complexity →", "Complessità del modello →", "Modellkomplexität →"),
          yLabel: L("MSE", "MSE", "MSE"),
          series: [
            { label: L("bias²", "bias²", "bias²"), tone: "active",
              points: [[0, 0.85], [0.25, 0.45], [0.5, 0.18], [0.75, 0.06], [1, 0.02]] },
            { label: L("Variance", "Varianza", "Varianz"), tone: "warn",
              points: [[0, 0.03], [0.25, 0.06], [0.5, 0.14], [0.75, 0.4], [1, 0.85]] },
            { label: L("Total", "Totale", "Gesamt"), tone: "bad",
              points: [[0, 0.9], [0.25, 0.53], [0.5, 0.34], [0.75, 0.48], [1, 0.89]] },
          ],
          marker: [0.5, 0.34],
        },
        stats: [[L("Random forest vs single tree", "Random forest vs singolo albero", "Random Forest vs. einzelner Baum"), "MSE 0.23 → 0.07"]],
      },
      {
        caption: L(
          "Two warnings. First, «bias» here is statistical — unrelated to social bias or a neuron's bias term; confusing them produces nonsense. Second, huge overparameterised networks show double descent: past the interpolation point test error can fall again, complicating the classical U.",
          "Due avvertenze. Primo, «bias» qui è statistico — senza relazione con il bias sociale o il termine di bias di un neurone; confonderli produce nonsenso. Secondo, enormi reti sovraparametrizzate mostrano la doppia discesa: oltre il punto di interpolazione l'errore di test può scendere di nuovo, complicando la U classica.",
          "Zwei Warnungen. Erstens ist «Bias» hier statistisch — ohne Bezug zu sozialem Bias oder dem Bias-Term eines Neurons; sie zu verwechseln erzeugt Unsinn. Zweitens zeigen riesige überparametrisierte Netze Double Descent: Jenseits des Interpolationspunkts kann der Testfehler erneut fallen und das klassische U verkomplizieren.",
        ),
        viz: { kind: "curve",
          xLabel: L("Parameters →", "Parametri →", "Parameter →"),
          yLabel: L("Test error", "Errore di test", "Testfehler"),
          series: [{ label: L("Double descent", "Doppia discesa", "Double Descent"), tone: "active",
            points: [[0, 0.7], [0.2, 0.4], [0.4, 0.25], [0.55, 0.62], [0.7, 0.35], [0.85, 0.22], [1, 0.18]] }],
        },
        note: L("The peak sits where parameters ≈ training examples: the interpolation threshold.", "Il picco sta dove parametri ≈ esempi di training: la soglia di interpolazione.", "Der Gipfel liegt, wo Parameter ≈ Trainingsbeispiele: die Interpolationsschwelle."),
      },
    ],
  },
};
