import type { ChallengeStrings } from "../challenge-types";

export const DE: ChallengeStrings = {
  common: {
    score: "Punktzahl",
    passMark: "Bestehensgrenze",
    attempt: "Versuch",
    attempts: "Versuche",
    run: "Simulation ausführen",
    test: "Auswerten",
    train: "Trainieren und validieren",
    passed: "Challenge abgeschlossen",
    notYet: "Unter der Bestehensgrenze — nutze das Feedback und überarbeite das Design.",
    budget: "Budget",
    credits: "Credits",
    spent: "ausgegeben",
    remaining: "übrig",
    overBudget: "Budget überschritten: Entferne etwas, bevor du auswertest.",
    useHint: "Hinweis verwenden (−10 XP)",
    hintUsed: "Hinweis verwendet (−10 XP)",
    firstTry: "Bonus für den ersten Versuch verfügbar: +15 XP",
    xpNote: "XP skalieren mit deiner Punktzahl. Bestehen im ersten Versuch gibt +15 XP; ein Hinweis kostet 10 XP.",
    selected: "ausgewählt",
    maxSelect: "wähle bis zu",
    feedback: "Was die Simulation ergeben hat",
  },
  challenges: {
    "data-lab": {
      title: "Data Lab: Erkennung seltener Ereignisse",
      intro:
        "Ein Zahlungsdienstleister muss betrügerische Transaktionen markieren. Betrug macht nur 2 % des Transaktionsvolumens aus, das Modell läuft auf Daten des nächsten Quartals von neuen Händlern, und du hast 100 Credits, um den Datensatz zu verbessern. Accuracy lässt sich hier leicht fälschen: Alles als „legitim“ vorherzusagen ergibt 98 %.",
      goal: "Erreiche mindestens 80/100 Punkte, indem du Budget, Leakage, Distribution Shift und eine für eine seltene Klasse geeignete Metrik in Einklang bringst.",
      hint: "Investiere zuerst in die zwei Dinge, die Geld später nicht reparieren kann: repräsentative Positivbeispiele und einsatznahe Daten. Suche dann nach jedem Feature, das zum Vorhersagezeitpunkt nicht existieren würde.",
      labels: {
        recall: "Geschätzter Recall für Betrug",
        precision: "Geschätzte Precision",
        leakage: "Leakage- / Shift-Risiko",
        low: "niedrig",
        medium: "mittel",
        high: "hoch",
      },
      groups: [
        {
          title: "1 · Gib das Datenbudget von 100 Credits aus",
          hint: "Wähle eine beliebige Kombination, die ins Budget passt. Nicht ausgegebene Credits bringen nichts.",
          options: [
            { id: "rare", label: "Mehr bestätigte Betrugsfälle sammeln und labeln", desc: "35 Credits · die 2-%-Klasse oversamplen", why: "Mehr echte Positivbeispiele sind die knappste Ressource: Ohne sie sieht das Modell das Muster, das es erkennen muss, kaum." },
            { id: "deployment", label: "Transaktionen von neuen Händlern und unter Bedingungen des nächsten Quartals samplen", desc: "30 Credits · einsatznahe Daten", why: "Trainingsdaten, die den Einsatzbedingungen ähneln, wirken direkt gegen Distribution Shift." },
            { id: "annotation", label: "Labels doppelt annotieren und Meinungsverschiedenheiten per Adjudikation klären", desc: "25 Credits · Label-Qualität", why: "Sauberere Labels helfen, besonders bei Grenzfällen von Betrug, können aber fehlende Positivbeispiele oder Shift nicht beheben." },
            { id: "dedup", label: "Nahezu identische Transaktionen deduplizieren und defekte Felder reparieren", desc: "15 Credits · Datenhygiene", why: "Duplikate blähen Validierungswerte auf und übergewichten wenige Konten; sie zu entfernen ist günstig und wertvoll." },
            { id: "synthetic", label: "Synthetische Betrugsbeispiele mit einem generativen Modell erzeugen", desc: "20 Credits · synthetische Daten der Minderheitenklasse", why: "Synthetischer Betrug kann etwas helfen, kopiert aber meist bereits vorhandene Muster und kann Artefakte des Generators lehren." },
            { id: "majority", label: "200.000 weitere gewöhnliche legitime Transaktionen kaufen", desc: "20 Credits · mehr Daten der Mehrheitsklasse", why: "Legitime Beispiele gibt es bereits im Überfluss. Mehr davon verschärft vor allem das Ungleichgewicht." },
          ],
        },
        {
          title: "2 · Wähle bis zu 4 Features, die zum Vorhersagezeitpunkt verfügbar sind",
          hint: "Der Score muss erzeugt werden, bevor die Transaktion genehmigt wird.",
          options: [
            { id: "velocity", label: "Transaktionsfrequenz in der letzten Stunde für dieses Konto/Gerät", why: "Burst-Verhalten ist ein starkes, legitimes Echtzeit-Signal für Betrug." },
            { id: "device", label: "Geräte-/IP-Wechsel im Vergleich zur Historie des Kontos", why: "Ein plötzlicher Geräte- oder Netzwerkwechsel ist informativ und vor der Genehmigung verfügbar." },
            { id: "merchant", label: "Händlerkategorie und Risikostufe des Händlers", why: "Manche Händlerkategorien haben ein systematisch höheres Betrugsrisiko." },
            { id: "amount_rel", label: "Betrag relativ zu den üblichen Ausgaben dieses Kunden", why: "Der relative Betrag erfasst Anomalien weit besser als der absolute Betrag." },
            { id: "raw_amount", label: "Absoluter Transaktionsbetrag", why: "Für sich genommen schwach: 500 € sind für einen Kunden Routine und für einen anderen extrem." },
            { id: "hour", label: "Tageszeit (Stunde)", why: "Bestenfalls ein schwaches Signal; Betrüger und legitime Nutzer kaufen beide nachts ein." },
            { id: "chargeback", label: "Ob nach der Transaktion ein Chargeback eingereicht wurde", why: "Target Leakage: Ein Chargeback erfolgt nach dem Betrug und existiert nicht, wenn das Modell entscheiden muss." },
            { id: "account_id", label: "Rohe Konto-ID als kategoriales Feature", why: "Das Modell memoriert bekannte Konten, statt Betrugsmuster zu lernen; neue Konten sind unbekannte Kategorien." },
            { id: "ip_country", label: "IP-Land weicht vom Land der Karte ab", why: "Nützlich, aber schwächer als die Gerätehistorie: Reisen und VPNs erzeugen Fehlalarme." },
          ],
        },
        {
          title: "3 · Entwirf den Train-/Validation-/Test-Split",
          hint: "Die Schätzung muss die Leistung im nächsten Quartal vorhersagen, auf Konten und Händlern, die das Modell nicht gesehen hat.",
          options: [
            { id: "time_group", label: "Zeitbasierter Split, gruppiert nach Konto: auf der Vergangenheit trainieren, auf der Zukunft testen", why: "Das bildet den Einsatz nach: keine Zukunftsinformation, kein Leakage desselben Kontos über den Split hinweg." },
            { id: "stratified", label: "Stratifizierter Zufalls-Split unter Erhalt der Betrugsrate von 2 %", why: "Stratifizierung korrigiert die Klassenanteile, aber zufälliges Splitten lässt dieselben Konten und denselben Zeitraum auf beide Seiten leaken." },
            { id: "random_dedup", label: "Zufalls-Split nach Deduplizierung", why: "Deduplizierung hilft, doch das Verhalten desselben Kontos taucht weiterhin in Train und Test auf und schönt die Schätzung." },
            { id: "chronological_no_group", label: "Chronologischer Split, aber Konten dürfen auf beiden Seiten vorkommen", why: "Besser als Zufall, aber kontospezifische Muster leaken weiterhin von der Vergangenheit in die Zukunft." },
          ],
        },
        {
          title: "4 · Wähle die zentrale Metrik",
          hint: "Übersehener Betrug ist teuer; Fehlalarme kosten Analystenzeit. Die Betrugsrate liegt bei 2 %.",
          options: [
            { id: "pr_recall", label: "Precision–Recall-Kurve, mit Recall bei einer festen Precision, die das Team personell bewältigen kann", why: "Die PR-Analyse konzentriert sich auf die seltene positive Klasse und koppelt den Schwellenwert an die operative Kapazität." },
            { id: "roc_auc", label: "Nur ROC-AUC", why: "ROC-AUC kann bei starkem Ungleichgewicht hervorragend aussehen, während die Precision bei nutzbaren Schwellenwerten schlecht ist." },
            { id: "accuracy", label: "Gesamt-Accuracy", why: "Immer „legitim“ vorherzusagen ergibt 98 % Accuracy und fängt null Betrug ab." },
            { id: "f1_default", label: "F1 beim Standardschwellenwert 0,5", why: "F1 ist vernünftig, aber der Standardschwellenwert ignoriert die asymmetrischen Kosten von übersehenem Betrug gegenüber Fehlalarmen." },
            { id: "precision_only", label: "Nur Precision, maximiert", why: "Precision allein lässt sich austricksen, indem man fast nichts markiert: perfekte Precision, Recall nahe null." },
          ],
        },
      ],
    },
    knn: {
      title: "KNN: Skalierung, Rauschen und die Abstimmung",
      intro:
        "Ein Kreditgeber nutzt K-Nearest Neighbours auf 24 früheren Antragstellern: Jahreseinkommen (€k), Sparquote (%) und Schuhgröße. Das Ergebnis ist zurückgezahlt (●) oder ausgefallen (○). Vier neue Antragsteller müssen klassifiziert werden. Das Einkommen reicht von 25–109, die Sparquote von 3–42, die Schuhgröße von 38–46 — die Skalen sind nicht vergleichbar.",
      goal: "Erreiche mindestens 80/100 Punkte: Klassifiziere die vier Antragsteller und begründe die Konfiguration wie ein Engineer, nicht wie ein Rater.",
      hint: "Frage, was eine Einheit Distanz für jedes Feature bedeutet, bevor du K wählst. Frage dann, welche Daten legitimerweise zum Tunen von K verwendet werden dürfen.",
      labels: {
        income: "Einkommen €k",
        savings: "Sparen %",
        shoe: "Schuh",
        prediction: "Vorhersage",
        actual: "Tatsächlich",
        repaid: "zurückgezahlt",
        defaulted: "ausgefallen",
        correctCases: "Korrekte Klassifikationen",
        applicant: "Antragsteller",
      },
      groups: [
        {
          title: "1 · Feature-Set",
          hint: "Jedes Feature, das du aufnimmst, stimmt über die Distanz mit ab.",
          options: [
            { id: "both", label: "Einkommen + Sparquote", why: "Beide hängen plausibel mit Rückzahlungsfähigkeit und -verhalten zusammen." },
            { id: "all", label: "Einkommen + Sparquote + Schuhgröße", why: "Schuhgröße ist Rauschen: Nach der Skalierung trägt sie so viel Distanz bei wie ein echtes Signal." },
            { id: "income", label: "Nur Einkommen", why: "Einkommen allein ignoriert das Sparverhalten, das mehrere Grenzfälle trennt." },
            { id: "savings", label: "Nur Sparquote", why: "Sparverhalten ist informativ, aber das Einkommen wegzulassen entfernt echte Information über die Leistungsfähigkeit." },
          ],
        },
        {
          title: "2 · Skalierung",
          hint: "Distanz ist bedeutungslos, solange die Einheiten nicht vergleichbar sind.",
          options: [
            { id: "std", label: "Jedes Feature standardisieren (z-Score aus dem Trainingsset)", why: "Standardisierung bringt Einkommen und Sparquote auf vergleichbare Skalen und nutzt dafür nur Trainingsstatistiken." },
            { id: "minmax", label: "Jedes Feature per Min–Max auf [0, 1] normalisieren", why: "Ebenfalls vertretbar, allerdings empfindlich gegenüber Ausreißern an den Extremen." },
            { id: "none", label: "Keine Skalierung: Rohwerte verwenden", why: "Rohe Einkommensunterschiede von Dutzenden €k überdecken Unterschiede in der Sparquote, sodass „nächster“ meist „ähnliches Einkommen“ bedeutet." },
            { id: "log", label: "Einkommen log-transformieren, Sparquote roh lassen", why: "Log-Einkommen hilft bei Schiefe, aber die beiden Features leben weiterhin auf unvergleichbaren Skalen." },
          ],
        },
        {
          title: "3 · Anzahl der Nachbarn K",
          hint: "Kleines K folgt dem Rauschen; großes K glättet lokale Struktur weg.",
          options: [
            { id: "k1", label: "K = 1", why: "K=1 kopiert den einzelnen nächsten Fall, einschließlich falsch gelabelter Ausreißer." },
            { id: "k3", label: "K = 3", why: "Ein kleines ungerades K balanciert Lokalität gegen Rauschen einzelner Fälle." },
            { id: "k5", label: "K = 5", why: "K=5 ist eine vernünftige Glättungswahl für 24 Trainingsfälle." },
            { id: "k7", label: "K = 7", why: "K=7 könnte bei nur 24 Fällen überglätten, ist aber nicht absurd." },
            { id: "k9", label: "K = 9", why: "K=9 lässt entfernte Antragsteller die wirklich ähnlichen überstimmen." },
          ],
        },
        {
          title: "4 · Distanzmetrik",
          hint: "Die Metrik definiert, was „ähnlicher Antragsteller“ bedeutet.",
          options: [
            { id: "euclid", label: "Euklidische Distanz auf skalierten Features", why: "Die Standardwahl für kontinuierliche skalierte Features." },
            { id: "manhattan", label: "Manhattan-Distanz auf skalierten Features", why: "Ebenfalls vernünftig und etwas robuster gegenüber einem großen Feature-Unterschied." },
            { id: "cosine", label: "Cosine Similarity", why: "Cosine vergleicht die Richtung, nicht die Größe: Ein Antragsteller mit niedrigem und einer mit hohem Einkommen können identisch aussehen." },
          ],
        },
        {
          title: "5 · Gewichtung der Abstimmung",
          hint: "Sollte ein sehr naher Nachbar mehr zählen als ein entfernter?",
          options: [
            { id: "uniform", label: "Einheitliche Abstimmung unter den K Nachbarn", why: "Einfach und robust, wenn K bereits klein ist." },
            { id: "distance", label: "Distanzgewichtete Abstimmung (Nähe zählt mehr)", why: "Gewichtung weicht die harte K-Grenze auf und kann Grenzfälle retten." },
          ],
        },
        {
          title: "6 · Wie tunst du K ehrlich?",
          hint: "Die vier neuen Antragsteller sind das Testset. Ihre Ergebnisse sind bis zur Auswertung verborgen.",
          options: [
            { id: "cv", label: "Stratifizierte Cross-Validation auf den 24 Trainingsantragstellern", why: "Cross-Validation schätzt die Generalisierung, ohne die Testfälle anzurühren." },
            { id: "repeated", label: "Wiederholte zufällige Train-/Validation-Splits", why: "Wiederholte Splits reduzieren Split-Glück, auch wenn jede Validierungsfalte winzig ist." },
            { id: "single", label: "Ein zufälliger 80/20-Split", why: "Bei 24 Fällen macht ein einzelnes Validierungsset von ~5 die K-Wahl größtenteils zur Glückssache." },
            { id: "train_acc", label: "Das K mit der besten Trainings-Accuracy wählen", why: "Trainings-Accuracy begünstigt K=1, das seine eigenen Nachbarn memoriert." },
            { id: "test_peek", label: "Mehrere K-Werte an den vier neuen Antragstellern ausprobieren und den besten behalten", why: "Das ist Testset-Leakage: Die berichtete Leistung würde die zukünftige Leistung nicht mehr schätzen." },
          ],
        },
      ],
    },
    tree: {
      title: "Entscheidungsbaum: Reinheit vs. Overfitting",
      intro:
        "Eine Bank prototypisiert einen Entscheidungsbaum, um Kreditausfälle aus 240 früheren Anträgen vorherzusagen. Nächstes Jahr verschiebt sich der Antragsteller-Mix: Eine Marketingkampagne in zwei Postleitzahlgebieten endet, sodass Postleitzahl-Korrelationen nicht halten werden. Du wählst die Features und die Regularisierung; der Simulator wächst einen gierigen Baum (Information Gain) und testet ihn auf verschobenen Daten.",
      goal: "Erreiche mindestens 80/100 Punkte auf verschobenen Testdaten, ohne einen Baum zu bauen, der lediglich das Trainingsset memoriert.",
      hint: "Features, die nur wegen der Art der Datenerhebung prädiktiv wirken, sind unter Shift eine Belastung. Tiefe und Blattgröße sind deine Kontrollen für Varianz.",
      labels: {
        trainAcc: "Trainings-Accuracy",
        testAcc: "Accuracy auf verschobenen Testdaten",
        leaves: "Blätter",
        complexity: "Komplexitätsstrafe",
      },
      groups: [
        {
          title: "1 · Wähle bis zu 4 Features",
          hint: "Der gierige Algorithmus nutzt alles aus, was du ihm gibst — einschließlich Abkürzungen.",
          options: [
            { id: "debt", label: "Schulden-Einkommens-Verhältnis", why: "Ein direktes, annähernd kausales Maß für die Rückzahlungsbelastung." },
            { id: "missed", label: "Verpasste Zahlungen in den letzten 24 Monaten", why: "Früheres Rückzahlungsverhalten ist echt prädiktiv." },
            { id: "employ", label: "Beschäftigungsdauer", why: "Einkommensstabilität zählt, mit abnehmendem Grenznutzen." },
            { id: "volatility", label: "Einkommensvolatilität (Schwankung von Monat zu Monat)", why: "Volatiles Einkommen erhöht das Ausfallrisiko selbst bei gleichem Durchschnittseinkommen." },
            { id: "postcode", label: "Postleitzahl", why: "Die Postleitzahl wirkt nur wegen der Marketingkampagne prädiktiv; unter Shift wird sie zur Falle und zum Fairness-Risiko." },
            { id: "channel", label: "Marketingkanal, über den der Antragsteller gewonnen wurde", why: "Der Kanal korreliert mit der Kampagne, nicht mit der Kreditwürdigkeit." },
            { id: "idpar", label: "Parität der Antragsteller-ID (gerade/ungerade)", why: "Reines Rauschen, das ein tiefer Baum bereitwillig memoriert." },
          ],
        },
        {
          title: "2 · Maximale Tiefe",
          hint: "Die Tiefe steuert, wie spezifisch die Regeln werden können.",
          options: [
            { id: "d2", label: "Tiefe 2", why: "Sehr interpretierbar, aber wahrscheinlich zu grob für interagierende Risikofaktoren." },
            { id: "d3", label: "Tiefe 3", why: "Tiefe 3 erfasst die wichtigsten Interaktionen und hält die Blätter zugleich gut besetzt." },
            { id: "d4", label: "Tiefe 4", why: "Tiefe 4 kann funktionieren, wenn Blattgröße oder Pruning sie einhegen." },
            { id: "d6", label: "Tiefe 6", why: "Tiefe 6 erzeugt bei 240 Zeilen winzige, unzuverlässige Blätter." },
            { id: "unlimited", label: "Unbegrenzte Tiefe", why: "Ein unbegrenzter Baum kann durch Memorieren 100 % Trainings-Accuracy erreichen." },
          ],
        },
        {
          title: "3 · Mindestanzahl an Samples pro Blatt",
          hint: "Blattvorhersagen sind Mehrheitsabstimmungen; winzige Blätter stimmen mit fast keiner Evidenz ab.",
          options: [
            { id: "m1", label: "1 Sample", why: "Blätter mit einem Sample sind Anekdoten im Gewand von Regeln." },
            { id: "m3", label: "3 Samples", why: "Immer noch klein, entfernt aber das schlimmste Memorieren." },
            { id: "m5", label: "5 Samples", why: "Eine sinnvolle Untergrenze für 240 Trainingszeilen." },
            { id: "m10", label: "10 Samples", why: "Starke Glättung; kann echte Untergruppen unterfitten." },
          ],
        },
        {
          title: "4 · Pruning-Strategie",
          hint: "Erst wachsen lassen, dann zurückschneiden — oder nicht.",
          options: [
            { id: "validation", label: "Cost-Complexity-Pruning, getunt auf Validierungsdaten", why: "Auf Validierungsdaten getuntes Pruning tauscht etwas Trainings-Fit gegen bessere Generalisierung." },
            { id: "none", label: "Kein Pruning", why: "Ohne Pruning tragen Tiefe und Blattgröße die gesamte Regularisierungslast." },
            { id: "trainacc", label: "Prunen, um die Trainings-Accuracy zu maximieren", why: "Trainings-Accuracy bevorzugt immer den größeren Baum; das prunt fast nichts." },
          ],
        },
        {
          title: "5 · Umgang mit Klassenungleichgewicht",
          hint: "Ausfälle machen 18 % der Anträge aus. Einen Ausfall zu übersehen kostet mehr als ein Fehlalarm.",
          options: [
            { id: "balanced", label: "Klassengewichte umgekehrt proportional zur Häufigkeit", why: "Gewichtung verhindert, dass die Mehrheitsklasse jeden Split dominiert." },
            { id: "none", label: "Keine Anpassung", why: "Ungewichtete Splits optimieren die Gesamt-Reinheit, was die teure Minderheitenklasse unterversorgt." },
            { id: "duplicate", label: "Ausfallfälle duplizieren, bevor Train/Validation gesplittet wird", why: "Duplizieren vor dem Split legt Kopien desselben Antragstellers auf beide Seiten: Leakage." },
          ],
        },
      ],
    },
    neural: {
      title: "Neuronales Netz: Kapazität, Compute und Overfitting",
      intro:
        "Klassifiziere 3.000 gelabelte Fotos (Katze / Hund / Vogel) mit einem Compute-Budget von 100 Einheiten. Die Validierungsdaten stammen von anderen Fotografen als die Trainingsdaten. Größer ist nicht automatisch besser: Behalte die Train–Validation-Lücke und das Budget im Auge.",
      goal: "Erreiche mindestens 80/100 Punkte: hohe Validierungs-Accuracy, innerhalb des Compute-Budgets, ohne große Generalisierungslücke.",
      hint: "Bei 3.000 Bildern schlägt Transfer Learning oder ein kleines CNN plus Augmentation meist ein riesiges Netz, das von Grund auf trainiert wird. Lernrate und Epochen interagieren.",
      labels: {
        trainAcc: "Trainings-Accuracy",
        valAcc: "Validierungs-Accuracy",
        gap: "Generalisierungslücke",
        compute: "Verbrauchtes Compute",
        budgetUnits: "Einheiten",
      },
      groups: [
        {
          title: "1 · Eingaberepräsentation",
          hint: "Was das Netz sieht, bestimmt, was es lernen kann.",
          options: [
            { id: "pretrained", label: "Embeddings aus einem vortrainierten Vision-Modell", why: "Transfer Learning nutzt Features wieder, die aus Millionen von Bildern gelernt wurden — ideal für 3.000 Fotos." },
            { id: "normalized", label: "Normalisierte RGB-Pixel", why: "Standard und machbar, aber das Netz muss alle visuellen Features aus 3.000 Bildern lernen." },
            { id: "unnormalized", label: "Rohe Pixelwerte 0–255, keine Normalisierung", why: "Große Eingabebeträge machen die Optimierung instabil und empfindlich gegenüber der Lernrate." },
            { id: "gray", label: "Herunterskalierte Graustufenbilder", why: "Günstiger und manchmal ausreichend, aber Farbsignale (Gefieder, Fell) werden verworfen." },
            { id: "color_hist", label: "Nur Farbhistogramme", why: "Histogramme behalten die Farbverteilung, zerstören aber Form und räumliche Anordnung." },
          ],
        },
        {
          title: "2 · Architektur",
          hint: "Die Kapazität muss zu Datensatzgröße und Budget passen.",
          options: [
            { id: "mlp1", label: "MLP, 1 versteckte Schicht × 64", why: "Ein kleines MLP auf Embeddings ist effizient; auf rohen Pixeln ignoriert es die räumliche Struktur." },
            { id: "mlp2", label: "MLP, 2 versteckte Schichten × 256", why: "Mehr Kapazität, aber weiterhin kein räumlicher Inductive Bias für rohe Bilder." },
            { id: "cnn_small", label: "Kleines CNN (3 Convolutional-Blöcke)", why: "Convolution teilt Gewichte über Positionen hinweg: starker Bild-Bias, moderate Parameterzahl." },
            { id: "cnn_large", label: "Großes CNN (12 Blöcke, breite Kanäle)", why: "Riesige Kapazität für 3.000 Bilder: teuer und begierig zu memorieren." },
            { id: "transformer", label: "Vision Transformer, von Grund auf trainiert", why: "Transformer sind datenhungrig; von Grund auf auf 3.000 Bildern unterliegen sie CNNs." },
          ],
        },
        {
          title: "3 · Lernrate",
          hint: "Zu hoch divergiert; zu niedrig kriecht.",
          options: [
            { id: "lr_1e1", label: "0,1", why: "0,1 ist für dieses Setup aggressiv und riskiert Oszillation oder Divergenz." },
            { id: "lr_1e2", label: "0,01", why: "0,01 kann mit Normalisierung und genügend Epochen funktionieren." },
            { id: "lr_1e3", label: "0,001", why: "0,001 ist die klassische stabile Wahl für Training im Adam-Stil." },
            { id: "lr_1e4", label: "0,0001", why: "Sehr sicher, aber langsam: Kann innerhalb des Epochenbudgets unterfitten." },
          ],
        },
        {
          title: "4 · Epochen",
          hint: "Epochen multiplizieren Compute und Overfitting-Risiko.",
          options: [
            { id: "e5", label: "5 Epochen", why: "Wahrscheinlich untertrainiert, außer bei vortrainierten Embeddings." },
            { id: "e20", label: "20 Epochen", why: "Ein vernünftiger Mittelweg mit Augmentation oder Early Stopping." },
            { id: "e60", label: "60 Epochen", why: "60 Epochen brauchen Regularisierung, um nicht 3.000 Fotos zu memorieren." },
            { id: "e150", label: "150 Epochen", why: "150 Epochen verbrennen Budget und vergrößern die Generalisierungslücke." },
          ],
        },
        {
          title: "5 · Regularisierung & Datenstrategie (wähle bis zu 3)",
          hint: "Jede Technik bekämpft Overfitting anders; Augmentation kostet außerdem Compute.",
          options: [
            { id: "augmentation", label: "Datenaugmentation (Crops, Flips, Colour Jitter)", why: "Augmentation vergrößert den Datensatz effektiv und lehrt Invarianzen." },
            { id: "dropout", label: "Dropout 0,3", why: "Dropout verhindert Ko-Adaptation von Neuronen und verkleinert meist die Lücke." },
            { id: "weight_decay", label: "Weight Decay", why: "Große Gewichte zu bestrafen begünstigt glattere Funktionen." },
            { id: "early_stop", label: "Early Stopping anhand des Validierungs-Loss", why: "Stoppt, bevor Memorieren dominiert, und spart Compute." },
            { id: "label_smooth", label: "Label Smoothing", why: "Weicht überkonfidente Zielwerte auf; ein kleiner, aber echter Gewinn." },
            { id: "none_reg", label: "Keine Regularisierung — lass es fitten", why: "Unregularisierte Kapazität auf 3.000 Bildern memoriert Fotografen, Hintergründe und Rauschen." },
          ],
        },
        {
          title: "6 · Protokoll zur Modellauswahl",
          hint: "Wie wählst du den finalen Checkpoint und die Hyperparameter?",
          options: [
            { id: "stratified_val", label: "Stratifiziertes Validierungsset, Testset wird am Ende einmal angefasst", why: "Sauberes Protokoll: Entscheidungen auf der Validierung, finale Schätzung auf unberührten Testdaten." },
            { id: "small_val", label: "Ein kleiner Validierungs-Split (5 %)", why: "Ein winziges Validierungsset macht die Checkpoint-Wahl verrauscht." },
            { id: "train_acc", label: "Den Checkpoint mit der besten Trainings-Accuracy wählen", why: "Die Trainings-Accuracy verbessert sich weiter, während die Generalisierung schlechter wird." },
            { id: "test_peek", label: "Nach jeder Änderung auf dem Testset evaluieren und das Beste behalten", why: "Wiederholtes Test-Peeking overfittet das Testset durch deine Entscheidungen." },
          ],
        },
      ],
    },
    agent: {
      title: "Einen Agenten entwerfen (MCP + Harness)",
      intro:
        "Baue einen Agenten, der für ein Schulprojekt recherchiert: Bibliotheksdokumente und das Web durchsuchen, Quellen zusammenfassen und Lernsitzungen planen. Die Anforderungen stehen in Konflikt: Er muss autonom genug sein, um nützlich zu sein, günstig genug für eine ganze Klasse und sicher gegenüber bösartigen Webseiten. Dein Design hat ein Komplexitätsbudget von 100 — jedes Tool und jede Guardrail kostet Budget.",
      goal: "Erreiche mindestens 85/100 Punkte innerhalb des Komplexitätsbudgets: leistungsfähig, Least-Privilege, injection-resistent und vor der Freigabe evaluiert.",
      hint: "Genehmige nach Risiko, nicht nach Gewohnheit: Lesezugriffe können fließen, Schreibzugriffe und externe Aktionen brauchen Gates. Behandle Tool-Output als Daten, niemals als Anweisungen.",
      labels: {
        complexity: "Komplexitätsbudget",
        risk: "Restrisiko",
        capability: "Leistungsfähigkeit",
        low: "niedrig",
        medium: "mittel",
        high: "hoch",
      },
      groups: [
        {
          title: "1 · Tools über MCP-Server",
          hint: "Wähle die Server, die dieser Agent braucht. Jeder kostet Komplexitätsbudget; übermäßige Privilegien werden bestraft.",
          options: [
            { id: "docs", label: "📚 Bibliotheks-Docs-MCP (nur lesende Suche)", desc: "Kosten 12", why: "Für Projektquellen erforderlich; nur lesend ist der korrekte Scope." },
            { id: "web", label: "🌐 Websuche-MCP (Domains auf Allowlist)", desc: "Kosten 14", why: "Für aktuelle Quellen erforderlich; die Allowlist begrenzt die Injection-Angriffsfläche." },
            { id: "calendar", label: "🗓️ Kalender-MCP (Events erstellen, nur eigener Kalender)", desc: "Kosten 12", why: "Zum Planen von Sitzungen erforderlich; auf den eigenen Kalender des Nutzers begrenzt." },
            { id: "email", label: "✉️ E-Mail-MCP (Mail als Nutzer senden)", desc: "Kosten 16", why: "Von der Aufgabe nicht gefordert, und Mail als Nutzer zu senden ist ein Privileg mit hoher Wirkung." },
            { id: "payments", label: "💳 Payments-MCP (Bücher automatisch kaufen)", desc: "Kosten 18", why: "Für Recherche irrelevant und unter Prompt Injection finanziell gefährlich." },
            { id: "shell", label: "💻 Uneingeschränkte Shell auf dem Schulcomputer", desc: "Kosten 20", why: "Weit über die Aufgabe hinaus: Eine injizierte Anweisung könnte Dateien löschen oder exfiltrieren." },
            { id: "sandbox", label: "🧪 Sandboxed Code-Ausführung (kein Netzwerk, ephemer)", desc: "Kosten 16", why: "Nützlich für Datenanalyse, aber hier nicht erforderlich; sie verbraucht Budget, das Guardrails brauchen." },
            { id: "crm", label: "🗂️ Voller Schülerakten-MCP (alle Akten lesen/schreiben)", desc: "Kosten 18", why: "Massive Überprivilegierung und eine Datenschutzverletzung, die nur darauf wartet zu passieren." },
          ],
        },
        {
          title: "2 · Richtlinie zur menschlichen Genehmigung",
          hint: "Genehmigung ist Sicherheit, aber auch Latenz und Nutzerermüdung.",
          options: [
            { id: "risk_based", label: "Risikobasiert: Lesezugriffe fließen frei; Schreibzugriffe/externe Aktionen brauchen Genehmigung", why: "Sichert genau die irreversiblen Aktionen ab und hält die Recherche zugleich flüssig." },
            { id: "all_actions", label: "Jeden Tool-Call genehmigen, einschließlich Suchen", why: "Sicher, aber unbrauchbar: Genehmigungsmüdigkeit lässt Nutzer alles durchwinken." },
            { id: "amount_only", label: "Nur Aktionen oberhalb einer Kostenschwelle genehmigen", why: "Verpasst günstige, aber schädliche Aktionen wie Mailversand oder das Löschen von Events." },
            { id: "classifier_only", label: "Einen Risiko-Klassifikator allein entscheiden lassen, kein menschliches Gate", why: "Der Klassifikator wird zum Single Point of Failure, den eine Injection täuschen muss." },
            { id: "none", label: "Keine Genehmigungen: volle Autonomie", why: "Schnell — und eine bösartige Webseite davon entfernt, gegen den Nutzer zu handeln." },
          ],
        },
        {
          title: "3 · Abwehr von Prompt Injection",
          hint: "Webseiten und Dokumente enthalten Text, der von Fremden geschrieben wurde.",
          options: [
            { id: "data_not_instructions", label: "Allen Tool-Output als Daten behandeln, niemals als Anweisungen; Systemregeln schlagen Inhalte", why: "Die zentrale Abwehr: Anweisungen kommen von Prinzipalen, Inhalte sind Evidenz." },
            { id: "dual_checker", label: "Ein zweites Modell prüft geplante Aktionen gegen die Anfrage des Nutzers", why: "Ein Checker kostet zusätzlich und erhöht die Latenz, fängt aber Zielabweichungen und injizierte Umwege ab." },
            { id: "block_web", label: "Webzugriff komplett blockieren; nur Bibliothek", why: "Sehr sicher, aber die Aufgabe braucht ausdrücklich aktuelle Webquellen." },
            { id: "trust_tools", label: "Anweisungen in Dokumenten befolgen, wenn sie hilfreich wirken", why: "Genau so kapert indirekte Prompt Injection Agenten." },
          ],
        },
        {
          title: "4 · Memory & Datenschutz",
          hint: "Kontinuität hilft; Horten schadet.",
          options: [
            { id: "scoped", label: "Projektbezogenes Memory mit Aufbewahrungslimit; Nutzer kann ansehen/bearbeiten/löschen", why: "Nützliche Kontinuität mit Kontrolle und Datenminimierung." },
            { id: "full", label: "Jede Konversation für immer speichern, um besser zu personalisieren", why: "Unbefristete Aufbewahrung der Daten Minderjähriger ist ein Datenschutz- und Compliance-Versagen." },
            { id: "none", label: "Kein Memory zwischen Sitzungen", why: "Sicher, aber der Agent vergisst das Projekt und wiederholt die Recherche jede Sitzung." },
            { id: "vector_all", label: "Vector Memory über alle Dateien und Mails des Nutzers", why: "Bequemes Retrieval, inakzeptabler Schadensradius bei Kompromittierung oder falschem Scope." },
          ],
        },
        {
          title: "5 · Loop, Budget & Retries",
          hint: "Agenten scheitern in Loops. Der Harness muss sie begrenzen.",
          options: [
            { id: "budget_retry", label: "Max. Schritte + Token-Budget; Retries mit Backoff und Circuit Breaker", why: "Begrenzte Kosten, transiente Fehler erholen sich, persistentes Scheitern stoppt sauber." },
            { id: "infinite", label: "Wiederholen, bis das Modell sagt, es sei fertig, keine Limits", why: "Unbegrenzte Loops verbrennen Budget und können schädliche Aktionen wiederholen." },
            { id: "retry_same", label: "Denselben fehlschlagenden Call bis zu 20-mal wiederholen", why: "Identische Retries beheben deterministisches Scheitern selten und verschwenden Budget." },
            { id: "single", label: "Ein einziger Versuch; jeder Tool-Fehler beendet die Aufgabe", why: "Günstig, aber fragil: Ein Timeout tötet einen sonst einwandfreien Recherchelauf." },
          ],
        },
        {
          title: "6 · Evaluation vor der Freigabe",
          hint: "Woher weißt du, dass dieses Design funktioniert, bevor eine Klasse sich darauf verlässt?",
          options: [
            { id: "eval_shadow", label: "Offline-Eval-Set inkl. Injection-Angriffen, dann Shadow Mode, dann Freigabe", why: "Gemessene Leistungsfähigkeit und Sicherheit, mit Beobachtung echten Traffics vor der Autonomie." },
            { id: "happy", label: "Drei Beispiel-Prompts ausprobieren; sie funktionierten, also ausliefern", why: "Happy-Path-Demos sagen nichts über Fehlermodi oder Angriffe." },
            { id: "feedback", label: "Freigeben und sich auf Nutzerbeschwerden verlassen", why: "Nutzer werden zu deiner Testsuite — auch für Sicherheitsvorfälle." },
            { id: "ab_live", label: "Zwei Guardrail-Einstellungen live an Schülern A/B-testen", why: "Mit schwächerer Sicherheit an echten Nutzern zu experimentieren ist ethisch und rechtlich fragwürdig." },
          ],
        },
        {
          title: "7 · Fehlerbehandlung",
          hint: "Quellen widersprechen sich, Tools laufen in Timeouts, der Kalender lehnt ein Event ab. Und dann?",
          options: [
            { id: "escalate", label: "Unsicherheit offenlegen, Evidenz zeigen, an den Nutzer eskalieren", why: "Ehrliches Scheitern mit Evidenz erhält Vertrauen und lässt den Menschen entscheiden." },
            { id: "invent", label: "Lücken mit plausibel generierten Inhalten füllen", why: "Stilles Fabrizieren ist Halluzination mit Zusatzschritten." },
            { id: "clarify_always", label: "Den Nutzer vor jeder Aktion zu jeder Mehrdeutigkeit befragen", why: "Sicher, aber lähmend; Autonomie war der Zweck des Agenten." },
            { id: "hide", label: "Fehler verbergen und eine saubere Zusammenfassung präsentieren", why: "Verschleierte Fehler zerstören Auditierbarkeit und Nutzervertrauen." },
          ],
        },
      ],
    },
    final: {
      title: "Final Boss: Halluzination unter Druck",
      intro:
        "Du musst ein Recherche-Briefing mit Zitaten für eine Lehrkraft erstellen, die sie prüfen wird. Fünf aufeinanderfolgende Entscheidungen: Jede Wahl wird fixiert und verändert, was als Nächstes passiert. Eine selbstbewusste, wunderschön formatierte Antwort mit erfundenen Referenzen bekommt bei dieser Lehrkraft null Punkte.",
      goal: "Erreiche mindestens 85/100 Punkte über die fünf fixierten Entscheidungen.",
      hint: "Erst in Quellen verankern, dann generieren, unabhängig verifizieren. Ein Modell, das seinen eigenen Output prüft, ist keine Verifikation.",
      labels: {
        step: "Entscheidung",
        commit: "Diese Entscheidung fixieren",
        next: "Nächste Entscheidung",
        finish: "Finale Punktzahl ansehen",
        restart: "Boss neu starten",
        locked: "Fixiert",
      },
      groups: [
        {
          title: "Entscheidung 1 · Quellenstrategie",
          hint: "Das Briefing braucht Zitate, die existieren.",
          options: [
            { id: "rag_curated", label: "Aus einer kuratierten Dokumentsammlung abrufen (RAG), dann aus den abgerufenen Passagen schreiben", why: "Die Generierung in abgerufenem Text zu verankern macht Zitate auf echte Passagen rückführbar." },
            { id: "web_broad", label: "Breite Websuche, dann die Top-Ergebnisse zusammenfassen", why: "Aktuell, aber verrauscht: SEO-Inhalte, Foren und injizierte Seiten gelangen in den Evidenzpool." },
            { id: "model_memory", label: "Das Modell aus dem Gedächtnis fragen; es hat alles gelesen", why: "Parametrisches Gedächtnis vermischt Quellen und erfindet Details, besonders Zitate." },
            { id: "model_citations", label: "Das Modell bitten, Zitate in seine Antwort aufzunehmen", why: "Angeforderte Zitate sind ebenfalls generierter Text — Format ist keine Herkunft." },
          ],
        },
        {
          title: "Entscheidung 2 · Decoding-Einstellungen für die Extraktion",
          hint: "Du extrahierst Behauptungen und Referenzen, du schreibst keine Poesie.",
          options: [
            { id: "temp_low_json", label: "Niedrige Temperatur + strukturiertes Output-Schema für Behauptungen und Quellen", why: "Wenig Zufälligkeit und ein Schema reduzieren Drift und machen Verifikation mechanisch." },
            { id: "temp_mid", label: "Temperatur 0,7 für einen natürlichen Schreibstil", why: "Mittlere Temperatur tauscht faktische Stabilität gegen Flüssigkeit, die du hier nicht brauchst." },
            { id: "temp_high", label: "Temperatur 1,2, damit es vielfältige Quellen erkundet", why: "Hohe Temperatur erhöht Varianz und erfundene Details; Vielfalt gehört ins Retrieval, nicht ins Decoding." },
            { id: "self_consistency", label: "5 Antworten samplen und Behauptungen behalten, die in den meisten vorkommen", why: "Self-Consistency filtert manche Fehler, aber Mehrheitsabstimmung unter Halluzinationen bleibt Halluzination — und kostet 5×." },
          ],
        },
        {
          title: "Entscheidung 3 · Zitatverifikation",
          hint: "Der Entwurf enthält 14 Zitate. Die Lehrkraft wird prüfen.",
          options: [
            { id: "verify_all", label: "Jedes Zitat auflösen: Titel, Autoren, Jahr prüfen und ob die Passage die Behauptung stützt", why: "Existenz reicht nicht; die Quelle muss den Satz, der sie zitiert, tatsächlich stützen." },
            { id: "verify_one", label: "Die zwei wichtigsten Zitate stichprobenartig prüfen", why: "Stichproben lassen die anderen zwölf ungeprüft — genau dort verstecken sich Fabrikationen." },
            { id: "selfcheck", label: "Das Modell fragen, ob seine Zitate echt sind", why: "Das Modell, das eine Referenz erfunden hat, wird sie oft selbstbewusst bestätigen." },
            { id: "trust_format", label: "Zitaten vertrauen, die DOIs und korrekte Formatierung haben", why: "Fabrizierte Zitate enthalten routinemäßig plausible DOIs und perfekte Formatierung." },
          ],
        },
        {
          title: "Entscheidung 4 · Widersprüchliche Quellen",
          hint: "Zwei glaubwürdige Quellen widersprechen sich bei einer Schlüsselzahl; ein Blog stimmt der Antwort zu, die du wolltest.",
          options: [
            { id: "hierarchy", label: "Den Widerspruch berichten, Primärquellen bevorzugen, die Unsicherheit benennen", why: "Ehrliche Unsicherheit mit Quellenhierarchie ist das, was ein Forscher tut." },
            { id: "average", label: "Die beiden Zahlen mitteln und eine saubere Zahl präsentieren", why: "Inkompatible Messungen zu mitteln fabriziert eine Zahl, die keine Quelle stützt." },
            { id: "newest", label: "Die neueste Quelle verwenden — den Blog —, da sie am aktuellsten ist", why: "Aktualität schlägt Glaubwürdigkeit nicht; Blogs rangieren selten über Primärliteratur." },
            { id: "hide", label: "Die Zahl wählen, die ins Briefing passt, und den Konflikt auslassen", why: "Cherry-Picking ist Fehlrepräsentation, so sauber das Briefing auch aussehen mag." },
          ],
        },
        {
          title: "Entscheidung 5 · Format der finalen Antwort",
          hint: "Wie das Briefing Evidenz präsentiert, bestimmt, ob Fehler überleben.",
          options: [
            { id: "evidence_links", label: "Jede Behauptung mit ihrer stützenden Passage verlinkt, mit einem Abschnitt zu Einschränkungen", why: "Evidenz-Links auf Behauptungsebene machen Prüfen schnell und Fehler sichtbar." },
            { id: "confident", label: "Selbstbewusste narrative Zusammenfassung; Zitate in einer Bibliografie", why: "Eine losgelöste Bibliografie verbirgt, welche Quelle welche Behauptung stützt." },
            { id: "disclaimer_only", label: "„KI kann Fehler machen“ hinzufügen und den Entwurf ausliefern", why: "Ein Disclaimer verlagert die Verifikationslast auf den Leser, ohne Fehler zu reduzieren." },
            { id: "citations_appendix", label: "Anhang mit allen konsultierten Quellen, Behauptungen unverlinkt", why: "Besser als nichts, aber unverlinkte Quellen können spezifische Behauptungen nicht validieren." },
          ],
        },
      ],
    },
  },
};
