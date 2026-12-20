import { L, type SceneMap } from "./types";

/**
 * Chapter 3 — classic machine learning.
 * Every scene follows one concrete numeric example from raw data to
 * prediction, so the mechanism (not just the definition) is visible.
 */
export const SCENES: SceneMap = {
  "linear-regression": {
    steps: [
      {
        caption: L(
          "Five flats: size in m² against monthly rent in euros — (40, 620), (55, 780), (70, 910), (85, 1090), (100, 1240). Linear regression will summarise this cloud with a single straight line ŷ = w·size + b, where ŷ is the predicted rent.",
          "Cinque appartamenti: superficie in m² contro affitto mensile in euro — (40, 620), (55, 780), (70, 910), (85, 1090), (100, 1240). La regressione lineare riassumerà questa nuvola con un'unica retta ŷ = w·superficie + b, dove ŷ è l'affitto previsto.",
          "Fünf Wohnungen: Fläche in m² gegen Monatsmiete in Euro — (40, 620), (55, 780), (70, 910), (85, 1090), (100, 1240). Die lineare Regression fasst diese Punktwolke mit einer einzigen Geraden ŷ = w·Fläche + b zusammen, wobei ŷ die prognostizierte Miete ist.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.13, y: 0.13, group: 0, label: "40m²" },
            { x: 0.31, y: 0.31, group: 0, label: "55m²" },
            { x: 0.5, y: 0.46, group: 0, label: "70m²" },
            { x: 0.69, y: 0.66, group: 0, label: "85m²" },
            { x: 0.88, y: 0.82, group: 0, label: "100m²" },
          ],
          xLabel: L("size (m²)", "superficie (m²)", "Fläche (m²)"),
          yLabel: L("rent (€)", "affitto (€)", "Miete (€)"),
        },
      },
      {
        caption: L(
          "Try a first guess, ŷ = 8·size + 300. It nails the 40 m² flat (620 €) but underestimates the big ones: for 100 m² it predicts 1100 € instead of 1240 €, a residual of +140 €. The residuals are 0, +40, +50, +110, +140 — all on the same side, a sign the slope is too flat.",
          "Proviamo una prima ipotesi, ŷ = 8·superficie + 300. Centra l'appartamento da 40 m² (620 €) ma sottostima quelli grandi: per 100 m² prevede 1100 € invece di 1240 €, un residuo di +140 €. I residui sono 0, +40, +50, +110, +140: tutti dallo stesso lato, segno che la pendenza è troppo piatta.",
          "Ein erster Versuch: ŷ = 8·Fläche + 300. Er trifft die 40-m²-Wohnung (620 €), unterschätzt aber die großen: Für 100 m² sagt er 1100 € statt 1240 € voraus, ein Residuum von +140 €. Die Residuen sind 0, +40, +50, +110, +140 — alle auf derselben Seite, ein Zeichen für eine zu flache Steigung.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.13, y: 0.13, group: 0 }, { x: 0.31, y: 0.31, group: 0 },
            { x: 0.5, y: 0.46, group: 0 }, { x: 0.69, y: 0.66, group: 0 },
            { x: 0.88, y: 0.82, group: 0, label: "+140€" },
          ],
          line: [0.13, 0.13, 0.88, 0.67],
          xLabel: L("size (m²)", "superficie (m²)", "Fläche (m²)"),
          yLabel: L("rent (€)", "affitto (€)", "Miete (€)"),
        },
        stats: [[L("residuals (€)", "residui (€)", "Residuen (€)"), "0, +40, +50, +110, +140"]],
      },
      {
        caption: L(
          "To compare lines with one number, square each residual and average: the mean squared error. For this guess, MSE = (0² + 40² + 50² + 110² + 140²)/5 = 7160 €². Squaring means the single +140 miss (19600) counts more than the +40 and +50 misses combined (4100) — big errors are punished disproportionately.",
          "Per confrontare le rette con un solo numero, eleva al quadrato ogni residuo e fai la media: l'errore quadratico medio. Per questa ipotesi, MSE = (0² + 40² + 50² + 110² + 140²)/5 = 7160 €². Elevare al quadrato fa sì che il singolo errore +140 (19600) conti più degli errori +40 e +50 insieme (4100): gli errori grandi sono puniti in modo sproporzionato.",
          "Um Geraden mit einer Zahl zu vergleichen, quadriert man jedes Residuum und mittelt: der mittlere quadratische Fehler. Für diesen Versuch: MSE = (0² + 40² + 50² + 110² + 140²)/5 = 7160 €². Durch das Quadrieren zählt der einzelne Fehler +140 (19600) mehr als +40 und +50 zusammen (4100) — große Fehler werden überproportional bestraft.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "MSE = (1/n) · Σ (yᵢ − ŷᵢ)²",
            "    = (0 + 1600 + 2500 + 12100 + 19600) / 5",
            "    = 7160 €²      RMSE = √7160 ≈ 85 €",
          ],
        },
        note: L(
          "RMSE (the square root) is back in euros: typical miss ≈ 85 €.",
          "L'RMSE (la radice quadrata) è di nuovo in euro: errore tipico ≈ 85 €.",
          "Die RMSE (die Wurzel) ist wieder in Euro: typischer Fehler ≈ 85 €.",
        ),
      },
      {
        caption: L(
          "Training searches over all (w, b) for the line with the smallest MSE. The winner here is ŷ = 10.33·size + 205, with residuals +2, +7, −18, +7, +2 and MSE = 86 €² — 83 times smaller than our guess. Notice the residuals now straddle the line, positive and negative.",
          "L'addestramento cerca tra tutti i (w, b) la retta con l'MSE più piccolo. Qui vince ŷ = 10,33·superficie + 205, con residui +2, +7, −18, +7, +2 e MSE = 86 €²: 83 volte più piccolo della nostra ipotesi. Nota che ora i residui stanno da entrambi i lati della retta, positivi e negativi.",
          "Das Training sucht unter allen (w, b) die Gerade mit dem kleinsten MSE. Hier gewinnt ŷ = 10,33·Fläche + 205, mit Residuen +2, +7, −18, +7, +2 und MSE = 86 €² — 83-mal kleiner als unser Versuch. Die Residuen liegen jetzt auf beiden Seiten der Geraden, positiv und negativ.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.13, y: 0.13, group: 0 }, { x: 0.31, y: 0.31, group: 0 },
            { x: 0.5, y: 0.46, group: 0, label: "−18€" }, { x: 0.69, y: 0.66, group: 0 },
            { x: 0.88, y: 0.82, group: 0 },
          ],
          line: [0.13, 0.13, 0.88, 0.82],
          xLabel: L("size (m²)", "superficie (m²)", "Fläche (m²)"),
          yLabel: L("rent (€)", "affitto (€)", "Miete (€)"),
        },
        stats: [
          [L("best line", "retta migliore", "beste Gerade"), "ŷ = 10.33·size + 205"],
          [L("MSE", "MSE", "MSE"), "86 €²  (RMSE ≈ 9 €)"],
        ],
      },
      {
        caption: L(
          "Now predict a new 60 m² flat: ŷ = 10.33·60 + 205 ≈ 825 €. The weight reads directly: each extra m² adds about 10.33 € of predicted rent, and the bias 205 € is the (fictional) rent of a 0 m² flat. But extrapolating to a 200 m² penthouse (2272 €) is risky — the line was only fitted between 40 and 100 m².",
          "Ora prevedi un nuovo appartamento da 60 m²: ŷ = 10,33·60 + 205 ≈ 825 €. Il peso si legge direttamente: ogni m² in più aggiunge circa 10,33 € di affitto previsto, e il bias 205 € è l'affitto (fittizio) di un appartamento da 0 m². Ma estrapolare a un attico da 200 m² (2272 €) è rischioso: la retta è stata stimata solo tra 40 e 100 m².",
          "Jetzt eine neue 60-m²-Wohnung vorhersagen: ŷ = 10,33·60 + 205 ≈ 825 €. Das Gewicht liest sich direkt: Jeder zusätzliche m² erhöht die prognostizierte Miete um etwa 10,33 €, und der Bias 205 € ist die (fiktive) Miete einer 0-m²-Wohnung. Auf ein 200-m²-Penthouse zu extrapolieren (2272 €) ist aber riskant — die Gerade wurde nur zwischen 40 und 100 m² angepasst.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "🏠", label: L("60 m² flat", "appartamento 60 m²", "60-m²-Wohnung") },
            { icon: "✖️", label: L("10.33 · 60 = 620", "10.33 · 60 = 620", "10.33 · 60 = 620"), tone: "active" },
            { icon: "➕", label: L("+ 205 bias", "+ 205 bias", "+ 205 bias"), tone: "active" },
            { icon: "💶", label: L("ŷ ≈ 825 €", "ŷ ≈ 825 €", "ŷ ≈ 825 €"), tone: "good" },
          ],
        },
        note: L(
          "Correlation is not causation: size predicts rent, but painting a flat bigger is impossible — and ice-cream sales predicting sunburns does not make ice cream dangerous.",
          "Correlazione non è causalità: la superficie predice l'affitto, e il fatto che le vendite di gelato predicano le scottature non rende il gelato pericoloso.",
          "Korrelation ist keine Kausalität: Fläche sagt Miete vorher, und dass Eisverkäufe Sonnenbrand vorhersagen, macht Eis nicht gefährlich.",
        ),
      },
    ],
  },

  "logistic-regression": {
    steps: [
      {
        caption: L(
          "A clinic wants the probability that a patient has a disease, not just yes/no. First compute a linear score from the features: z = −4 + 0.05·age + 0.03·(blood pressure − 120) + 1.6·(lab marker positive). For a 60-year-old with pressure 150 and a positive marker: z = −4 + 3 + 0.9 + 1.6 = 1.5.",
          "Una clinica vuole la probabilità che un paziente abbia una malattia, non solo sì/no. Prima calcola un punteggio lineare dalle feature: z = −4 + 0,05·età + 0,03·(pressione − 120) + 1,6·(marcatore positivo). Per un sessantenne con pressione 150 e marcatore positivo: z = −4 + 3 + 0,9 + 1,6 = 1,5.",
          "Eine Klinik will die Wahrscheinlichkeit, dass ein Patient eine Krankheit hat, nicht nur Ja/Nein. Zuerst ein linearer Score aus den Merkmalen: z = −4 + 0,05·Alter + 0,03·(Blutdruck − 120) + 1,6·(Labormarker positiv). Für einen 60-Jährigen mit Blutdruck 150 und positivem Marker: z = −4 + 3 + 0,9 + 1,6 = 1,5.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "z = −4  + 0.05·60  + 0.03·(150−120)  + 1.6·1",
            "  = −4  + 3.0      + 0.9             + 1.6",
            "  = 1.5        (log-odds, any real number)",
          ],
        },
      },
      {
        caption: L(
          "The sigmoid σ(z) = 1/(1+e⁻ᶻ) squashes any score into a probability. At z = 0 it gives exactly 0.50; z = 1.5 gives σ(1.5) ≈ 0.82, so this patient has an estimated 82% disease probability. Even z = 4 only reaches 0.98 — the curve saturates and never quite touches 0 or 1.",
          "La sigmoide σ(z) = 1/(1+e⁻ᶻ) schiaccia qualsiasi punteggio in una probabilità. A z = 0 dà esattamente 0,50; z = 1,5 dà σ(1,5) ≈ 0,82, quindi questo paziente ha una probabilità stimata di malattia dell'82%. Perfino z = 4 raggiunge solo 0,98: la curva satura e non tocca mai del tutto 0 o 1.",
          "Die Sigmoidfunktion σ(z) = 1/(1+e⁻ᶻ) presst jeden Score in eine Wahrscheinlichkeit. Bei z = 0 ergibt sie exakt 0,50; z = 1,5 ergibt σ(1,5) ≈ 0,82, dieser Patient hat also eine geschätzte Krankheitswahrscheinlichkeit von 82 %. Selbst z = 4 erreicht nur 0,98 — die Kurve sättigt und berührt 0 oder 1 nie ganz.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("p = σ(z)", "p = σ(z)", "p = σ(z)"),
            points: [[0, 0.02], [0.13, 0.05], [0.25, 0.12], [0.38, 0.27], [0.5, 0.5], [0.63, 0.73], [0.69, 0.82], [0.75, 0.88], [0.88, 0.95], [1, 0.98]],
          }],
          marker: [0.69, 0.82],
          xLabel: L("score z  (−4 … +4)", "punteggio z  (−4 … +4)", "Score z  (−4 … +4)"),
          yLabel: L("probability p", "probabilità p", "Wahrscheinlichkeit p"),
        },
        stats: [[L("σ(−2) / σ(0) / σ(1.5)", "σ(−2) / σ(0) / σ(1.5)", "σ(−2) / σ(0) / σ(1.5)"), "0.12 / 0.50 / 0.82"]],
      },
      {
        caption: L(
          "A probability becomes a decision only through a threshold. With the default 0.5, our patient (0.82) is flagged. But for cancer screening the clinic might flag already at p ≥ 0.10: more false alarms, yet far fewer missed cases. The threshold is a policy choice about costs, not something the model decides.",
          "Una probabilità diventa una decisione solo tramite una soglia. Con il default 0,5, il nostro paziente (0,82) viene segnalato. Ma per lo screening oncologico la clinica potrebbe segnalare già a p ≥ 0,10: più falsi allarmi, ma molti meno casi persi. La soglia è una scelta sui costi, non qualcosa che decide il modello.",
          "Eine Wahrscheinlichkeit wird erst durch eine Schwelle zur Entscheidung. Mit dem Standard 0,5 wird unser Patient (0,82) markiert. Beim Krebs-Screening markiert die Klinik aber vielleicht schon ab p ≥ 0,10: mehr Fehlalarme, dafür weit weniger übersehene Fälle. Die Schwelle ist eine Kostenentscheidung, keine Modellentscheidung.",
        ),
        viz: {
          kind: "gauge",
          label: L("patient's p vs thresholds", "p del paziente vs soglie", "p des Patienten vs Schwellen"),
          value: 0.82,
          display: "p = 0.82",
          threshold: 0.5,
          tone: "warn",
        },
        stats: [
          [L("default threshold", "soglia default", "Standardschwelle"), "0.50 → flag"],
          [L("screening threshold", "soglia screening", "Screening-Schwelle"), "0.10 → flag earlier"],
        ],
      },
      {
        caption: L(
          "Training minimises cross-entropy, −log(p) for a truly sick patient. Predicting p = 0.82 for someone sick costs only 0.20; p = 0.50 costs 0.69; but confidently wrong at p = 0.05 costs 3.00. That steep penalty for confident errors is exactly what pushes the weights to be honest about uncertainty.",
          "L'addestramento minimizza la cross-entropy, −log(p) per un paziente davvero malato. Prevedere p = 0,82 per un malato costa solo 0,20; p = 0,50 costa 0,69; ma sbagliare con sicurezza a p = 0,05 costa 3,00. Questa forte penalità per gli errori sicuri è ciò che spinge i pesi a essere onesti sull'incertezza.",
          "Das Training minimiert die Kreuzentropie, −log(p) für einen wirklich Kranken. p = 0,82 für einen Kranken kostet nur 0,20; p = 0,50 kostet 0,69; selbstsicher falsch mit p = 0,05 kostet aber 3,00. Diese steile Strafe für selbstsichere Fehler zwingt die Gewichte, ehrlich mit Unsicherheit umzugehen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("p=0.82, sick", "p=0,82, malato", "p=0,82, krank"), value: 0.07, display: "loss 0.20", tone: "good" },
            { label: L("p=0.50, sick", "p=0,50, malato", "p=0,50, krank"), value: 0.23, display: "loss 0.69", tone: "warn" },
            { label: L("p=0.05, sick", "p=0,05, malato", "p=0,05, krank"), value: 1, display: "loss 3.00", tone: "bad" },
          ],
        },
      },
      {
        caption: L(
          "Geometrically, p = 0.5 means z = 0, i.e. w·x + b = 0: a straight decision boundary in feature space. Patients on one side get p > 0.5, on the other p < 0.5, and distance from the line translates into confidence. Despite the name 'regression', this is a classifier — one that also reports how sure it is.",
          "Geometricamente, p = 0,5 significa z = 0, cioè w·x + b = 0: un confine decisionale rettilineo nello spazio delle feature. I pazienti da un lato hanno p > 0,5, dall'altro p < 0,5, e la distanza dalla retta si traduce in sicurezza. Nonostante il nome 'regressione', è un classificatore — che dice anche quanto è sicuro.",
          "Geometrisch bedeutet p = 0,5, dass z = 0, also w·x + b = 0: eine gerade Entscheidungsgrenze im Merkmalsraum. Patienten auf der einen Seite erhalten p > 0,5, auf der anderen p < 0,5, und der Abstand zur Linie wird zu Sicherheit. Trotz des Namens 'Regression' ist dies ein Klassifikator — der auch sagt, wie sicher er ist.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.15, y: 0.2, group: 0 }, { x: 0.25, y: 0.35, group: 0 },
            { x: 0.35, y: 0.15, group: 0 }, { x: 0.3, y: 0.5, group: 0 },
            { x: 0.65, y: 0.6, group: 1 }, { x: 0.75, y: 0.8, group: 1 },
            { x: 0.85, y: 0.65, group: 1 }, { x: 0.7, y: 0.45, group: 1, label: "p=.82", big: true },
          ],
          line: [0.2, 0.85, 0.8, 0.1],
          xLabel: L("age →", "età →", "Alter →"),
          yLabel: L("blood pressure →", "pressione →", "Blutdruck →"),
        },
      },
    ],
  },

  knn: {
    steps: [
      {
        caption: L(
          "A market stall sorts fruit by weight and sweetness (both scaled to 0–1). Purple points are apples, pink are oranges, and the big starred fruit in the middle is unlabelled. KNN stores all labelled fruit and will let the nearest ones vote — there is no training phase at all.",
          "Una bancarella classifica la frutta per peso e dolcezza (entrambi scalati 0–1). I punti viola sono mele, quelli rosa arance, e il frutto grande con la stella al centro è senza etichetta. KNN memorizza tutta la frutta etichettata e farà votare quella più vicina: non c'è nessuna fase di addestramento.",
          "Ein Marktstand sortiert Obst nach Gewicht und Süße (beides auf 0–1 skaliert). Violette Punkte sind Äpfel, rosa sind Orangen, und die große Frucht mit Stern in der Mitte ist unbeschriftet. KNN speichert alles beschriftete Obst und lässt die nächsten abstimmen — es gibt gar keine Trainingsphase.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.42, y: 0.58, group: 0 }, { x: 0.62, y: 0.6, group: 1 },
            { x: 0.36, y: 0.38, group: 0 }, { x: 0.68, y: 0.36, group: 1 },
            { x: 0.3, y: 0.66, group: 0 }, { x: 0.15, y: 0.85, group: 0 },
            { x: 0.85, y: 0.8, group: 1 }, { x: 0.8, y: 0.15, group: 1 },
            { x: 0.5, y: 0.5, group: 2, label: "?", big: true },
          ],
          xLabel: L("weight →", "peso →", "Gewicht →"),
          yLabel: L("sweetness →", "dolcezza →", "Süße →"),
        },
      },
      {
        caption: L(
          "Compute the Euclidean distance from the mystery fruit (0.50, 0.50) to every stored fruit. The five closest are: apple at 0.11, orange at 0.16, apple at 0.18, orange at 0.23, apple at 0.26. Everything else is farther away and simply ignored.",
          "Calcola la distanza euclidea dal frutto misterioso (0,50, 0,50) a ogni frutto memorizzato. I cinque più vicini sono: mela a 0,11, arancia a 0,16, mela a 0,18, arancia a 0,23, mela a 0,26. Tutto il resto è più lontano e viene semplicemente ignorato.",
          "Berechne die euklidische Distanz von der Rätselfrucht (0,50, 0,50) zu jeder gespeicherten Frucht. Die fünf nächsten sind: Apfel bei 0,11, Orange bei 0,16, Apfel bei 0,18, Orange bei 0,23, Apfel bei 0,26. Alles andere ist weiter weg und wird einfach ignoriert.",
        ),
        viz: {
          kind: "table",
          headers: [L("rank", "posto", "Rang"), L("fruit", "frutto", "Frucht"), L("distance", "distanza", "Distanz")],
          rows: [
            ["1", L("🍎 apple", "🍎 mela", "🍎 Apfel"), "0.11"],
            ["2", L("🍊 orange", "🍊 arancia", "🍊 Orange"), "0.16"],
            ["3", L("🍎 apple", "🍎 mela", "🍎 Apfel"), "0.18"],
            ["4", L("🍊 orange", "🍊 arancia", "🍊 Orange"), "0.23"],
            ["5", L("🍎 apple", "🍎 mela", "🍎 Apfel"), "0.26"],
          ],
        },
      },
      {
        caption: L(
          "With k = 5, the neighbours vote 3 apples to 2 oranges, so the mystery fruit is classified as an apple — with a soft confidence of 3/5 = 60%. For regression KNN would instead average the neighbours' target values, e.g. their prices.",
          "Con k = 5, i vicini votano 3 mele contro 2 arance, quindi il frutto misterioso viene classificato come mela, con una sicurezza morbida di 3/5 = 60%. Per la regressione KNN farebbe invece la media dei target dei vicini, per esempio dei loro prezzi.",
          "Mit k = 5 stimmen die Nachbarn 3 Äpfel zu 2 Orangen, die Rätselfrucht wird also als Apfel klassifiziert — mit weicher Sicherheit 3/5 = 60 %. Für Regression würde KNN stattdessen die Zielwerte der Nachbarn mitteln, etwa ihre Preise.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("🍎 apples", "🍎 mele", "🍎 Äpfel"), value: 0.6, display: "3 / 5", tone: "active" },
            { label: L("🍊 oranges", "🍊 arance", "🍊 Orangen"), value: 0.4, display: "2 / 5", tone: "muted" },
          ],
        },
      },
      {
        caption: L(
          "The choice of k changes the answer's character. k = 1 trusts a single fruit (here also an apple, but one mislabelled neighbour would flip it). A huge k, say 51, averages over half the stall and can smooth away a genuine apple pocket inside orange territory. k is tuned on validation data, often trying odd values to avoid ties.",
          "La scelta di k cambia il carattere della risposta. k = 1 si fida di un singolo frutto (qui pure una mela, ma un vicino etichettato male lo ribalterebbe). Un k enorme, per esempio 51, media su mezza bancarella e può cancellare una vera sacca di mele in territorio arancia. k si tara sui dati di validazione, spesso provando valori dispari per evitare pareggi.",
          "Die Wahl von k verändert den Charakter der Antwort. k = 1 vertraut einer einzigen Frucht (hier ebenfalls ein Apfel, aber ein falsch beschrifteter Nachbar würde es kippen). Ein riesiges k, etwa 51, mittelt über den halben Stand und kann eine echte Apfeltasche in Orangengebiet wegglätten. k wird auf Validierungsdaten eingestellt, oft mit ungeraden Werten gegen Gleichstände.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("k = 1: jagged", "k = 1: frastagliato", "k = 1: zerklüftet"),
            lines: [
              L("memorises noise & outliers", "memorizza rumore e outlier", "memoriert Rauschen & Ausreißer"),
              L("boundary hugs every point", "il confine segue ogni punto", "Grenze klebt an jedem Punkt"),
            ],
            tone: "warn",
          },
          right: {
            title: L("k = 51: over-smooth", "k = 51: troppo liscio", "k = 51: überglättet"),
            lines: [
              L("stable, ignores odd points", "stabile, ignora i punti strani", "stabil, ignoriert Ausreißer"),
              L("real local structure erased", "struttura locale vera cancellata", "echte lokale Struktur gelöscht"),
            ],
            tone: "warn",
          },
        },
      },
      {
        caption: L(
          "Scaling is not optional. If weight were in grams (differences of ~100) and sweetness in percent (differences of ~5), distance would be almost purely weight: √(100² + 5²) ≈ 100.1. Scaling both to 0–1 first makes them count equally. And beware: in hundreds of dimensions all distances become similar, so 'nearest' stops meaning much.",
          "La scalatura non è opzionale. Se il peso fosse in grammi (differenze di ~100) e la dolcezza in percento (differenze di ~5), la distanza sarebbe quasi solo peso: √(100² + 5²) ≈ 100,1. Scalare entrambi a 0–1 li fa contare allo stesso modo. E attenzione: in centinaia di dimensioni tutte le distanze diventano simili, e 'più vicino' perde significato.",
          "Skalierung ist keine Option. Wäre das Gewicht in Gramm (Differenzen ~100) und die Süße in Prozent (Differenzen ~5), bestünde die Distanz fast nur aus Gewicht: √(100² + 5²) ≈ 100,1. Beide zuerst auf 0–1 zu skalieren lässt sie gleich zählen. Und Vorsicht: In Hunderten Dimensionen werden alle Distanzen ähnlich, 'nächster' bedeutet dann kaum noch etwas.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "d = √( (0.50−0.42)² + (0.50−0.58)² )",
            "  = √( 0.0064 + 0.0064 ) ≈ 0.11   ← nearest apple",
          ],
        },
        note: L(
          "Lazy learning: storing is free, but every prediction scans the dataset — slow with millions of points.",
          "Apprendimento pigro: memorizzare è gratis, ma ogni previsione scansiona il dataset: lento con milioni di punti.",
          "Lazy Learning: Speichern ist gratis, aber jede Vorhersage durchsucht den Datensatz — langsam bei Millionen Punkten.",
        ),
      },
    ],
  },

  "decision-trees": {
    steps: [
      {
        caption: L(
          "A bank has 12 past loan applicants: 7 repaid (approve-worthy), 5 defaulted. A decision tree will ask yes/no questions to separate them. The root's impurity, measured by Gini = 1 − (7/12)² − (5/12)² ≈ 0.49, is near the maximum 0.5 — the root knows almost nothing yet.",
          "Una banca ha 12 richiedenti passati: 7 hanno ripagato (meritevoli), 5 sono andati in default. Un albero decisionale porrà domande sì/no per separarli. L'impurità della radice, misurata da Gini = 1 − (7/12)² − (5/12)² ≈ 0,49, è vicina al massimo 0,5: la radice non sa quasi nulla.",
          "Eine Bank hat 12 frühere Kreditantragsteller: 7 zahlten zurück, 5 fielen aus. Ein Entscheidungsbaum stellt Ja/Nein-Fragen, um sie zu trennen. Die Unreinheit der Wurzel, Gini = 1 − (7/12)² − (5/12)² ≈ 0,49, liegt nahe am Maximum 0,5 — die Wurzel weiß noch fast nichts.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("repaid", "ripagato", "zurückgezahlt"), value: 7 / 12, display: "7", tone: "good" },
            { label: L("defaulted", "default", "ausgefallen"), value: 5 / 12, display: "5", tone: "bad" },
            { label: L("Gini impurity", "impurità di Gini", "Gini-Unreinheit"), value: 0.49, display: "0.49", tone: "warn" },
          ],
        },
      },
      {
        caption: L(
          "Now test candidate questions. Splitting on 'debt/income ≤ 0.3?' gives a left group of 7 (6 repaid, 1 default) and a right group of 5 (1 repaid, 4 defaults): weighted Gini drops to 0.28. Splitting on 'income > 40k?' only reaches 0.36. The tree greedily picks the debt question — the biggest impurity reduction, 0.49 → 0.28.",
          "Ora prova le domande candidate. Dividere su 'debito/reddito ≤ 0,3?' dà un gruppo sinistro di 7 (6 ripagati, 1 default) e uno destro di 5 (1 ripagato, 4 default): il Gini pesato scende a 0,28. Dividere su 'reddito > 40k?' arriva solo a 0,36. L'albero sceglie in modo greedy la domanda sul debito: la maggiore riduzione di impurità, 0,49 → 0,28.",
          "Jetzt Kandidatenfragen testen. Die Teilung 'Schulden/Einkommen ≤ 0,3?' ergibt links 7 (6 zurückgezahlt, 1 Ausfall) und rechts 5 (1 zurückgezahlt, 4 Ausfälle): gewichtetes Gini sinkt auf 0,28. 'Einkommen > 40k?' erreicht nur 0,36. Der Baum wählt gierig die Schuldenfrage — die größte Unreinheitsreduktion, 0,49 → 0,28.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("root (no split)", "radice (nessuna divisione)", "Wurzel (keine Teilung)"), value: 0.49, display: "Gini 0.49", tone: "muted" },
            { label: L("income > 40k?", "reddito > 40k?", "Einkommen > 40k?"), value: 0.36, display: "Gini 0.36", tone: "warn" },
            { label: L("debt/income ≤ 0.3?", "debito/reddito ≤ 0,3?", "Schulden/Eink. ≤ 0,3?"), value: 0.28, display: "Gini 0.28 ✓", tone: "good" },
          ],
        },
      },
      {
        caption: L(
          "Recurse on each side. The right group (high debt) splits again on 'income > 50k?': 2 applicants there split 1–1, while the other 3 all defaulted — a pure leaf. The left group is already 6/7 repaid, so it becomes a leaf predicting 'approve' with 86% confidence.",
          "Ripeti ricorsivamente su ogni lato. Il gruppo destro (debito alto) si divide ancora su 'reddito > 50k?': 2 richiedenti si dividono 1–1, mentre gli altri 3 sono tutti in default: una foglia pura. Il gruppo sinistro è già 6/7 ripagato, quindi diventa una foglia che prevede 'approva' con sicurezza dell'86%.",
          "Rekursiv auf jeder Seite weiter. Die rechte Gruppe (hohe Schulden) teilt sich erneut bei 'Einkommen > 50k?': 2 Antragsteller teilen sich 1–1, die anderen 3 fielen alle aus — ein reines Blatt. Die linke Gruppe ist schon 6/7 zurückgezahlt und wird ein Blatt, das 'genehmigen' mit 86 % Sicherheit vorhersagt.",
        ),
        viz: {
          kind: "tree",
          levels: [
            [{ icon: "❓", label: L("debt/income ≤ 0.3?", "debito/reddito ≤ 0,3?", "Schulden/Eink. ≤ 0,3?"), tone: "active" }],
            [
              { icon: "✅", label: L("approve 6/7", "approva 6/7", "genehmigen 6/7"), tone: "good" },
              { icon: "❓", label: L("income > 50k?", "reddito > 50k?", "Einkommen > 50k?"), tone: "active" },
            ],
            [
              { icon: "🤷", label: L("1 vs 1: unsure", "1 contro 1: incerto", "1 gegen 1: unsicher"), tone: "warn" },
              { icon: "🚫", label: L("reject 3/3", "rifiuta 3/3", "ablehnen 3/3"), tone: "bad" },
            ],
          ],
        },
      },
      {
        caption: L(
          "Prediction is just walking the flowchart. A new applicant with debt/income 0.18 goes left and is approved (leaf: 86% repaid). Another with 0.42 and income 55k lands in the 1-vs-1 leaf — the tree honestly reports 50%, a coin flip the bank may want a human to review.",
          "La previsione è solo seguire il diagramma di flusso. Un nuovo richiedente con debito/reddito 0,18 va a sinistra e viene approvato (foglia: 86% ripagato). Un altro con 0,42 e reddito 55k finisce nella foglia 1-contro-1: l'albero riporta onestamente 50%, un lancio di moneta che la banca potrebbe far rivedere a un umano.",
          "Vorhersage heißt nur, dem Flussdiagramm zu folgen. Ein neuer Antragsteller mit Schulden/Einkommen 0,18 geht nach links und wird genehmigt (Blatt: 86 % zurückgezahlt). Ein anderer mit 0,42 und Einkommen 55k landet im 1-gegen-1-Blatt — der Baum meldet ehrlich 50 %, ein Münzwurf, den die Bank lieber menschlich prüfen lässt.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "🧑", label: L("ratio 0.18", "rapporto 0,18", "Quote 0,18") },
            { icon: "❓", label: L("≤ 0.3? yes", "≤ 0,3? sì", "≤ 0,3? ja"), tone: "active" },
            { icon: "✅", label: L("approve (86%)", "approva (86%)", "genehmigen (86 %)"), tone: "good" },
          ],
        },
      },
      {
        caption: L(
          "Why not keep splitting until every leaf is pure? A very deep tree memorises these 12 people — including the one low-debt defaulter — reaching 100% training accuracy but only ~78% on new applicants. Limiting depth or pruning keeps 92% training and improves to ~86% on new data: less memorisation, better generalisation.",
          "Perché non continuare a dividere finché ogni foglia è pura? Un albero molto profondo memorizza queste 12 persone — incluso l'unico insolvente con debito basso — arrivando al 100% di accuratezza sul training ma solo ~78% su nuovi richiedenti. Limitare la profondità o potare mantiene il 92% sul training e migliora a ~86% su dati nuovi: meno memorizzazione, migliore generalizzazione.",
          "Warum nicht weiter teilen, bis jedes Blatt rein ist? Ein sehr tiefer Baum memoriert diese 12 Personen — inklusive des einen Ausfalls mit niedrigen Schulden — und erreicht 100 % Trainingsgenauigkeit, aber nur ~78 % bei neuen Antragstellern. Tiefenbegrenzung oder Pruning hält 92 % Training und verbessert auf ~86 % bei neuen Daten: weniger Memorieren, bessere Generalisierung.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("🌳 deep tree", "🌳 albero profondo", "🌳 tiefer Baum"),
            lines: [L("train 100%", "train 100%", "train 100%"), L("new applicants ~78%", "nuovi richiedenti ~78%", "neue Antragsteller ~78 %")],
            tone: "bad",
          },
          right: {
            title: L("✂️ pruned tree", "✂️ albero potato", "✂️ beschnittener Baum"),
            lines: [L("train 92%", "train 92%", "train 92%"), L("new applicants ~86%", "nuovi richiedenti ~86%", "neue Antragsteller ~86 %")],
            tone: "good",
          },
        },
        note: L(
          "Each split is axis-aligned (one feature, one threshold), so a diagonal boundary needs many staircase splits.",
          "Ogni divisione è allineata agli assi (una feature, una soglia), quindi un confine diagonale richiede molte divisioni a gradino.",
          "Jede Teilung ist achsenparallel (ein Merkmal, eine Schwelle), eine diagonale Grenze braucht also viele Treppenstufen.",
        ),
      },
    ],
  },

  "random-forests": {
    steps: [
      {
        caption: L(
          "One decision tree is jumpy: change a few training rows and its questions reshuffle. A random forest grows many trees and lets them vote. Each tree gets a bootstrap sample — drawn with replacement — so from 10 rows a tree sees only about 6.5 distinct ones; the other ~3.5 are 'out-of-bag' for that tree.",
          "Un singolo albero decisionale è instabile: cambia qualche riga di training e le sue domande si rimescolano. Una random forest fa crescere molti alberi e li fa votare. Ogni albero riceve un campione bootstrap — estratto con reinserimento — quindi da 10 righe ne vede solo circa 6,5 distinte; le altre ~3,5 sono 'out-of-bag' per quell'albero.",
          "Ein einzelner Entscheidungsbaum ist sprunghaft: Wenige geänderte Trainingszeilen mischen seine Fragen neu. Ein Random Forest lässt viele Bäume wachsen und abstimmen. Jeder Baum erhält eine Bootstrap-Stichprobe — mit Zurücklegen gezogen —, sieht von 10 Zeilen also nur etwa 6,5 verschiedene; die übrigen ~3,5 sind für ihn 'out-of-bag'.",
        ),
        viz: {
          kind: "matrix",
          rowLabels: [L("tree A sees", "albero A vede", "Baum A sieht"), L("tree B sees", "albero B vede", "Baum B sieht")],
          colLabels: [L("1", "1", "1"), L("2", "2", "2"), L("3", "3", "3"), L("4", "4", "4"), L("5", "5", "5"), L("6", "6", "6"), L("7", "7", "7"), L("8", "8", "8"), L("9", "9", "9"), L("10", "10", "10")],
          cells: [
            [3, 3, 7, 1, 7, 9, 2, 7, 5, 10],
            [2, 8, 8, 4, 1, 6, 6, 9, 3, 5],
          ],
          highlight: [[0, 0], [0, 1], [1, 1], [1, 2]],
        },
        note: L(
          "Repeated row numbers are the point: sampling with replacement duplicates some rows and omits others.",
          "I numeri ripetuti sono il punto: il campionamento con reinserimento duplica alcune righe e ne omette altre.",
          "Wiederholte Zeilennummern sind der Punkt: Ziehen mit Zurücklegen dupliziert manche Zeilen und lässt andere aus.",
        ),
      },
      {
        caption: L(
          "Second source of randomness: at each split, a tree may only consider a random subset of features — say 4 of 16. Without this, every tree would start with the same dominant feature (debt ratio) and make the same mistakes. Forcing variety decorrelates the trees, which is what makes their average powerful.",
          "Seconda fonte di casualità: a ogni divisione, un albero può considerare solo un sottoinsieme casuale di feature, per esempio 4 su 16. Senza questo, ogni albero partirebbe dalla stessa feature dominante (rapporto debito) e farebbe gli stessi errori. Forzare la varietà decorrela gli alberi: è ciò che rende potente la loro media.",
          "Zweite Zufallsquelle: Bei jeder Teilung darf ein Baum nur eine zufällige Teilmenge der Merkmale betrachten — etwa 4 von 16. Ohne das begänne jeder Baum mit demselben dominanten Merkmal (Schuldenquote) und machte dieselben Fehler. Erzwungene Vielfalt dekorreliert die Bäume, und genau das macht ihren Mittelwert stark.",
        ),
        viz: {
          kind: "grid",
          rows: ["🟩⬜⬜🟩⬜⬜", "⬜🟩⬜⬜⬜🟩", "⬜⬜⬜⬜⬜⬜"],
          legend: [
            { swatch: "🟩", label: L("4 candidate features", "4 feature candidate", "4 Kandidatenmerkmale") },
            { swatch: "⬜", label: L("12 hidden this split", "12 nascoste in questa divisione", "12 bei dieser Teilung versteckt") },
          ],
        },
      },
      {
        caption: L(
          "Prediction: run the applicant through every tree. In a 7-tree toy forest, 5 vote 'approve' and 2 vote 'reject', so the forest approves with probability 5/7 ≈ 71%. Real forests use hundreds of trees; for regression they average the trees' numeric predictions instead of voting.",
          "Previsione: fai passare il richiedente in ogni albero. In una foresta giocattolo di 7 alberi, 5 votano 'approva' e 2 'rifiuta', quindi la foresta approva con probabilità 5/7 ≈ 71%. Le foreste vere usano centinaia di alberi; per la regressione mediano le previsioni numeriche invece di votare.",
          "Vorhersage: den Antragsteller durch jeden Baum laufen lassen. In einem Spielzeugwald aus 7 Bäumen stimmen 5 für 'genehmigen' und 2 für 'ablehnen', der Wald genehmigt also mit Wahrscheinlichkeit 5/7 ≈ 71 %. Echte Wälder nutzen Hunderte Bäume; bei Regression mitteln sie die Zahlenvorhersagen statt abzustimmen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("✅ approve votes", "✅ voti approva", "✅ Genehmigen-Stimmen"), value: 5 / 7, display: "5 / 7 ≈ 71%", tone: "good" },
            { label: L("🚫 reject votes", "🚫 voti rifiuta", "🚫 Ablehnen-Stimmen"), value: 2 / 7, display: "2 / 7 ≈ 29%", tone: "bad" },
          ],
        },
      },
      {
        caption: L(
          "Adding trees keeps helping, then plateaus: validation error might go 24% with 1 tree, 17% with 10, 14.5% with 100 and 14.3% with 500. Unlike deeper trees, more trees essentially never overfit — they just cost computation. The out-of-bag rows even give a free error estimate without a separate validation set.",
          "Aggiungere alberi continua ad aiutare, poi si stabilizza: l'errore di validazione potrebbe andare dal 24% con 1 albero al 17% con 10, 14,5% con 100 e 14,3% con 500. A differenza di alberi più profondi, più alberi quasi mai causano overfitting: costano solo calcolo. Le righe out-of-bag danno persino una stima gratuita dell'errore senza un validation set separato.",
          "Mehr Bäume helfen weiter und flachen dann ab: Der Validierungsfehler könnte von 24 % mit 1 Baum auf 17 % mit 10, 14,5 % mit 100 und 14,3 % mit 500 sinken. Anders als tiefere Bäume überanpassen mehr Bäume praktisch nie — sie kosten nur Rechenzeit. Die Out-of-Bag-Zeilen liefern sogar eine kostenlose Fehlerschätzung ohne separates Validierungsset.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("validation error", "errore di validazione", "Validierungsfehler"),
            points: [[0, 0.96], [0.15, 0.68], [0.4, 0.58], [0.7, 0.57], [1, 0.57]],
          }],
          xLabel: L("trees: 1 → 500", "alberi: 1 → 500", "Bäume: 1 → 500"),
          yLabel: L("error 14–24%", "errore 14–24%", "Fehler 14–24 %"),
        },
        stats: [[L("1 / 10 / 100 / 500", "1 / 10 / 100 / 500", "1 / 10 / 100 / 500"), "24% / 17% / 14.5% / 14.3%"]],
      },
      {
        caption: L(
          "A bonus: count how much each feature reduces impurity across all trees and you get feature importances — here debt ratio 34%, income 27%, employment years 15%, age 12%, others 12%. Forests are a strong default for tabular data, though they cannot extrapolate: asked about incomes far above training, every tree just returns its highest leaf value.",
          "Un bonus: conta quanto ogni feature riduce l'impurità in tutti gli alberi e ottieni le importanze — qui rapporto debito 34%, reddito 27%, anni di lavoro 15%, età 12%, altro 12%. Le foreste sono un default solido per dati tabulari, ma non estrapolano: con redditi molto sopra il training, ogni albero restituisce solo il valore della sua foglia più alta.",
          "Ein Bonus: Zähle, wie stark jedes Merkmal die Unreinheit über alle Bäume senkt, und du erhältst Merkmalswichtigkeiten — hier Schuldenquote 34 %, Einkommen 27 %, Beschäftigungsjahre 15 %, Alter 12 %, Rest 12 %. Wälder sind ein starker Standard für Tabellendaten, extrapolieren aber nicht: Bei Einkommen weit über dem Training gibt jeder Baum nur seinen höchsten Blattwert zurück.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("debt ratio", "rapporto debito", "Schuldenquote"), value: 0.34, display: "34%", tone: "active" },
            { label: L("income", "reddito", "Einkommen"), value: 0.27, display: "27%", tone: "active" },
            { label: L("employment yrs", "anni di lavoro", "Beschäftigungsjahre"), value: 0.15, display: "15%" },
            { label: L("age", "età", "Alter"), value: 0.12, display: "12%" },
            { label: L("others", "altro", "Rest"), value: 0.12, display: "12%", tone: "muted" },
          ],
        },
      },
    ],
  },

  "gradient-boosting": {
    steps: [
      {
        caption: L(
          "Boosting builds trees one after another, each fixing the previous ensemble's mistakes. Start dumb: predict the mean. For three houses priced 10, 12 and 20 (×10k €), the constant prediction is 14, with errors −4, −2, +6 and MSE = (16+4+36)/3 ≈ 18.7.",
          "Il boosting costruisce alberi uno dopo l'altro, ognuno corregge gli errori dell'ensemble precedente. Parti in modo stupido: prevedi la media. Per tre case da 10, 12 e 20 (×10k €), la previsione costante è 14, con errori −4, −2, +6 e MSE = (16+4+36)/3 ≈ 18,7.",
          "Boosting baut Bäume nacheinander, jeder korrigiert die Fehler des bisherigen Ensembles. Dumm starten: den Mittelwert vorhersagen. Für drei Häuser zu 10, 12 und 20 (×10k €) ist die konstante Vorhersage 14, mit Fehlern −4, −2, +6 und MSE = (16+4+36)/3 ≈ 18,7.",
        ),
        viz: {
          kind: "table",
          headers: [L("house", "casa", "Haus"), L("true y", "y vero", "wahres y"), L("prediction", "previsione", "Vorhersage"), L("residual", "residuo", "Residuum")],
          rows: [[L("A", "A", "A"), "10", "14", "−4"], ["B", "12", "14", "−2"], ["C", "20", "14", "+6"]],
        },
        stats: [[L("MSE", "MSE", "MSE"), "18.7"]],
      },
      {
        caption: L(
          "Now fit a shallow tree not to the prices, but to the residuals −4, −2, +6. Suppose it splits 'near centre?': houses A and B share a leaf predicting their mean residual −3, house C gets +6. This tree literally learns 'where the ensemble is wrong, and by how much'.",
          "Ora adatta un albero poco profondo non ai prezzi, ma ai residui −4, −2, +6. Supponi che divida su 'vicino al centro?': le case A e B condividono una foglia che prevede il loro residuo medio −3, la casa C ottiene +6. Questo albero impara letteralmente 'dove l'ensemble sbaglia, e di quanto'.",
          "Jetzt einen flachen Baum nicht an die Preise, sondern an die Residuen −4, −2, +6 anpassen. Er teile etwa bei 'zentrumsnah?': Häuser A und B teilen ein Blatt mit ihrem mittleren Residuum −3, Haus C erhält +6. Dieser Baum lernt buchstäblich 'wo das Ensemble falsch liegt und um wie viel'.",
        ),
        viz: {
          kind: "tree",
          levels: [
            [{ icon: "❓", label: L("near centre?", "vicino al centro?", "zentrumsnah?"), tone: "active" }],
            [
              { icon: "🏠", label: L("A, B → −3", "A, B → −3", "A, B → −3"), tone: "warn" },
              { icon: "🏠", label: L("C → +6", "C → +6", "C → +6"), tone: "warn" },
            ],
          ],
        },
      },
      {
        caption: L(
          "Add the tree, but shrunk by a learning rate η = 0.5 so no single tree dominates: predictions become 14 + 0.5·(−3) = 12.5, 12.5 and 14 + 0.5·6 = 17. Residuals shrink to −2.5, −0.5, +3 and MSE falls from 18.7 to 5.2 in one round.",
          "Aggiungi l'albero, ma ridotto da un learning rate η = 0,5 così nessun singolo albero domina: le previsioni diventano 14 + 0,5·(−3) = 12,5, 12,5 e 14 + 0,5·6 = 17. I residui si restringono a −2,5, −0,5, +3 e l'MSE scende da 18,7 a 5,2 in un solo round.",
          "Den Baum addieren, aber mit Lernrate η = 0,5 geschrumpft, damit kein einzelner Baum dominiert: Die Vorhersagen werden 14 + 0,5·(−3) = 12,5, 12,5 und 14 + 0,5·6 = 17. Die Residuen schrumpfen auf −2,5, −0,5, +3 und der MSE fällt in einer Runde von 18,7 auf 5,2.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "F₁(x) = 14 + 0.5 · tree₁(x)",
            "A: 12.5   B: 12.5   C: 17.0",
            "residuals: −2.5, −0.5, +3.0    MSE = 5.2",
          ],
        },
      },
      {
        caption: L(
          "Round two repeats the trick on the new residuals: a tree predicts −1.5 for A/B and +3 for C, half of it is added, giving 11.75, 11.75, 18.5 and MSE ≈ 1.8. Hundreds of such small corrections — this is XGBoost/LightGBM territory — gradually sculpt a very accurate model out of weak shallow trees.",
          "Il secondo round ripete il trucco sui nuovi residui: un albero prevede −1,5 per A/B e +3 per C, se ne aggiunge metà, ottenendo 11,75, 11,75, 18,5 e MSE ≈ 1,8. Centinaia di piccole correzioni così — territorio XGBoost/LightGBM — scolpiscono gradualmente un modello molto accurato da deboli alberi poco profondi.",
          "Runde zwei wiederholt den Trick auf den neuen Residuen: Ein Baum sagt −1,5 für A/B und +3 für C voraus, die Hälfte wird addiert, ergibt 11,75, 11,75, 18,5 und MSE ≈ 1,8. Hunderte solcher kleinen Korrekturen — XGBoost/LightGBM-Territorium — formen allmählich ein sehr genaues Modell aus schwachen flachen Bäumen.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("MSE", "MSE", "MSE"),
            points: [[0, 0.93], [0.25, 0.26], [0.5, 0.09], [0.75, 0.04], [1, 0.02]],
          }],
          xLabel: L("boosting rounds →", "round di boosting →", "Boosting-Runden →"),
          yLabel: L("training MSE", "MSE training", "Trainings-MSE"),
        },
        stats: [[L("MSE", "MSE", "MSE"), "18.7 → 5.2 → 1.8 → …"]],
      },
      {
        caption: L(
          "The catch: keep adding rounds and the ensemble eventually memorises noise, so validation error turns back up even as training error keeps falling. That is why boosting needs early stopping on a validation set — unlike random forests, more rounds can genuinely hurt. Smaller η (0.05) with more rounds usually generalises better than η = 0.5.",
          "L'inghippo: continuando ad aggiungere round, l'ensemble finisce per memorizzare il rumore, e l'errore di validazione risale anche se quello di training continua a scendere. Per questo il boosting richiede l'early stopping su un validation set: a differenza delle random forest, più round possono davvero danneggiare. Un η più piccolo (0,05) con più round di solito generalizza meglio di η = 0,5.",
          "Der Haken: Mit immer mehr Runden memoriert das Ensemble irgendwann Rauschen, und der Validierungsfehler steigt wieder, obwohl der Trainingsfehler weiter fällt. Darum braucht Boosting Early Stopping auf einem Validierungsset — anders als bei Random Forests können mehr Runden wirklich schaden. Kleineres η (0,05) mit mehr Runden generalisiert meist besser als η = 0,5.",
        ),
        viz: {
          kind: "curve",
          series: [
            { label: L("train", "training", "Training"), points: [[0, 0.9], [0.3, 0.4], [0.6, 0.15], [1, 0.03]], tone: "muted", dashed: true },
            { label: L("validation", "validazione", "Validierung"), points: [[0, 0.92], [0.3, 0.45], [0.55, 0.3], [0.75, 0.33], [1, 0.45]], tone: "bad" },
          ],
          marker: [0.55, 0.3],
          xLabel: L("rounds →", "round →", "Runden →"),
          yLabel: L("error", "errore", "Fehler"),
        },
        note: L(
          "★ = early-stopping point: stop where validation error is lowest.",
          "★ = punto di early stopping: fermati dove l'errore di validazione è minimo.",
          "★ = Early-Stopping-Punkt: dort stoppen, wo der Validierungsfehler minimal ist.",
        ),
      },
    ],
  },

  "support-vector-machines": {
    steps: [
      {
        caption: L(
          "Two classes of tumour samples, plotted by two gene-expression levels. Many straight lines could separate purple from pink. An SVM asks a stricter question: which line keeps the widest empty corridor — the margin — between itself and the nearest points of both classes?",
          "Due classi di campioni tumorali, rappresentate da due livelli di espressione genica. Molte rette potrebbero separare il viola dal rosa. Una SVM pone una domanda più severa: quale retta mantiene il corridoio vuoto più largo — il margine — tra sé e i punti più vicini di entrambe le classi?",
          "Zwei Klassen von Tumorproben, aufgetragen nach zwei Genexpressionswerten. Viele Geraden könnten Violett von Rosa trennen. Eine SVM fragt strenger: Welche Linie hält den breitesten leeren Korridor — den Margin — zwischen sich und den nächsten Punkten beider Klassen?",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.15, y: 0.35, group: 0 }, { x: 0.25, y: 0.55, group: 0 },
            { x: 0.45, y: 0.35, group: 0 }, { x: 0.2, y: 0.15, group: 0 },
            { x: 0.55, y: 0.65, group: 1 }, { x: 0.75, y: 0.45, group: 1 },
            { x: 0.8, y: 0.75, group: 1 }, { x: 0.65, y: 0.9, group: 1 },
          ],
          xLabel: L("gene A →", "gene A →", "Gen A →"),
          yLabel: L("gene B →", "gene B →", "Gen B →"),
        },
      },
      {
        caption: L(
          "The winning boundary is the dashed line x + y = 1. Four points sit exactly on the corridor edges — two purple with x + y = 0.8, two pink with x + y = 1.2. These are the support vectors: delete every other point and the boundary would not move at all.",
          "Il confine vincente è la retta tratteggiata x + y = 1. Quattro punti stanno esattamente sui bordi del corridoio: due viola con x + y = 0,8, due rosa con x + y = 1,2. Sono i vettori di supporto: cancella tutti gli altri punti e il confine non si sposterebbe affatto.",
          "Die gewinnende Grenze ist die gestrichelte Linie x + y = 1. Vier Punkte sitzen exakt auf den Korridorrändern — zwei violette mit x + y = 0,8, zwei rosa mit x + y = 1,2. Das sind die Support Vectors: Lösche alle anderen Punkte, und die Grenze würde sich überhaupt nicht bewegen.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.15, y: 0.35, group: 0 }, { x: 0.25, y: 0.55, group: 0, label: "SV", big: true },
            { x: 0.45, y: 0.35, group: 0, label: "SV", big: true }, { x: 0.2, y: 0.15, group: 0 },
            { x: 0.55, y: 0.65, group: 1, label: "SV", big: true }, { x: 0.75, y: 0.45, group: 1, label: "SV", big: true },
            { x: 0.8, y: 0.75, group: 1 }, { x: 0.65, y: 0.9, group: 1 },
          ],
          line: [0.15, 0.85, 0.85, 0.15],
          xLabel: L("gene A →", "gene A →", "Gen A →"),
          yLabel: L("gene B →", "gene B →", "Gen B →"),
        },
      },
      {
        caption: L(
          "Write the boundary as w·x + b = 0 with w = (5, 5), b = −5. The margin width is 2/‖w‖ = 2/√50 ≈ 0.28 in these units, and maximising it is a form of regularisation: a wide corridor means small measurement noise cannot flip a classification. A new sample (0.7, 0.6) scores 5·0.7 + 5·0.6 − 5 = +1.5 > 0, so it is pink.",
          "Scrivi il confine come w·x + b = 0 con w = (5, 5), b = −5. La larghezza del margine è 2/‖w‖ = 2/√50 ≈ 0,28 in queste unità, e massimizzarla è una forma di regolarizzazione: un corridoio largo significa che un piccolo rumore di misura non può ribaltare una classificazione. Un nuovo campione (0,7, 0,6) ottiene 5·0,7 + 5·0,6 − 5 = +1,5 > 0, quindi è rosa.",
          "Die Grenze als w·x + b = 0 schreiben, mit w = (5, 5), b = −5. Die Margin-Breite ist 2/‖w‖ = 2/√50 ≈ 0,28 in diesen Einheiten, und sie zu maximieren ist eine Form der Regularisierung: Ein breiter Korridor heißt, kleines Messrauschen kann keine Klassifikation kippen. Eine neue Probe (0,7, 0,6) erhält 5·0,7 + 5·0,6 − 5 = +1,5 > 0, ist also rosa.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "w = (5, 5),  b = −5",
            "margin = 2/‖w‖ = 2/√50 ≈ 0.28",
            "score(0.7, 0.6) = 3.5 + 3.0 − 5 = +1.5  →  pink",
          ],
        },
      },
      {
        caption: L(
          "Real data overlaps, so violations are allowed at a price set by C. Small C: a wide margin, tolerating a few points inside the corridor or even misclassified. Large C: the boundary contorts to classify every training point correctly, shrinking the margin and risking overfitting. C is tuned by cross-validation.",
          "I dati reali si sovrappongono, quindi le violazioni sono permesse a un prezzo fissato da C. C piccolo: margine largo, tollerando qualche punto nel corridoio o perfino mal classificato. C grande: il confine si contorce per classificare correttamente ogni punto di training, restringendo il margine e rischiando overfitting. C si tara con la cross-validation.",
          "Echte Daten überlappen, also sind Verletzungen erlaubt, zu einem Preis, den C festlegt. Kleines C: breiter Margin, der einige Punkte im Korridor oder sogar falsch klassifiziert toleriert. Großes C: Die Grenze verbiegt sich, um jeden Trainingspunkt korrekt zu klassifizieren, schrumpft den Margin und riskiert Überanpassung. C wird per Kreuzvalidierung eingestellt.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("small C", "C piccolo", "kleines C"),
            lines: [
              L("wide margin", "margine largo", "breiter Margin"),
              L("some violations OK", "qualche violazione OK", "einige Verletzungen OK"),
              L("smoother, generalises", "più liscio, generalizza", "glatter, generalisiert"),
            ],
            tone: "good",
          },
          right: {
            title: L("large C", "C grande", "großes C"),
            lines: [
              L("narrow margin", "margine stretto", "schmaler Margin"),
              L("every point correct", "ogni punto corretto", "jeder Punkt korrekt"),
              L("overfitting risk", "rischio overfitting", "Überanpassungsrisiko"),
            ],
            tone: "warn",
          },
        },
      },
      {
        caption: L(
          "When no line separates the classes — say pink forms a ring around purple — the kernel trick lifts data into a higher-dimensional space where a hyperplane works, which looks like a curved boundary back here. An RBF kernel K(x, z) = exp(−γ‖x−z‖²) measures similarity: nearby points get K near 1, distant ones near 0, all without explicitly computing the lift.",
          "Quando nessuna retta separa le classi — per esempio il rosa forma un anello intorno al viola — il kernel trick solleva i dati in uno spazio a più dimensioni dove un iperpiano funziona, il che qui appare come un confine curvo. Un kernel RBF K(x, z) = exp(−γ‖x−z‖²) misura la similarità: punti vicini hanno K vicino a 1, lontani vicino a 0, tutto senza calcolare esplicitamente il sollevamento.",
          "Wenn keine Linie die Klassen trennt — etwa bildet Rosa einen Ring um Violett —, hebt der Kernel-Trick die Daten in einen höherdimensionalen Raum, wo eine Hyperebene funktioniert, was hier wie eine gekrümmte Grenze aussieht. Ein RBF-Kernel K(x, z) = exp(−γ‖x−z‖²) misst Ähnlichkeit: Nahe Punkte erhalten K nahe 1, ferne nahe 0, ganz ohne die Hebung explizit zu berechnen.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.45, y: 0.5, group: 0 }, { x: 0.55, y: 0.45, group: 0 },
            { x: 0.5, y: 0.58, group: 0 },
            { x: 0.2, y: 0.5, group: 1 }, { x: 0.8, y: 0.5, group: 1 },
            { x: 0.5, y: 0.15, group: 1 }, { x: 0.5, y: 0.85, group: 1 },
            { x: 0.28, y: 0.78, group: 1 }, { x: 0.72, y: 0.22, group: 1 },
          ],
          xLabel: L("gene A →", "gene A →", "Gen A →"),
          yLabel: L("gene B →", "gene B →", "Gen B →"),
        },
        note: L(
          "The score +1.5 is a signed distance, not a probability — SVMs need extra calibration (e.g. Platt scaling) for probabilities.",
          "Il punteggio +1,5 è una distanza con segno, non una probabilità: le SVM richiedono una calibrazione extra (per esempio Platt scaling) per le probabilità.",
          "Der Score +1,5 ist ein vorzeichenbehafteter Abstand, keine Wahrscheinlichkeit — SVMs brauchen für Wahrscheinlichkeiten extra Kalibrierung (z. B. Platt Scaling).",
        ),
      },
    ],
  },

  "naive-bayes": {
    steps: [
      {
        caption: L(
          "A spam filter trained on 1000 emails: 400 spam, 600 ham, so the priors are P(spam) = 0.40 and P(ham) = 0.60. Counting words gives likelihoods: 'free' appears in 240/400 spam (0.60) but only 30/600 ham (0.05); 'lottery' in 200/400 spam (0.50) versus 12/600 ham (0.02). Training is literally just counting.",
          "Un filtro antispam addestrato su 1000 email: 400 spam, 600 legittime, quindi le prior sono P(spam) = 0,40 e P(ham) = 0,60. Contando le parole si ottengono le verosimiglianze: 'gratis' appare in 240/400 spam (0,60) ma solo 30/600 ham (0,05); 'lotteria' in 200/400 spam (0,50) contro 12/600 ham (0,02). L'addestramento è letteralmente solo contare.",
          "Ein Spamfilter, trainiert auf 1000 E-Mails: 400 Spam, 600 Ham, die Prioren sind also P(Spam) = 0,40 und P(Ham) = 0,60. Wörter zählen liefert Likelihoods: 'gratis' steht in 240/400 Spam (0,60), aber nur 30/600 Ham (0,05); 'Lotterie' in 200/400 Spam (0,50) gegenüber 12/600 Ham (0,02). Training ist buchstäblich nur Zählen.",
        ),
        viz: {
          kind: "table",
          headers: [L("", "", ""), L("P(word | spam)", "P(parola | spam)", "P(Wort | Spam)"), L("P(word | ham)", "P(parola | ham)", "P(Wort | Ham)")],
          rows: [
            [L("'free'", "'gratis'", "'gratis'"), "240/400 = 0.60", "30/600 = 0.05"],
            [L("'lottery'", "'lotteria'", "'Lotterie'"), "200/400 = 0.50", "12/600 = 0.02"],
            [L("prior", "prior", "Prior"), "0.40", "0.60"],
          ],
        },
      },
      {
        caption: L(
          "A new email contains both 'free' and 'lottery'. Naive Bayes multiplies prior × likelihoods, pretending the words are independent given the class: spam score = 0.40 · 0.60 · 0.50 = 0.120; ham score = 0.60 · 0.05 · 0.02 = 0.0006. Spam wins by a factor of 200.",
          "Una nuova email contiene sia 'gratis' sia 'lotteria'. Naive Bayes moltiplica prior × verosimiglianze, fingendo che le parole siano indipendenti data la classe: punteggio spam = 0,40 · 0,60 · 0,50 = 0,120; punteggio ham = 0,60 · 0,05 · 0,02 = 0,0006. Lo spam vince di un fattore 200.",
          "Eine neue E-Mail enthält sowohl 'gratis' als auch 'Lotterie'. Naive Bayes multipliziert Prior × Likelihoods und tut so, als seien die Wörter gegeben die Klasse unabhängig: Spam-Score = 0,40 · 0,60 · 0,50 = 0,120; Ham-Score = 0,60 · 0,05 · 0,02 = 0,0006. Spam gewinnt um den Faktor 200.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "score(spam) = 0.40 · 0.60 · 0.50 = 0.1200",
            "score(ham)  = 0.60 · 0.05 · 0.02 = 0.0006",
            "ratio = 0.12 / 0.0006 = 200 : 1",
          ],
        },
      },
      {
        caption: L(
          "Normalising the two scores into probabilities: P(spam | words) = 0.12 / (0.12 + 0.0006) ≈ 99.5%. With only the word 'free' it would be 0.24/(0.24+0.03) ≈ 88.9% — each extra suspicious word multiplies the evidence, which is why the filter gets so confident so fast.",
          "Normalizzando i due punteggi in probabilità: P(spam | parole) = 0,12 / (0,12 + 0,0006) ≈ 99,5%. Con la sola parola 'gratis' sarebbe 0,24/(0,24+0,03) ≈ 88,9%: ogni parola sospetta in più moltiplica l'evidenza, ed è per questo che il filtro diventa così sicuro così in fretta.",
          "Die beiden Scores zu Wahrscheinlichkeiten normiert: P(Spam | Wörter) = 0,12 / (0,12 + 0,0006) ≈ 99,5 %. Nur mit dem Wort 'gratis' wären es 0,24/(0,24+0,03) ≈ 88,9 % — jedes weitere verdächtige Wort multipliziert die Evidenz, darum wird der Filter so schnell so sicher.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("📩 spam", "📩 spam", "📩 Spam"), value: 0.995, display: "99.5%", tone: "bad" },
            { label: L("✉️ ham", "✉️ legittima", "✉️ Ham"), value: 0.005, display: "0.5%", tone: "good" },
          ],
        },
      },
      {
        caption: L(
          "Two practical fixes. First, multiplying hundreds of small probabilities underflows to zero, so implementations add log-probabilities instead: ln(0.12) ≈ −2.12 versus ln(0.0006) ≈ −7.42. Second, a word never seen in spam would give likelihood 0 and veto the whole class, so smoothing replaces 0/400 with (0+1)/(400+2) ≈ 0.0025.",
          "Due correzioni pratiche. Primo: moltiplicare centinaia di piccole probabilità va in underflow a zero, quindi le implementazioni sommano i logaritmi: ln(0,12) ≈ −2,12 contro ln(0,0006) ≈ −7,42. Secondo: una parola mai vista nello spam darebbe verosimiglianza 0 e porrebbe il veto all'intera classe, quindi lo smoothing sostituisce 0/400 con (0+1)/(400+2) ≈ 0,0025.",
          "Zwei praktische Korrekturen. Erstens unterläuft das Multiplizieren Hunderter kleiner Wahrscheinlichkeiten gegen null, also addieren Implementierungen Log-Wahrscheinlichkeiten: ln(0,12) ≈ −2,12 gegenüber ln(0,0006) ≈ −7,42. Zweitens ergäbe ein nie in Spam gesehenes Wort Likelihood 0 und ein Veto gegen die ganze Klasse, also ersetzt Glättung 0/400 durch (0+1)/(400+2) ≈ 0,0025.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "log-score(spam) = ln 0.40 + ln 0.60 + ln 0.50 ≈ −2.12",
            "log-score(ham)  = ln 0.60 + ln 0.05 + ln 0.02 ≈ −7.42",
            "smoothing: (0+1)/(400+2) ≈ 0.0025  (never exactly 0)",
          ],
        },
      },
      {
        caption: L(
          "The 'naive' part: 'free' and 'lottery' are not independent — spam campaigns use both together, so the evidence gets double-counted and 99.5% is overconfident. Yet the ranking (spam ≫ ham) is usually right, which is all a filter needs. That is why this 1960s method still works well on text with thousands of sparse word features.",
          "La parte 'naive' (ingenua): 'gratis' e 'lotteria' non sono indipendenti — le campagne spam le usano insieme, quindi l'evidenza viene contata due volte e il 99,5% è troppo sicuro. Eppure l'ordinamento (spam ≫ ham) è di solito giusto, ed è tutto ciò che serve a un filtro. Per questo questo metodo degli anni '60 funziona ancora bene sui testi con migliaia di feature-parola sparse.",
          "Der 'naive' Teil: 'gratis' und 'Lotterie' sind nicht unabhängig — Spamkampagnen nutzen beide zusammen, die Evidenz wird doppelt gezählt und 99,5 % ist übermütig. Trotzdem stimmt die Rangfolge (Spam ≫ Ham) meist, und mehr braucht ein Filter nicht. Darum funktioniert diese Methode aus den 1960ern noch immer gut bei Text mit Tausenden spärlicher Wortmerkmale.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("model believes", "il modello crede", "das Modell glaubt"),
            lines: [
              L("words independent", "parole indipendenti", "Wörter unabhängig"),
              L("P(spam) = 99.5%", "P(spam) = 99.5%", "P(spam) = 99.5%"),
            ],
            tone: "warn",
          },
          right: {
            title: L("reality", "realtà", "Realität"),
            lines: [
              L("words come in packages", "le parole arrivano in pacchetti", "Wörter kommen in Paketen"),
              L("true P maybe 95% — still spam", "P vera forse 95% — sempre spam", "wahres P vielleicht 95 % — immer noch Spam"),
            ],
            tone: "good",
          },
        },
      },
    ],
  },

  "k-means-clustering": {
    steps: [
      {
        caption: L(
          "No labels here: six customers plotted by visits and spending (scaled 0–10). K-means with k = 2 starts by placing two centroids — here at (1, 1) and (9, 9), the ✕ marks. The goal is to discover the two natural groups: occasional small spenders and frequent big spenders.",
          "Qui niente etichette: sei clienti rappresentati per visite e spesa (scalati 0–10). K-means con k = 2 parte piazzando due centroidi — qui in (1, 1) e (9, 9), i segni ✕. L'obiettivo è scoprire i due gruppi naturali: acquirenti occasionali piccoli e acquirenti frequenti grandi.",
          "Keine Labels hier: sechs Kunden nach Besuchen und Ausgaben (skaliert 0–10). K-Means mit k = 2 setzt zuerst zwei Zentroiden — hier bei (1, 1) und (9, 9), die ✕-Marken. Ziel ist, die zwei natürlichen Gruppen zu entdecken: gelegentliche Kleinausgeber und häufige Großausgeber.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.1, y: 0.1, group: 2 }, { x: 0.1, y: 0.2, group: 2 },
            { x: 0.2, y: 0.1, group: 2 }, { x: 0.8, y: 0.8, group: 2 },
            { x: 0.8, y: 0.9, group: 2 }, { x: 0.9, y: 0.8, group: 2 },
          ],
          centers: [{ x: 0.1, y: 0.1, group: 0 }, { x: 0.9, y: 0.9, group: 1 }],
          xLabel: L("visits →", "visite →", "Besuche →"),
          yLabel: L("spending →", "spesa →", "Ausgaben →"),
        },
      },
      {
        caption: L(
          "Step 1 — assign: each customer joins the nearest centroid. The three bottom-left customers go to centroid A, the three top-right to centroid B. The total squared distance to the assigned centroids (the inertia) is 6.0: for example (8, 9) is 1² + 0² = 1 from (9, 9).",
          "Passo 1 — assegnazione: ogni cliente si unisce al centroide più vicino. I tre in basso a sinistra vanno al centroide A, i tre in alto a destra al centroide B. La distanza quadratica totale dai centroidi assegnati (l'inerzia) è 6,0: per esempio (8, 9) dista 1² + 0² = 1 da (9, 9).",
          "Schritt 1 — Zuordnung: Jeder Kunde geht zum nächsten Zentroiden. Die drei unten links zu Zentroid A, die drei oben rechts zu Zentroid B. Die gesamte quadrierte Distanz zu den zugeordneten Zentroiden (die Inertia) beträgt 6,0: Etwa ist (8, 9) um 1² + 0² = 1 von (9, 9) entfernt.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.1, y: 0.1, group: 0 }, { x: 0.1, y: 0.2, group: 0 },
            { x: 0.2, y: 0.1, group: 0 }, { x: 0.8, y: 0.8, group: 1 },
            { x: 0.8, y: 0.9, group: 1 }, { x: 0.9, y: 0.8, group: 1 },
          ],
          centers: [{ x: 0.1, y: 0.1, group: 0 }, { x: 0.9, y: 0.9, group: 1 }],
          xLabel: L("visits →", "visite →", "Besuche →"),
          yLabel: L("spending →", "spesa →", "Ausgaben →"),
        },
        stats: [[L("inertia", "inerzia", "Inertia"), "6.0"]],
      },
      {
        caption: L(
          "Step 2 — update: move each centroid to the mean of its members. A moves from (1, 1) to (1.33, 1.33), B from (9, 9) to (8.33, 8.33). Inertia drops from 6.0 to 2.67. Then re-assign: nobody switches sides, the centroids stop moving, and the algorithm has converged.",
          "Passo 2 — aggiornamento: sposta ogni centroide sulla media dei suoi membri. A si muove da (1, 1) a (1,33, 1,33), B da (9, 9) a (8,33, 8,33). L'inerzia scende da 6,0 a 2,67. Poi riassegna: nessuno cambia lato, i centroidi smettono di muoversi e l'algoritmo è convergito.",
          "Schritt 2 — Update: Jeden Zentroiden auf den Mittelwert seiner Mitglieder setzen. A wandert von (1, 1) nach (1,33, 1,33), B von (9, 9) nach (8,33, 8,33). Die Inertia fällt von 6,0 auf 2,67. Dann neu zuordnen: Niemand wechselt die Seite, die Zentroiden stehen still, der Algorithmus ist konvergiert.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.1, y: 0.1, group: 0 }, { x: 0.1, y: 0.2, group: 0 },
            { x: 0.2, y: 0.1, group: 0 }, { x: 0.8, y: 0.8, group: 1 },
            { x: 0.8, y: 0.9, group: 1 }, { x: 0.9, y: 0.8, group: 1 },
          ],
          centers: [{ x: 0.133, y: 0.133, group: 0 }, { x: 0.833, y: 0.833, group: 1 }],
          xLabel: L("visits →", "visite →", "Besuche →"),
          yLabel: L("spending →", "spesa →", "Ausgaben →"),
        },
        stats: [[L("inertia", "inerzia", "Inertia"), "6.0 → 2.67 ✓"]],
      },
      {
        caption: L(
          "But who chose k = 2? Try several k and plot inertia: it always decreases (with k = n it is zero), so look for the 'elbow' where extra clusters stop paying off. In a bigger customer dataset, inertia might go 120 → 55 → 32 → 24 → 20 for k = 1…5; the bend at k = 3 suggests three segments.",
          "Ma chi ha scelto k = 2? Prova diversi k e rappresenta l'inerzia: diminuisce sempre (con k = n è zero), quindi cerca il 'gomito' dove i cluster extra smettono di convenire. In un dataset clienti più grande, l'inerzia potrebbe andare 120 → 55 → 32 → 24 → 20 per k = 1…5; la piega a k = 3 suggerisce tre segmenti.",
          "Aber wer wählte k = 2? Mehrere k ausprobieren und die Inertia auftragen: Sie sinkt immer (bei k = n ist sie null), also den 'Ellbogen' suchen, wo zusätzliche Cluster sich nicht mehr lohnen. In einem größeren Kundendatensatz könnte die Inertia 120 → 55 → 32 → 24 → 20 für k = 1…5 laufen; der Knick bei k = 3 spricht für drei Segmente.",
        ),
        viz: {
          kind: "curve",
          series: [{
            label: L("inertia", "inerzia", "Inertia"),
            points: [[0.05, 0.95], [0.28, 0.44], [0.5, 0.26], [0.72, 0.19], [0.95, 0.16]],
          }],
          marker: [0.5, 0.26],
          xLabel: L("k = 1 … 5", "k = 1 … 5", "k = 1 … 5"),
          yLabel: L("inertia", "inerzia", "Inertia"),
        },
      },
      {
        caption: L(
          "Two warnings. First, scaling: if spending were in euros (0–500) and visits 0–10, distance would be almost pure spending and the clusters would ignore visits — scale features first. Second, different random starting centroids can converge to different clusterings, so implementations run k-means several times (k-means++ seeding helps) and keep the lowest inertia.",
          "Due avvertenze. Primo, la scalatura: se la spesa fosse in euro (0–500) e le visite 0–10, la distanza sarebbe quasi solo spesa e i cluster ignorerebbero le visite: scala prima le feature. Secondo, centroidi iniziali casuali diversi possono convergere a clusterizzazioni diverse, quindi le implementazioni eseguono k-means più volte (l'inizializzazione k-means++ aiuta) e tengono l'inerzia più bassa.",
          "Zwei Warnungen. Erstens Skalierung: Wären Ausgaben in Euro (0–500) und Besuche 0–10, bestünde die Distanz fast nur aus Ausgaben und die Cluster ignorierten Besuche — Merkmale zuerst skalieren. Zweitens können verschiedene zufällige Startzentroiden zu verschiedenen Clusterungen konvergieren, also läuft K-Means in der Praxis mehrmals (k-means++-Seeding hilft) und behält die niedrigste Inertia.",
        ),
        viz: {
          kind: "cycle",
          items: [
            { icon: "🎲", label: L("seed", "inizializza", "Start"), tone: "active" },
            { icon: "🧲", label: L("assign", "assegna", "zuordnen") },
            { icon: "✕", label: L("move ✕", "sposta ✕", "✕ bewegen") },
            { icon: "🔁", label: L("repeat", "ripeti", "wiederholen") },
          ],
          active: 0,
        },
        note: L(
          "K-means assumes roughly spherical, similar-sized clusters; rings or long chains get chopped up wrongly.",
          "K-means assume cluster circa sferici e di dimensioni simili; anelli o lunghe catene vengono tagliati male.",
          "K-Means nimmt ungefähr kugelförmige, ähnlich große Cluster an; Ringe oder lange Ketten werden falsch zerschnitten.",
        ),
      },
    ],
  },

  "pca-dimensionality-reduction": {
    steps: [
      {
        caption: L(
          "Height and weight of students, both standardised (mean 0, spread 1). The cloud is a tilted ellipse: taller students tend to be heavier, correlation 0.8. PCA looks for new axes aligned with the cloud itself, so that most variation sits on the first axis.",
          "Altezza e peso di studenti, entrambi standardizzati (media 0, dispersione 1). La nuvola è un'ellisse inclinata: gli studenti più alti tendono a essere più pesanti, correlazione 0,8. La PCA cerca nuovi assi allineati con la nuvola stessa, in modo che la maggior parte della variazione stia sul primo asse.",
          "Größe und Gewicht von Schülern, beide standardisiert (Mittelwert 0, Streuung 1). Die Wolke ist eine geneigte Ellipse: Größere Schüler sind tendenziell schwerer, Korrelation 0,8. PCA sucht neue Achsen entlang der Wolke selbst, sodass der größte Teil der Variation auf der ersten Achse liegt.",
        ),
        viz: {
          kind: "scatter",
          points: [
            { x: 0.15, y: 0.25, group: 0 }, { x: 0.25, y: 0.2, group: 0 },
            { x: 0.35, y: 0.45, group: 0 }, { x: 0.45, y: 0.4, group: 0 },
            { x: 0.55, y: 0.65, group: 0 }, { x: 0.65, y: 0.55, group: 0 },
            { x: 0.75, y: 0.85, group: 0 }, { x: 0.85, y: 0.75, group: 0 },
          ],
          line: [0.1, 0.1, 0.9, 0.9],
          xLabel: L("height (z) →", "altezza (z) →", "Größe (z) →"),
          yLabel: L("weight (z) →", "peso (z) →", "Gewicht (z) →"),
        },
      },
      {
        caption: L(
          "The covariance matrix summarises the cloud: variances 1 and 1 on the diagonal, covariance 0.8 off it. PCA finds its eigenvectors — the directions along which the cloud stretches — and eigenvalues, the variance along each direction: here 1.8 along the diagonal and 0.2 across it.",
          "La matrice di covarianza riassume la nuvola: varianze 1 e 1 sulla diagonale, covarianza 0,8 fuori. La PCA trova i suoi autovettori — le direzioni lungo cui la nuvola si allunga — e gli autovalori, la varianza lungo ciascuna direzione: qui 1,8 lungo la diagonale e 0,2 trasversalmente.",
          "Die Kovarianzmatrix fasst die Wolke zusammen: Varianzen 1 und 1 auf der Diagonalen, Kovarianz 0,8 daneben. PCA findet ihre Eigenvektoren — die Richtungen, entlang derer sich die Wolke streckt — und Eigenwerte, die Varianz entlang jeder Richtung: hier 1,8 entlang der Diagonalen und 0,2 quer dazu.",
        ),
        viz: {
          kind: "matrix",
          rowLabels: [L("height", "altezza", "Größe"), L("weight", "peso", "Gewicht")],
          colLabels: [L("height", "altezza", "Größe"), L("weight", "peso", "Gewicht")],
          cells: [[1, 0.8], [0.8, 1]],
          heat: true,
        },
        stats: [[L("eigenvalues", "autovalori", "Eigenwerte"), "λ₁ = 1.8,  λ₂ = 0.2"]],
      },
      {
        caption: L(
          "Total variance is 1.8 + 0.2 = 2.0, so PC1 (the diagonal, direction (0.71, 0.71)) explains 1.8/2.0 = 90% of all variation and PC2 only 10%. 'Overall body size' is essentially one number; the second component is just the tall-but-light versus short-but-heavy residual.",
          "La varianza totale è 1,8 + 0,2 = 2,0, quindi PC1 (la diagonale, direzione (0,71, 0,71)) spiega 1,8/2,0 = 90% di tutta la variazione e PC2 solo il 10%. La 'taglia corporea complessiva' è essenzialmente un solo numero; la seconda componente è solo il residuo alto-ma-leggero contro basso-ma-pesante.",
          "Die Gesamtvarianz ist 1,8 + 0,2 = 2,0, PC1 (die Diagonale, Richtung (0,71, 0,71)) erklärt also 1,8/2,0 = 90 % der gesamten Variation und PC2 nur 10 %. 'Gesamtkörpergröße' ist im Wesentlichen eine Zahl; die zweite Komponente ist nur das Residuum groß-aber-leicht gegen klein-aber-schwer.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("PC1: body size", "PC1: taglia", "PC1: Körpergröße"), value: 0.9, display: "90%", tone: "active" },
            { label: L("PC2: tall-light vs short-heavy", "PC2: alto-leggero vs basso-pesante", "PC2: groß-leicht vs klein-schwer"), value: 0.1, display: "10%", tone: "muted" },
          ],
        },
      },
      {
        caption: L(
          "Project a student with z-scores (1.5, 1.0) onto the components: PC1 score = 0.71·1.5 + 0.71·1.0 ≈ 1.77, PC2 score = 0.71·1.5 − 0.71·1.0 ≈ 0.35. Keeping only PC1 reconstructs them as (1.25, 1.25) — close to (1.5, 1.0), having thrown away just the 10%-variance direction.",
          "Proietta uno studente con z-score (1,5, 1,0) sulle componenti: punteggio PC1 = 0,71·1,5 + 0,71·1,0 ≈ 1,77, punteggio PC2 = 0,71·1,5 − 0,71·1,0 ≈ 0,35. Tenendo solo PC1 lo si ricostruisce come (1,25, 1,25) — vicino a (1,5, 1,0), avendo buttato via solo la direzione con il 10% di varianza.",
          "Einen Schüler mit z-Werten (1,5, 1,0) auf die Komponenten projizieren: PC1-Score = 0,71·1,5 + 0,71·1,0 ≈ 1,77, PC2-Score = 0,71·1,5 − 0,71·1,0 ≈ 0,35. Nur PC1 zu behalten rekonstruiert ihn als (1,25, 1,25) — nahe an (1,5, 1,0), weggeworfen wurde nur die Richtung mit 10 % Varianz.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "PC1 = 0.71·1.5 + 0.71·1.0 ≈ 1.77   (keep)",
            "PC2 = 0.71·1.5 − 0.71·1.0 ≈ 0.35   (drop)",
            "reconstruction ≈ 1.77 · (0.71, 0.71) = (1.25, 1.25)",
          ],
        },
      },
      {
        caption: L(
          "With 10 features the same idea scales: if components explain 45%, 20%, 12%, 8%, … then keeping 4 components retains 85% of the variance in 4 numbers instead of 10 — faster training, less overfitting, plottable data. Two caveats: standardise first or large-unit features hijack PC1, and components are linear mixes, so interpret them with care (their sign is arbitrary, too).",
          "Con 10 feature la stessa idea scala: se le componenti spiegano 45%, 20%, 12%, 8%, … tenere 4 componenti conserva l'85% della varianza in 4 numeri invece di 10: addestramento più veloce, meno overfitting, dati rappresentabili. Due avvertenze: standardizza prima, o le feature con unità grandi sequestrano PC1, e le componenti sono miscele lineari, quindi interpretale con cautela (anche il loro segno è arbitrario).",
          "Mit 10 Merkmalen skaliert dieselbe Idee: Erklären die Komponenten 45 %, 20 %, 12 %, 8 %, …, behalten 4 Komponenten 85 % der Varianz in 4 statt 10 Zahlen — schnelleres Training, weniger Überanpassung, darstellbare Daten. Zwei Warnungen: Zuerst standardisieren, sonst kapern Merkmale mit großen Einheiten PC1, und Komponenten sind lineare Mischungen, also vorsichtig interpretieren (auch ihr Vorzeichen ist willkürlich).",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("PC1", "PC1", "PC1"), value: 0.45, display: "45%", tone: "active" },
            { label: L("PC2", "PC2", "PC2"), value: 0.2, display: "20%", tone: "active" },
            { label: L("PC3", "PC3", "PC3"), value: 0.12, display: "12%", tone: "active" },
            { label: L("PC4", "PC4", "PC4"), value: 0.08, display: "8%", tone: "active" },
            { label: L("PC5–10", "PC5–10", "PC5–10"), value: 0.15, display: "15%", tone: "muted" },
          ],
        },
        stats: [[L("kept variance (4 PCs)", "varianza tenuta (4 PC)", "behaltene Varianz (4 PCs)"), "85%"]],
      },
    ],
  },
};
