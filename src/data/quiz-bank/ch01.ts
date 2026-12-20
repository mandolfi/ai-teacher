import type { Lang, Quiz } from "../types";

const q = (question: string, options: [string, string, string], correct: number, explain: string): Quiz => ({ q: question, options, correct, explain });

export const QUIZ_CH01: Record<string, Record<Lang, Quiz[]>> = {
  "artificial-intelligence": {
    en: [
      q("A chess engine built on search and a spam filter learned from data are both called AI. What unifies them?", ["Both map observations to useful decisions without every case being enumerated by hand", "Both use neural networks internally", "Both understand the world like a person does"], 0, "AI is an umbrella term covering rule systems, search and machine learning; the common goal is turning inputs into decisions or actions, not a shared technique or human-like understanding."),
      q("A team builds a medical image classifier. According to the lesson, how should it primarily be judged?", ["By how human-like its explanations sound", "By whether it has a robot body or an interface", "By measurable performance on the defined task, including cases it was not designed for"], 2, "An AI system is judged by performance on a precisely defined task, evaluated on cases beyond those it was designed for — not by resemblance to a human mind."),
    ],
    it: [
      q("Un motore scacchistico basato sulla ricerca e un filtro antispam appreso dai dati sono entrambi chiamati IA. Cosa li unisce?", ["Entrambi usano internamente reti neurali", "Entrambi trasformano osservazioni in decisioni utili senza che ogni caso sia enumerato a mano", "Entrambi comprendono il mondo come una persona"], 1, "L'IA è un termine ombrello che copre sistemi a regole, ricerca e machine learning; l'obiettivo comune è trasformare input in decisioni o azioni, non una tecnica condivisa né una comprensione umana."),
      q("Un team costruisce un classificatore di immagini mediche. Secondo la lezione, come va giudicato principalmente?", ["Da quanto suonano umane le sue spiegazioni", "Dal fatto che abbia un corpo robotico o un'interfaccia", "Dalle prestazioni misurabili sul compito definito, inclusi casi per cui non è stato progettato"], 2, "Un sistema di IA si giudica dalle prestazioni su un compito definito con precisione, valutato su casi oltre quelli per cui è stato progettato, non dalla somiglianza con una mente umana."),
    ],
    de: [
      q("Eine auf Suche basierende Schachengine und ein aus Daten gelernter Spamfilter heißen beide KI. Was verbindet sie?", ["Beide nutzen intern neuronale Netze", "Beide überführen Beobachtungen in nützliche Entscheidungen, ohne dass jeder Fall von Hand aufgezählt wurde", "Beide verstehen die Welt wie ein Mensch"], 1, "KI ist ein Oberbegriff für Regelsysteme, Suche und Machine Learning; das gemeinsame Ziel ist, Eingaben in Entscheidungen oder Aktionen zu überführen, nicht eine gemeinsame Technik oder menschenähnliches Verstehen."),
      q("Ein Team baut einen Klassifikator für medizinische Bilder. Woran sollte er laut Lektion vor allem gemessen werden?", ["Daran, wie menschenähnlich seine Erklärungen klingen", "Daran, ob er einen Roboterkörper oder eine Oberfläche hat", "An messbarer Leistung bei der definierten Aufgabe, auch an Fällen, für die er nicht entworfen wurde"], 2, "Ein KI-System wird an der Leistung bei einer präzise definierten Aufgabe gemessen, evaluiert an Fällen jenseits derer, für die es entworfen wurde — nicht an Ähnlichkeit mit einem menschlichen Geist."),
    ],
  },
  "narrow-vs-general-ai": {
    en: [
      q("A skin-lesion classifier, excellent on clinical photos, labels a photo of a tattoo as a lesion. What does this illustrate?", ["Brittleness: performance collapses outside the training task distribution", "General intelligence, because it made a creative mistake", "That the model needs a larger user interface"], 0, "Narrow AI excels within its fixed distribution and typically fails outside it; the tattoo case was never part of the task it was trained for."),
      q("Which set of capabilities would AGI require that no current system has demonstrated?", ["Faster matrix multiplication and more memory", "Fluent conversation and large vocabularies", "Robust transfer across unrelated domains, causal understanding and autonomous goal-setting"], 2, "The lesson lists robust transfer, causal understanding and autonomous goal-setting as unsolved; fluent conversation alone is not evidence of general intelligence."),
    ],
    it: [
      q("Un classificatore di lesioni cutanee, eccellente sulle foto cliniche, etichetta la foto di un tatuaggio come lesione. Cosa illustra?", ["La fragilità: le prestazioni crollano fuori dalla distribuzione del compito di training", "Intelligenza generale, perché ha fatto un errore creativo", "Che il modello ha bisogno di un'interfaccia più grande"], 0, "L'IA ristretta eccelle nella sua distribuzione fissa e di solito fallisce fuori da essa; il caso del tatuaggio non faceva parte del compito per cui era addestrata."),
      q("Quale insieme di capacità richiederebbe l'AGI che nessun sistema attuale ha dimostrato?", ["Moltiplicazione di matrici più veloce e più memoria", "Conversazione fluente e vocabolari ampi", "Trasferimento robusto tra domini non correlati, comprensione causale e definizione autonoma degli obiettivi"], 2, "La lezione elenca trasferimento robusto, comprensione causale e definizione autonoma degli obiettivi come non risolti; la conversazione fluente da sola non prova intelligenza generale."),
    ],
    de: [
      q("Ein Klassifikator für Hautläsionen, exzellent bei klinischen Fotos, bezeichnet ein Tattoo-Foto als Läsion. Was zeigt das?", ["Brüchigkeit: Die Leistung bricht außerhalb der Trainingsverteilung ein", "Allgemeine Intelligenz, weil er einen kreativen Fehler machte", "Dass das Modell eine größere Oberfläche braucht"], 0, "Schwache KI glänzt in ihrer festen Verteilung und versagt meist außerhalb; der Tattoo-Fall war nie Teil der Aufgabe, für die sie trainiert wurde."),
      q("Welche Fähigkeiten würde AGI erfordern, die kein heutiges System gezeigt hat?", ["Schnellere Matrixmultiplikation und mehr Speicher", "Flüssige Konversation und große Vokabulare", "Robusten Transfer zwischen unverbundenen Domänen, kausales Verständnis und autonome Zielsetzung"], 2, "Die Lektion nennt robusten Transfer, kausales Verständnis und autonome Zielsetzung als ungelöst; flüssige Konversation allein ist kein Beweis für allgemeine Intelligenz."),
    ],
  },
  "machine-learning": {
    en: [
      q("A spam classifier reaches near-zero loss on its training emails. What still must be checked before trusting it?", ["Its error on held-out emails from the same distribution", "Whether the labels changed during training", "Whether the programmer's rules were deleted"], 0, "Low training error only hopefully implies low error on new data; performance on held-out data estimates how well the model generalises."),
      q("In the training data, almost all spam happens to come from one sender domain, and the model learns to flag that domain. This is an example of…", ["The model learning a shortcut in the data instead of what was intended", "Gradient descent failing to run", "The loss function being replaced by rules"], 0, "Models fit statistical regularities; if the data contain a shortcut or bias, the model faithfully learns that rather than the intended pattern."),
    ],
    it: [
      q("Un classificatore antispam raggiunge loss quasi zero sulle email di training. Cosa va ancora controllato prima di fidarsi?", ["Se le etichette sono cambiate durante il training", "Il suo errore su email mai viste della stessa distribuzione", "Se le regole del programmatore sono state cancellate"], 1, "Un basso errore sul training implica solo sperabilmente un basso errore su nuovi dati; la prestazione su dati mai visti stima la generalizzazione."),
      q("Nei dati di training quasi tutto lo spam proviene da un unico dominio mittente e il modello impara a segnalare quel dominio. È un esempio di…", ["Modello che impara una scorciatoia nei dati invece di ciò che si intendeva", "Discesa del gradiente che non viene eseguita", "Funzione di loss sostituita da regole"], 0, "I modelli adattano regolarità statistiche; se i dati contengono una scorciatoia o un bias, il modello impara fedelmente quello, non il pattern inteso."),
    ],
    de: [
      q("Ein Spam-Klassifikator erreicht fast null Loss auf seinen Trainings-E-Mails. Was muss man noch prüfen, bevor man ihm traut?", ["Ob sich die Labels während des Trainings geändert haben", "Seinen Fehler auf zurückgehaltenen E-Mails aus derselben Verteilung", "Ob die Regeln des Programmierers gelöscht wurden"], 1, "Niedriger Trainingsfehler bedeutet nur hoffentlich niedrigen Fehler auf neuen Daten; die Leistung auf zurückgehaltenen Daten schätzt die Generalisierung."),
      q("In den Trainingsdaten stammt fast aller Spam von einer Absenderdomain, und das Modell lernt, diese Domain zu markieren. Das ist ein Beispiel dafür, dass…", ["Das Modell eine Abkürzung in den Daten statt des Beabsichtigten lernt", "Der Gradientenabstieg nicht läuft", "Die Loss-Funktion durch Regeln ersetzt wird"], 0, "Modelle passen statistische Regelmäßigkeiten an; enthalten die Daten eine Abkürzung oder einen Bias, lernt das Modell treu genau das statt des gemeinten Musters."),
    ],
  },
  "deep-learning": {
    en: [
      q("In a convolutional network trained on cat photos, what do early, middle and late layers typically detect?", ["Edges and corners, then fur patterns, then whole faces", "Whole faces, then fur patterns, then edges", "Labels, then rules, then explanations"], 0, "Representation learning builds a hierarchy: early layers find edges, middle layers textures or fur patterns, and late layers object parts or whole faces."),
      q("What is the main price of deep learning's ability to learn features from raw pixels or tokens?", ["It cannot use gradient descent", "It needs no training data but much hand-written code", "It typically needs large datasets and substantial compute, and its reasoning is hard to inspect"], 2, "Deep networks are data-hungry, compute-hungry and opaque; «deep» counts layers, not depth of understanding."),
    ],
    it: [
      q("In una rete convoluzionale addestrata su foto di gatti, cosa rilevano tipicamente i primi strati, quelli intermedi e quelli finali?", ["Interi musi, poi pattern di pelo, poi bordi", "Bordi e angoli, poi pattern di pelo, poi interi musi", "Etichette, poi regole, poi spiegazioni"], 1, "L'apprendimento delle rappresentazioni costruisce una gerarchia: i primi strati trovano bordi, quelli intermedi texture o pelo, quelli finali parti di oggetti o interi musi."),
      q("Qual è il prezzo principale della capacità del deep learning di imparare feature da pixel o token grezzi?", ["Non può usare la discesa del gradiente", "Non richiede dati di training ma molto codice scritto a mano", "Richiede di solito grandi dataset e molta potenza di calcolo, e il suo ragionamento è difficile da ispezionare"], 2, "Le reti profonde sono affamate di dati e calcolo e opache; «profondo» conta gli strati, non la profondità di comprensione."),
    ],
    de: [
      q("Was erkennen frühe, mittlere und späte Schichten eines auf Katzenfotos trainierten Convolutional Network typischerweise?", ["Ganze Gesichter, dann Fellmuster, dann Kanten", "Kanten und Ecken, dann Fellmuster, dann ganze Gesichter", "Labels, dann Regeln, dann Erklärungen"], 1, "Representation Learning baut eine Hierarchie: Frühe Schichten finden Kanten, mittlere Texturen oder Fellmuster, späte Objektteile oder ganze Gesichter."),
      q("Was ist der Hauptpreis dafür, dass Deep Learning Features aus rohen Pixeln oder Tokens lernt?", ["Es kann keinen Gradientenabstieg nutzen", "Es braucht keine Trainingsdaten, aber viel handgeschriebenen Code", "Es braucht meist große Datensätze und viel Rechenleistung, und sein Schließen ist schwer zu inspizieren"], 2, "Tiefe Netze sind daten- und rechenhungrig und undurchsichtig; «tief» zählt Schichten, nicht Tiefe des Verstehens."),
    ],
  },
  "data-and-datasets": {
    en: [
      q("A vision model trained only on daylight photos fails systematically at night, despite a strong architecture. The lesson's explanation is…", ["Night images cannot be represented as numbers", "The dataset lacks coverage of night conditions, so the pattern was never learnable", "The model has too few layers for darkness"], 1, "A model cannot learn patterns absent from its data; coverage and quality of the dataset bound what is learnable."),
      q("Why can doubling a dataset with duplicated, mislabelled examples make a model worse rather than better?", ["More data is not automatically better data; duplicates and label errors actively distort what is learned", "Larger datasets always overfit", "Models can only learn from exactly 14 million examples like ImageNet"], 0, "Duplicated, biased or mislabelled examples can actively harm a model — size alone does not guarantee quality."),
    ],
    it: [
      q("Un modello di visione addestrato solo su foto diurne fallisce sistematicamente di notte, nonostante una buona architettura. La spiegazione della lezione è…", ["Il dataset non copre le condizioni notturne, quindi quel pattern non era apprendibile", "Le immagini notturne non si possono rappresentare come numeri", "Il modello ha troppi pochi strati per il buio"], 0, "Un modello non può imparare pattern assenti dai suoi dati; copertura e qualità del dataset limitano ciò che è apprendibile."),
      q("Perché raddoppiare un dataset con esempi duplicati ed etichettati male può peggiorare un modello invece di migliorarlo?", ["Più dati non significa automaticamente dati migliori; duplicati ed errori di etichetta distorcono attivamente ciò che viene imparato", "I dataset più grandi fanno sempre overfitting", "I modelli possono imparare solo da esattamente 14 milioni di esempi come ImageNet"], 0, "Esempi duplicati, distorti o etichettati male possono danneggiare attivamente un modello: la dimensione da sola non garantisce qualità."),
    ],
    de: [
      q("Ein nur auf Tageslichtfotos trainiertes Bildmodell versagt nachts systematisch, trotz starker Architektur. Die Erklärung der Lektion lautet…", ["Nachtbilder lassen sich nicht als Zahlen darstellen", "Dem Datensatz fehlt die Abdeckung von Nachtbedingungen, also war das Muster nie lernbar", "Das Modell hat zu wenige Schichten für Dunkelheit"], 1, "Ein Modell kann keine Muster lernen, die in seinen Daten fehlen; Abdeckung und Qualität des Datensatzes begrenzen das Lernbare."),
      q("Warum kann das Verdoppeln eines Datensatzes mit duplizierten, falsch beschrifteten Beispielen ein Modell schlechter statt besser machen?", ["Mehr Daten sind nicht automatisch bessere Daten; Duplikate und Label-Fehler verzerren aktiv, was gelernt wird", "Größere Datensätze overfitten immer", "Modelle können nur aus genau 14 Millionen Beispielen wie ImageNet lernen"], 0, "Duplizierte, verzerrte oder falsch beschriftete Beispiele können ein Modell aktiv schädigen — Größe allein garantiert keine Qualität."),
    ],
  },
  "features": {
    en: [
      q("For house-price prediction, adding «price per square metre in the neighbourhood» improves results more than switching algorithms. Why?", ["Algorithms do not matter at all in machine learning", "The representation determines what patterns are learnable; a good feature can matter more than the algorithm", "Neighbourhood price is the label, so it is leakage by definition"], 1, "Features are what the model actually sees; choosing and engineering them was the core craft of classical ML."),
      q("A team feeds every available spreadsheet column into a model, including noisy and irrelevant ones. The risk named in the lesson is…", ["The features become impossible to encode numerically", "One-hot encoding stops working", "Irrelevant features invite overfitting and can hide the signal"], 2, "Throwing in every column is not free: noisy features invite overfitting, and a correlated feature may be a spurious shortcut."),
    ],
    it: [
      q("Per predire i prezzi delle case, aggiungere «prezzo al metro quadro nel quartiere» migliora i risultati più che cambiare algoritmo. Perché?", ["La rappresentazione determina quali pattern sono apprendibili; una buona feature può contare più dell'algoritmo", "Gli algoritmi non contano affatto nel machine learning", "Il prezzo del quartiere è l'etichetta, quindi è leakage per definizione"], 0, "Le feature sono ciò che il modello vede davvero; sceglierle e progettarle era il mestiere centrale del ML classico."),
      q("Un team fornisce al modello ogni colonna disponibile del foglio di calcolo, incluse quelle rumorose e irrilevanti. Il rischio citato nella lezione è…", ["Le feature diventano impossibili da codificare numericamente", "La codifica one-hot smette di funzionare", "Feature irrilevanti invitano l'overfitting e possono nascondere il segnale"], 2, "Buttare dentro ogni colonna non è gratis: feature rumorose invitano l'overfitting e una feature correlata può essere una scorciatoia spuria."),
    ],
    de: [
      q("Bei der Hauspreis-Vorhersage verbessert «Preis pro Quadratmeter in der Nachbarschaft» die Ergebnisse mehr als ein Algorithmuswechsel. Warum?", ["Algorithmen spielen im Machine Learning gar keine Rolle", "Die Darstellung bestimmt, welche Muster lernbar sind; ein gutes Feature kann mehr zählen als der Algorithmus", "Der Nachbarschaftspreis ist das Label, also per Definition Leakage"], 1, "Features sind das, was das Modell wirklich sieht; sie zu wählen und zu entwerfen war das Kern-Handwerk des klassischen ML."),
      q("Ein Team gibt jede verfügbare Tabellenspalte ins Modell, auch verrauschte und irrelevante. Das in der Lektion genannte Risiko ist…", ["Die Features lassen sich nicht mehr numerisch kodieren", "One-Hot-Kodierung funktioniert nicht mehr", "Irrelevante Features laden zum Overfitting ein und können das Signal verdecken"], 2, "Jede Spalte hineinzwerfen ist nicht gratis: Verrauschte Features laden zum Overfitting ein, und ein korreliertes Feature kann eine trügerische Abkürzung sein."),
    ],
  },
  "labels": {
    en: [
      q("Two doctors label the same X-ray differently, and a model is trained on both annotations. What does it learn?", ["The objective medical truth, ignoring both doctors", "To imitate their average judgement, including disagreements and blind spots", "To ask a third doctor at inference time"], 1, "Labels are human judgements, not ground truth from nature; the model imitates the annotators, blind spots included."),
      q("A hiring model is trained to predict which candidates were hired in the past. What is the label problem here?", ["Past decisions are a proxy label that can teach the model to reproduce past bias", "Hiring has too many labels to annotate", "The labels are structured annotations like bounding boxes"], 0, "Predicting historical decisions teaches reproduction of historical bias; label definition caps and shapes what the model learns."),
    ],
    it: [
      q("Due medici etichettano diversamente la stessa radiografia e un modello viene addestrato su entrambe le annotazioni. Cosa impara?", ["La verità medica oggettiva, ignorando entrambi i medici", "A chiedere a un terzo medico in fase di inferenza", "A imitare il loro giudizio medio, inclusi disaccordi e punti ciechi"], 2, "Le etichette sono giudizi umani, non verità dettate dalla natura; il modello imita gli annotatori, punti ciechi inclusi."),
      q("Un modello per le assunzioni viene addestrato a predire quali candidati sono stati assunti in passato. Qual è il problema di etichetta?", ["Le decisioni passate sono un'etichetta proxy che può insegnare al modello a riprodurre i bias del passato", "Le assunzioni hanno troppe etichette da annotare", "Le etichette sono annotazioni strutturate come le bounding box"], 0, "Predire decisioni storiche insegna a riprodurre i bias storici; la definizione dell'etichetta limita e plasma ciò che il modello impara."),
    ],
    de: [
      q("Zwei Ärzte beschriften dasselbe Röntgenbild unterschiedlich, und ein Modell wird auf beiden Annotationen trainiert. Was lernt es?", ["Die objektive medizinische Wahrheit, beide Ärzte ignorierend", "Ihr durchschnittliches Urteil zu imitieren, einschließlich Uneinigkeiten und blinder Flecken", "Bei der Inferenz einen dritten Arzt zu fragen"], 1, "Labels sind menschliche Urteile, keine Grundwahrheit der Natur; das Modell imitiert die Annotatoren, blinde Flecken eingeschlossen."),
      q("Ein Einstellungsmodell wird trainiert vorherzusagen, welche Kandidaten früher eingestellt wurden. Was ist hier das Label-Problem?", ["Vergangene Entscheidungen sind ein Proxy-Label, das dem Modell beibringen kann, vergangenen Bias zu reproduzieren", "Einstellungen haben zu viele Labels zum Annotieren", "Die Labels sind strukturierte Annotationen wie Bounding Boxes"], 0, "Historische Entscheidungen vorherzusagen lehrt die Reproduktion historischen Bias; die Label-Definition deckelt und formt, was das Modell lernt."),
    ],
  },
  "models": {
    en: [
      q("No amount of extra data lets a straight-line model fit data that follows a sine wave. Why not?", ["The line has too many hyperparameters", "The model family cannot express that pattern, whatever the parameters", "Sine waves contain no features"], 1, "The family decides which patterns are easy, hard or impossible to express; training only selects parameter values within it."),
      q("Which of these are hyperparameters, set by the practitioner rather than learned in training?", ["The weights after gradient descent", "The labels in the training set", "Capacity, depth and regularisation strength"], 2, "Hyperparameters such as capacity, depth and regularisation are chosen by the modeller; parameters are fitted on training data."),
    ],
    it: [
      q("Nessuna quantità di dati extra permette a un modello a retta di adattarsi a dati che seguono una sinusoide. Perché?", ["La retta ha troppi iperparametri", "La famiglia di modelli non può esprimere quel pattern, quali che siano i parametri", "Le sinusoidi non contengono feature"], 1, "La famiglia decide quali pattern sono facili, difficili o impossibili da esprimere; il training seleziona solo i valori dei parametri al suo interno."),
      q("Quali di questi sono iperparametri, impostati da chi modella e non imparati nel training?", ["I pesi dopo la discesa del gradiente", "Capacità, profondità e forza della regolarizzazione", "Le etichette nel training set"], 1, "Iperparametri come capacità, profondità e regolarizzazione sono scelti da chi modella; i parametri sono adattati sui dati di training."),
    ],
    de: [
      q("Keine Menge zusätzlicher Daten lässt ein Geraden-Modell Daten anpassen, die einer Sinuswelle folgen. Warum nicht?", ["Die Gerade hat zu viele Hyperparameter", "Die Modellfamilie kann dieses Muster nicht ausdrücken, egal welche Parameter", "Sinuswellen enthalten keine Features"], 1, "Die Familie entscheidet, welche Muster leicht, schwer oder unmöglich auszudrücken sind; Training wählt nur Parameterwerte innerhalb der Familie."),
      q("Welche davon sind Hyperparameter, die der Modellierer setzt statt dass das Training sie lernt?", ["Die Gewichte nach dem Gradientenabstieg", "Die Labels im Trainingsset", "Kapazität, Tiefe und Regularisierungsstärke"], 2, "Hyperparameter wie Kapazität, Tiefe und Regularisierung wählt der Modellierer; Parameter werden auf Trainingsdaten angepasst."),
    ],
  },
  "training-vs-inference": {
    en: [
      q("Training a large language model costs tens of millions once, yet at global scale inference can dominate the energy bill. Why?", ["Inference retrains the model on every prompt", "A single inference is cheap, but billions of them add up", "Inference uses more GPUs than training by design"], 1, "The asymmetry: training is a huge one-off cost, each inference takes milliseconds, but billions of inferences accumulate."),
      q("A user chats with a deployed chatbot for an hour. What has happened to the model's weights?", ["They were updated by the conversation", "Nothing, unless the system was explicitly designed with a retraining pipeline", "They were fine-tuned on the user's style automatically"], 1, "Deployed models do not automatically keep learning from interactions; learning from users requires deliberate retraining pipelines."),
    ],
    it: [
      q("Addestrare un grande modello linguistico costa decine di milioni una volta, eppure su scala globale l'inferenza può dominare la bolletta energetica. Perché?", ["L'inferenza riaddestra il modello a ogni prompt", "L'inferenza usa per progetto più GPU del training", "Una singola inferenza è economica, ma miliardi di inferenze si sommano"], 2, "L'asimmetria: il training è un enorme costo una tantum, ogni inferenza richiede millisecondi, ma miliardi di inferenze si accumulano."),
      q("Un utente chatta per un'ora con un chatbot in produzione. Cosa è successo ai pesi del modello?", ["Sono stati aggiornati dalla conversazione", "Nulla, a meno che il sistema non sia esplicitamente progettato con una pipeline di riaddestramento", "Sono stati sottoposti automaticamente a fine-tuning sullo stile dell'utente"], 1, "I modelli in produzione non continuano automaticamente a imparare dalle interazioni; imparare dagli utenti richiede pipeline di riaddestramento deliberate."),
    ],
    de: [
      q("Ein großes Sprachmodell zu trainieren kostet einmalig zig Millionen, doch im globalen Maßstab kann die Inferenz die Energierechnung dominieren. Warum?", ["Inferenz trainiert das Modell bei jedem Prompt nach", "Eine einzelne Inferenz ist billig, aber Milliarden davon summieren sich", "Inferenz nutzt per Design mehr GPUs als Training"], 1, "Die Asymmetrie: Training ist ein riesiger Einmalaufwand, jede Inferenz dauert Millisekunden, aber Milliarden von Inferenzen akkumulieren sich."),
      q("Ein Nutzer chattet eine Stunde mit einem deployed Chatbot. Was ist mit den Gewichten des Modells geschehen?", ["Sie wurden durch das Gespräch aktualisiert", "Sie wurden automatisch per Fine-Tuning auf den Stil des Nutzers angepasst", "Nichts, sofern das System nicht explizit mit einer Nachtrainings-Pipeline entworfen wurde"], 2, "Deployed Modelle lernen nicht automatisch aus Interaktionen weiter; Lernen von Nutzern erfordert bewusste Nachtrainings-Pipelines."),
    ],
  },
  "generalization": {
    en: [
      q("A model that generalised well at launch degrades months later as user behaviour changes, though its weights never changed. This is…", ["Distribution shift: the world drifted away from the training distribution", "The generalization gap closing", "Memorisation of random labels"], 0, "Generalization is defined on data from the training distribution; when the world drifts, performance can collapse after deployment."),
      q("Which combination is expected to shrink the generalization gap?", ["Larger capacity on the same small dataset", "More training accuracy on memorised examples", "More data, regularisation, a simpler model or augmentation"], 2, "The gap grows when capacity outruns data and the model memorises noise; more data, regularisation, simplicity and augmentation shrink it."),
    ],
    it: [
      q("Un modello che generalizzava bene al lancio peggiora mesi dopo al cambiare del comportamento degli utenti, pur senza che i pesi cambino. È…", ["Distribution shift: il mondo si è allontanato dalla distribuzione di training", "La chiusura del divario di generalizzazione", "Memorizzazione di etichette casuali"], 0, "La generalizzazione è definita su dati della distribuzione di training; quando il mondo si allontana, le prestazioni possono crollare dopo il deployment."),
      q("Quale combinazione dovrebbe ridurre il divario di generalizzazione?", ["Capacità maggiore sullo stesso piccolo dataset", "Maggiore accuratezza sul training su esempi memorizzati", "Più dati, regolarizzazione, un modello più semplice o augmentation"], 2, "Il divario cresce quando la capacità supera i dati e il modello memorizza il rumore; più dati, regolarizzazione, semplicità e augmentation lo riducono."),
    ],
    de: [
      q("Ein Modell, das beim Start gut generalisierte, verschlechtert sich Monate später, als sich das Nutzerverhalten ändert, obwohl sich seine Gewichte nie änderten. Das ist…", ["Distribution Shift: Die Welt ist von der Trainingsverteilung abgedriftet", "Das Schließen der Generalisierungslücke", "Memorierung zufälliger Labels"], 0, "Generalisierung ist auf Daten aus der Trainingsverteilung definiert; driftet die Welt ab, kann die Leistung nach dem Deployment einbrechen."),
      q("Welche Kombination sollte die Generalisierungslücke verkleinern?", ["Größere Kapazität auf demselben kleinen Datensatz", "Höhere Trainingsgenauigkeit auf memorierten Beispielen", "Mehr Daten, Regularisierung, ein einfacheres Modell oder Augmentation"], 2, "Die Lücke wächst, wenn Kapazität die Daten überholt und das Modell Rauschen memoriert; mehr Daten, Regularisierung, Einfachheit und Augmentation verkleinern sie."),
    ],
  },
};
