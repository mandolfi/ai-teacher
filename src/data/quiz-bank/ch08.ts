import type { Lang, Quiz } from "../types";
const q = (question: string, options: [string, string, string], correct: number, explain: string): Quiz => ({ q: question, options, correct, explain });
export const QUIZ_CH08: Record<string, Record<Lang, Quiz[]>> = {
  "agent-memory": {
    en: [
      q("Why store time, source, and confidence alongside a remembered fact?", ["To retrain the model’s weights on that fact", "To make the context window infinite", "To help decide later whether the memory is current, trustworthy, or in conflict"], 2, "Metadata supports updating, conflict resolution, and judging whether a recalled memory still holds."),
      q("An agent only ever accumulates memories and never updates or forgets. What goes wrong?", ["Nothing: more stored text always improves recall", "Wrong or outdated memories keep misleading it confidently until corrected", "The weights gradually absorb the stored text"], 1, "Good memory needs update and forgetting policies, not just accumulation."),
    ],
    it: [
      q("Perché memorizzare tempo, fonte e confidenza accanto a un fatto ricordato?", ["Per riaddestrare i pesi del modello su quel fatto", "Per rendere infinita la finestra di contesto", "Per decidere in seguito se la memoria è attuale, affidabile o in conflitto"], 2, "I metadati supportano aggiornamento, risoluzione dei conflitti e giudizio sulla validità di una memoria richiamata."),
      q("Un agente accumula solo memorie e non aggiorna né dimentica mai. Che cosa va storto?", ["Nulla: più testo memorizzato migliora sempre il richiamo", "Memorie sbagliate o datate continuano a fuorviarlo con sicurezza finché non vengono corrette", "I pesi assorbono gradualmente il testo memorizzato"], 1, "Una buona memoria richiede politiche di aggiornamento e oblio, non solo accumulo."),
    ],
    de: [
      q("Warum Zeit, Quelle und Konfidenz neben einer erinnerten Tatsache speichern?", ["Um die Modellgewichte auf dieser Tatsache neu zu trainieren", "Um das Kontextfenster unendlich zu machen", "Um später zu entscheiden, ob die Erinnerung aktuell, vertrauenswürdig oder im Konflikt ist"], 2, "Metadaten unterstützen Aktualisierung, Konfliktlösung und die Beurteilung, ob eine abgerufene Erinnerung noch gilt."),
      q("Ein Agent häuft nur Erinnerungen an und aktualisiert oder vergisst nie. Was geht schief?", ["Nichts: Mehr gespeicherter Text verbessert den Abruf immer", "Falsche oder veraltete Erinnerungen führen ihn zuversichtlich in die Irre, bis sie korrigiert werden", "Die Gewichte absorbieren allmählich den gespeicherten Text"], 1, "Gutes Gedächtnis braucht Aktualisierungs- und Vergessensregeln, nicht nur Anhäufung."),
    ],
  },
  "rag": {
    en: [
      q("Which part of RAG happens before any user question arrives?", ["Indexing: splitting documents, embedding chunks, and storing them for search", "Retrieving the top-k chunks for that question", "Citing sources in the generated answer"], 0, "The corpus is indexed in advance; retrieval and generation happen at query time."),
      q("Retrieval returns outdated policy sections and the answer faithfully summarises them. What does this show?", ["RAG eliminates hallucination whenever passages are cited", "The model must have been retrained on the old policy", "Answer quality is capped by retrieval quality, even with fluent generation"], 2, "Irrelevant or outdated evidence leads to confidently wrong answers; RAG does not remove hallucination."),
    ],
    it: [
      q("Quale parte della RAG avviene prima che arrivi qualsiasi domanda dell’utente?", ["L’indicizzazione: dividere i documenti, incorporare i chunk e memorizzarli per la ricerca", "Il recupero dei k chunk migliori per quella domanda", "La citazione delle fonti nella risposta generata"], 0, "Il corpus viene indicizzato in anticipo; recupero e generazione avvengono al momento della query."),
      q("Il recupero restituisce sezioni di policy datate e la risposta le riassume fedelmente. Che cosa mostra questo?", ["La RAG elimina le allucinazioni ogni volta che si citano passaggi", "Il modello deve essere stato riaddestrato sulla vecchia policy", "La qualità della risposta è limitata dalla qualità del recupero, anche con generazione fluente"], 2, "Evidenze irrilevanti o datate portano a risposte sicure ma sbagliate; la RAG non rimuove le allucinazioni."),
    ],
    de: [
      q("Welcher Teil von RAG geschieht, bevor irgendeine Nutzerfrage eintrifft?", ["Indexierung: Dokumente teilen, Chunks einbetten und für die Suche speichern", "Die k besten Chunks für diese Frage abrufen", "Quellen in der generierten Antwort zitieren"], 0, "Das Korpus wird vorab indexiert; Abruf und Generierung geschehen zur Anfragezeit."),
      q("Der Abruf liefert veraltete Richtlinienabschnitte, und die Antwort fasst sie getreu zusammen. Was zeigt das?", ["RAG beseitigt Halluzinationen, sobald Passagen zitiert werden", "Das Modell muss auf der alten Richtlinie neu trainiert worden sein", "Die Antwortqualität ist durch die Abrufqualität begrenzt, selbst bei flüssiger Generierung"], 2, "Irrelevante oder veraltete Evidenz führt zu zuversichtlich falschen Antworten; RAG beseitigt Halluzinationen nicht."),
    ],
  },
  "vector-databases": {
    en: [
      q("A team switches to a new embedding model but keeps the old index. Why will search break?", ["ANN indexes only work with one specific model vendor", "Query and document vectors must come from the same model; everything needs re-embedding", "Vectors expire after a fixed time regardless of model"], 1, "Changing the embedding model invalidates the index: all items must be re-embedded."),
      q("Why store metadata such as date, source, and access rights next to each vector?", ["So results can be filtered for freshness and permissions", "So the vectors become exact instead of approximate", "So the embedding model can be retrained nightly"], 0, "Metadata filtering is essential for permissions and freshness alongside similarity search."),
    ],
    it: [
      q("Un team passa a un nuovo modello di embedding ma conserva il vecchio indice. Perché la ricerca si romperà?", ["Gli indici ANN funzionano solo con un fornitore specifico di modelli", "I vettori di query e documenti devono venire dallo stesso modello; tutto va re-incorporato", "I vettori scadono dopo un tempo fisso indipendentemente dal modello"], 1, "Cambiare modello di embedding invalida l’indice: tutti gli elementi vanno re-incorporati."),
      q("Perché memorizzare metadati come data, fonte e diritti di accesso accanto a ogni vettore?", ["Così i risultati possono essere filtrati per freschezza e permessi", "Così i vettori diventano esatti invece che approssimati", "Così il modello di embedding può essere riaddestrato ogni notte"], 0, "Il filtraggio sui metadati è essenziale per permessi e freschezza accanto alla ricerca di similarità."),
    ],
    de: [
      q("Ein Team wechselt zu einem neuen Embedding-Modell, behält aber den alten Index. Warum wird die Suche brechen?", ["ANN-Indizes funktionieren nur mit einem bestimmten Modellanbieter", "Anfrage- und Dokumentvektoren müssen aus demselben Modell stammen; alles muss neu eingebettet werden", "Vektoren laufen nach fester Zeit ab, unabhängig vom Modell"], 1, "Ein Wechsel des Embedding-Modells macht den Index ungültig: Alle Elemente müssen neu eingebettet werden."),
      q("Warum Metadaten wie Datum, Quelle und Zugriffsrechte neben jedem Vektor speichern?", ["Damit Ergebnisse nach Aktualität und Berechtigungen gefiltert werden können", "Damit die Vektoren exakt statt approximativ werden", "Damit das Embedding-Modell nachts neu trainiert werden kann"], 0, "Metadatenfilter sind für Berechtigungen und Aktualität neben der Ähnlichkeitssuche unverzichtbar."),
    ],
  },
  "semantic-search": {
    en: [
      q("What does hybrid search combine, and what often refines its top candidates?", ["Only exact keywords, refined by a larger context window", "Two embedding models, refined by retraining", "Vector similarity with BM25 keyword scores, re-ranked by a cross-encoder"], 2, "Hybrid (vector + BM25) plus re-ranking is the robust default for semantic search."),
      q("‘Stop my bike brakes squeaking’ matches ‘Eliminating disc-brake noise’ despite almost no shared words. Why?", ["Query and documents are ranked by meaning in a shared vector space", "The system secretly rewrites both texts to identical keywords", "Cosine similarity counts exact word overlap"], 0, "Semantic search retrieves by meaning, so paraphrases match even when wording differs completely."),
    ],
    it: [
      q("Che cosa combina la ricerca ibrida e che cosa raffina spesso i suoi migliori candidati?", ["Solo parole chiave esatte, raffinate da una finestra di contesto più grande", "Due modelli di embedding, raffinati dal riaddestramento", "Similarità vettoriale con punteggi keyword BM25, riordinata da un cross-encoder"], 2, "Ibrida (vettori + BM25) più re-ranking è il default robusto per la ricerca semantica."),
      q("«Smettere di far fischiare i freni della bici» corrisponde a «Eliminare il rumore dei freni a disco» pur senza quasi parole condivise. Perché?", ["Query e documenti sono ordinati per significato in uno spazio vettoriale condiviso", "Il sistema riscrive in segreto entrambi i testi con parole chiave identiche", "La similarità coseno conta l’esatta sovrapposizione di parole"], 0, "La ricerca semantica recupera per significato, quindi le parafrasi corrispondono anche con formulazioni completamente diverse."),
    ],
    de: [
      q("Was kombiniert hybride Suche, und was verfeinert oft ihre besten Kandidaten?", ["Nur exakte Keywords, verfeinert durch ein größeres Kontextfenster", "Zwei Embedding-Modelle, verfeinert durch Neutraining", "Vektorähnlichkeit mit BM25-Keyword-Werten, neu gerankt per Cross-Encoder"], 2, "Hybrid (Vektor + BM25) plus Re-Ranking ist der robuste Standard für semantische Suche."),
      q("„Quietschende Fahrradbremsen stoppen“ trifft „Scheibenbremsgeräusche beseitigen“, obwohl sie fast keine Wörter teilen. Warum?", ["Anfrage und Dokumente werden nach Bedeutung in einem gemeinsamen Vektorraum gerankt", "Das System schreibt beide Texte heimlich zu identischen Keywords um", "Kosinusähnlichkeit zählt exakte Wortüberlappung"], 0, "Semantische Suche ruft nach Bedeutung ab, sodass Paraphrasen treffen, selbst wenn die Formulierung völlig anders ist."),
    ],
  },
  "chunking-indexing": {
    en: [
      q("What is the main cost of chunks that are too large?", ["They cannot be stored in a vector index", "They dilute relevance and waste context on unrelated material", "They force the embedding model to change"], 1, "Chunk size trades precision against context: oversized chunks dilute relevance and waste context."),
      q("A retrieved chunk about torque limits also carries its chapter title naming the machine. Why does that matter?", ["Titles make the chunk’s embedding exact", "Metadata replaces the need to embed the chunk", "Headings and metadata preserve context that raw fixed-size slicing destroys"], 2, "Structure-aware splitting with metadata keeps retrieved passages interpretable."),
    ],
    it: [
      q("Qual è il costo principale di chunk troppo grandi?", ["Non possono essere memorizzati in un indice vettoriale", "Diluiscono la rilevanza e sprecano contesto su materiale non correlato", "Costringono a cambiare modello di embedding"], 1, "La dimensione dei chunk bilancia precisione e contesto: chunk enormi diluiscono la rilevanza e sprecano contesto."),
      q("Un chunk recuperato sui limiti di coppia porta anche il titolo del capitolo che nomina la macchina. Perché conta?", ["I titoli rendono esatto l’embedding del chunk", "I metadati sostituiscono la necessità di incorporare il chunk", "Titoli e metadati preservano il contesto che il taglio grezzo a dimensione fissa distrugge"], 2, "Una divisione consapevole della struttura con metadati mantiene interpretabili i passaggi recuperati."),
    ],
    de: [
      q("Was ist der Hauptnachteil zu großer Chunks?", ["Sie lassen sich nicht in einem Vektorindex speichern", "Sie verwässern die Relevanz und verschwenden Kontext auf irrelevantes Material", "Sie erzwingen einen Wechsel des Embedding-Modells"], 1, "Chunk-Größe balanciert Präzision gegen Kontext: Übergroße Chunks verwässern Relevanz und verschwenden Kontext."),
      q("Ein abgerufener Chunk zu Drehmomentgrenzen trägt auch seinen Kapiteltitel mit dem Maschinennamen. Warum zählt das?", ["Titel machen das Embedding des Chunks exakt", "Metadaten ersetzen die Notwendigkeit, den Chunk einzubetten", "Überschriften und Metadaten bewahren Kontext, den rohes Schneiden fester Größe zerstört"], 2, "Strukturbewusstes Teilen mit Metadaten hält abgerufene Passagen interpretierbar."),
    ],
  },
  "knowledge-graphs": {
    en: [
      q("The same company appears under three name variants in extracted data. What must happen before the graph is trustworthy?", ["Entity resolution: merge duplicates into canonical nodes under a schema", "Embed every variant and delete the edges", "Add more relation types until the variants match"], 0, "Schema and entity resolution determine graph quality."),
      q("An automatically extracted graph contains wrong and stale edges. What kind of answers result?", ["Obviously broken answers that users immediately distrust", "Confident, structured-sounding wrong answers", "Answers that fall back to pure vector search automatically"], 1, "A graph is only as good as its extraction and maintenance; bad edges quietly mislead."),
    ],
    it: [
      q("La stessa azienda appare con tre varianti di nome nei dati estratti. Che cosa deve accadere prima che il grafo sia affidabile?", ["Risoluzione delle entità: fondere i duplicati in nodi canonici sotto uno schema", "Incorporare ogni variante ed eliminare gli archi", "Aggiungere tipi di relazione finché le varianti coincidono"], 0, "Schema e risoluzione delle entità determinano la qualità del grafo."),
      q("Un grafo estratto automaticamente contiene archi sbagliati e datati. Che tipo di risposte ne risulta?", ["Risposte evidentemente rotte di cui gli utenti diffidano subito", "Risposte sbagliate dal suono strutturato e sicuro", "Risposte che ricadono automaticamente sulla pura ricerca vettoriale"], 1, "Un grafo vale quanto la sua estrazione e manutenzione; archi cattivi fuorviano in silenzio."),
    ],
    de: [
      q("Dieselbe Firma erscheint in extrahierten Daten unter drei Namensvarianten. Was muss geschehen, bevor der Graph vertrauenswürdig ist?", ["Entitätsauflösung: Duplikate unter einem Schema zu kanonischen Knoten zusammenführen", "Jede Variante einbetten und die Kanten löschen", "Beziehungstypen hinzufügen, bis die Varianten übereinstimmen"], 0, "Schema und Entitätsauflösung bestimmen die Graphqualität."),
      q("Ein automatisch extrahierter Graph enthält falsche und veraltete Kanten. Welche Art von Antworten entsteht?", ["Offensichtlich kaputte Antworten, denen Nutzer sofort misstrauen", "Zuversichtlich klingende, strukturierte Falschantworten", "Antworten, die automatisch auf reine Vektorsuche zurückfallen"], 1, "Ein Graph ist nur so gut wie seine Extraktion und Pflege; schlechte Kanten führen still in die Irre."),
    ],
  },
  "evaluation-metrics": {
    en: [
      q("Missing a cancer case is far costlier than a false alarm. How should that shape metric choice?", ["Maximise accuracy and ignore the error types", "Report perplexity instead of classification metrics", "Favour recall over precision, reflecting the real cost of each error type"], 2, "The precision–recall trade-off is set by the cost of each kind of error."),
      q("A system produces fluent but empty text that scores well on BLEU/ROUGE. Which law is at work?", ["Goodhart’s law: optimising the metric teaches gaming it", "The law that overlap metrics measure truth", "Moore’s law applied to text generation"], 0, "Once a metric becomes the target, systems learn to game it rather than improve quality."),
    ],
    it: [
      q("Perdere un caso di cancro costa molto più di un falso allarme. Come deve influenzare la scelta delle metriche?", ["Massimizzare l’accuratezza e ignorare i tipi di errore", "Riportare la perplessità invece delle metriche di classificazione", "Favorire il recall sulla precisione, riflettendo il costo reale di ogni tipo di errore"], 2, "Il compromesso precisione–recall è fissato dal costo di ogni tipo di errore."),
      q("Un sistema produce testo fluente ma vuoto che ottiene buoni punteggi BLEU/ROUGE. Quale legge è all’opera?", ["La legge di Goodhart: ottimizzare la metrica insegna a giocarla", "La legge secondo cui le metriche di sovrapposizione misurano la verità", "La legge di Moore applicata alla generazione di testo"], 0, "Quando una metrica diventa l’obiettivo, i sistemi imparano a giocarla invece di migliorare la qualità."),
    ],
    de: [
      q("Einen Krebsfall zu verpassen ist weit teurer als ein Fehlalarm. Wie sollte das die Metrikwahl formen?", ["Accuracy maximieren und die Fehlerarten ignorieren", "Perplexität statt Klassifikationsmetriken berichten", "Recall gegenüber Precision bevorzugen, entsprechend den echten Kosten jeder Fehlerart"], 2, "Der Precision–Recall-Kompromiss wird durch die Kosten jeder Fehlerart gesetzt."),
      q("Ein System erzeugt flüssigen, aber leeren Text, der bei BLEU/ROUGE gut abschneidet. Welches Gesetz wirkt hier?", ["Goodharts Gesetz: Die Metrik zu optimieren lehrt, sie zu spielen", "Das Gesetz, dass Überlappungsmetriken Wahrheit messen", "Moores Gesetz, angewandt auf Textgenerierung"], 0, "Wird eine Metrik zum Ziel, lernen Systeme, sie zu spielen statt Qualität zu verbessern."),
    ],
  },
  "benchmarks": {
    en: [
      q("Two models are compared on MMLU, but one gets tools and extra time while the other does not. What is violated?", ["Benchmark contamination", "Identical conditions: prompts, tools, and time limits must match", "The rule that benchmarks must be multiple-choice"], 1, "Benchmarks enable comparison only when every model runs under identical conditions."),
      q("A model tops a public leaderboard but performs poorly on your actual task. What is the lesson’s advice?", ["Trust the leaderboard over your own tests", "Retrain the model on the leaderboard tasks", "Your own task-specific evaluation beats a public leaderboard"], 2, "Models can be tuned to test format; a higher score does not mean a better product for your task."),
    ],
    it: [
      q("Due modelli vengono confrontati su MMLU, ma uno riceve strumenti e tempo extra e l’altro no. Che cosa viene violato?", ["La contaminazione del benchmark", "Le condizioni identiche: prompt, strumenti e limiti di tempo devono coincidere", "La regola che i benchmark devono essere a scelta multipla"], 1, "I benchmark permettono confronti solo quando ogni modello gira in condizioni identiche."),
      q("Un modello guida una classifica pubblica ma rende male sul tuo compito reale. Qual è il consiglio della lezione?", ["Fidati della classifica più dei tuoi test", "Riaddestra il modello sui compiti della classifica", "La tua valutazione specifica sul compito batte una classifica pubblica"], 2, "I modelli possono essere tarati sul formato del test; un punteggio più alto non significa un prodotto migliore per il tuo compito."),
    ],
    de: [
      q("Zwei Modelle werden auf MMLU verglichen, aber eines erhält Tools und Extrazeit, das andere nicht. Was wird verletzt?", ["Benchmark-Kontamination", "Identische Bedingungen: Prompts, Tools und Zeitlimits müssen übereinstimmen", "Die Regel, dass Benchmarks Multiple-Choice sein müssen"], 1, "Benchmarks ermöglichen Vergleich nur, wenn jedes Modell unter identischen Bedingungen läuft."),
      q("Ein Modell führt eine öffentliche Rangliste an, schneidet aber bei deiner echten Aufgabe schlecht ab. Was rät die Lektion?", ["Der Rangliste mehr trauen als den eigenen Tests", "Das Modell auf den Ranglistenaufgaben neu trainieren", "Die eigene aufgabenspezifische Evaluation schlägt eine öffentliche Rangliste"], 2, "Modelle können auf das Testformat abgestimmt sein; ein höherer Wert bedeutet kein besseres Produkt für deine Aufgabe."),
    ],
  },
  "human-evaluation": {
    en: [
      q("Raters disagree strongly about which answers are better. What should the evaluation do besides averaging?", ["Measure inter-rater agreement and analyse the disagreements", "Discard the rubric and let each rater improvise", "Reveal which model wrote each answer to settle it"], 0, "Validity depends on rubric, blinding, and analysing agreement and disagreement, not just averages."),
      q("Preference data keeps rewarding longer, confident, agreeable answers. What behaviour can this train?", ["Shorter, more cautious answers", "Sycophancy and verbosity rather than truth", "Better citation of sources"], 1, "Raters favour length, confidence, and agreeableness, so preference is not the same as truth."),
    ],
    it: [
      q("I valutatori sono fortemente in disaccordo su quali risposte siano migliori. Che cosa deve fare la valutazione oltre alla media?", ["Misurare l’accordo tra valutatori e analizzare i disaccordi", "Scartare la rubrica e lasciare che ogni valutatore improvvisi", "Rivelare quale modello ha scritto ogni risposta per dirimere"], 0, "La validità dipende da rubrica, cecità e analisi di accordo e disaccordo, non solo dalle medie."),
      q("I dati di preferenza continuano a premiare risposte più lunghe, sicure e accondiscendenti. Quale comportamento può addestrare questo?", ["Risposte più brevi e caute", "Adulazione e verbosità invece della verità", "Migliore citazione delle fonti"], 1, "I valutatori favoriscono lunghezza, sicurezza e accondiscendenza, quindi la preferenza non è la verità."),
    ],
    de: [
      q("Bewertende sind stark uneins, welche Antworten besser sind. Was sollte die Evaluation außer Mitteln tun?", ["Übereinstimmung zwischen Bewertenden messen und die Uneinigkeiten analysieren", "Die Rubrik verwerfen und jede Bewertende improvisieren lassen", "Offenlegen, welches Modell jede Antwort schrieb, um es zu klären"], 0, "Gültigkeit hängt von Rubrik, Verblindung und Analyse von Übereinstimmung und Uneinigkeit ab, nicht nur von Mittelwerten."),
      q("Präferenzdaten belohnen weiter längere, selbstsichere, gefällige Antworten. Welches Verhalten kann das trainieren?", ["Kürzere, vorsichtigere Antworten", "Schmeichelei und Wortreichtum statt Wahrheit", "Besseres Zitieren von Quellen"], 1, "Bewertende bevorzugen Länge, Selbstsicherheit und Gefälligkeit, daher ist Präferenz nicht dasselbe wie Wahrheit."),
    ],
  },
  "data-quality-labeling": {
    en: [
      q("A medical imaging model trained on one hospital’s scanner type fails elsewhere. What is the root cause in the lesson?", ["The architecture is necessarily too weak", "Labels stop mattering once data is large", "The data never represented other settings: a coverage problem"], 2, "Representative coverage caps achievable performance as much as label accuracy."),
      q("Annotators keep disagreeing on edge cases. Which pipeline step addresses this directly?", ["Define labelling guidelines with edge cases and examples, then adjudicate disagreements", "Remove all edge cases so agreement looks perfect", "Scale up the same ambiguous labelling without guidelines"], 0, "Guidelines with edge cases, redundancy, agreement measurement, and adjudication are core labelling steps."),
    ],
    it: [
      q("Un modello di imaging medico addestrato sul tipo di scanner di un ospedale fallisce altrove. Qual è la causa radice nella lezione?", ["L’architettura è necessariamente troppo debole", "Le etichette smettono di contare quando i dati sono tanti", "I dati non hanno mai rappresentato altri contesti: un problema di copertura"], 2, "La copertura rappresentativa limita le prestazioni raggiungibili quanto l’accuratezza delle etichette."),
      q("Gli annotatori continuano a essere in disaccordo sui casi limite. Quale passo della pipeline lo affronta direttamente?", ["Definire linee guida di etichettatura con casi limite ed esempi, poi dirimere i disaccordi", "Rimuovere tutti i casi limite così l’accordo sembra perfetto", "Scalare la stessa etichettatura ambigua senza linee guida"], 0, "Linee guida con casi limite, ridondanza, misura dell’accordo e risoluzione sono passi centrali dell’etichettatura."),
    ],
    de: [
      q("Ein medizinisches Bildgebungsmodell, trainiert auf dem Scannertyp eines Krankenhauses, scheitert anderswo. Was ist die Wurzelursache in der Lektion?", ["Die Architektur ist notwendigerweise zu schwach", "Labels hören auf zu zählen, sobald Daten groß sind", "Die Daten repräsentierten andere Umgebungen nie: ein Abdeckungsproblem"], 2, "Repräsentative Abdeckung begrenzt erreichbare Leistung so sehr wie Labelgenauigkeit."),
      q("Annotierende sind bei Grenzfällen weiter uneins. Welcher Pipeline-Schritt adressiert das direkt?", ["Labeling-Richtlinien mit Grenzfällen und Beispielen definieren, dann Uneinigkeiten schlichten", "Alle Grenzfälle entfernen, damit die Übereinstimmung perfekt aussieht", "Dasselbe mehrdeutige Labeling ohne Richtlinien skalieren"], 0, "Richtlinien mit Grenzfällen, Redundanz, Übereinstimmungsmessung und Schlichtung sind zentrale Labeling-Schritte."),
    ],
  },
};
