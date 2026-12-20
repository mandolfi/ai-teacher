import { L, type SceneMap } from "./types";

export const SCENES: SceneMap = {
  "artificial-intelligence": {
    steps: [
      {
        caption: L(
          "Start with one concrete job: an inbox receives 1,000 emails a day and each must be routed to spam or inbox. AI begins by fixing the input, the output and what counts as success — here, say, catching 98% of spam while losing at most 0.1% of real mail.",
          "Partiamo da un compito concreto: una casella riceve 1.000 email al giorno e ognuna va smistata tra spam e posta in arrivo. L'IA inizia fissando input, output e criterio di successo: qui, per esempio, intercettare il 98% dello spam perdendo al massimo lo 0,1% di posta vera.",
          "Beginnen wir mit einer konkreten Aufgabe: Ein Postfach erhält 1.000 E-Mails pro Tag, jede muss als Spam oder Posteingang sortiert werden. KI beginnt damit, Eingabe, Ausgabe und Erfolgskriterium festzulegen — hier etwa 98 % des Spams zu fangen und höchstens 0,1 % echter Post zu verlieren.",
        ),
        viz: { kind: "flow", items: [
          { icon: "📥", label: L("1,000 emails", "1.000 email", "1.000 E-Mails"), tone: "active" },
          { icon: "🤖", label: L("AI system", "Sistema IA", "KI-System") },
          { icon: "🗑️", label: L("Spam", "Spam", "Spam"), sub: L("≈300", "≈300", "≈300") },
          { icon: "✉️", label: L("Inbox", "In arrivo", "Posteingang"), sub: L("≈700", "≈700", "≈700"), tone: "good" },
        ]},
        stats: [[L("Success", "Successo", "Erfolg"), "≥98% / ≤0.1%"]],
      },
      {
        caption: L(
          "AI is an umbrella, not one technique. The same routing job could be done by hand-written rules, by search and planning algorithms, or by a model learned from data — machine learning is only one branch inside the field.",
          "L'IA è un termine ombrello, non una singola tecnica. Lo stesso smistamento potrebbe farlo un sistema a regole scritte a mano, algoritmi di ricerca e pianificazione, oppure un modello appreso dai dati: il machine learning è solo un ramo del campo.",
          "KI ist ein Oberbegriff, keine einzelne Technik. Dieselbe Sortierung könnten handgeschriebene Regeln, Such- und Planungsalgorithmen oder ein aus Daten gelerntes Modell leisten — Machine Learning ist nur ein Zweig des Gebiets.",
        ),
        viz: { kind: "stack", layers: [
          { icon: "🤖", label: L("Artificial Intelligence", "Intelligenza Artificiale", "Künstliche Intelligenz"), tone: "active" },
          { label: L("Rules & search", "Regole e ricerca", "Regeln & Suche"), sub: L("chess engines, planners", "motori scacchistici, pianificatori", "Schachengines, Planer") },
          { label: L("Machine learning", "Machine learning", "Machine Learning"), sub: L("learned from data", "appreso dai dati", "aus Daten gelernt") },
          { label: L("Deep learning", "Deep learning", "Deep Learning"), sub: L("many-layer networks", "reti a molti strati", "Netze mit vielen Schichten"), tone: "muted" },
        ]},
      },
      {
        caption: L(
          "Two routes to the same inbox: rules say «contains FREE!!! → spam», but spammers just write «FR33». A learned model instead weighs thousands of word patterns from labelled mail and keeps working when the wording changes slightly.",
          "Due strade per la stessa casella: le regole dicono «contiene GRATIS!!! → spam», ma gli spammer scrivono «GR4TIS». Un modello appreso pesa invece migliaia di pattern di parole da email etichettate e continua a funzionare quando la formulazione cambia un po'.",
          "Zwei Wege zum selben Postfach: Regeln sagen «enthält KOSTENLOS!!! → Spam», doch Spammer schreiben einfach «K0STENLOS». Ein gelerntes Modell gewichtet stattdessen Tausende Wortmuster aus beschrifteten Mails und funktioniert weiter, wenn sich die Formulierung leicht ändert.",
        ),
        viz: { kind: "compare",
          left: { title: L("✍️ Hand-written rules", "✍️ Regole a mano", "✍️ Handgeschriebene Regeln"), tone: "warn", lines: [
            L("«FREE!!!» → spam", "«GRATIS!!!» → spam", "«KOSTENLOS!!!» → Spam"),
            L("«FR33» slips through", "«GR4TIS» passa", "«K0STENLOS» rutscht durch"),
            L("Every trick needs a new rule", "Ogni trucco richiede una regola nuova", "Jeder Trick braucht eine neue Regel"),
          ]},
          right: { title: L("📈 Learned model", "📈 Modello appreso", "📈 Gelerntes Modell"), tone: "good", lines: [
            L("Weights for 20,000 word patterns", "Pesi per 20.000 pattern di parole", "Gewichte für 20.000 Wortmuster"),
            L("Scores each mail 0–1", "Punteggio 0–1 per email", "Bewertet jede Mail 0–1"),
            L("Adapts when retrained", "Si adatta riaddestrandolo", "Passt sich beim Nachtraining an"),
          ]},
        },
      },
      {
        caption: L(
          "A chess engine, a spam filter, a medical image classifier and a chatbot are all AI, yet each is judged only on its own task. Being excellent at one says nothing about the others: competence does not come with understanding or common sense.",
          "Un motore scacchistico, un filtro antispam, un classificatore di immagini mediche e un chatbot sono tutti IA, ma ognuno si giudica solo sul proprio compito. Eccellere in uno non dice nulla sugli altri: la competenza non porta con sé comprensione né buon senso.",
          "Eine Schachengine, ein Spamfilter, ein Klassifikator für medizinische Bilder und ein Chatbot sind alle KI, doch jeder wird nur an seiner eigenen Aufgabe gemessen. In einer zu glänzen sagt nichts über die anderen: Kompetenz bringt weder Verständnis noch gesunden Menschenverstand mit.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("♟️ Chess vs humans", "♟️ Scacchi vs umani", "♟️ Schach vs. Menschen"), value: 1, display: "superhuman", tone: "good" },
          { label: L("📧 Spam caught", "📧 Spam intercettato", "📧 Spam gefangen"), value: 0.98, display: "98%", tone: "good" },
          { label: L("🩻 Lesion accuracy", "🩻 Accuratezza lesioni", "🩻 Läsions-Genauigkeit"), value: 0.91, display: "91%" },
          { label: L("☕ Making tea", "☕ Preparare un tè", "☕ Tee kochen"), value: 0.02, display: "≈0%", tone: "bad" },
        ]},
      },
      {
        caption: L(
          "Finally, test on cases the system was not designed for: a phishing mail imitating the school office, in perfect Italian, with no «FREE!!!» anywhere. Where it fails, you collect those failures, fix data or rules, and evaluate again — that loop is the engineering of AI.",
          "Infine si prova su casi per cui il sistema non è stato progettato: un phishing che imita la segreteria scolastica, in italiano perfetto, senza nessun «GRATIS!!!». Dove fallisce, si raccolgono i fallimenti, si correggono dati o regole e si rivaluta: questo ciclo è l'ingegneria dell'IA.",
          "Zuletzt testet man an Fällen, für die das System nicht entworfen wurde: eine Phishing-Mail, die das Schulsekretariat imitiert, in perfektem Deutsch, ganz ohne «KOSTENLOS!!!». Wo es scheitert, sammelt man die Fehler, korrigiert Daten oder Regeln und evaluiert erneut — diese Schleife ist das Engineering der KI.",
        ),
        viz: { kind: "cycle", active: 2, items: [
          { icon: "🎯", label: L("Define task", "Definisci", "Aufgabe") },
          { icon: "🛠️", label: L("Build", "Costruisci", "Bauen") },
          { icon: "🧪", label: L("Test unseen", "Test nuovi", "Testen") },
          { icon: "🔍", label: L("Inspect fails", "Analizza errori", "Fehler prüfen") },
        ]},
        note: L("No awareness is required anywhere in this loop — only measurable performance.", "In questo ciclo non serve nessuna consapevolezza: solo prestazioni misurabili.", "In dieser Schleife ist kein Bewusstsein nötig — nur messbare Leistung."),
      },
    ],
  },
  "narrow-vs-general-ai": {
    steps: [
      {
        caption: L(
          "A narrow system can be superhuman inside its fixed task distribution: a Go engine beats world champions, a translator handles 100 languages. Narrowness is about breadth, not level — performance outside the trained distribution is a different question entirely.",
          "Un sistema ristretto può essere sovrumano dentro la sua distribuzione fissa di compiti: un motore di Go batte i campioni mondiali, un traduttore gestisce 100 lingue. La ristrettezza riguarda l'ampiezza, non il livello: le prestazioni fuori dalla distribuzione di training sono tutt'altra questione.",
          "Ein schwaches System kann innerhalb seiner festen Aufgabenverteilung übermenschlich sein: Eine Go-Engine schlägt Weltmeister, ein Übersetzer beherrscht 100 Sprachen. Schwäche betrifft die Breite, nicht das Niveau — Leistung außerhalb der Trainingsverteilung ist eine ganz andere Frage.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("⚫ Go vs champions", "⚫ Go vs campioni", "⚫ Go vs. Meister"), value: 1, display: "superhuman", tone: "good" },
          { label: L("🌍 Translation", "🌍 Traduzione", "🌍 Übersetzung"), value: 0.9, display: "100 langs" },
          { label: L("♟️ Checkers, untrained", "♟️ Dama, senza training", "♟️ Dame, untrainiert"), value: 0.08, display: "≈random", tone: "bad" },
          { label: L("☕ Making tea", "☕ Preparare un tè", "☕ Tee kochen"), value: 0.02, display: "≈0%", tone: "bad" },
        ]},
      },
      {
        caption: L(
          "Take the skin-lesion classifier from the lesson: 91% accurate on clinic photos. Show it a photo of a tattoo, taken at a party with flash, and it may still answer «melanoma, 87%» — it has no notion that the input left its distribution.",
          "Prendiamo il classificatore di lesioni cutanee della lezione: 91% di accuratezza sulle foto cliniche. Mostragli la foto di un tatuaggio, scattata a una festa con il flash, e potrebbe rispondere comunque «melanoma, 87%»: non ha alcuna nozione che l'input è uscito dalla sua distribuzione.",
          "Nehmen wir den Hautläsions-Klassifikator aus der Lektion: 91 % Genauigkeit auf Klinikfotos. Zeig ihm ein Tattoo-Foto, auf einer Party mit Blitz aufgenommen, und er antwortet womöglich trotzdem «Melanom, 87 %» — er hat keinen Begriff davon, dass die Eingabe seine Verteilung verlassen hat.",
        ),
        viz: { kind: "flow", items: [
          { icon: "🩻", label: L("Clinic photo", "Foto clinica", "Klinikfoto"), sub: L("91% ✓", "91% ✓", "91 % ✓"), tone: "done" },
          { icon: "🎉", label: L("Tattoo + flash", "Tatuaggio + flash", "Tattoo + Blitz"), tone: "active" },
          { icon: "🤖", label: L("Same model", "Stesso modello", "Gleiches Modell") },
          { icon: "⚠️", label: L("«Melanoma 87%»", "«Melanoma 87%»", "«Melanom 87 %»"), tone: "bad" },
        ]},
        note: L("This collapse outside the distribution is called brittleness.", "Questo crollo fuori dalla distribuzione si chiama fragilità (brittleness).", "Dieser Einbruch außerhalb der Verteilung heißt Brüchigkeit (Brittleness)."),
      },
      {
        caption: L(
          "General AI would look different: learn a new board game from three explained examples, transfer anatomy knowledge to booking the follow-up appointment, and notice «that is a tattoo, not a lesion». No existing system has demonstrated that flexible transfer across unrelated domains.",
          "L'IA generale sarebbe diversa: imparare un nuovo gioco da tavolo da tre esempi spiegati, trasferire la conoscenza anatomica alla prenotazione della visita di controllo e accorgersi che «quello è un tatuaggio, non una lesione». Nessun sistema esistente ha dimostrato questo trasferimento flessibile tra domini non correlati.",
          "Allgemeine KI sähe anders aus: ein neues Brettspiel aus drei erklärten Beispielen lernen, Anatomiewissen auf die Buchung des Folgetermins übertragen und bemerken: «Das ist ein Tattoo, keine Läsion.» Kein existierendes System hat solchen flexiblen Transfer zwischen unverbundenen Domänen gezeigt.",
        ),
        viz: { kind: "compare",
          left: { title: L("🎯 Narrow AI (today)", "🎯 IA ristretta (oggi)", "🎯 Schwache KI (heute)"), tone: "active", lines: [
            L("One fixed task distribution", "Una distribuzione fissa di compiti", "Eine feste Aufgabenverteilung"),
            L("New task ⇒ new data + retraining", "Nuovo compito ⇒ nuovi dati + riaddestramento", "Neue Aufgabe ⇒ neue Daten + Nachtraining"),
            L("Brittle outside its distribution", "Fragile fuori dalla distribuzione", "Brüchig außerhalb der Verteilung"),
          ]},
          right: { title: L("🧠 General AI (goal)", "🧠 IA generale (obiettivo)", "🧠 Allgemeine KI (Ziel)"), tone: "muted", lines: [
            L("Transfers across unrelated domains", "Trasferisce tra domini non correlati", "Überträgt zwischen unverbundenen Domänen"),
            L("Learns new tasks from few examples", "Impara nuovi compiti da pochi esempi", "Lernt neue Aufgaben aus wenigen Beispielen"),
            L("Reasons about novel situations", "Ragiona su situazioni inedite", "Schließt über neuartige Situationen"),
          ]},
        },
      },
      {
        caption: L(
          "Fluent conversation is the trap: a large language model writes a perfect essay about dermatology, yet that is still performance inside the distribution of text-like tasks. Ask it to actually examine a patient, calibrate its uncertainty and take responsibility for the appointment, and the narrowness shows.",
          "La conversazione fluente è la trappola: un grande modello linguistico scrive un saggio perfetto di dermatologia, ma resta prestazione dentro la distribuzione dei compiti testuali. Chiedigli di visitare davvero un paziente, calibrare la propria incertezza e assumersi la responsabilità dell'appuntamento, e la ristrettezza emerge.",
          "Flüssige Konversation ist die Falle: Ein großes Sprachmodell schreibt einen perfekten Aufsatz über Dermatologie, doch das bleibt Leistung innerhalb textähnlicher Aufgaben. Bitte es, einen Patienten wirklich zu untersuchen, seine Unsicherheit zu kalibrieren und Verantwortung für den Termin zu übernehmen, und die Schwäche zeigt sich.",
        ),
        viz: { kind: "gauge", label: L("Essay about dermatology vs running the clinic", "Saggio di dermatologia vs gestire l'ambulatorio", "Aufsatz über Dermatologie vs. Praxis leiten"), value: 0.95, display: "95% text · ≈0% clinic", threshold: 0.5, tone: "warn" },
      },
      {
        caption: L(
          "So the practical test for any «AI» claim is transfer: change the game, the camera, the wording, the goal — without retraining. If competence collapses, you have narrow AI, however impressive; AGI remains a research goal and a contested concept, not a product you can buy.",
          "Il test pratico per ogni annuncio «IA» è quindi il trasferimento: cambia gioco, fotocamera, formulazione, obiettivo — senza riaddestrare. Se la competenza crolla, è IA ristretta, per quanto impressionante; l'AGI resta un obiettivo di ricerca e un concetto controverso, non un prodotto da comprare.",
          "Der praktische Test für jede «KI»-Behauptung ist also Transfer: Ändere Spiel, Kamera, Formulierung, Ziel — ohne Nachtraining. Bricht die Kompetenz ein, ist es schwache KI, so beeindruckend sie auch ist; AGI bleibt ein Forschungsziel und umstrittenes Konzept, kein kaufbares Produkt.",
        ),
        viz: { kind: "tree", levels: [
          [{ icon: "❓", label: L("New task, no retraining?", "Nuovo compito, senza riaddestrare?", "Neue Aufgabe, ohne Nachtraining?"), tone: "active" }],
          [
            { label: L("Collapses", "Crolla", "Bricht ein"), sub: L("→ narrow AI", "→ IA ristretta", "→ schwache KI"), tone: "warn" },
            { label: L("Transfers flexibly", "Trasferisce in modo flessibile", "Überträgt flexibel"), sub: L("→ toward AGI", "→ verso l'AGI", "→ Richtung AGI"), tone: "muted" },
          ],
        ]},
      },
    ],
  },
  "machine-learning": {
    steps: [
      {
        caption: L(
          "Instead of hand-writing spam rules, we collect 50,000 emails already labelled spam or not. Each email becomes numbers — counts of words like «free», «meeting», «invoice» — and the label is the answer the model must learn to predict.",
          "Invece di scrivere a mano regole antispam, raccogliamo 50.000 email già etichettate come spam o no. Ogni email diventa numeri — conteggi di parole come «gratis», «riunione», «fattura» — e l'etichetta è la risposta che il modello deve imparare a predire.",
          "Statt Spamregeln von Hand zu schreiben, sammeln wir 50.000 bereits als Spam oder Nicht-Spam beschriftete E-Mails. Jede E-Mail wird zu Zahlen — Häufigkeiten von Wörtern wie «kostenlos», «Meeting», «Rechnung» — und das Label ist die Antwort, die das Modell vorhersagen lernen muss.",
        ),
        viz: { kind: "table",
          headers: [L("Email", "Email", "E-Mail"), L("«free»", "«gratis»", "«kostenlos»"), L("«meeting»", "«riunione»", "«Meeting»"), L("Label", "Etichetta", "Label")],
          rows: [
            ["#1", "4", "0", L("spam", "spam", "Spam")],
            ["#2", "0", "3", L("inbox", "in arrivo", "Posteingang")],
            ["#3", "2", "0", L("spam", "spam", "Spam")],
            ["#4", "0", "1", L("inbox", "in arrivo", "Posteingang")],
          ],
          highlightRow: 0,
        },
        stats: [[L("Training emails", "Email di training", "Trainings-Mails"), "50,000"]],
      },
      {
        caption: L(
          "We choose a model family f(x; θ): here a weighted sum of word counts passed through a sigmoid, giving P(spam). The weights θ are the only thing training may change — rules and labels stay fixed.",
          "Scegliamo una famiglia di modelli f(x; θ): qui una somma pesata dei conteggi di parole passata in una sigmoide, che dà P(spam). I pesi θ sono l'unica cosa che il training può cambiare: regole ed etichette restano fisse.",
          "Wir wählen eine Modellfamilie f(x; θ): hier eine gewichtete Summe der Worthäufigkeiten durch eine Sigmoid-Funktion, die P(Spam) liefert. Die Gewichte θ sind das Einzige, was das Training ändern darf — Regeln und Labels bleiben fest.",
        ),
        viz: { kind: "formula", lines: [
          "z = 1.8·free − 2.1·meeting + 0.9·winner − 0.4",
          "P(spam) = σ(z) = 1 / (1 + e^−z)",
          "email #1: z = 1.8·4 − 0.4 = 6.8  →  P = 0.999",
          "email #2: z = −2.1·3 − 0.4 = −6.7 →  P = 0.001",
        ]},
      },
      {
        caption: L(
          "A loss function turns mistakes into one number: predicting P=0.99 for a real spam costs almost nothing, predicting P=0.99 for your boss's email costs a lot. Training is the search for θ that minimises the average loss over all 50,000 examples.",
          "Una funzione di loss trasforma gli errori in un unico numero: predire P=0,99 per uno spam vero costa quasi nulla, predire P=0,99 per l'email del capo costa molto. Il training è la ricerca dei θ che minimizzano la loss media su tutti i 50.000 esempi.",
          "Eine Loss-Funktion verwandelt Fehler in eine einzige Zahl: P=0,99 für echten Spam vorherzusagen kostet fast nichts, P=0,99 für die Mail des Chefs kostet viel. Training ist die Suche nach θ, die den mittleren Loss über alle 50.000 Beispiele minimieren.",
        ),
        viz: { kind: "formula", lines: [
          "loss = −[ y·log p + (1−y)·log(1−p) ]   (cross-entropy)",
          "y=1, p=0.99  →  loss = 0.01   ✓",
          "y=0, p=0.99  →  loss = 4.61   ✗✗",
          "L(θ) = average loss over 50,000 emails",
        ]},
      },
      {
        caption: L(
          "Gradient descent does the searching: compute how each weight affects the loss, then nudge every weight a small step downhill, epoch after epoch. Watch the average loss fall from 0.69 (coin-flip guessing) toward 0.08 as the weights settle.",
          "La discesa del gradiente fa la ricerca: calcola come ogni peso influenza la loss, poi sposta ogni peso di un piccolo passo in discesa, epoca dopo epoca. Osserva la loss media scendere da 0,69 (tirare a indovinare) verso 0,08 mentre i pesi si stabilizzano.",
          "Gradientenabstieg übernimmt die Suche: Er berechnet, wie jedes Gewicht den Loss beeinflusst, und schiebt dann jedes Gewicht einen kleinen Schritt bergab, Epoche für Epoche. Beobachte, wie der mittlere Loss von 0,69 (Münzwurf-Raten) gegen 0,08 fällt, während sich die Gewichte einpendeln.",
        ),
        viz: { kind: "curve",
          xLabel: L("Epochs of training", "Epoche di training", "Trainingsepochen"),
          yLabel: L("Average loss", "Loss media", "Mittlerer Loss"),
          series: [{ label: L("Loss L(θ)", "Loss L(θ)", "Loss L(θ)"), tone: "active",
            points: [[0, 0.92], [0.15, 0.62], [0.3, 0.42], [0.5, 0.26], [0.7, 0.16], [0.85, 0.11], [1, 0.08]] }],
          marker: [1, 0.08],
        },
        stats: [[L("Loss: start → end", "Loss: inizio → fine", "Loss: Start → Ende"), "0.69 → 0.08"]],
      },
      {
        caption: L(
          "Low training loss is only a hope: what matters is accuracy on 5,000 fresh emails the model never saw — say 97.2%. And beware shortcuts: if all training spam was sent at 3 a.m., the model may learn «3 a.m. = spam» instead of anything about content.",
          "Una loss bassa sul training è solo una speranza: conta l'accuratezza su 5.000 email nuove mai viste dal modello, per esempio 97,2%. E attenzione alle scorciatoie: se tutto lo spam di training era inviato alle 3 di notte, il modello potrebbe imparare «ore 3 = spam» invece di qualcosa sul contenuto.",
          "Niedriger Trainings-Loss ist nur eine Hoffnung: Entscheidend ist die Genauigkeit auf 5.000 frischen E-Mails, die das Modell nie sah — etwa 97,2 %. Und Vorsicht vor Abkürzungen: Wurde aller Trainings-Spam um 3 Uhr nachts gesendet, lernt das Modell womöglich «3 Uhr = Spam» statt irgendetwas über den Inhalt.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Training accuracy", "Accuratezza training", "Trainingsgenauigkeit"), value: 0.985, display: "98.5%" },
          { label: L("Fresh emails", "Email nuove", "Frische E-Mails"), value: 0.972, display: "97.2%", tone: "good" },
          { label: L("Spam sent at noon", "Spam inviato a mezzogiorno", "Spam um 12 Uhr gesendet"), value: 0.61, display: "61% caught", tone: "warn" },
        ]},
        note: L("ML = model family + loss function + optimisation over data. Garbage in, garbage out.", "ML = famiglia di modelli + loss + ottimizzazione sui dati. Garbage in, garbage out.", "ML = Modellfamilie + Loss-Funktion + Optimierung über Daten. Garbage in, garbage out."),
      },
    ],
  },
  "deep-learning": {
    steps: [
      {
        caption: L(
          "Feed the network raw pixels — a 224×224 photo is 150,528 numbers — with no hand-crafted «ear detector» anywhere. Deep learning's bet is that stacked layers can discover the useful features themselves, if we give them enough labelled photos.",
          "Diamo alla rete pixel grezzi — una foto 224×224 sono 150.528 numeri — senza nessun «rilevatore di orecchie» progettato a mano. La scommessa del deep learning è che strati impilati possano scoprire da sé le feature utili, se diamo loro abbastanza foto etichettate.",
          "Wir geben dem Netz rohe Pixel — ein 224×224-Foto sind 150.528 Zahlen — ganz ohne handgebauten «Ohr-Detektor». Die Wette des Deep Learning: Gestapelte Schichten können die nützlichen Features selbst entdecken, wenn wir ihnen genug beschriftete Fotos geben.",
        ),
        viz: { kind: "grid",
          rows: ["⬜⬜🟫🟫⬜⬜", "⬜🟫🟫🟫🟫⬜", "🟫🟫⬛⬛🟫🟫", "⬜🟫🟫🟫🟫⬜", "⬜⬜🟫🟫⬜⬜"],
          legend: [{ swatch: "⬛", label: L("dark pixels (eyes?)", "pixel scuri (occhi?)", "dunkle Pixel (Augen?)") }],
        },
        stats: [[L("Input numbers", "Numeri in input", "Eingabezahlen"), "224×224×3 = 150,528"]],
      },
      {
        caption: L(
          "Each layer transforms the representation of the previous one. Early layers end up detecting edges and corners, middle layers fur textures and ear shapes, late layers whole cat faces — nobody programmed any of this; it emerged from fitting millions of labels.",
          "Ogni strato trasforma la rappresentazione del precedente. I primi strati finiscono per rilevare bordi e angoli, quelli intermedi texture di pelo e forme di orecchie, quelli finali interi musi di gatto: nessuno ha programmato tutto questo, è emerso dall'adattamento a milioni di etichette.",
          "Jede Schicht transformiert die Darstellung der vorherigen. Frühe Schichten erkennen am Ende Kanten und Ecken, mittlere Felltexturen und Ohrformen, späte ganze Katzengesichter — nichts davon wurde programmiert; es entstand aus der Anpassung an Millionen von Labels.",
        ),
        viz: { kind: "stack", layers: [
          { icon: "🐱", label: L("Output: cat 94%", "Output: gatto 94%", "Ausgabe: Katze 94 %"), tone: "good" },
          { label: L("Late layers", "Strati finali", "Späte Schichten"), sub: L("faces, whole objects", "musi, oggetti interi", "Gesichter, ganze Objekte"), tone: "active" },
          { label: L("Middle layers", "Strati intermedi", "Mittlere Schichten"), sub: L("fur, ears, eyes", "pelo, orecchie, occhi", "Fell, Ohren, Augen") },
          { label: L("Early layers", "Primi strati", "Frühe Schichten"), sub: L("edges, corners, colours", "bordi, angoli, colori", "Kanten, Ecken, Farben") },
          { icon: "🖼️", label: L("Raw pixels", "Pixel grezzi", "Rohe Pixel"), tone: "muted" },
        ]},
      },
      {
        caption: L(
          "Mechanically, every unit does the same small thing: a weighted sum of its inputs plus a bias, then a non-linearity like ReLU that zeroes negatives. Stacking these simple units is what lets the network bend decision boundaries into complex shapes.",
          "Meccanicamente, ogni unità fa la stessa piccola cosa: una somma pesata dei suoi input più un bias, poi una non linearità come ReLU che azzera i negativi. Impilare queste unità semplici è ciò che permette alla rete di piegare i confini decisionali in forme complesse.",
          "Mechanisch tut jede Einheit dasselbe Kleine: eine gewichtete Summe ihrer Eingaben plus Bias, dann eine Nichtlinearität wie ReLU, die Negatives auf null setzt. Das Stapeln dieser einfachen Einheiten erlaubt dem Netz, Entscheidungsgrenzen in komplexe Formen zu biegen.",
        ),
        viz: { kind: "formula", lines: [
          "unit:  a = ReLU(w₁x₁ + w₂x₂ + … + wₙxₙ + b)",
          "ReLU(z) = max(0, z)",
          "e.g. z = 0.7·0.9 − 0.4·0.2 + 0.1 = 0.65 → a = 0.65",
          "     z = −0.3 → a = 0   (unit stays silent)",
        ]},
      },
      {
        caption: L(
          "When the network says «dog 60%» for a cat photo, backpropagation computes how much each of its millions of weights contributed to that error. Gradient descent then nudges every weight slightly — repeat over 1.2 million ImageNet photos, many times.",
          "Quando la rete dice «cane 60%» per la foto di un gatto, la backpropagation calcola quanto ciascuno dei suoi milioni di pesi ha contribuito a quell'errore. La discesa del gradiente sposta poi leggermente ogni peso: si ripete su 1,2 milioni di foto ImageNet, molte volte.",
          "Sagt das Netz bei einem Katzenfoto «Hund 60 %», berechnet Backpropagation, wie viel jedes seiner Millionen Gewichte zu diesem Fehler beitrug. Gradientenabstieg verschiebt dann jedes Gewicht leicht — wiederholt über 1,2 Millionen ImageNet-Fotos, viele Male.",
        ),
        viz: { kind: "network", layers: [4, 6, 6, 3], activeLayer: 1,
          layerLabels: [L("pixels", "pixel", "Pixel"), L("edges", "bordi", "Kanten"), L("parts", "parti", "Teile"), L("class", "classe", "Klasse")] },
        stats: [[L("Weights updated", "Pesi aggiornati", "Aktualisierte Gewichte"), "≈25,000,000"]],
      },
      {
        caption: L(
          "The price of learning its own features: deep networks are data-hungry and compute-hungry, and their reasoning is hard to inspect. With only 500 photos, a classical model on hand-crafted features often wins; with 1.2 million, the deep network pulls far ahead.",
          "Il prezzo di imparare le proprie feature: le reti profonde sono affamate di dati e di calcolo, e il loro ragionamento è difficile da ispezionare. Con sole 500 foto, spesso vince un modello classico con feature progettate a mano; con 1,2 milioni, la rete profonda va molto avanti.",
          "Der Preis dafür, eigene Features zu lernen: Tiefe Netze sind daten- und rechenhungrig, und ihr Schließen ist schwer zu inspizieren. Mit nur 500 Fotos gewinnt oft ein klassisches Modell mit handgebauten Features; mit 1,2 Millionen zieht das tiefe Netz weit davon.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Classical ML, 500 photos", "ML classico, 500 foto", "Klassisches ML, 500 Fotos"), value: 0.78, display: "78%" },
          { label: L("Deep net, 500 photos", "Rete profonda, 500 foto", "Tiefes Netz, 500 Fotos"), value: 0.63, display: "63%", tone: "warn" },
          { label: L("Deep net, 1.2M photos", "Rete profonda, 1,2M foto", "Tiefes Netz, 1,2 Mio. Fotos"), value: 0.94, display: "94%", tone: "good" },
        ]},
        note: L("«Deep» counts layers, not depth of understanding.", "«Profondo» conta gli strati, non la profondità di comprensione.", "«Tief» zählt Schichten, nicht Tiefe des Verstehens."),
      },
    ],
  },
  "data-and-datasets": {
    steps: [
      {
        caption: L(
          "A dataset is examples plus structure: each row is an input, a label and provenance — where it came from, when, under what conditions. Those metadata columns look boring, but they decide what the model can possibly learn and where it will fail.",
          "Un dataset è esempi più struttura: ogni riga è un input, un'etichetta e la provenienza — da dove viene, quando, in quali condizioni. Quelle colonne di metadati sembrano noiose, ma decidono cosa il modello può imparare e dove fallirà.",
          "Ein Datensatz ist Beispiele plus Struktur: Jede Zeile ist Eingabe, Label und Herkunft — woher sie stammt, wann, unter welchen Bedingungen. Diese Metadaten-Spalten wirken langweilig, entscheiden aber, was das Modell lernen kann und wo es versagen wird.",
        ),
        viz: { kind: "table",
          headers: [L("Photo", "Foto", "Foto"), L("Label", "Etichetta", "Label"), L("Source", "Fonte", "Quelle"), L("Light", "Luce", "Licht")],
          rows: [
            ["img_001", L("cat", "gatto", "Katze"), "phone A", L("day", "giorno", "Tag")],
            ["img_002", L("dog", "cane", "Hund"), "phone A", L("day", "giorno", "Tag")],
            ["img_003", L("cat", "gatto", "Katze"), "web scrape", L("day", "giorno", "Tag")],
            ["img_004", L("dog", "cane", "Hund"), "web scrape", L("day", "giorno", "Tag")],
          ],
        },
        note: L("Notice: every photo is daylight. Remember that column.", "Nota: ogni foto è diurna. Ricorda quella colonna.", "Beachte: Jedes Foto ist bei Tageslicht. Merk dir diese Spalte."),
      },
      {
        caption: L(
          "Raw collection is messy: of 120,000 scraped photos, 18,000 are exact duplicates, 6,500 are mislabelled and 4,000 are not animals at all. Cleaning and curating — deduplication, label audits, documented sources — is where much of modern AI progress actually came from.",
          "La raccolta grezza è disordinata: su 120.000 foto scaricate dal web, 18.000 sono duplicati esatti, 6.500 sono etichettate male e 4.000 non sono affatto animali. Pulire e curare — deduplicazione, verifica delle etichette, fonti documentate — è da dove viene gran parte del progresso dell'IA moderna.",
          "Rohe Sammlung ist chaotisch: Von 120.000 aus dem Web geladenen Fotos sind 18.000 exakte Duplikate, 6.500 falsch beschriftet und 4.000 gar keine Tiere. Bereinigen und Kuratieren — Deduplizierung, Label-Prüfung, dokumentierte Quellen — ist, woher ein Großteil des modernen KI-Fortschritts tatsächlich kam.",
        ),
        viz: { kind: "flow", items: [
          { icon: "🌐", label: L("Scraped", "Scaricate", "Gesammelt"), sub: L("120,000", "120.000", "120.000"), tone: "active" },
          { icon: "🧹", label: L("Deduplicate", "Deduplica", "Deduplizieren"), sub: L("−18,000", "−18.000", "−18.000") },
          { icon: "🏷️", label: L("Fix labels", "Correggi etichette", "Labels fixen"), sub: L("−6,500", "−6.500", "−6.500") },
          { icon: "🗄️", label: L("Clean set", "Dataset pulito", "Sauberer Satz"), sub: L("≈91,500", "≈91.500", "≈91.500"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "Coverage beats raw size. If 92% of photos are cats and 8% dogs, a lazy model that always says «cat» scores 92% while learning nothing about dogs. Balancing classes — or choosing metrics that punish this trick — is part of dataset design.",
          "La copertura batte la dimensione grezza. Se il 92% delle foto sono gatti e l'8% cani, un modello pigro che dice sempre «gatto» ottiene il 92% senza imparare nulla sui cani. Bilanciare le classi — o scegliere metriche che puniscono questo trucco — fa parte della progettazione del dataset.",
          "Abdeckung schlägt reine Größe. Sind 92 % der Fotos Katzen und 8 % Hunde, erzielt ein faules Modell, das immer «Katze» sagt, 92 % und lernt nichts über Hunde. Klassen auszubalancieren — oder Metriken zu wählen, die diesen Trick bestrafen — gehört zum Datensatz-Design.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("🐱 Cat photos", "🐱 Foto di gatti", "🐱 Katzenfotos"), value: 0.92, display: "92%" },
          { label: L("🐶 Dog photos", "🐶 Foto di cani", "🐶 Hundefotos"), value: 0.08, display: "8%", tone: "warn" },
          { label: L("Always-«cat» accuracy", "Accuratezza sempre-«gatto»", "Immer-«Katze»-Genauigkeit"), value: 0.92, display: "92% (!)", tone: "bad" },
          { label: L("Dog recall of that model", "Recall sui cani di quel modello", "Hunde-Recall dieses Modells"), value: 0, display: "0%", tone: "bad" },
        ]},
      },
      {
        caption: L(
          "Now the daylight column bites: trained only on daytime photos, the model drops from 94% accuracy by day to 58% at night, however good the architecture. A model cannot learn patterns that are absent from its data — dataset bias becomes model behaviour.",
          "Ora la colonna della luce diurna si fa sentire: addestrato solo su foto diurne, il modello scende dal 94% di accuratezza di giorno al 58% di notte, per quanto buona sia l'architettura. Un modello non può imparare pattern assenti dai suoi dati: il bias del dataset diventa comportamento del modello.",
          "Jetzt beißt die Tageslicht-Spalte: Nur auf Tagesfotos trainiert, fällt das Modell von 94 % Genauigkeit am Tag auf 58 % in der Nacht, so gut die Architektur auch ist. Ein Modell kann keine Muster lernen, die in seinen Daten fehlen — Bias im Datensatz wird zum Verhalten des Modells.",
        ),
        viz: { kind: "compare",
          left: { title: L("☀️ Day photos (in data)", "☀️ Foto diurne (nei dati)", "☀️ Tagesfotos (in den Daten)"), tone: "good", lines: [
            L("91,500 examples", "91.500 esempi", "91.500 Beispiele"),
            L("Accuracy 94%", "Accuratezza 94%", "Genauigkeit 94 %"),
          ]},
          right: { title: L("🌙 Night photos (absent)", "🌙 Foto notturne (assenti)", "🌙 Nachtfotos (fehlend)"), tone: "bad", lines: [
            L("0 examples", "0 esempi", "0 Beispiele"),
            L("Accuracy 58%", "Accuratezza 58%", "Genauigkeit 58 %"),
          ]},
        },
      },
      {
        caption: L(
          "Scale still matters when it brings coverage: ImageNet's 14 million labelled images across 1,000 classes made deep vision practical. But more data is not automatically better — duplicated, biased or non-consensually scraped examples can actively harm a model and raise legal problems.",
          "La scala conta ancora quando porta copertura: i 14 milioni di immagini etichettate di ImageNet su 1.000 classi hanno reso praticabile la visione profonda. Ma più dati non è automaticamente meglio: esempi duplicati, distorti o raccolti senza consenso possono danneggiare attivamente un modello e sollevare problemi legali.",
          "Skala zählt weiterhin, wenn sie Abdeckung bringt: ImageNets 14 Millionen beschriftete Bilder in 1.000 Klassen machten tiefe Bildverarbeitung praktikabel. Aber mehr Daten sind nicht automatisch besser — duplizierte, verzerrte oder ohne Einwilligung gesammelte Beispiele können ein Modell aktiv schädigen und rechtliche Probleme aufwerfen.",
        ),
        viz: { kind: "timeline", events: [
          { icon: "1", label: L("Collect", "Raccogli", "Sammeln"), sub: L("sensors, logs, web, annotation", "sensori, log, web, annotazione", "Sensoren, Logs, Web, Annotation"), tone: "active" },
          { icon: "2", label: L("Clean & curate", "Pulisci e cura", "Bereinigen & kuratieren"), sub: L("dedupe, balance, document", "deduplica, bilancia, documenta", "deduplizieren, ausbalancieren, dokumentieren") },
          { icon: "3", label: L("Split before modelling", "Dividi prima di modellare", "Vor dem Modellieren teilen"), sub: L("train / validation / test", "training / validation / test", "Training / Validierung / Test"), tone: "good" },
        ]},
      },
    ],
  },
  "features": {
    steps: [
      {
        caption: L(
          "To predict a house price, each house becomes a feature vector: 120 m², 4 rooms, 2.3 km from the centre, built in 1998. The model never sees the house — only these numbers — so whatever we leave out, it cannot use.",
          "Per predire il prezzo di una casa, ogni casa diventa un vettore di feature: 120 m², 4 stanze, 2,3 km dal centro, costruita nel 1998. Il modello non vede mai la casa — solo questi numeri — quindi ciò che lasciamo fuori, non può usarlo.",
          "Um einen Hauspreis vorherzusagen, wird jedes Haus zu einem Feature-Vektor: 120 m², 4 Zimmer, 2,3 km vom Zentrum, gebaut 1998. Das Modell sieht nie das Haus — nur diese Zahlen —, also kann es nicht nutzen, was wir weglassen.",
        ),
        viz: { kind: "table",
          headers: [L("House", "Casa", "Haus"), L("Area m²", "Superficie m²", "Fläche m²"), L("Rooms", "Stanze", "Zimmer"), L("Dist. km", "Dist. km", "Entf. km"), L("Built", "Anno", "Baujahr")],
          rows: [
            ["A", "120", "4", "2.3", "1998"],
            ["B", "65", "2", "0.8", "2015"],
            ["C", "210", "6", "9.5", "1972"],
          ],
          highlightRow: 0,
        },
        stats: [[L("Vector A", "Vettore A", "Vektor A"), "x = [120, 4, 2.3, 1998]"]],
      },
      {
        caption: L(
          "Raw scales are wildly different: area runs 30–300, distance 0–15, year around 2000. Without scaling, distance-based models would treat the year as 1,000 times more important than rooms. Standardising each feature to mean 0, spread 1 puts them on equal footing.",
          "Le scale grezze sono diversissime: la superficie va 30–300, la distanza 0–15, l'anno attorno al 2000. Senza scaling, i modelli basati sulla distanza tratterebbero l'anno come 1.000 volte più importante delle stanze. Standardizzare ogni feature a media 0 e dispersione 1 le mette sullo stesso piano.",
          "Rohe Skalen sind wild verschieden: Fläche läuft 30–300, Entfernung 0–15, Baujahr um 2000. Ohne Skalierung würden distanzbasierte Modelle das Baujahr als 1.000-mal wichtiger behandeln als Zimmer. Jede Feature auf Mittelwert 0 und Streuung 1 zu standardisieren stellt sie auf gleiche Stufe.",
        ),
        viz: { kind: "formula", lines: [
          "x' = (x − mean) / std",
          "area:   (120 − 110) / 45  = +0.22",
          "rooms:  (4 − 3.6) / 1.4   = +0.29",
          "dist:   (2.3 − 4.0) / 3.1 = −0.55",
          "built:  (1998 − 1990) / 25 = +0.32",
          "x' = [+0.22, +0.29, −0.55, +0.32]",
        ]},
      },
      {
        caption: L(
          "Together, features place each house as a point in a space; learning finds geometric structure there. Plotting just area against price already shows a trend — bigger houses cost more — and the model fits boundaries and trends through such clouds of points.",
          "Insieme, le feature collocano ogni casa come punto in uno spazio; imparare significa trovare struttura geometrica lì dentro. Già il grafico superficie contro prezzo mostra una tendenza — case più grandi costano di più — e il modello adatta confini e tendenze attraverso queste nuvole di punti.",
          "Zusammen platzieren Features jedes Haus als Punkt in einem Raum; Lernen findet dort geometrische Struktur. Schon Fläche gegen Preis aufzutragen zeigt einen Trend — größere Häuser kosten mehr — und das Modell passt Grenzen und Trends durch solche Punktwolken an.",
        ),
        viz: { kind: "scatter",
          xLabel: L("Area (m²) →", "Superficie (m²) →", "Fläche (m²) →"),
          yLabel: L("Price (€k)", "Prezzo (k€)", "Preis (k€)"),
          line: [0.05, 0.18, 0.95, 0.88],
          points: [
            { x: 0.12, y: 0.28, group: 0, label: "B" },
            { x: 0.3, y: 0.38, group: 0 },
            { x: 0.45, y: 0.52, group: 0, label: "A", big: true },
            { x: 0.55, y: 0.47, group: 0 },
            { x: 0.7, y: 0.68, group: 0 },
            { x: 0.88, y: 0.82, group: 0, label: "C" },
            { x: 0.62, y: 0.9, group: 1, label: "centre!" },
          ],
        },
        note: L("The outlier at top: small but central — distance explains it.", "L'outlier in alto: piccola ma centrale — la distanza lo spiega.", "Der Ausreißer oben: klein, aber zentral — die Entfernung erklärt ihn."),
      },
      {
        caption: L(
          "Feature engineering often beats switching algorithms: adding «average €/m² in the neighbourhood» can cut price error from €48k to €31k. But every extra column is not free — noisy, irrelevant features invite overfitting and can drown the real signal.",
          "Il feature engineering spesso batte il cambio di algoritmo: aggiungere «€/m² medio nel quartiere» può ridurre l'errore di prezzo da 48k€ a 31k€. Ma ogni colonna extra non è gratis: feature rumorose e irrilevanti invitano l'overfitting e possono sommergere il segnale vero.",
          "Feature Engineering schlägt oft den Algorithmuswechsel: «Durchschnittliche €/m² in der Nachbarschaft» hinzuzufügen kann den Preisfehler von 48 k€ auf 31 k€ senken. Aber jede Extra-Spalte ist nicht gratis — verrauschte, irrelevante Features laden zum Overfitting ein und können das echte Signal ertränken.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("4 basic features", "4 feature base", "4 Basis-Features"), value: 0.48, display: "±€48k", tone: "warn" },
          { label: L("+ neighbourhood €/m²", "+ €/m² del quartiere", "+ Nachbarschafts-€/m²"), value: 0.31, display: "±€31k", tone: "good" },
          { label: L("+ 200 noisy columns", "+ 200 colonne rumorose", "+ 200 Rausch-Spalten"), value: 0.44, display: "±€44k", tone: "bad" },
        ]},
      },
      {
        caption: L(
          "The deadliest feature is leakage: «final sale price» sitting in the spreadsheet as an input column. Training error drops to zero and the model looks perfect — until deployment, when that column does not exist yet and predictions collapse.",
          "La feature più letale è il leakage: «prezzo finale di vendita» presente nel foglio di calcolo come colonna di input. L'errore di training crolla a zero e il modello sembra perfetto — fino al deployment, quando quella colonna non esiste ancora e le predizioni crollano.",
          "Die tödlichste Feature ist Leakage: «Endgültiger Verkaufspreis» steht als Eingabe-Spalte in der Tabelle. Der Trainingsfehler fällt auf null und das Modell wirkt perfekt — bis zum Deployment, wenn diese Spalte noch nicht existiert und die Vorhersagen einbrechen.",
        ),
        viz: { kind: "compare",
          left: { title: L("🧪 In training (with leak)", "🧪 Nel training (con leak)", "🧪 Im Training (mit Leak)"), tone: "warn", lines: [
            L("Input includes final price", "L'input include il prezzo finale", "Eingabe enthält Endpreis"),
            L("Error ≈ €0 — «perfect!»", "Errore ≈ 0€ — «perfetto!»", "Fehler ≈ 0 € — «perfekt!»"),
          ]},
          right: { title: L("🚀 In production (no leak)", "🚀 In produzione (senza leak)", "🚀 In Produktion (ohne Leak)"), tone: "bad", lines: [
            L("Final price unknown — that is the question", "Prezzo finale ignoto: è la domanda", "Endpreis unbekannt — das ist die Frage"),
            L("Error explodes to ±€90k", "L'errore esplode a ±90k€", "Fehler explodiert auf ±90 k€"),
          ]},
        },
      },
    ],
  },
  "labels": {
    steps: [
      {
        caption: L(
          "A label is the target answer attached to each example: «cat», a price of €385,000, a bounding box around a tumour. Labels define what the model is actually optimised to predict, so their definition caps everything the model can become.",
          "Un'etichetta è la risposta target associata a ogni esempio: «gatto», un prezzo di 385.000€, una bounding box attorno a un tumore. Le etichette definiscono cosa il modello è davvero ottimizzato a predire, quindi la loro definizione pone un tetto a tutto ciò che il modello può diventare.",
          "Ein Label ist die Zielantwort zu jedem Beispiel: «Katze», ein Preis von 385.000 €, eine Bounding Box um einen Tumor. Labels definieren, was das Modell tatsächlich zu vorherzusagen optimiert wird; ihre Definition deckelt alles, was das Modell werden kann.",
        ),
        viz: { kind: "table",
          headers: [L("Example", "Esempio", "Beispiel"), L("Label type", "Tipo di etichetta", "Label-Typ"), L("Label", "Etichetta", "Label")],
          rows: [
            [L("photo", "foto", "Foto"), L("class", "classe", "Klasse"), L("«cat»", "«gatto»", "«Katze»")],
            [L("house", "casa", "Haus"), L("number", "numero", "Zahl"), "€385,000"],
            [L("X-ray", "radiografia", "Röntgenbild"), L("box + class", "box + classe", "Box + Klasse"), "[x=120,y=80,w=40] «tumour»"],
            [L("sentence", "frase", "Satz"), L("translation", "traduzione", "Übersetzung"), "«Guten Morgen»"],
          ],
        },
      },
      {
        caption: L(
          "Labels come from humans following guidelines, and humans disagree: two radiologists label the same 200 X-rays and agree on only 164. That 82% agreement (Cohen's κ ≈ 0.64) is a ceiling — a model cannot be more «right» than the definition it imitates.",
          "Le etichette vengono da umani che seguono linee guida, e gli umani sono in disaccordo: due radiologi etichettano le stesse 200 radiografie e concordano solo su 164. Quell'82% di accordo (κ di Cohen ≈ 0,64) è un tetto: un modello non può essere più «giusto» della definizione che imita.",
          "Labels kommen von Menschen, die Richtlinien folgen, und Menschen widersprechen sich: Zwei Radiologen beschriften dieselben 200 Röntgenbilder und stimmen nur bei 164 überein. Diese 82 % Übereinstimmung (Cohens κ ≈ 0,64) sind eine Decke — ein Modell kann nicht «richtiger» sein als die Definition, die es imitiert.",
        ),
        viz: { kind: "matrix",
          rowLabels: [L("Doctor A: tumour", "Medico A: tumore", "Arzt A: Tumor"), L("Doctor A: healthy", "Medico A: sano", "Arzt A: gesund")],
          colLabels: [L("B: tumour", "B: tumore", "B: Tumor"), L("B: healthy", "B: sano", "B: gesund")],
          cells: [[58, 14], [22, 106]],
          highlight: [[0, 0], [1, 1]],
        },
        stats: [[L("Agreement", "Accordo", "Übereinstimmung"), "164/200 = 82% · κ≈0.64"]],
      },
      {
        caption: L(
          "Annotation is usually the expensive part: at 2 minutes per X-ray and €60 per specialist hour, labelling 50,000 scans costs about €100,000 and 1,700 hours. That cost is exactly why semi- and self-supervised methods exist.",
          "L'annotazione è di solito la parte costosa: a 2 minuti per radiografia e 60€ l'ora da specialista, etichettare 50.000 scansioni costa circa 100.000€ e 1.700 ore. Quel costo è esattamente il motivo per cui esistono i metodi semi- e self-supervised.",
          "Annotation ist meist der teure Teil: Bei 2 Minuten pro Röntgenbild und 60 € pro Spezialistenstunde kostet das Beschriften von 50.000 Scans etwa 100.000 € und 1.700 Stunden. Diese Kosten sind genau der Grund, warum halb- und selbstüberwachte Methoden existieren.",
        ),
        viz: { kind: "flow", items: [
          { icon: "🩻", label: L("50,000 scans", "50.000 scansioni", "50.000 Scans"), tone: "active" },
          { icon: "👩‍⚕️", label: L("2 min each", "2 min l'una", "2 Min. je") },
          { icon: "⏱️", label: L("≈1,700 hours", "≈1.700 ore", "≈1.700 Stunden") },
          { icon: "💶", label: L("≈€100,000", "≈100.000€", "≈100.000 €"), tone: "warn" },
        ]},
      },
      {
        caption: L(
          "Label noise directly corrupts training: flip just 5% of labels at random and test accuracy drops from 94% to about 89%, because the model is optimised toward wrong answers on one example in twenty. Auditing and cleaning labels is high-leverage work.",
          "Il rumore nelle etichette corrompe direttamente il training: inverti a caso solo il 5% delle etichette e l'accuratezza sul test scende dal 94% a circa l'89%, perché il modello viene ottimizzato verso risposte sbagliate in un esempio su venti. Verificare e pulire le etichette è lavoro ad alto impatto.",
          "Label-Rauschen korrumpiert das Training direkt: Drehe nur 5 % der Labels zufällig um, und die Testgenauigkeit fällt von 94 % auf etwa 89 %, weil das Modell bei einem von zwanzig Beispielen auf falsche Antworten optimiert wird. Labels zu prüfen und zu bereinigen ist Arbeit mit großer Hebelwirkung.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Clean labels", "Etichette pulite", "Saubere Labels"), value: 0.94, display: "94%", tone: "good" },
          { label: L("5% flipped", "5% invertite", "5 % umgedreht"), value: 0.89, display: "89%", tone: "warn" },
          { label: L("20% flipped", "20% invertite", "20 % umgedreht"), value: 0.76, display: "76%", tone: "bad" },
        ]},
      },
      {
        caption: L(
          "Deepest trap: labels are judgements, proxies or historical decisions, not ground truth from nature. Train on «who was hired in the past» and the model learns to reproduce past hiring bias — predicting the label faithfully while failing the real goal.",
          "Trappola più profonda: le etichette sono giudizi, proxy o decisioni storiche, non verità dettate dalla natura. Addestra su «chi è stato assunto in passato» e il modello impara a riprodurre i bias di assunzione passati: predice l'etichetta fedelmente mentre fallisce l'obiettivo vero.",
          "Tiefste Falle: Labels sind Urteile, Proxys oder historische Entscheidungen, keine Grundwahrheit der Natur. Trainiere auf «wer früher eingestellt wurde», und das Modell lernt, vergangenen Einstellungs-Bias zu reproduzieren — es sagt das Label treu vorher und verfehlt das echte Ziel.",
        ),
        viz: { kind: "compare",
          left: { title: L("🏷️ The label", "🏷️ L'etichetta", "🏷️ Das Label"), tone: "active", lines: [
            L("«Hired in 2015–2020?»", "«Assunto nel 2015–2020?»", "«2015–2020 eingestellt?»"),
            L("Model predicts it at 88%", "Il modello la predice all'88%", "Modell sagt es zu 88 % vorher"),
          ]},
          right: { title: L("🎯 The real goal", "🎯 L'obiettivo vero", "🎯 Das echte Ziel"), tone: "warn", lines: [
            L("«Will do the job well?»", "«Farà bene il lavoro?»", "«Wird die Arbeit gut machen?»"),
            L("Past bias baked into the label", "Bias passato incorporato nell'etichetta", "Vergangener Bias im Label eingebaut"),
          ]},
        },
      },
    ],
  },
  "models": {
    steps: [
      {
        caption: L(
          "A model is a parameterised function plus its built-in assumptions — its inductive bias. A linear model assumes effects add up, a decision tree assumes axis-aligned splits, a neural network assumes compositional structure. Choosing the family already decides which patterns are easy or impossible.",
          "Un modello è una funzione parametrizzata più le sue assunzioni incorporate: il suo inductive bias. Un modello lineare assume che gli effetti si sommino, un albero decisionale assume suddivisioni parallele agli assi, una rete neurale assume struttura composizionale. Scegliere la famiglia decide già quali pattern sono facili o impossibili.",
          "Ein Modell ist eine parametrisierte Funktion plus seine eingebauten Annahmen — sein Inductive Bias. Ein lineares Modell nimmt an, Effekte addieren sich; ein Entscheidungsbaum nimmt achsenparallele Schnitte an; ein neuronales Netz nimmt kompositionelle Struktur an. Die Familie zu wählen entscheidet bereits, welche Muster leicht oder unmöglich sind.",
        ),
        viz: { kind: "compare",
          left: { title: L("📏 Linear model", "📏 Modello lineare", "📏 Lineares Modell"), tone: "active", lines: [
            L("price = 2,100·area + 15,000·rooms …", "prezzo = 2.100·superficie + 15.000·stanze …", "Preis = 2.100·Fläche + 15.000·Zimmer …"),
            L("Assumes: effects add up", "Assume: gli effetti si sommano", "Annahme: Effekte addieren sich"),
          ]},
          right: { title: L("🌳 Decision tree", "🌳 Albero decisionale", "🌳 Entscheidungsbaum"), tone: "active", lines: [
            L("area > 100? rooms > 3? …", "superficie > 100? stanze > 3? …", "Fläche > 100? Zimmer > 3? …"),
            L("Assumes: threshold splits", "Assume: suddivisioni a soglia", "Annahme: Schwellen-Schnitte"),
          ]},
        },
      },
      {
        caption: L(
          "Watch a family fail: data follows a sine wave, and a straight line cannot bend to follow it. Adding a million more points will not help — the family cannot express the pattern, so training error stays stuck around 0.30 no matter what.",
          "Guarda una famiglia fallire: i dati seguono una sinusoide e una retta non può piegarsi per seguirla. Aggiungere un altro milione di punti non aiuterà: la famiglia non può esprimere quel pattern, quindi l'errore di training resta bloccato attorno a 0,30 comunque vada.",
          "Beobachte, wie eine Familie scheitert: Die Daten folgen einer Sinuswelle, und eine Gerade kann sich nicht biegen, um ihr zu folgen. Eine weitere Million Punkte hilft nicht — die Familie kann das Muster nicht ausdrücken, also bleibt der Trainingsfehler bei etwa 0,30 stecken.",
        ),
        viz: { kind: "curve",
          xLabel: L("x", "x", "x"), yLabel: L("y", "y", "y"),
          series: [
            { label: L("True sine", "Sinusoide vera", "Echte Sinuswelle"), tone: "good",
              points: [[0, 0.5], [0.125, 0.85], [0.25, 0.95], [0.375, 0.85], [0.5, 0.5], [0.625, 0.15], [0.75, 0.05], [0.875, 0.15], [1, 0.5]] },
            { label: L("Best line", "Migliore retta", "Beste Gerade"), tone: "bad", dashed: true,
              points: [[0, 0.5], [1, 0.5]] },
          ],
        },
        stats: [[L("Line training MSE", "MSE training retta", "Trainings-MSE Gerade"), "≈0.30 (stuck)"]],
      },
      {
        caption: L(
          "A flexible network can bend through the sine — training MSE falls to 0.002. But flexibility cuts both ways: the same network may also wiggle to fit measurement noise that a line would wisely ignore. Capacity must match the problem and the data size.",
          "Una rete flessibile può piegarsi lungo la sinusoide: l'MSE di training scende a 0,002. Ma la flessibilità è a doppio taglio: la stessa rete potrebbe anche serpeggiare per adattarsi al rumore di misura che una retta ignorerebbe saggiamente. La capacità deve corrispondere al problema e alla dimensione dei dati.",
          "Ein flexibles Netz kann sich durch die Sinuswelle biegen — der Trainings-MSE fällt auf 0,002. Aber Flexibilität schneidet in beide Richtungen: Dasselbe Netz schlängelt sich womöglich auch, um Messrauschen anzupassen, das eine Gerade weise ignorieren würde. Kapazität muss zu Problem und Datengröße passen.",
        ),
        viz: { kind: "network", layers: [1, 5, 5, 1], activeLayer: 2,
          layerLabels: [L("x", "x", "x"), L("hidden", "nascosto", "versteckt"), L("hidden", "nascosto", "versteckt"), L("ŷ", "ŷ", "ŷ")] },
        stats: [[L("Network training MSE", "MSE training rete", "Trainings-MSE Netz"), "0.002"]],
      },
      {
        caption: L(
          "Not everything is learned: hyperparameters — tree depth, number of layers, regularisation strength — are set by us before training, then chosen by validation performance. Parameters (weights, split thresholds) are what training itself fits to the data.",
          "Non tutto viene imparato: gli iperparametri — profondità dell'albero, numero di strati, forza della regolarizzazione — li impostiamo noi prima del training, poi li scegliamo in base alla prestazione di validazione. I parametri (pesi, soglie di suddivisione) sono ciò che il training stesso adatta ai dati.",
          "Nicht alles wird gelernt: Hyperparameter — Baumtiefe, Schichtzahl, Regularisierungsstärke — setzen wir vor dem Training und wählen sie dann nach Validierungsleistung. Parameter (Gewichte, Schnitt-Schwellen) sind, was das Training selbst an die Daten anpasst.",
        ),
        viz: { kind: "tree", levels: [
          [{ icon: "🌳", label: L("area > 100 m²?", "superficie > 100 m²?", "Fläche > 100 m²?"), tone: "active" }],
          [
            { label: L("rooms > 3?", "stanze > 3?", "Zimmer > 3?") },
            { label: L("dist < 2 km?", "dist < 2 km?", "Entf. < 2 km?") },
          ],
          [
            { label: L("€420k", "€420k", "€420k"), tone: "good" }, { label: L("€310k", "€310k", "€310k") }, { label: L("€260k", "€260k", "€260k") }, { label: L("€180k", "€180k", "€180k"), tone: "muted" },
          ],
        ]},
        note: L("Depth 2 here is a hyperparameter; the thresholds and leaf prices are parameters.", "La profondità 2 qui è un iperparametro; soglie e prezzi delle foglie sono parametri.", "Tiefe 2 ist hier ein Hyperparameter; Schwellen und Blattpreise sind Parameter."),
      },
      {
        caption: L(
          "Bigger is not automatically better: on 800 house sales, a 50-million-parameter network memorises noise and scores worse on new houses than a small tree. Structure decides what can be expressed; data decides the rest — match capacity to both.",
          "Più grande non è automaticamente meglio: su 800 vendite di case, una rete da 50 milioni di parametri memorizza il rumore e va peggio su case nuove rispetto a un piccolo albero. La struttura decide cosa si può esprimere, i dati decidono il resto: adatta la capacità a entrambi.",
          "Größer ist nicht automatisch besser: Bei 800 Hausverkäufen memoriert ein Netz mit 50 Millionen Parametern Rauschen und schneidet bei neuen Häusern schlechter ab als ein kleiner Baum. Die Struktur entscheidet, was ausdrückbar ist; die Daten entscheiden den Rest — passe die Kapazität an beides an.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Small tree (depth 4)", "Piccolo albero (prof. 4)", "Kleiner Baum (Tiefe 4)"), value: 0.31, display: "±€31k", tone: "good" },
          { label: L("Linear model", "Modello lineare", "Lineares Modell"), value: 0.38, display: "±€38k" },
          { label: L("50M-param network", "Rete da 50M parametri", "Netz mit 50 Mio. Parametern"), value: 0.57, display: "±€57k", tone: "bad" },
        ]},
        stats: [[L("Training sales", "Vendite di training", "Trainingsverkäufe"), "800"]],
      },
    ],
  },
  "training-vs-inference": {
    steps: [
      {
        caption: L(
          "Training is a loop run offline, often for days: forward pass to predict, compute the loss, backpropagate gradients, update every weight — then repeat over the whole dataset for many epochs. This is where learning happens, and it is the expensive phase.",
          "Il training è un ciclo eseguito offline, spesso per giorni: forward pass per predire, calcolo della loss, backpropagation dei gradienti, aggiornamento di ogni peso — poi si ripete su tutto il dataset per molte epoche. È qui che avviene l'apprendimento, ed è la fase costosa.",
          "Training ist eine offline laufende Schleife, oft tagelang: Forward Pass zum Vorhersagen, Loss berechnen, Gradienten zurückpropagieren, jedes Gewicht aktualisieren — dann über den ganzen Datensatz für viele Epochen wiederholen. Hier geschieht das Lernen, und es ist die teure Phase.",
        ),
        viz: { kind: "cycle", active: 0, items: [
          { icon: "➡️", label: L("Forward", "Forward", "Forward") },
          { icon: "📉", label: L("Loss", "Loss", "Loss") },
          { icon: "⬅️", label: L("Backprop", "Backprop", "Backprop") },
          { icon: "🔧", label: L("Update θ", "Aggiorna θ", "θ-Update") },
        ]},
        stats: [[L("Epochs", "Epoche", "Epochen"), "≈3 (LLM) – 100+ (small nets)"]],
      },
      {
        caption: L(
          "Each update is tiny — weight 0.742 becomes 0.739 — but multiplied by billions of weights and trillions of tokens it adds up: training a large language model can cost tens of millions of dollars on thousands of GPUs for weeks.",
          "Ogni aggiornamento è minuscolo — il peso 0,742 diventa 0,739 — ma moltiplicato per miliardi di pesi e migliaia di miliardi di token si somma: addestrare un grande modello linguistico può costare decine di milioni di dollari su migliaia di GPU per settimane.",
          "Jedes Update ist winzig — Gewicht 0,742 wird 0,739 —, aber multipliziert mit Milliarden von Gewichten und Billionen von Tokens summiert es sich: Ein großes Sprachmodell zu trainieren kann zig Millionen Dollar auf Tausenden GPUs über Wochen kosten.",
        ),
        viz: { kind: "formula", lines: [
          "θ ← θ − η · ∂L/∂θ        (η = learning rate)",
          "w = 0.742,  η = 0.001,  ∂L/∂w = 3.1",
          "w ← 0.742 − 0.001·3.1 = 0.739",
          "…repeated for ~10¹¹ weights × ~10¹³ tokens",
        ]},
      },
      {
        caption: L(
          "Then weights are frozen and packaged for deployment. Inference runs only the forward pass on a new input: your prompt goes in, the next token comes out in milliseconds, and no weight changes at all.",
          "Poi i pesi vengono congelati e pacchettizzati per il deployment. L'inferenza esegue solo il forward pass su un nuovo input: il tuo prompt entra, il token successivo esce in millisecondi e nessun peso cambia affatto.",
          "Dann werden die Gewichte eingefroren und fürs Deployment verpackt. Inferenz führt nur den Forward Pass auf einer neuen Eingabe aus: Dein Prompt geht hinein, das nächste Token kommt in Millisekunden heraus, und kein Gewicht ändert sich überhaupt.",
        ),
        viz: { kind: "flow", items: [
          { icon: "💬", label: L("Your prompt", "Il tuo prompt", "Dein Prompt"), tone: "active" },
          { icon: "🧊", label: L("Frozen weights", "Pesi congelati", "Eingefrorene Gewichte"), sub: L("forward only", "solo forward", "nur Forward") },
          { icon: "⚡", label: L("Next token", "Token successivo", "Nächstes Token"), sub: L("≈30 ms", "≈30 ms", "≈30 ms"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "The asymmetry cuts both ways: one inference is cheap, but billions of them dominate the total energy bill. That is why inference is optimised ruthlessly for latency and cost per query — smaller distilled models, quantisation, caching.",
          "L'asimmetria vale in entrambe le direzioni: una singola inferenza è economica, ma miliardi di inferenze dominano la bolletta energetica totale. Per questo l'inferenza viene ottimizzata senza pietà per latenza e costo per query: modelli distillati più piccoli, quantizzazione, caching.",
          "Die Asymmetrie schneidet in beide Richtungen: Eine einzelne Inferenz ist billig, aber Milliarden davon dominieren die gesamte Energierechnung. Deshalb wird Inferenz gnadenlos auf Latenz und Kosten pro Anfrage optimiert — kleinere destillierte Modelle, Quantisierung, Caching.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Training, once", "Training, una volta", "Training, einmalig"), value: 0.25, display: "≈$30M", tone: "warn" },
          { label: L("Inference, 1 query", "Inferenza, 1 query", "Inferenz, 1 Anfrage"), value: 0.01, display: "≈$0.001", tone: "good" },
          { label: L("Inference, 10¹⁰ queries/yr", "Inferenza, 10¹⁰ query/anno", "Inferenz, 10¹⁰ Anfragen/Jahr"), value: 1, display: "≈$120M/yr", tone: "bad" },
        ]},
      },
      {
        caption: L(
          "Crucial consequence: a deployed model does not keep learning from your chats. Unless the provider deliberately collects data and retrains, your conversation changes nothing in the weights — tomorrow's model is bit-for-bit the one from today.",
          "Conseguenza cruciale: un modello in produzione non continua a imparare dalle tue chat. Se il fornitore non raccoglie deliberatamente dati e riaddestra, la tua conversazione non cambia nulla nei pesi: il modello di domani è bit per bit quello di oggi.",
          "Entscheidende Folge: Ein deployed Modell lernt nicht aus deinen Chats weiter. Sammelt der Anbieter nicht bewusst Daten und trainiert nach, ändert dein Gespräch nichts an den Gewichten — das Modell von morgen ist Bit für Bit das von heute.",
        ),
        viz: { kind: "compare",
          left: { title: L("🏋️ Training", "🏋️ Training", "🏋️ Training"), tone: "active", lines: [
            L("Weights change every step", "I pesi cambiano a ogni passo", "Gewichte ändern sich jeden Schritt"),
            L("Offline, weeks, thousands of GPUs", "Offline, settimane, migliaia di GPU", "Offline, Wochen, Tausende GPUs"),
            L("Needs loss + gradients", "Richiede loss + gradienti", "Braucht Loss + Gradienten"),
          ]},
          right: { title: L("⚡ Inference", "⚡ Inferenza", "⚡ Inferenz"), tone: "good", lines: [
            L("Weights frozen", "Pesi congelati", "Gewichte eingefroren"),
            L("Online, milliseconds per query", "Online, millisecondi per query", "Online, Millisekunden pro Anfrage"),
            L("Forward pass only", "Solo forward pass", "Nur Forward Pass"),
          ]},
        },
      },
    ],
  },
  "generalization": {
    steps: [
      {
        caption: L(
          "A model scoring 99% on its training photos but 70% on fresh ones has memorised, like a student who learned last year's exam answers by heart. Generalization — performance on unseen data from the same distribution — is the only number that ultimately matters.",
          "Un modello che ottiene il 99% sulle foto di training ma il 70% su foto nuove ha memorizzato, come uno studente che ha imparato a memoria le risposte dell'esame dell'anno scorso. La generalizzazione — la prestazione su dati mai visti della stessa distribuzione — è l'unico numero che conta davvero.",
          "Ein Modell mit 99 % auf seinen Trainingsfotos, aber 70 % auf frischen, hat memoriert — wie ein Schüler, der die Antworten der letztjährigen Prüfung auswendig lernte. Generalisierung — Leistung auf ungesehenen Daten aus derselben Verteilung — ist die einzige Zahl, die letztlich zählt.",
        ),
        viz: { kind: "bars", bars: [
          { label: L("Training accuracy", "Accuratezza training", "Trainingsgenauigkeit"), value: 0.99, display: "99%" },
          { label: L("Test accuracy (unseen)", "Accuratezza test (mai visti)", "Testgenauigkeit (ungesehen)"), value: 0.7, display: "70%", tone: "bad" },
          { label: L("Generalization gap", "Divario di generalizzazione", "Generalisierungslücke"), value: 0.29, display: "29 pts", tone: "warn" },
        ]},
      },
      {
        caption: L(
          "High training accuracy proves almost nothing: a large enough network can memorise even randomly shuffled labels, reaching 100% on nonsense. Only performance on genuinely unseen data evidences that a real pattern was learned.",
          "Un'alta accuratezza sul training non prova quasi nulla: una rete abbastanza grande può memorizzare perfino etichette mescolate a caso, raggiungendo il 100% sul nonsenso. Solo la prestazione su dati genuinamente mai visti dimostra che un pattern vero è stato imparato.",
          "Hohe Trainingsgenauigkeit beweist fast nichts: Ein hinreichend großes Netz kann sogar zufällig gemischte Labels memorieren und 100 % auf Unsinn erreichen. Nur Leistung auf echt ungesehenen Daten belegt, dass ein echtes Muster gelernt wurde.",
        ),
        viz: { kind: "compare",
          left: { title: L("🎲 Random labels", "🎲 Etichette casuali", "🎲 Zufällige Labels"), tone: "warn", lines: [
            L("Training accuracy → 100%", "Accuratezza training → 100%", "Trainingsgenauigkeit → 100 %"),
            L("Test accuracy ≈ 50% (chance)", "Accuratezza test ≈ 50% (caso)", "Testgenauigkeit ≈ 50 % (Zufall)"),
          ]},
          right: { title: L("🐱 Real labels", "🐱 Etichette vere", "🐱 Echte Labels"), tone: "good", lines: [
            L("Training accuracy → 99%", "Accuratezza training → 99%", "Trainingsgenauigkeit → 99 %"),
            L("Test accuracy 94% — pattern learned", "Accuratezza test 94%: pattern imparato", "Testgenauigkeit 94 % — Muster gelernt"),
          ]},
        },
      },
      {
        caption: L(
          "More independent examples shrink the gap: with 1,000 training photos test error is 18%, with 100,000 it falls to 6%, because empirical error concentrates around true error. Regularisation, simpler models and augmentation help too — but data is the most reliable lever.",
          "Più esempi indipendenti riducono il divario: con 1.000 foto di training l'errore di test è 18%, con 100.000 scende al 6%, perché l'errore empirico si concentra attorno all'errore vero. Anche regolarizzazione, modelli più semplici e augmentation aiutano — ma i dati sono la leva più affidabile.",
          "Mehr unabhängige Beispiele verkleinern die Lücke: Mit 1.000 Trainingsfotos liegt der Testfehler bei 18 %, mit 100.000 fällt er auf 6 %, weil sich der empirische Fehler um den wahren Fehler konzentriert. Regularisierung, einfachere Modelle und Augmentation helfen auch — aber Daten sind der verlässlichste Hebel.",
        ),
        viz: { kind: "curve",
          xLabel: L("Training examples (log scale)", "Esempi di training (scala log)", "Trainingsbeispiele (log-Skala)"),
          yLabel: L("Test error", "Errore di test", "Testfehler"),
          series: [
            { label: L("Test error", "Errore di test", "Testfehler"), tone: "bad",
              points: [[0, 0.72], [0.25, 0.45], [0.5, 0.28], [0.75, 0.16], [1, 0.1]] },
            { label: L("Training error", "Errore di training", "Trainingsfehler"), tone: "muted", dashed: true,
              points: [[0, 0.05], [0.25, 0.04], [0.5, 0.045], [0.75, 0.05], [1, 0.055]] },
          ],
        },
        stats: [[L("Test error 1k → 100k", "Errore test 1k → 100k", "Testfehler 1k → 100k"), "18% → 6%"]],
      },
      {
        caption: L(
          "Estimate generalization honestly with a held-out test set that never influenced any decision. The moment you peek and tweak based on it, it stops being «unseen» and the estimate becomes optimistic fiction.",
          "Stima la generalizzazione onestamente con un test set messo da parte che non ha mai influenzato nessuna decisione. Nel momento in cui sbirci e modifichi in base a esso, smette di essere «mai visto» e la stima diventa finzione ottimistica.",
          "Schätze Generalisierung ehrlich mit einem zurückgehaltenen Testset, das nie eine Entscheidung beeinflusste. Sobald du hineinspähst und danach anpasst, ist es nicht mehr «ungesehen», und die Schätzung wird optimistische Fiktion.",
        ),
        viz: { kind: "flow", items: [
          { icon: "📚", label: L("Train", "Training", "Training"), sub: L("70,000", "70.000", "70.000"), tone: "done" },
          { icon: "🎛️", label: L("Validate / tune", "Validation / tuning", "Validieren / tunen"), sub: L("15,000", "15.000", "15.000") },
          { icon: "🔒", label: L("Test once", "Test una volta", "Einmal testen"), sub: L("15,000", "15.000", "15.000"), tone: "active" },
          { icon: "📊", label: L("Honest estimate", "Stima onesta", "Ehrliche Schätzung"), tone: "good" },
        ]},
      },
      {
        caption: L(
          "Even a well-generalising model can collapse after deployment when the world drifts: a flu detector trained on winter search queries meets a summer news panic, and accuracy falls from 92% to 61%. Monitoring for distribution shift is part of keeping generalization alive.",
          "Perfino un modello che generalizza bene può crollare dopo il deployment quando il mondo si sposta: un rilevatore di influenza addestrato su ricerche invernali incontra un panico mediatico estivo e l'accuratezza cade dal 92% al 61%. Monitorare il distribution shift fa parte del mantenere viva la generalizzazione.",
          "Selbst ein gut generalisierendes Modell kann nach dem Deployment einbrechen, wenn die Welt abdriftet: Ein auf winterlichen Suchanfragen trainierter Grippe-Detektor trifft auf sommerliche Medienpanik, und die Genauigkeit fällt von 92 % auf 61 %. Distribution Shift zu überwachen gehört dazu, Generalisierung am Leben zu halten.",
        ),
        viz: { kind: "timeline", events: [
          { icon: "❄️", label: L("Winter: training distribution", "Inverno: distribuzione di training", "Winter: Trainingsverteilung"), sub: L("accuracy 92%", "accuratezza 92%", "Genauigkeit 92 %"), tone: "good" },
          { icon: "🌸", label: L("Spring: mild drift", "Primavera: lieve deriva", "Frühling: leichte Drift"), sub: L("accuracy 85%", "accuratezza 85%", "Genauigkeit 85 %"), tone: "warn" },
          { icon: "☀️", label: L("Summer: news panic", "Estate: panico mediatico", "Sommer: Medienpanik"), sub: L("accuracy 61% — retrain!", "accuratezza 61%: riaddestrare!", "Genauigkeit 61 % — nachtrainieren!"), tone: "bad" },
        ]},
      },
    ],
  },
};
