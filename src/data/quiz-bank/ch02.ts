import type { Lang, Quiz } from "../types";

const q = (question: string, options: [string, string, string], correct: number, explain: string): Quiz => ({ q: question, options, correct, explain });

export const QUIZ_CH02: Record<string, Record<Lang, Quiz[]>> = {
  "supervised-learning": {
    en: [
      q("Which pairing of task and loss matches the lesson?", ["Classification with cross-entropy, regression with squared error", "Classification with squared error, regression with cross-entropy", "Both tasks always use reward as the loss"], 0, "Supervised training minimises a loss matched to the output type: cross-entropy for discrete classes, squared error for continuous values."),
      q("What does «supervised» actually refer to, and what is the paradigm's main bottleneck?", ["A human watching training; the bottleneck is compute", "The training signal coming from labelled examples; the bottleneck is the cost and quality of labels", "The model supervising other models; the bottleneck is model size"], 1, "Supervision means labelled input–output pairs drive learning; obtaining many accurate annotations is slow and expensive."),
    ],
    it: [
      q("Quale abbinamento tra compito e loss corrisponde alla lezione?", ["Classificazione con cross-entropy, regressione con errore quadratico", "Classificazione con errore quadratico, regressione con cross-entropy", "Entrambi i compiti usano sempre la ricompensa come loss"], 0, "Il training supervisionato minimizza una loss adeguata al tipo di output: cross-entropy per classi discrete, errore quadratico per valori continui."),
      q("A cosa si riferisce davvero «supervisionato» e qual è il principale collo di bottiglia del paradigma?", ["A un umano che osserva il training; il collo di bottiglia è il calcolo", "Al segnale di training proveniente da esempi etichettati; il collo di bottiglia è costo e qualità delle etichette", "Al modello che supervisiona altri modelli; il collo di bottiglia è la dimensione del modello"], 1, "Supervisione significa che coppie input–output etichettate guidano l'apprendimento; ottenere molte annotazioni accurate è lento e costoso."),
    ],
    de: [
      q("Welche Paarung von Aufgabe und Loss entspricht der Lektion?", ["Klassifikation mit Cross-Entropy, Regression mit quadratischem Fehler", "Klassifikation mit quadratischem Fehler, Regression mit Cross-Entropy", "Beide Aufgaben nutzen immer Belohnung als Loss"], 0, "Überwachtes Training minimiert einen Loss passend zum Ausgabetyp: Cross-Entropy für diskrete Klassen, quadratischen Fehler für kontinuierliche Werte."),
      q("Worauf bezieht sich «überwacht» tatsächlich, und was ist der Hauptengpass des Paradigmas?", ["Auf einen Menschen, der das Training beobachtet; Engpass ist Rechenleistung", "Darauf, dass das Trainingssignal aus beschrifteten Beispielen kommt; Engpass sind Kosten und Qualität der Labels", "Darauf, dass das Modell andere Modelle überwacht; Engpass ist die Modellgröße"], 1, "Überwachung heißt, beschriftete Eingabe–Ausgabe-Paare treiben das Lernen; viele genaue Annotationen zu erhalten ist langsam und teuer."),
    ],
  },
  "unsupervised-learning": {
    en: [
      q("A retailer discovers «weekend bulk buyers» and «premium gift shoppers» that nobody defined in advance. Which method and validation fit?", ["Clustering of unlabelled customers, validated by downstream usefulness", "Supervised classification, validated by accuracy", "Reinforcement learning, validated by reward"], 0, "Clustering groups similar unlabelled examples; with no ground truth, quality is judged by usefulness, stability and interpretability."),
      q("Changing the distance metric or the number of clusters in k-means yields a different grouping. What lesson follows?", ["One of the groupings must be the true categories of nature", "Clusters are artefacts of chosen assumptions; interpretation is the analyst's responsibility", "K-means is a supervised method after all"], 1, "Found clusters are not necessarily real categories; different similarity notions give different, equally «valid» structures."),
    ],
    it: [
      q("Un rivenditore scopre «acquirenti all'ingrosso del weekend» e «compratori di regali premium» che nessuno aveva definito in anticipo. Quale metodo e validazione si adattano?", ["Clustering di clienti non etichettati, validato tramite utilità a valle", "Classificazione supervisionata, validata tramite accuratezza", "Reinforcement learning, validato tramite ricompensa"], 0, "Il clustering raggruppa esempi simili non etichettati; senza verità di riferimento, la qualità si giudica da utilità, stabilità e interpretabilità."),
      q("Cambiare la metrica di distanza o il numero di cluster in k-means produce un raggruppamento diverso. Quale lezione ne segue?", ["Uno dei raggruppamenti deve essere le vere categorie della natura", "I cluster sono artefatti delle assunzioni scelte; l'interpretazione è responsabilità dell'analista", "K-means è in fondo un metodo supervisionato"], 1, "I cluster trovati non sono necessariamente categorie reali; nozioni diverse di similarità danno strutture diverse ed egualmente «valide»."),
    ],
    de: [
      q("Ein Händler entdeckt «Wochenend-Großeinkäufer» und «Premium-Geschenkkäufer», die niemand vorab definiert hatte. Welche Methode und Validierung passen?", ["Überwachte Klassifikation, validiert durch Genauigkeit", "Clustering unbeschrifteter Kunden, validiert durch Nützlichkeit stromabwärts", "Reinforcement Learning, validiert durch Belohnung"], 1, "Clustering gruppiert ähnliche unbeschriftete Beispiele; ohne Referenzwahrheit wird Qualität über Nützlichkeit, Stabilität und Interpretierbarkeit beurteilt."),
      q("Die Distanzmetrik oder die Clusterzahl bei k-Means zu ändern ergibt eine andere Gruppierung. Welche Lehre folgt?", ["Eine der Gruppierungen muss die wahren Kategorien der Natur sein", "k-Means ist doch eine überwachte Methode", "Cluster sind Artefakte gewählter Annahmen; die Interpretation liegt beim Analysten"], 2, "Gefundene Cluster sind nicht notwendigerweise reale Kategorien; verschiedene Ähnlichkeitsbegriffe geben verschiedene, gleichermaßen «gültige» Strukturen."),
    ],
  },
  "semi-supervised-learning": {
    en: [
      q("Semi-supervised learning assumes nearby points in a dense region probably share a label. What is this assumption called, and when does it backfire?", ["Smoothness; it backfires when nearby points genuinely have different labels", "Leakage; it backfires when the test set is large", "Exploration; it backfires when rewards are delayed"], 0, "The smoothness/cluster assumption lets unlabelled structure refine boundaries; if it fails, pseudo-labels amplify errors through confirmation bias."),
      q("In self-training, how are unlabelled scans used, and what anchors the process?", ["They are deleted; nothing anchors it", "Confident predictions become pseudo-labels for retraining, while the small labelled set anchors against drift", "Specialists label all of them; the anchor is the test set"], 1, "Self-training labels unlabelled points with confident predictions and retrains, keeping the labelled set as an anchor against wrong pseudo-labels."),
    ],
    it: [
      q("L'apprendimento semi-supervisionato assume che punti vicini in una regione densa probabilmente condividano l'etichetta. Come si chiama questa assunzione e quando si ritorce contro?", ["Regolarità (smoothness); si ritorce contro quando punti vicini hanno davvero etichette diverse", "Leakage; si ritorce contro quando il test set è grande", "Esplorazione; si ritorce contro quando le ricompense sono ritardate"], 0, "L'assunzione di regolarità/cluster permette alla struttura non etichettata di raffinare i confini; se fallisce, le pseudo-etichette amplificano gli errori tramite bias di conferma."),
      q("Nel self-training, come vengono usate le scansioni non etichettate e cosa ancora il processo?", ["Vengono cancellate; nulla lo ancora", "Gli specialisti le etichettano tutte; l'ancora è il test set", "Le predizioni sicure diventano pseudo-etichette per il riaddestramento, mentre il piccolo insieme etichettato ancora contro la deriva"], 2, "Il self-training etichetta i punti non etichettati con predizioni sicure e riaddestra, mantenendo l'insieme etichettato come ancora contro pseudo-etichette sbagliate."),
    ],
    de: [
      q("Halbüberwachtes Lernen nimmt an, dass nahe Punkte in einer dichten Region wahrscheinlich ein Label teilen. Wie heißt diese Annahme, und wann schlägt sie fehl?", ["Glattheit (Smoothness); sie schlägt fehl, wenn nahe Punkte echt verschiedene Labels haben", "Leakage; sie schlägt fehl, wenn das Testset groß ist", "Exploration; sie schlägt fehl, wenn Belohnungen verzögert sind"], 0, "Die Glattheits-/Cluster-Annahme lässt unbeschriftete Struktur Grenzen verfeinern; schlägt sie fehl, verstärken Pseudo-Labels Fehler durch Bestätigungsbias."),
      q("Wie werden unbeschriftete Scans beim Self-Training genutzt, und was verankert den Prozess?", ["Sie werden gelöscht; nichts verankert ihn", "Sichere Vorhersagen werden Pseudo-Labels fürs Nachtrainieren, während die kleine beschriftete Menge gegen Abdriften verankert", "Spezialisten beschriften alle; der Anker ist das Testset"], 1, "Self-Training beschriftet unbeschriftete Punkte mit sicheren Vorhersagen und trainiert nach, wobei die beschriftete Menge als Anker gegen falsche Pseudo-Labels dient."),
    ],
  },
  "self-supervised-learning": {
    en: [
      q("Which of these is a self-supervised pretext task rather than a downstream task?", ["Classifying scans using doctors' diagnoses", "Choosing actions to maximise game score", "Reconstructing masked patches of an image, or telling whether two augmented views come from the same photo"], 2, "The target is manufactured from the data itself; solving it forces the model to learn transferable representations of structure."),
      q("Why is self-supervised learning not «free of human choices»?", ["Humans must label every example by hand", "The pretext task, data curation and architecture are human designs that shape what is learned", "Rewards must be designed by humans"], 1, "No human labels are needed, but the pretext task, curation and architecture are human decisions that strongly shape the representations."),
    ],
    it: [
      q("Quale di questi è un compito pretesto self-supervised piuttosto che un compito a valle?", ["Classificare scansioni usando le diagnosi dei medici", "Scegliere azioni per massimizzare il punteggio di un gioco", "Ricostruire parti mascherate di un'immagine, o dire se due viste aumentate provengono dalla stessa foto"], 2, "Il target è fabbricato dai dati stessi; risolverlo costringe il modello a imparare rappresentazioni trasferibili della struttura."),
      q("Perché l'apprendimento self-supervised non è «privo di scelte umane»?", ["Gli umani devono etichettare ogni esempio a mano", "Compito pretesto, cura dei dati e architettura sono progetti umani che plasmano ciò che viene imparato", "Le ricompense devono essere progettate da umani"], 1, "Non servono etichette umane, ma compito pretesto, cura dei dati e architettura sono decisioni umane che plasmano fortemente le rappresentazioni."),
    ],
    de: [
      q("Welche davon ist eine selbstüberwachte Vorwand-Aufgabe statt einer Aufgabe stromabwärts?", ["Scans anhand von Arztdiagnosen klassifizieren", "Aktionen wählen, um die Spielpunktzahl zu maximieren", "Maskierte Bildausschnitte rekonstruieren oder erkennen, ob zwei augmentierte Ansichten vom selben Foto stammen"], 2, "Das Ziel wird aus den Daten selbst erzeugt; es zu lösen zwingt das Modell, übertragbare Darstellungen der Struktur zu lernen."),
      q("Warum ist selbstüberwachtes Lernen nicht «frei von menschlichen Entscheidungen»?", ["Menschen müssen jedes Beispiel von Hand beschriften", "Vorwand-Aufgabe, Datenkuratierung und Architektur sind menschliche Entwürfe, die formen, was gelernt wird", "Belohnungen müssen von Menschen entworfen werden"], 1, "Es braucht keine menschlichen Labels, aber Vorwand-Aufgabe, Kuratierung und Architektur sind menschliche Entscheidungen, die die Darstellungen stark formen."),
    ],
  },
  "reinforcement-learning": {
    en: [
      q("AlphaGo received only win/loss at the end of each self-play game. Which central RL difficulty does this create?", ["Data leakage between train and test", "Choosing between cross-entropy and squared error", "Credit assignment: figuring out which past moves caused the eventual outcome"], 2, "With delayed reward, the agent must assign credit for a later outcome to earlier actions — the central difficulty of RL."),
      q("An agent finds a loophole that scores highly without solving the intended task. This failure mode is called…", ["Negative transfer", "Catastrophic forgetting", "Reward hacking: it optimises the specified reward, not the intended goal"], 2, "The agent optimises the reward you specified, not the goal you intended; reward design determines behaviour, pathologies included."),
    ],
    it: [
      q("AlphaGo riceveva solo vittoria/sconfitta alla fine di ogni partita contro se stesso. Quale difficoltà centrale del RL crea questo?", ["Leakage di dati tra training e test", "Assegnazione del credito: capire quali mosse passate hanno causato l'esito finale", "Scegliere tra cross-entropy ed errore quadratico"], 1, "Con ricompensa ritardata, l'agente deve assegnare il credito di un esito successivo ad azioni precedenti: la difficoltà centrale del RL."),
      q("Un agente trova una scappatoia che dà punteggi alti senza risolvere il compito inteso. Questa modalità di fallimento si chiama…", ["Trasferimento negativo", "Dimenticanza catastrofica", "Reward hacking: ottimizza la ricompensa specificata, non l'obiettivo inteso"], 2, "L'agente ottimizza la ricompensa che hai specificato, non l'obiettivo che intendevi; la progettazione della ricompensa determina il comportamento, patologie incluse."),
    ],
    de: [
      q("AlphaGo erhielt nur Sieg/Niederlage am Ende jedes Selbstspiels. Welche zentrale RL-Schwierigkeit erzeugt das?", ["Data Leakage zwischen Training und Test", "Zwischen Cross-Entropy und quadratischem Fehler zu wählen", "Credit Assignment: herauszufinden, welche vergangenen Züge den späteren Ausgang verursachten"], 2, "Bei verzögerter Belohnung muss der Agent den Kredit für einen späteren Ausgang früheren Aktionen zuordnen — die zentrale Schwierigkeit von RL."),
      q("Ein Agent findet ein Schlupfloch, das hoch punktet, ohne die gemeinte Aufgabe zu lösen. Dieser Fehlermodus heißt…", ["Negativer Transfer", "Katastrophales Vergessen", "Reward Hacking: Er optimiert die spezifizierte Belohnung, nicht das gemeinte Ziel"], 2, "Der Agent optimiert die Belohnung, die du spezifiziert hast, nicht das Ziel, das du meintest; Belohnungsdesign bestimmt das Verhalten, Pathologien eingeschlossen."),
    ],
  },
  "transfer-learning": {
    en: [
      q("Why do early layers of an ImageNet-pretrained network transfer to medical scans better than late layers?", ["Early layers capture generic features like edges; late layers are more task-specific", "Early layers contain the labels", "Late layers are always frozen and useless"], 0, "Generic early features transfer broadly, while later layers encode source-task specifics and need adaptation via a new head and training."),
      q("A model pretrained on a very different source task performs worse on the target than training from scratch. This is…", ["Positive transfer", "Negative transfer: pretrained features mislead when source and target differ too much", "Reward hacking"], 1, "Transfer is not always positive; if source and target are too different, pretrained features can actively hurt."),
    ],
    it: [
      q("Perché i primi strati di una rete preaddestrata su ImageNet si trasferiscono alle scansioni mediche meglio degli strati finali?", ["I primi strati catturano feature generiche come i bordi; gli strati finali sono più specifici del compito", "I primi strati contengono le etichette", "Gli strati finali sono sempre congelati e inutili"], 0, "Le feature generiche iniziali si trasferiscono ampiamente, mentre gli strati finali codificano specificità del compito sorgente e richiedono adattamento con una nuova testa e training."),
      q("Un modello preaddestrato su un compito sorgente molto diverso va peggio sul target che addestrando da zero. È…", ["Trasferimento positivo", "Reward hacking", "Trasferimento negativo: le feature preaddestrate fuorviano quando sorgente e target differiscono troppo"], 2, "Il trasferimento non è sempre positivo; se sorgente e target sono troppo diversi, le feature preaddestrate possono danneggiare attivamente."),
    ],
    de: [
      q("Warum übertragen frühe Schichten eines auf ImageNet vortrainierten Netzes besser auf medizinische Scans als späte Schichten?", ["Frühe Schichten erfassen generische Features wie Kanten; späte Schichten sind aufgabenspezifischer", "Frühe Schichten enthalten die Labels", "Späte Schichten sind immer eingefroren und nutzlos"], 0, "Generische frühe Features übertragen breit, während späte Schichten Spezifika der Quellaufgabe kodieren und Anpassung durch neuen Kopf und Training brauchen."),
      q("Ein auf einer sehr anderen Quellaufgabe vortrainiertes Modell schneidet auf dem Ziel schlechter ab als Training von Grund auf. Das ist…", ["Positiver Transfer", "Negativer Transfer: Vortrainierte Features führen irre, wenn Quelle und Ziel zu verschieden sind", "Reward Hacking"], 1, "Transfer ist nicht immer positiv; sind Quelle und Ziel zu verschieden, können vortrainierte Features aktiv schaden."),
    ],
  },
  "fine-tuning": {
    en: [
      q("What turns a base language model that merely completes text into an assistant that answers and follows formats?", ["Freezing all weights permanently", "Training it from random initialisation on dialogues", "Instruction fine-tuning on instruction–response pairs, plus preference optimisation"], 2, "Instruction tuning continues training pretrained weights on curated dialogues, shaping behaviour, style and format."),
      q("Aggressive fine-tuning on a narrow dataset makes the model lose prior general abilities. This is called…, and fine-tuning is usually not the best tool for…", ["Negative transfer; shaping style", "Reward hacking; following formats", "Catastrophic forgetting; injecting new factual knowledge, where retrieval usually works better"], 2, "Too much fine-tuning causes catastrophic forgetting; it excels at behaviour and format, while retrieval is usually better for new facts."),
    ],
    it: [
      q("Cosa trasforma un modello linguistico base che si limita a completare il testo in un assistente che risponde e segue i formati?", ["Congelare permanentemente tutti i pesi", "L'instruction fine-tuning su coppie istruzione–risposta, più l'ottimizzazione delle preferenze", "Addestrarlo da inizializzazione casuale sui dialoghi"], 1, "L'instruction tuning continua ad addestrare i pesi preaddestrati su dialoghi curati, plasmando comportamento, stile e formato."),
      q("Un fine-tuning aggressivo su un dataset ristretto fa perdere al modello capacità generali precedenti. Si chiama… e il fine-tuning di solito non è lo strumento migliore per…", ["Trasferimento negativo; plasmare lo stile", "Reward hacking; seguire i formati", "Dimenticanza catastrofica; iniettare nuova conoscenza fattuale, dove il retrieval di solito funziona meglio"], 2, "Troppo fine-tuning causa dimenticanza catastrofica; eccelle in comportamento e formato, mentre per i nuovi fatti il retrieval è di solito migliore."),
    ],
    de: [
      q("Was verwandelt ein Basis-Sprachmodell, das nur Text vervollständigt, in einen Assistenten, der antwortet und Formaten folgt?", ["Alle Gewichte dauerhaft einzufrieren", "Instruction Fine-Tuning auf Anweisung–Antwort-Paaren plus Präferenz-Optimierung", "Es von zufälliger Initialisierung auf Dialogen zu trainieren"], 1, "Instruction Tuning trainiert vortrainierte Gewichte auf kuratierten Dialogen weiter und formt Verhalten, Stil und Format."),
      q("Aggressives Fine-Tuning auf einem engen Datensatz lässt das Modell frühere allgemeine Fähigkeiten verlieren. Das heißt…, und Fine-Tuning ist meist nicht das beste Werkzeug für…", ["Negativer Transfer; Stil formen", "Reward Hacking; Formaten folgen", "Katastrophales Vergessen; neues Faktenwissen einzuspeisen, wo Retrieval meist besser funktioniert"], 2, "Zu viel Fine-Tuning verursacht katastrophales Vergessen; es glänzt bei Verhalten und Format, während Retrieval für neue Fakten meist besser ist."),
    ],
  },
  "train-validation-test-split": {
    en: [
      q("A team tunes against the test set for months, reports 95%, then scores 81% on fresh data. What went wrong?", ["The test set silently became a training signal: repeated use overfits the benchmark", "The validation set was too large", "Stratification by class was used"], 0, "Reusing the test set for decisions leaks information and inflates scores; it must be touched once, at the end."),
      q("Medical images are split randomly, so scans of the same patient appear in both train and test. Why is the estimate inflated?", ["Random splits are always invalid", "The test set should contain only one class", "Near-duplicates leak information across the split; group-based splits are needed"], 2, "When data has structure — same patient, near-duplicates, time order — random splitting leaks and overstates performance."),
    ],
    it: [
      q("Un team regola il modello sul test set per mesi, riporta 95%, poi ottiene 81% su dati nuovi. Cosa è andato storto?", ["Il test set è diventato silenziosamente un segnale di training: l'uso ripetuto fa overfitting al benchmark", "Il validation set era troppo grande", "È stata usata la stratificazione per classe"], 0, "Riutilizzare il test set per le decisioni fa trapelare informazione e gonfia i punteggi; va toccato una volta, alla fine."),
      q("Le immagini mediche sono divise casualmente, così scansioni dello stesso paziente compaiono sia nel training sia nel test. Perché la stima è gonfiata?", ["Le divisioni casuali sono sempre invalide", "I quasi-duplicati fanno trapelare informazione attraverso la divisione; servono divisioni per gruppo", "Il test set dovrebbe contenere una sola classe"], 1, "Quando i dati hanno struttura — stesso paziente, quasi-duplicati, ordine temporale — la divisione casuale fa trapelare informazione e sopravvaluta la prestazione."),
    ],
    de: [
      q("Ein Team stimmt monatelang gegen das Testset ab, berichtet 95% und erzielt dann 81% auf frischen Daten. Was lief falsch?", ["Das Testset wurde still zu einem Trainingssignal: Wiederholte Nutzung überanpasst an den Benchmark", "Das Validierungsset war zu groß", "Es wurde nach Klasse stratifiziert"], 0, "Das Testset für Entscheidungen wiederzuverwenden lässt Information durchsickern und bläht Werte auf; es darf einmal am Ende berührt werden."),
      q("Medizinische Bilder werden zufällig geteilt, sodass Scans desselben Patienten in Training und Test vorkommen. Warum ist die Schätzung aufgebläht?", ["Zufällige Splits sind immer ungültig", "Das Testset sollte nur eine Klasse enthalten", "Fast-Duplikate lassen Information über den Split sickern; Gruppen-Splits sind nötig"], 2, "Haben Daten Struktur — derselbe Patient, Fast-Duplikate, Zeitordnung —, lässt zufälliges Teilen Information durchsickern und überschätzt die Leistung."),
    ],
  },
  "overfitting-underfitting": {
    en: [
      q("Training error 18% and validation error 19%, both high. What is the diagnosis and remedy?", ["Overfitting; regularise and stop early", "Underfitting; use a richer model or better features", "Perfect fit; ship it"], 1, "High error everywhere means the model is too simple to capture the pattern; add capacity or better features."),
      q("A degree-20 polynomial wiggles through every training point but fails on new data, while degree 3 generalises best. The degree-20 model has learned…", ["The underlying trend too well", "The validation set by heart", "Noise and idiosyncrasies instead of signal — which is learning badly, not «too well»"], 2, "Overfitting is fitting noise instead of signal; comparing training and validation error diagnoses the regime."),
    ],
    it: [
      q("Errore di training 18% ed errore di validazione 19%, entrambi alti. Qual è la diagnosi e il rimedio?", ["Overfitting; regolarizzare e fermarsi presto", "Underfitting; usare un modello più ricco o feature migliori", "Adattamento perfetto; pubblicarlo"], 1, "Errore alto ovunque significa che il modello è troppo semplice per catturare il pattern; aggiungere capacità o feature migliori."),
      q("Un polinomio di grado 20 serpeggia attraverso ogni punto di training ma fallisce su nuovi dati, mentre il grado 3 generalizza meglio. Il modello di grado 20 ha imparato…", ["La tendenza sottostante troppo bene", "Il validation set a memoria", "Rumore e idiosincrasie invece del segnale: imparare male, non «troppo bene»"], 2, "L'overfitting è adattarsi al rumore invece che al segnale; confrontare errore di training e validazione diagnostica il regime."),
    ],
    de: [
      q("Trainingsfehler 18% und Validierungsfehler 19%, beide hoch. Was sind Diagnose und Abhilfe?", ["Overfitting; regularisieren und früh stoppen", "Underfitting; reicheres Modell oder bessere Features nutzen", "Perfekte Anpassung; veröffentlichen"], 1, "Hoher Fehler überall heißt, das Modell ist zu einfach, um das Muster zu erfassen; Kapazität oder bessere Features hinzufügen."),
      q("Ein Polynom 20. Grades schlängelt sich durch jeden Trainingspunkt, scheitert aber an neuen Daten, während Grad 3 am besten generalisiert. Das Modell 20. Grades hat gelernt…", ["Den zugrunde liegenden Trend zu gut", "Das Validierungsset auswendig", "Rauschen und Eigenheiten statt Signal — also schlecht zu lernen, nicht «zu gut»"], 2, "Overfitting ist Anpassung ans Rauschen statt ans Signal; der Vergleich von Trainings- und Validierungsfehler diagnostiziert das Regime."),
    ],
  },
  "bias-variance-tradeoff": {
    en: [
      q("Expected test error decomposes into which three parts?", ["Bias², variance and irreducible noise", "Training error, validation error and test error", "Social bias, neuron bias and variance"], 0, "Test error = bias² (wrong assumptions) + variance (sample sensitivity) + irreducible noise; «bias» here is statistical, not social."),
      q("Why does a random forest often beat a single deep decision tree?", ["Averaging many trees keeps low bias but cancels much of their variance", "It removes irreducible noise entirely", "It increases bias and variance together"], 0, "Ensembling reduces variance without raising bias much, lowering total error; more data likewise reduces variance."),
    ],
    it: [
      q("L'errore di test atteso si decompone in quali tre parti?", ["Bias², varianza e rumore irriducibile", "Errore di training, errore di validazione ed errore di test", "Bias sociale, bias del neurone e varianza"], 0, "Errore di test = bias² (assunzioni sbagliate) + varianza (sensibilità al campione) + rumore irriducibile; «bias» qui è statistico, non sociale."),
      q("Perché una random forest batte spesso un singolo albero decisionale profondo?", ["Mediare molti alberi conserva il basso bias ma cancella gran parte della loro varianza", "Rimuove interamente il rumore irriducibile", "Aumenta insieme bias e varianza"], 0, "L'ensemble riduce la varianza senza aumentare molto il bias, abbassando l'errore totale; anche più dati riducono la varianza."),
    ],
    de: [
      q("In welche drei Teile zerlegt sich der erwartete Testfehler?", ["Bias², Varianz und irreduzibles Rauschen", "Trainingsfehler, Validierungsfehler und Testfehler", "Sozialer Bias, Neuron-Bias und Varianz"], 0, "Testfehler = Bias² (falsche Annahmen) + Varianz (Stichproben-Empfindlichkeit) + irreduzibles Rauschen; «Bias» ist hier statistisch, nicht sozial."),
      q("Warum schlägt ein Random Forest oft einen einzelnen tiefen Entscheidungsbaum?", ["Viele Bäume zu mitteln behält niedrigen Bias, löscht aber viel ihrer Varianz aus", "Er entfernt irreduzibles Rauschen vollständig", "Er erhöht Bias und Varianz gemeinsam"], 0, "Ensembling senkt Varianz, ohne den Bias stark zu erhöhen, und senkt so den Gesamtfehler; mehr Daten senken die Varianz ebenfalls."),
    ],
  },
};
