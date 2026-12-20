import { L, type SceneMap } from "./types";

export const SCENES: SceneMap = {
  "agent-memory": { steps: [
    { caption: L("Short-term memory is just the context window: this conversation, gone when the session ends. Long-term memory is external storage that survives — facts, preferences, past episodes.", "La memoria a breve termine è solo la finestra di contesto: questa conversazione, persa a fine sessione. Quella a lungo termine è storage esterno che sopravvive: fatti, preferenze, episodi passati.", "Kurzzeitgedächtnis ist nur das Kontextfenster: dieses Gespräch, weg am Sitzungsende. Langzeitgedächtnis ist externer Speicher, der überlebt — Fakten, Präferenzen, vergangene Episoden."),
      viz: { kind: "compare",
        left: { title: L("Short-term", "Breve termine", "Kurzzeit"), lines: [L("Context window", "Finestra di contesto", "Kontextfenster"), L("This session only", "Solo questa sessione", "Nur diese Sitzung"), L("Fills up, then truncates", "Si riempie, poi tronca", "Füllt sich, dann kürzt es")] },
        right: { title: L("Long-term", "Lungo termine", "Langzeit"), tone: "good", lines: [L("External storage", "Storage esterno", "Externer Speicher"), L("Survives sessions", "Sopravvive alle sessioni", "Überlebt Sitzungen"), L("Retrieved when relevant", "Recuperata quando rilevante", "Abgerufen, wenn relevant")] } } },
    { caption: L("Not everything is stored. The study assistant saves three durable items with metadata — date, source, confidence — and discards small talk. Writing is a design decision.", "Non tutto viene memorizzato. L'assistente allo studio salva tre elementi durevoli con metadati — data, fonte, confidenza — e scarta le chiacchiere. Scrivere è una decisione di progetto.", "Nicht alles wird gespeichert. Der Lernassistent speichert drei dauerhafte Einträge mit Metadaten — Datum, Quelle, Konfidenz — und verwirft Small Talk. Schreiben ist eine Entwurfsentscheidung."),
      viz: { kind: "table", headers: [L("Stored memory", "Memoria salvata", "Gespeicherte Erinnerung"), L("Confidence", "Confidenza", "Konfidenz")], rows: [
        [L("Prefers physics examples", "Preferisce esempi di fisica", "Bevorzugt Physik-Beispiele"), "0.95"],
        [L("Struggles with integrals", "Difficoltà con gli integrali", "Kämpft mit Integralen"), "0.88"],
        [L("Exam on 12 June", "Esame il 12 giugno", "Prüfung am 12. Juni"), "1.00"] ] } },
    { caption: L("Next week Marco asks about integrals. The assistant retrieves the 2 relevant memories (similarity 0.91 and 0.84) into the context; the exam date stays in storage, unused.", "La settimana dopo Marco chiede degli integrali. L'assistente recupera nel contesto le 2 memorie rilevanti (similarità 0,91 e 0,84); la data dell'esame resta nello storage, inutilizzata.", "Nächste Woche fragt Marco nach Integralen. Der Assistent ruft die 2 relevanten Erinnerungen (Ähnlichkeit 0,91 und 0,84) in den Kontext; das Prüfungsdatum bleibt ungenutzt im Speicher."),
      viz: { kind: "bars", bars: [
        { label: L("Struggles with integrals", "Difficoltà integrali", "Kämpft mit Integralen"), value: 0.91, display: "0.91", tone: "good" },
        { label: L("Prefers physics examples", "Esempi di fisica", "Physik-Beispiele"), value: 0.84, display: "0.84", tone: "good" },
        { label: L("Exam 12 June", "Esame 12 giugno", "Prüfung 12. Juni"), value: 0.22, display: "0.22", tone: "muted" } ] } },
    { caption: L("Memories must also update and die: after Marco masters integrals, 'struggles' is replaced, and the June exam memory is deleted in July. Accumulation without forgetting misleads.", "Le memorie devono anche aggiornarsi e morire: quando Marco padroneggia gli integrali, «difficoltà» viene sostituita e la memoria dell'esame di giugno è cancellata a luglio. Accumulare senza dimenticare fuorvia.", "Erinnerungen müssen sich auch aktualisieren und sterben: Meistert Marco Integrale, wird „kämpft“ ersetzt, und die Juni-Prüfungserinnerung wird im Juli gelöscht. Anhäufen ohne Vergessen führt in die Irre."),
      viz: { kind: "timeline", events: [
        { label: L("May: struggles", "Maggio: difficoltà", "Mai: kämpft"), sub: L("integrals", "integrals", "integrals"), tone: "warn" },
        { label: L("June: exam passed", "Giugno: esame superato", "Juni: Prüfung bestanden"), tone: "done" },
        { label: L("July: memory updated", "Luglio: memoria aggiornata", "Juli: Erinnerung aktualisiert"), sub: L("old entries deleted", "vecchie voci cancellate", "alte Einträge gelöscht"), tone: "active" } ] } },
    { caption: L("The model's weights never change. A stored sentence is simply re-inserted into the prompt — so a wrong memory ('Marco hates physics') would mislead confidently until Marco can inspect and delete it.", "I pesi del modello non cambiano mai. Una frase memorizzata viene semplicemente reinserita nel prompt: una memoria sbagliata («Marco odia la fisica») fuorvierebbe con sicurezza, finché Marco non può ispezionarla e cancellarla.", "Die Modellgewichte ändern sich nie. Ein gespeicherter Satz wird einfach wieder in den Prompt eingefügt — eine falsche Erinnerung („Marco hasst Physik“) würde zuversichtlich in die Irre führen, bis Marco sie einsehen und löschen kann."),
      viz: { kind: "flow", items: [
        { icon: "🗄️", label: L("Stored text", "Testo memorizzato", "Gespeicherter Text"), sub: L("maybe wrong!", "forse sbagliato!", "vielleicht falsch!"), tone: "warn" },
        { label: L("Inserted in prompt", "Inserito nel prompt", "In Prompt eingefügt") },
        { label: L("Model believes it", "Il modello ci crede", "Modell glaubt es"), sub: L("weights unchanged", "pesi invariati", "Gewichte unverändert"), tone: "active" } ] },
      note: L("Users must be able to view and delete memories.", "Gli utenti devono poter vedere e cancellare le memorie.", "Nutzerinnen müssen Erinnerungen sehen und löschen können.") },
  ] },

  "rag": { steps: [
    { caption: L("Offline, the company handbook (480 pages) is split into 3,200 chunks, each embedded and indexed. This happens once, before any question is asked.", "Offline, il manuale aziendale (480 pagine) viene diviso in 3.200 chunk, ciascuno incorporato e indicizzato. Questo avviene una volta, prima di qualsiasi domanda.", "Offline wird das Firmenhandbuch (480 Seiten) in 3.200 Chunks geteilt, jeder eingebettet und indexiert. Das geschieht einmal, vor jeder Frage."),
      viz: { kind: "flow", items: [
        { icon: "📖", label: L("Handbook", "Manuale", "Handbuch"), sub: L("480 pages", "480 pagine", "480 Seiten") },
        { icon: "✂️", label: L("Chunk", "Chunk", "Chunks"), sub: L("3,200 chunks", "3,200 chunks", "3,200 chunks") },
        { icon: "🧮", label: L("Embed + index", "Incorpora + indicizza", "Einbetten + indexieren"), tone: "active" } ] } },
    { caption: L("Marco asks: 'How many home-office days per week?' The question is embedded and compared with all 3,200 chunks; cosine similarity ranks the candidates.", "Marco chiede: «Quanti giorni di home office a settimana?» La domanda viene incorporata e confrontata con tutti i 3.200 chunk; la similarità coseno ordina i candidati.", "Marco fragt: „Wie viele Homeoffice-Tage pro Woche?“ Die Frage wird eingebettet und mit allen 3.200 Chunks verglichen; die Kosinusähnlichkeit rankt die Kandidaten."),
      viz: { kind: "bars", bars: [
        { label: L("§4.2 Home office", "§4.2 Home office", "§4.2 Homeoffice"), value: 0.86, display: "cos 0.86", tone: "good" },
        { label: L("§4.3 Remote abroad", "§4.3 Remoto estero", "§4.3 Remote Ausland"), value: 0.81, display: "cos 0.81", tone: "good" },
        { label: L("§7.1 Travel costs", "§7.1 Costi viaggio", "§7.1 Reisekosten"), value: 0.74, display: "cos 0.74", tone: "good" },
        { label: L("§2.0 Dress code", "§2.0 Dress code", "§2.0 Kleiderordnung"), value: 0.41, display: "cos 0.41", tone: "muted" } ] } },
    { caption: L("The top 3 chunks (cosine ≥ 0.74) are pasted into the prompt with the question. The model now answers from this evidence, not from its training memory.", "I 3 chunk migliori (coseno ≥ 0,74) vengono incollati nel prompt con la domanda. Ora il modello risponde da queste evidenze, non dalla memoria di addestramento.", "Die besten 3 Chunks (Kosinus ≥ 0,74) werden mit der Frage in den Prompt eingefügt. Jetzt antwortet das Modell aus dieser Evidenz, nicht aus seinem Trainingsgedächtnis."),
      viz: { kind: "stack", layers: [
        { label: L("Question", "Domanda", "Frage"), sub: L("home-office days?", "giorni home office?", "Homeoffice-Tage?"), tone: "active" },
        { label: L("Chunk §4.2 (0.86)", "Chunk §4.2 (0,86)", "Chunk §4.2 (0,86)"), sub: L("'up to 2 days/week'", "«fino a 2 giorni/settimana»", "„bis zu 2 Tage/Woche“") },
        { label: L("Chunk §4.3 (0.81)", "Chunk §4.3 (0,81)", "Chunk §4.3 (0,81)") },
        { label: L("Chunk §7.1 (0.74)", "Chunk §7.1 (0,74)", "Chunk §7.1 (0,74)") } ] } },
    { caption: L("The answer cites its source: 'Up to 2 days per week [§4.2].' Marco can click and verify in seconds — the whole point of grounding generation in retrieval.", "La risposta cita la fonte: «Fino a 2 giorni a settimana [§4.2]». Marco può cliccare e verificare in pochi secondi: è tutto il senso di ancorare la generazione al recupero.", "Die Antwort zitiert ihre Quelle: „Bis zu 2 Tage pro Woche [§4.2].“ Marco kann klicken und in Sekunden prüfen — genau darum verankert man Generierung im Abruf."),
      viz: { kind: "table", headers: [L("Claim", "Affermazione", "Aussage"), L("Citation", "Citazione", "Zitat")], rows: [
        [L("Up to 2 days/week", "Fino a 2 giorni/settimana", "Bis zu 2 Tage/Woche"), "§4.2 ✓"],
        [L("Manager approval needed", "Serve approvazione manager", "Genehmigung nötig"), "§4.2 ✓"] ], highlightRow: 0 } },
    { caption: L("RAG fails when retrieval fails: if an outdated 2023 chunk (cos 0.88) outranks the current one, the model faithfully summarises wrong evidence. Answer quality is capped by retrieval quality.", "La RAG fallisce quando fallisce il recupero: se un chunk datato 2023 (cos 0,88) supera quello attuale, il modello riassume fedelmente evidenze sbagliate. La qualità della risposta è limitata da quella del recupero.", "RAG scheitert, wenn der Abruf scheitert: Rankt ein veralteter Chunk von 2023 (Kos. 0,88) über dem aktuellen, fasst das Modell getreu falsche Evidenz zusammen. Antwortqualität ist durch Abrufqualität begrenzt."),
      viz: { kind: "compare",
        left: { title: L("Retrieved (2023, stale)", "Recuperato (2023, datato)", "Abgerufen (2023, veraltet)"), tone: "bad", lines: [L('"5 days home office"', '"5 days home office"', '"5 days home office"'), L("cos 0.88", "cos 0.88", "cos 0.88"), L("Outdated policy", "Policy superata", "Veraltete Richtlinie")] },
        right: { title: L("Current (2026)", "Attuale (2026)", "Aktuell (2026)"), tone: "good", lines: [L('"2 days home office"', '"2 days home office"', '"2 days home office"'), L("cos 0.86", "cos 0.86", "cos 0.86"), L("Ranked second ✗", "Secondo in classifica ✗", "Zweiter im Ranking ✗")] } },
      note: L("Fix: metadata filters on date, and re-index when documents change.", "Rimedio: filtri metadati sulla data e re-indicizzazione quando i documenti cambiano.", "Abhilfe: Metadatenfilter aufs Datum und Re-Indexierung, wenn Dokumente sich ändern.") },
  ] },

  "vector-databases": { steps: [
    { caption: L("200,000 support tickets are stored as embedding vectors plus metadata. A new ticket about a 'printer jam' lands near old printer tickets, far from password resets.", "200.000 ticket di supporto sono memorizzati come vettori di embedding più metadati. Un nuovo ticket su un «inceppamento stampante» atterra vicino ai vecchi ticket stampante, lontano dai reset password.", "200.000 Support-Tickets sind als Embedding-Vektoren plus Metadaten gespeichert. Ein neues Ticket über einen „Druckerstau“ landet nahe bei alten Drucker-Tickets, fern von Passwort-Resets."),
      viz: { kind: "scatter", xLabel: L("embedding dim 1", "dim embedding 1", "Embedding-Dim. 1"), yLabel: L("dim 2", "dim 2", "Dim. 2"), points: [
        { x: 0.78, y: 0.72, group: 0, label: "Q", big: true },
        { x: 0.72, y: 0.78, group: 0 }, { x: 0.84, y: 0.66, group: 0 }, { x: 0.70, y: 0.62, group: 0 },
        { x: 0.20, y: 0.25, group: 1 }, { x: 0.28, y: 0.18, group: 1 }, { x: 0.15, y: 0.35, group: 1 },
        { x: 0.45, y: 0.85, group: 2 }, { x: 0.55, y: 0.90, group: 2 } ] },
      stats: [[L("Stored vectors", "Vettori memorizzati", "Gespeicherte Vektoren"), "200,000"], [L("Dimensions each", "Dimensioni ciascuno", "Dimensionen je"), "1,536"]] },
    { caption: L("Exact search compares the query with all 200,000 vectors: perfect recall, 420 ms. An ANN index (HNSW) hops through a neighbour graph instead: 97% recall in 8 ms.", "La ricerca esatta confronta la query con tutti i 200.000 vettori: recall perfetto, 420 ms. Un indice ANN (HNSW) salta invece in un grafo di vicini: recall 97% in 8 ms.", "Exakte Suche vergleicht die Anfrage mit allen 200.000 Vektoren: perfekter Recall, 420 ms. Ein ANN-Index (HNSW) hüpft stattdessen durch einen Nachbarschaftsgraphen: 97 % Recall in 8 ms."),
      viz: { kind: "table", headers: [L("", "", ""), L("Exact", "Esatta", "Exakt"), L("ANN (HNSW)", "ANN (HNSW)", "ANN (HNSW)")], rows: [
        [L("Recall@5", "Recall@5", "Recall@5"), "100%", "97%"],
        [L("Latency", "Latenza", "Latenz"), "420 ms", "8 ms"],
        [L("Comparisons", "Confronti", "Vergleiche"), "200,000", "≈800"] ], highlightRow: 1 } },
    { caption: L("The trade-off is tunable: searching more of the graph (higher ef) buys recall with latency. Most systems pick the knee — here 97% recall at 8 ms — not the maximum.", "Il compromesso è regolabile: cercare più grafo (ef più alto) compra recall con latenza. La maggior parte dei sistemi sceglie il ginocchio — qui recall 97% a 8 ms — non il massimo.", "Der Kompromiss ist einstellbar: Mehr Graph durchsuchen (höheres ef) kauft Recall mit Latenz. Die meisten Systeme wählen das Knie — hier 97 % Recall bei 8 ms — nicht das Maximum."),
      viz: { kind: "curve", xLabel: L("latency (ms)", "latenza (ms)", "Latenz (ms)"), yLabel: L("recall@5", "recall@5", "recall@5"), marker: [0.18, 0.97], series: [
        { label: L("ANN recall", "Recall ANN", "ANN-Recall"), points: [[0.02, 0.82], [0.08, 0.92], [0.18, 0.97], [0.4, 0.99], [0.9, 1]] } ] } },
    { caption: L("Metadata filters run alongside vectors: only tickets from the last 2 years, in German, that Marco may see. The 5 nearest allowed tickets suggest a proven fix.", "I filtri sui metadati girano insieme ai vettori: solo ticket degli ultimi 2 anni, in tedesco, che Marco può vedere. I 5 ticket consentiti più vicini suggeriscono una soluzione collaudata.", "Metadatenfilter laufen neben den Vektoren: nur Tickets der letzten 2 Jahre, auf Deutsch, die Marco sehen darf. Die 5 nächsten erlaubten Tickets schlagen eine bewährte Lösung vor."),
      viz: { kind: "flow", items: [
        { label: L("Query vector", "Vettore query", "Anfragevektor"), sub: L("printer jam", "inceppamento stampante", "Druckerstau") },
        { label: L("ANN search", "ANN search", "ANN search"), sub: L("top 50 candidates", "50 candidati migliori", "Top-50-Kandidaten"), tone: "active" },
        { label: L("Filter metadata", "Filtra metadati", "Metadaten filtern"), sub: L("≤2 yrs · DE · allowed", "≤2 anni · DE · consentito", "≤2 J. · DE · erlaubt") },
        { label: L("Top 5", "Top 5", "Top 5"), sub: L("suggested fix", "soluzione suggerita", "Lösungsvorschlag"), tone: "done" } ] } },
    { caption: L("Nearest means similar to the embedding model, not true or relevant. And switching embedding models invalidates everything: all 200,000 tickets must be re-embedded.", "Più vicino significa simile per il modello di embedding, non vero o rilevante. E cambiare modello di embedding invalida tutto: tutti i 200.000 ticket vanno re-incorporati.", "Nächster heißt ähnlich für das Embedding-Modell, nicht wahr oder relevant. Und ein Wechsel des Embedding-Modells macht alles ungültig: Alle 200.000 Tickets müssen neu eingebettet werden."),
      viz: { kind: "gauge", label: L("Re-embed after model switch", "Re-embedding dopo cambio modello", "Neu einbetten nach Modellwechsel"), value: 1, display: "200,000 / 200,000", tone: "warn" },
      note: L("Query and documents must always use the same embedding model.", "Query e documenti devono sempre usare lo stesso modello di embedding.", "Anfrage und Dokumente müssen immer dasselbe Embedding-Modell nutzen.") },
  ] },

  "semantic-search": { steps: [
    { caption: L("Query: 'how to stop my bike brakes squeaking'. Keyword search finds documents containing 'squeaking'; semantic search embeds the meaning and finds 'Eliminating disc-brake noise' too.", "Query: «come smettere di far fischiare i freni della bici». La ricerca per parole chiave trova documenti con «fischiare»; quella semantica incorpora il significato e trova anche «Eliminare il rumore dei freni a disco».", "Anfrage: „Wie stoppe ich quietschende Fahrradbremsen“. Keyword-Suche findet Dokumente mit „quietschende“; semantische Suche bettet die Bedeutung ein und findet auch „Scheibenbremsgeräusche beseitigen“."),
      viz: { kind: "scatter", xLabel: L("meaning →", "significato →", "Bedeutung →"), yLabel: L("topic →", "tema →", "Thema →"), points: [
        { x: 0.72, y: 0.70, group: 0, label: "Q", big: true },
        { x: 0.78, y: 0.76, group: 0, label: "brake-noise guide" },
        { x: 0.66, y: 0.60, group: 0 }, { x: 0.25, y: 0.30, group: 1 }, { x: 0.35, y: 0.20, group: 1 } ] } },
    { caption: L("Ranked by cosine, the noise guide wins (0.83) despite sharing almost no words with the query. A page literally repeating 'squeaking' about doors scores only 0.38.", "Ordinata per coseno, la guida sul rumore vince (0,83) pur condividendo quasi nessuna parola con la query. Una pagina che ripete letteralmente «fischiare» parlando di porte ottiene solo 0,38.", "Nach Kosinus gerankt gewinnt der Geräusch-Guide (0,83), obwohl er fast keine Wörter mit der Anfrage teilt. Eine Seite, die wörtlich „quietschen“ über Türen wiederholt, erreicht nur 0,38."),
      viz: { kind: "bars", bars: [
        { label: L("Disc-brake noise guide", "Guida rumore freni a disco", "Scheibenbremsgeräusch-Guide"), value: 0.83, display: "0.83", tone: "good" },
        { label: L("Brake pad replacement", "Sostituzione pastiglie", "Bremsbelagwechsel"), value: 0.71, display: "0.71" },
        { label: L("Squeaking doors (literal)", "Porte che fischiano (letterale)", "Quietschende Türen (wörtlich)"), value: 0.38, display: "0.38", tone: "muted" } ] } },
    { caption: L("But search 'error E-4021' and semantics fails: it returns pages about similar errors, not the exact code. Keyword (BM25) matching nails exact identifiers; meaning-based search blurs them.", "Ma cerca «errore E-4021» e la semantica fallisce: restituisce pagine su errori simili, non il codice esatto. La corrispondenza keyword (BM25) centra gli identificatori esatti; la ricerca per significato li sfoca.", "Aber suche „Fehler E-4021“ und Semantik scheitert: Sie liefert Seiten über ähnliche Fehler, nicht den exakten Code. Keyword-Matching (BM25) trifft exakte Kennungen; bedeutungsbasierte Suche verwischt sie."),
      viz: { kind: "compare",
        left: { title: L("Semantic only", "Solo semantica", "Nur semantisch"), tone: "warn", lines: [L('"E-4021" → E-4022, E-4100…', '"E-4021" → E-4022, E-4100…', '"E-4021" → E-4022, E-4100…'), L("Similar, not exact", "Simili, non esatti", "Ähnlich, nicht exakt")] },
        right: { title: L("Keyword (BM25)", "Keyword (BM25)", "Keyword (BM25)"), tone: "good", lines: [L('"E-4021" → exact page ✓', '"E-4021" → exact page ✓', '"E-4021" → exact page ✓'), L("Literal string match", "Corrispondenza letterale", "Wörtliche Übereinstimmung")] } } },
    { caption: L("The robust default is hybrid: fuse vector and BM25 rankings, then re-rank the top 50 with a slower cross-encoder that reads query and document together. Top 5 shown to Marco.", "Il default robusto è ibrido: fondi le classifiche vettoriale e BM25, poi riordina i migliori 50 con un cross-encoder più lento che legge query e documento insieme. A Marco si mostrano i migliori 5.", "Der robuste Standard ist hybrid: Vektor- und BM25-Rankings fusionieren, dann die Top 50 mit einem langsameren Cross-Encoder neu ranken, der Anfrage und Dokument gemeinsam liest. Marco sieht die Top 5."),
      viz: { kind: "sequence", items: [
        { label: L("Vector top 50", "Vettoriale top 50", "Vektor Top 50"), sub: L("by meaning", "per significato", "nach Bedeutung"), tone: "done" },
        { label: L("BM25 top 50", "BM25 top 50", "BM25 top 50"), sub: L("by keywords", "per parole chiave", "nach Keywords"), tone: "done" },
        { label: L("Fuse + re-rank", "Fondi + riordina", "Fusionieren + neu ranken"), sub: L("cross-encoder", "cross-encoder", "cross-encoder"), tone: "active" },
        { label: L("Top 5 shown", "Top 5 mostrati", "Top 5 gezeigt"), tone: "good" } ] } },
    { caption: L("Judge search with real queries, not intuition: on 500 logged queries, hybrid+re-rank puts a useful result first 78% of the time, versus 61% for vectors alone.", "Giudica la ricerca con query reali, non con l'intuizione: su 500 query registrate, ibrida+re-rank mette un risultato utile primo il 78% delle volte, contro il 61% dei soli vettori.", "Beurteile Suche mit echten Anfragen, nicht nach Intuition: Bei 500 protokollierten Anfragen setzt Hybrid+Re-Rank in 78 % der Fälle ein nützliches Ergebnis an erste Stelle, gegenüber 61 % für Vektoren allein."),
      viz: { kind: "bars", bars: [
        { label: L("Vectors only", "Solo vettori", "Nur Vektoren"), value: 0.61, display: "61%" },
        { label: L("BM25 only", "BM25 only", "BM25 only"), value: 0.57, display: "57%" },
        { label: L("Hybrid + re-rank", "Ibrida + re-rank", "Hybrid + Re-Rank"), value: 0.78, display: "78%", tone: "good" } ] },
      stats: [[L("Test queries", "Query di test", "Testanfragen"), "500"], [L("Metric", "Metrica", "Metrik"), "top-1 useful"]] },
  ] },

  "chunking-indexing": { steps: [
    { caption: L("A 300-page machine manual must become searchable pieces. Parsing first preserves structure: headings, tables and warnings are marked before any cutting happens.", "Un manuale macchina di 300 pagine deve diventare pezzi ricercabili. Il parsing preserva prima la struttura: titoli, tabelle e avvertenze sono marcati prima di qualsiasi taglio.", "Ein 300-seitiges Maschinenhandbuch muss zu durchsuchbaren Stücken werden. Parsen bewahrt zuerst die Struktur: Überschriften, Tabellen und Warnungen werden markiert, bevor geschnitten wird."),
      viz: { kind: "flow", items: [
        { icon: "📖", label: L("Manual PDF", "PDF manuale", "Handbuch-PDF"), sub: L("300 pages", "300 pagine", "300 Seiten") },
        { label: L("Parse structure", "Analizza struttura", "Struktur parsen"), sub: L("headings · tables", "titoli · tabelle", "Überschriften · Tabellen"), tone: "active" },
        { label: L("Clean text", "Testo pulito", "Sauberer Text"), sub: L("ready to chunk", "pronto per chunk", "bereit für Chunks") } ] } },
    { caption: L("Chunk size is a trade-off measured on test questions: 100-token chunks answer precisely but lose context; 2,000-token chunks keep context but dilute relevance and waste prompt space.", "La dimensione dei chunk è un compromesso misurato su domande di test: chunk da 100 token rispondono con precisione ma perdono contesto; da 2.000 token mantengono il contesto ma diluiscono la rilevanza e sprecano prompt.", "Chunk-Größe ist ein an Testfragen gemessener Kompromiss: 100-Token-Chunks antworten präzise, verlieren aber Kontext; 2.000-Token-Chunks bewahren Kontext, verwässern aber Relevanz und verschwenden Prompt-Platz."),
      viz: { kind: "bars", bars: [
        { label: L("100 tok", "100 tok", "100 tok"), value: 0.62, display: "62% correct" },
        { label: L("500 tok", "500 tok", "500 tok"), value: 0.84, display: "84% correct", tone: "good" },
        { label: L("2,000 tok", "2,000 tok", "2,000 tok"), value: 0.71, display: "71% correct", tone: "warn" } ] } },
    { caption: L("So: ~500-token chunks split at section boundaries, with 50 tokens of overlap so a sentence cut in half still appears whole in the neighbouring chunk.", "Quindi: chunk di circa 500 token tagliati ai confini di sezione, con 50 token di sovrapposizione, così una frase tagliata a metà appare intera nel chunk vicino.", "Also: Chunks von etwa 500 Token, geschnitten an Abschnittsgrenzen, mit 50 Token Überlappung, sodass ein halb geschnittener Satz im Nachbar-Chunk noch ganz erscheint."),
      viz: { kind: "grid", rows: ["████████████████████", "████████████████████░░░░", "░░░░████████████████████", "████████████████████"],
        legend: [{ swatch: "#2563eb", label: L("chunk body (500 tok)", "corpo chunk (500 tok)", "Chunk-Körper (500 Tok.)") }, { swatch: "#93c5fd", label: L("overlap (50 tok)", "sovrapposizione (50 tok)", "Überlappung (50 Tok.)") }] } },
    { caption: L("Each chunk carries metadata — chapter, machine model, page — prepended to its text. A retrieved chunk saying 'torque limit 40 Nm' now also says for which machine.", "Ogni chunk porta metadati — capitolo, modello macchina, pagina — anteposti al testo. Un chunk recuperato che dice «limite di coppia 40 Nm» ora dice anche per quale macchina.", "Jeder Chunk trägt Metadaten — Kapitel, Maschinenmodell, Seite — seinem Text vorangestellt. Ein abgerufener Chunk mit „Drehmomentgrenze 40 Nm“ sagt jetzt auch, für welche Maschine."),
      viz: { kind: "table", headers: [L("Chunk text", "Testo chunk", "Chunk-Text"), L("Metadata", "Metadati", "Metadaten")], rows: [
        ['"torque limit 40 Nm…"', "Ch.7 · Model X200 · p.143"],
        ['"torque limit 65 Nm…"', "Ch.9 · Model X400 · p.201"] ], highlightRow: 0 } },
    { caption: L("When the manual is revised, only changed sections are re-chunked and re-embedded — 38 of 3,200 chunks. Without a refresh pipeline, RAG keeps answering from the old edition.", "Quando il manuale viene rivisto, solo le sezioni cambiate vengono ri-chunkate e re-incorporate: 38 chunk su 3.200. Senza pipeline di aggiornamento, la RAG continua a rispondere dalla vecchia edizione.", "Wird das Handbuch revidiert, werden nur geänderte Abschnitte neu gechunkt und eingebettet — 38 von 3.200 Chunks. Ohne Aktualisierungs-Pipeline antwortet RAG weiter aus der alten Ausgabe."),
      viz: { kind: "gauge", label: L("Chunks re-indexed", "Chunk re-indicizzati", "Neu indexierte Chunks"), value: 38 / 3200, display: "38 / 3,200", tone: "good" },
      note: L("Bad chunks are the top cause of RAG answering from half a sentence.", "Chunk cattivi sono la prima causa di risposte RAG basate su mezza frase.", "Schlechte Chunks sind die Hauptursache, wenn RAG aus einem halben Satz antwortet.") },
  ] },

  "knowledge-graphs": { steps: [
    { caption: L("Facts become nodes and typed edges: (Marie Curie) —[won]→ (Nobel Prize in Physics, 1903). Unlike a text chunk, the relationship itself is stored and queryable.", "I fatti diventano nodi e archi tipizzati: (Marie Curie) —[ha vinto]→ (Premio Nobel per la Fisica, 1903). A differenza di un chunk di testo, la relazione stessa è memorizzata e interrogabile.", "Fakten werden Knoten und typisierte Kanten: (Marie Curie) —[gewann]→ (Nobelpreis für Physik, 1903). Anders als bei einem Text-Chunk ist die Beziehung selbst gespeichert und abfragbar."),
      viz: { kind: "flow", items: [
        { label: L("Marie Curie", "Marie Curie", "Marie Curie"), sub: L("person", "persona", "Person") },
        { label: L("—[won]→", "—[won]→", "—[won]→"), sub: L("1903", "1903", "1903"), tone: "active" },
        { label: L("Nobel Prize Physics", "Nobel per la Fisica", "Nobelpreis Physik"), sub: L("award", "premio", "Preis") } ] } },
    { caption: L("Extraction must resolve duplicates: 'M. Curie', 'Marie Skłodowska-Curie' and 'Madame Curie' merge into one canonical node, or every query misses a third of the facts.", "L'estrazione deve risolvere i duplicati: «M. Curie», «Marie Skłodowska-Curie» e «Madame Curie» si fondono in un unico nodo canonico, altrimenti ogni query perde un terzo dei fatti.", "Extraktion muss Duplikate auflösen: „M. Curie“, „Marie Skłodowska-Curie“ und „Madame Curie“ verschmelzen zu einem kanonischen Knoten, sonst verfehlt jede Abfrage ein Drittel der Fakten."),
      viz: { kind: "tree", levels: [
        [{ label: L("M. Curie", "M. Curie", "M. Curie") }, { label: L("Marie Skłodowska-Curie", "Marie Skłodowska-Curie", "Marie Skłodowska-Curie") }, { label: L("Madame Curie", "Madame Curie", "Madame Curie") }],
        [{ label: L("1 canonical node", "1 nodo canonico", "1 kanonischer Knoten"), sub: L("Marie Curie", "Marie Curie", "Marie Curie"), tone: "good" }] ] } },
    { caption: L("Now multi-hop: 'Suppliers of our suppliers located in the EU?' Traversal follows supplies-to edges two hops from Us: A and B supply us; C and D supply them; only C is in the EU.", "Ora il multi-hop: «Fornitori dei nostri fornitori situati nell'UE?» La traversata segue gli archi supplies-to per due salti da Noi: A e B ci riforniscono; C e D riforniscono loro; solo C è nell'UE.", "Jetzt Multi-Hop: „Lieferanten unserer Lieferanten in der EU?“ Die Traversierung folgt supplies-to-Kanten zwei Sprünge von Uns: A und B beliefern uns; C und D beliefern sie; nur C ist in der EU."),
      viz: { kind: "tree", levels: [
        [{ label: L("Us", "Noi", "Wir"), tone: "active" }],
        [{ label: L("Supplier A (DE)", "Fornitore A (DE)", "Lieferant A (DE)") }, { label: L("Supplier B (US)", "Fornitore B (US)", "Lieferant B (US)") }],
        [{ label: L("C (PL, EU ✓)", "C (PL, UE ✓)", "C (PL, EU ✓)"), tone: "good" }, { label: L("D (CN ✗)", "D (CN ✗)", "D (CN ✗)"), tone: "muted" }] ] },
      stats: [[L("Hops", "Salti", "Sprünge"), "2"], [L("Answer", "Risposta", "Antwort"), "C"]] },
    { caption: L("Vector search would struggle here: no single chunk says 'C supplies A who supplies us'. Graphs answer relational questions exactly; text chunks answer 'explain…' questions better.", "La ricerca vettoriale qui faticherebbe: nessun chunk dice «C rifornisce A che rifornisce noi». I grafi rispondono con esattezza alle domande relazionali; i chunk di testo meglio alle domande «spiega…».", "Vektorsuche würde hier kämpfen: Kein einzelner Chunk sagt „C beliefert A, der uns beliefert“. Graphen beantworten relationale Fragen exakt; Text-Chunks beantworten „Erkläre …“-Fragen besser."),
      viz: { kind: "compare",
        left: { title: L("Knowledge graph", "Grafo di conoscenza", "Wissensgraph"), tone: "good", lines: [L("Multi-hop traversal ✓", "Traversata multi-hop ✓", "Multi-Hop-Traversierung ✓"), L("Exact filters (EU)", "Filtri esatti (UE)", "Exakte Filter (EU)"), L("Weak on free text", "Debole sul testo libero", "Schwach bei Freitext")] },
        right: { title: L("Vector RAG", "RAG vettoriale", "Vektor-RAG"), lines: [L("Explains from text ✓", "Spiega dal testo ✓", "Erklärt aus Text ✓"), L("Misses chained facts", "Perde fatti concatenati", "Verfehlt verkettete Fakten"), L("No exact joins", "Niente join esatti", "Keine exakten Joins")] } } },
    { caption: L("Graphs rot too: an automatically extracted edge 'C located in EU' may be wrong or stale after C moves production. Structured-looking wrong answers are still wrong — audit edges like data.", "Anche i grafi marciscono: un arco estratto automaticamente «C situato nell'UE» può essere sbagliato o datato dopo che C sposta la produzione. Risposte sbagliate dall'aspetto strutturato restano sbagliate: verifica gli archi come dati.", "Auch Graphen verrotten: Eine automatisch extrahierte Kante „C in der EU“ kann falsch oder veraltet sein, nachdem C die Produktion verlagert. Strukturiert aussehende Falschantworten bleiben falsch — Kanten wie Daten prüfen."),
      viz: { kind: "table", headers: [L("Edge", "Arco", "Kante"), L("Source", "Fonte", "Quelle"), L("Checked", "Verificato", "Geprüft")], rows: [
        ["C —[located_in]→ PL", L("registry", "registro", "Register"), "2026-11 ✓"],
        ["D —[supplies]→ B", L("extracted", "estratto", "extrahiert"), L("never ⚠", "mai ⚠", "nie ⚠")] ], highlightRow: 1 },
      note: L("GraphRAG combines both: graph for facts, chunks for wording.", "GraphRAG combina entrambi: grafo per i fatti, chunk per la formulazione.", "GraphRAG kombiniert beides: Graph für Fakten, Chunks für die Formulierung.") },
  ] },

  "evaluation-metrics": { steps: [
    { caption: L("A spam filter is tested on 1,000 held-out emails: 90 truly spam, 910 not. The confusion matrix counts every outcome — all metrics below are computed from these four numbers.", "Un filtro antispam è testato su 1.000 email held-out: 90 davvero spam, 910 no. La matrice di confusione conta ogni esito: tutte le metriche sotto sono calcolate da questi quattro numeri.", "Ein Spamfilter wird an 1.000 zurückgehaltenen E-Mails getestet: 90 wirklich Spam, 910 nicht. Die Konfusionsmatrix zählt jedes Ergebnis — alle Metriken unten sind aus diesen vier Zahlen berechnet."),
      viz: { kind: "matrix", rowLabels: [L("Pred. spam", "Pred. spam", "Vorh. Spam"), L("Pred. ok", "Pred. ok", "Vorh. ok")],
        colLabels: [L("Really spam", "Davvero spam", "Wirklich Spam"), L("Really ok", "Davvero ok", "Wirklich ok")],
        cells: [["TP 80", "FP 20"], ["FN 10", "TN 890"]], highlight: [[0, 0], [1, 1]], heat: true },
      stats: [[L("Test emails", "Email di test", "Test-E-Mails"), "1,000"], [L("Spam share", "Quota spam", "Spam-Anteil"), "9%"]] },
    { caption: L("Precision asks: of 100 emails flagged spam, how many truly were? 80/100 = 80%. Recall asks: of 90 real spam, how many were caught? 80/90 ≈ 88.9%.", "La precisione chiede: delle 100 email segnalate spam, quante lo erano davvero? 80/100 = 80%. Il recall chiede: dei 90 spam veri, quanti intercettati? 80/90 ≈ 88,9%.", "Precision fragt: Von 100 als Spam markierten E-Mails, wie viele waren es wirklich? 80/100 = 80 %. Recall fragt: Von 90 echten Spam, wie viele wurden gefangen? 80/90 ≈ 88,9 %."),
      viz: { kind: "formula", lines: ["precision = TP/(TP+FP) = 80/100 = 80.0%", "recall    = TP/(TP+FN) = 80/90  ≈ 88.9%", "F1 = 2·P·R/(P+R) ≈ 84.2%", "accuracy  = (80+890)/1000 = 97.0%"] } },
    { caption: L("Accuracy 97% sounds superb — but a lazy filter that flags nothing scores 910/1,000 = 91% while catching zero spam. Always compare against the trivial baseline.", "Un'accuratezza del 97% sembra superba, ma un filtro pigro che non segnala nulla ottiene 910/1.000 = 91% intercettando zero spam. Confronta sempre con la baseline banale.", "97 % Accuracy klingt superb — aber ein fauler Filter, der nichts markiert, erreicht 910/1.000 = 91 % und fängt null Spam. Immer gegen die triviale Baseline vergleichen."),
      viz: { kind: "bars", bars: [
        { label: L("Always 'not spam'", "Sempre «non spam»", "Immer „kein Spam“"), value: 0.91, display: "91%", tone: "bad" },
        { label: L("Our filter", "Il nostro filtro", "Unser Filter"), value: 0.97, display: "97%", tone: "good" } ] },
      note: L("The real gain over doing nothing is 6 points, not 97.", "Il guadagno reale sul non fare nulla è 6 punti, non 97.", "Der echte Gewinn gegenüber Nichtstun ist 6 Punkte, nicht 97.") },
    { caption: L("Lowering the spam threshold trades precision for recall: catch 88 of 90 spam (recall 97.8%) but flag 60 good emails (precision 59.5%). Which error costs more decides the threshold.", "Abbassare la soglia spam scambia precisione con recall: intercetti 88 spam su 90 (recall 97,8%) ma segnali 60 email buone (precisione 59,5%). Quale errore costa di più decide la soglia.", "Die Spam-Schwelle zu senken tauscht Precision gegen Recall: 88 von 90 Spam gefangen (Recall 97,8 %), aber 60 gute E-Mails markiert (Precision 59,5 %). Welcher Fehler mehr kostet, entscheidet die Schwelle."),
      viz: { kind: "curve", xLabel: L("recall", "recall", "recall"), yLabel: L("precision", "precision", "precision"), marker: [0.889, 0.80], series: [
        { label: L("threshold sweep", "variazione soglia", "Schwellen-Sweep"), points: [[0.55, 0.96], [0.75, 0.89], [0.889, 0.80], [0.978, 0.595], [1, 0.30]] } ] } },
    { caption: L("Finally, inspect failures, not just numbers: the 20 false positives include Marco's flight confirmation. One aggregate score hides exactly the errors users remember.", "Infine ispeziona i fallimenti, non solo i numeri: i 20 falsi positivi includono la conferma di volo di Marco. Un punteggio aggregato nasconde proprio gli errori che gli utenti ricordano.", "Zuletzt Fehler inspizieren, nicht nur Zahlen: Die 20 falsch Positiven enthalten Marcos Flugbestätigung. Ein aggregierter Wert verbirgt genau die Fehler, an die sich Nutzerinnen erinnern."),
      viz: { kind: "table", headers: [L("False positive", "Falso positivo", "Falsch positiv"), L("Cost", "Costo", "Kosten")], rows: [
        [L("Flight confirmation", "Conferma di volo", "Flugbestätigung"), L("high ✗", "alto ✗", "hoch ✗")],
        [L("Newsletter", "Newsletter", "Newsletter"), L("low", "basso", "niedrig")] ], highlightRow: 0 },
      note: L("Goodhart: optimise one metric and the system learns to game it.", "Goodhart: ottimizza una metrica e il sistema impara a giocarla.", "Goodhart: Optimiere eine Metrik, und das System lernt, sie zu spielen.") },
  ] },

  "benchmarks": { steps: [
    { caption: L("A benchmark is a fixed test suite: same tasks, same prompts, same scoring for every model. On this coding benchmark, models must fix real GitHub issues so failing tests pass.", "Un benchmark è una suite di test fissa: stessi compiti, stessi prompt, stesso punteggio per ogni modello. In questo benchmark di programmazione, i modelli devono correggere issue GitHub reali facendo passare i test falliti.", "Ein Benchmark ist eine feste Testsuite: gleiche Aufgaben, gleiche Prompts, gleiche Bewertung für jedes Modell. In diesem Coding-Benchmark müssen Modelle echte GitHub-Issues reparieren, sodass fehlschlagende Tests bestehen."),
      viz: { kind: "bars", bars: [
        { label: L("Model A", "Modello A", "Modell A"), value: 0.62, display: "62%" },
        { label: L("Model B", "Modello B", "Modell B"), value: 0.55, display: "55%" },
        { label: L("Model C", "Modello C", "Modell C"), value: 0.41, display: "41%" } ] },
      stats: [[L("Tasks", "Compiti", "Aufgaben"), "500 issues"], [L("Scoring", "Punteggio", "Bewertung"), "tests pass?"]] },
    { caption: L("Fairness needs identical conditions: if A got 10 attempts per issue and B only 1, the ranking measures budget, not ability. Methodology is part of the score.", "L'equità richiede condizioni identiche: se A ha avuto 10 tentativi per issue e B solo 1, la classifica misura il budget, non la capacità. La metodologia fa parte del punteggio.", "Fairness braucht identische Bedingungen: Hatte A 10 Versuche pro Issue und B nur 1, misst die Rangliste Budget, nicht Fähigkeit. Die Methodik ist Teil des Werts."),
      viz: { kind: "table", headers: [L("Condition", "Condizione", "Bedingung"), L("Must match", "Deve coincidere", "Muss gleich sein")], rows: [
        [L("Attempts per task", "Tentativi per compito", "Versuche pro Aufgabe"), "1"],
        [L("Tools allowed", "Strumenti consentiti", "Erlaubte Tools"), L("same set", "stesso insieme", "gleiche Menge")],
        [L("Time limit", "Limite di tempo", "Zeitlimit"), "30 min"] ] } },
    { caption: L("Contamination: if the 500 test issues leaked into Model A's training data, it may recall the fixes instead of reasoning. Its 62% then measures memory, not generalisation.", "Contaminazione: se le 500 issue di test sono trapelate nei dati di addestramento del Modello A, potrebbe ricordare le correzioni invece di ragionare. Il suo 62% misura allora memoria, non generalizzazione.", "Kontamination: Sind die 500 Test-Issues in die Trainingsdaten von Modell A geleckt, erinnert es sich vielleicht an die Fixes statt zu schlussfolgern. Seine 62 % messen dann Gedächtnis, nicht Generalisierung."),
      viz: { kind: "compare",
        left: { title: L("Clean test", "Test pulito", "Sauberer Test"), tone: "good", lines: [L("Unseen issues", "Issue mai viste", "Ungesehene Issues"), L("Score = ability", "Punteggio = capacità", "Wert = Fähigkeit")] },
        right: { title: L("Contaminated", "Contaminato", "Kontaminiert"), tone: "bad", lines: [L("Issues in training data", "Issue nei dati di addestramento", "Issues in Trainingsdaten"), L("Score = memory + ability", "Punteggio = memoria + capacità", "Wert = Gedächtnis + Fähigkeit")] } } },
    { caption: L("Benchmarks also saturate: as top scores approach 95–100%, the test stops distinguishing models. MMLU-style knowledge tests now separate leaders by noise, not skill.", "I benchmark si saturano anche: quando i punteggi migliori si avvicinano al 95–100%, il test smette di distinguere i modelli. I test di conoscenza stile MMLU ora separano i leader per rumore, non per abilità.", "Benchmarks sättigen auch: Nähern sich Spitzenwerte 95–100 %, unterscheidet der Test Modelle nicht mehr. Wissens-Tests im MMLU-Stil trennen Spitzenreiter jetzt durch Rauschen, nicht Können."),
      viz: { kind: "curve", xLabel: L("year", "anno", "Jahr"), yLabel: L("top score", "punteggio migliore", "Spitzenwert"), series: [
        { label: L("best model", "modello migliore", "bestes Modell"), points: [[0.05, 0.43], [0.3, 0.70], [0.55, 0.86], [0.8, 0.93], [0.97, 0.96]] },
        { label: L("ceiling 100%", "tetto 100%", "Decke 100 %"), points: [[0.05, 1], [0.97, 1]], dashed: true, tone: "muted" } ] } },
    { caption: L("Defences: hold out private test sets, refresh tasks regularly, and run your own evaluation on your real workload. A public leaderboard never knows Marco's actual task.", "Difese: riservare set di test privati, aggiornare regolarmente i compiti ed eseguire la propria valutazione sul carico reale. Una classifica pubblica non conosce mai il compito vero di Marco.", "Abwehr: private Testsets zurückhalten, Aufgaben regelmäßig erneuern und die eigene Evaluation auf der echten Arbeitslast laufen lassen. Eine öffentliche Rangliste kennt Marcos tatsächliche Aufgabe nie."),
      viz: { kind: "sequence", items: [
        { label: L("Private holdout", "Holdout privato", "Privater Holdout"), sub: L("never published", "mai pubblicato", "nie veröffentlicht"), tone: "done" },
        { label: L("Refresh tasks", "Aggiorna compiti", "Aufgaben erneuern"), sub: L("new issues yearly", "nuove issue ogni anno", "neue Issues jährlich"), tone: "done" },
        { label: L("Your own eval", "La tua valutazione", "Eigene Evaluation"), sub: L("real workload", "carico reale", "echte Arbeitslast"), tone: "active" } ] } },
  ] },

  "human-evaluation": { steps: [
    { caption: L("Two answers to the same question, shown blind as A and B. Raters pick the better one without knowing which model wrote which — pairwise choice is easier than absolute scores.", "Due risposte alla stessa domanda, mostrate in cieco come A e B. I valutatori scelgono la migliore senza sapere quale modello ha scritto quale: la scelta a coppie è più facile dei punteggi assoluti.", "Zwei Antworten auf dieselbe Frage, blind als A und B gezeigt. Bewertende wählen die bessere, ohne zu wissen, welches Modell welche schrieb — paarweise Wahl ist leichter als absolute Werte."),
      viz: { kind: "compare",
        left: { title: L("Answer A (blind)", "Risposta A (cieca)", "Antwort A (blind)"), lines: [L("Admits uncertainty", "Ammette incertezza", "Gibt Unsicherheit zu"), L("Cites 2 sources", "Cita 2 fonti", "Zitiert 2 Quellen")] },
        right: { title: L("Answer B (blind)", "Risposta B (cieca)", "Antwort B (blind)"), lines: [L("Fluent, confident", "Fluente, sicura", "Flüssig, selbstsicher"), L("Invented reference ✗", "Riferimento inventato ✗", "Erfundene Referenz ✗")] } } },
    { caption: L("Over 1,000 blind comparisons, A wins 58%, B 34%, ties 8%. No overlap metric (BLEU/ROUGE) would catch B's invented reference; humans catch it immediately.", "Su 1.000 confronti in cieco, A vince il 58%, B il 34%, pareggi 8%. Nessuna metrica di sovrapposizione (BLEU/ROUGE) coglierebbe il riferimento inventato di B; gli umani lo colgono subito.", "Bei 1.000 blinden Vergleichen gewinnt A 58 %, B 34 %, Unentschieden 8 %. Keine Überlappungsmetrik (BLEU/ROUGE) würde Bs erfundene Referenz fangen; Menschen fangen sie sofort."),
      viz: { kind: "bars", bars: [
        { label: L("A wins", "A vince", "A gewinnt"), value: 0.58, display: "58%", tone: "good" },
        { label: L("B wins", "B vince", "B gewinnt"), value: 0.34, display: "34%" },
        { label: L("Tie", "Pareggio", "Unentschieden"), value: 0.08, display: "8%", tone: "muted" } ] } },
    { caption: L("Quality depends on the rubric: 'better' is defined in advance — correct first, then helpful, then concise — with examples. Vague rubrics produce random preferences.", "La qualità dipende dalla rubrica: «migliore» è definito in anticipo — prima corretto, poi utile, poi conciso — con esempi. Rubriche vaghe producono preferenze casuali.", "Qualität hängt von der Rubrik ab: „Besser“ ist vorab definiert — erst korrekt, dann hilfreich, dann knapp — mit Beispielen. Vage Rubriken erzeugen zufällige Präferenzen."),
      viz: { kind: "table", headers: [L("Priority", "Priorità", "Priorität"), L("Criterion", "Criterio", "Kriterium")], rows: [
        ["1", L("Factually correct", "Fattualmente corretto", "Faktisch korrekt")],
        ["2", L("Actually helpful", "Davvero utile", "Wirklich hilfreich")],
        ["3", L("Concise, good tone", "Conciso, buon tono", "Knapp, guter Ton")] ], highlightRow: 0 } },
    { caption: L("Check that raters agree: if two raters on the same 200 pairs agree only 55% of the time (κ ≈ 0.1), the task or rubric is broken — averages would hide the chaos.", "Controlla che i valutatori concordino: se due valutatori sulle stesse 200 coppie concordano solo il 55% delle volte (κ ≈ 0,1), il compito o la rubrica sono rotti: le medie nasconderebbero il caos.", "Prüfe, ob Bewertende übereinstimmen: Stimmen zwei Bewertende bei denselben 200 Paaren nur 55 % der Zeit überein (κ ≈ 0,1), sind Aufgabe oder Rubrik kaputt — Mittelwerte würden das Chaos verbergen."),
      viz: { kind: "gauge", label: L("Inter-rater agreement κ", "Accordo tra valutatori κ", "Übereinstimmung κ"), value: 0.1, display: "κ = 0.10", threshold: 0.6, tone: "bad" },
      stats: [[L("Healthy κ", "κ sano", "Gesundes κ"), "≥ 0.6"], [L("Pairs double-rated", "Coppie doppia valutazione", "Doppelt bewertete Paare"), "200"]] },
    { caption: L("Preference is not truth: raters favour longer, confident, agreeable answers. Train naively on preferences (RLHF) and you may teach sycophancy and verbosity instead of correctness.", "La preferenza non è verità: i valutatori favoriscono risposte più lunghe, sicure e accondiscendenti. Addestra ingenuamente sulle preferenze (RLHF) e potresti insegnare adulazione e verbosità invece di correttezza.", "Präferenz ist nicht Wahrheit: Bewertende bevorzugen längere, selbstsichere, gefällige Antworten. Trainiere naiv auf Präferenzen (RLHF), und du lehrst vielleicht Schmeichelei und Wortreichtum statt Korrektheit."),
      viz: { kind: "sequence", items: [
        { label: L("Rater bias", "Bias valutatori", "Bewertungsbias"), sub: L("long + confident wins", "lungo + sicuro vince", "lang + selbstsicher gewinnt"), tone: "warn" },
        { label: L("Preference data", "Dati di preferenza", "Präferenzdaten"), sub: L("RLHF", "RLHF", "RLHF"), tone: "warn" },
        { label: L("Model learns bias", "Il modello impara il bias", "Modell lernt Bias"), sub: L("unless designed against", "se non progettato contro", "wenn nicht dagegen entworfen"), tone: "active" } ] } },
  ] },

  "data-quality-labeling": { steps: [
    { caption: L("Audit before training: in 100,000 examples, 12% are near-duplicates, 8% carry wrong labels, and 3% of the test set also appears in training (leakage). Quantity hides all three.", "Verifica prima dell'addestramento: in 100.000 esempi, il 12% sono quasi-duplicati, l'8% ha etichette sbagliate e il 3% del test set compare anche nell'addestramento (leakage). La quantità nasconde tutti e tre.", "Prüfe vor dem Training: In 100.000 Beispielen sind 12 % Fast-Duplikate, 8 % tragen falsche Labels, und 3 % des Testsets tauchen auch im Training auf (Leakage). Menge verbirgt alle drei."),
      viz: { kind: "bars", bars: [
        { label: L("Near-duplicates", "Quasi-duplicati", "Fast-Duplikate"), value: 0.12, display: "12%", tone: "warn" },
        { label: L("Wrong labels", "Etichette sbagliate", "Falsche Labels"), value: 0.08, display: "8%", tone: "bad" },
        { label: L("Test leakage", "Leakage test", "Test-Leakage"), value: 0.03, display: "3%", tone: "bad" } ] },
      stats: [[L("Dataset", "Dataset", "Datensatz"), "100,000"]] },
    { caption: L("Each defect does different damage: duplicates overweight some patterns, 8% label noise teaches wrong answers confidently, and 3% leakage inflates the test score without real skill.", "Ogni difetto fa un danno diverso: i duplicati sovrappesano alcuni pattern, l'8% di rumore nelle etichette insegna risposte sbagliate con sicurezza e il 3% di leakage gonfia il punteggio di test senza vera abilità.", "Jeder Defekt schadet anders: Duplikate übergewichten manche Muster, 8 % Labelrauschen lehrt falsche Antworten zuversichtlich, und 3 % Leakage bläht den Testwert ohne echtes Können auf."),
      viz: { kind: "table", headers: [L("Defect", "Difetto", "Defekt"), L("Effect", "Effetto", "Wirkung")], rows: [
        [L("Duplicates 12%", "Duplicati 12%", "Duplikate 12 %"), L("skewed patterns", "pattern distorti", "verzerrte Muster")],
        [L("Label noise 8%", "Rumore etichette 8%", "Labelrauschen 8 %"), L("confident errors", "errori sicuri", "selbstsichere Fehler")],
        [L("Leakage 3%", "Leakage 3%", "Leakage 3 %"), L("inflated score", "punteggio gonfiato", "aufgeblähter Wert")] ], highlightRow: 2 } },
    { caption: L("Good labelling starts with guidelines and edge cases, then double annotation: two labellers per item, agreement measured (κ = 0.78 here), disagreements adjudicated by an expert.", "Una buona etichettatura inizia con linee guida e casi limite, poi doppia annotazione: due etichettatori per elemento, accordo misurato (qui κ = 0,78), disaccordi dirimati da un esperto.", "Gutes Labeling beginnt mit Richtlinien und Grenzfällen, dann Doppelannotation: zwei Labeler pro Element, Übereinstimmung gemessen (hier κ = 0,78), Uneinigkeiten von einer Expertin geschlichtet."),
      viz: { kind: "sequence", items: [
        { label: L("Guidelines", "Linee guida", "Richtlinien"), sub: L("edge cases + examples", "casi limite + esempi", "Grenzfälle + Beispiele"), tone: "done" },
        { label: L("2 annotators", "2 annotatori", "2 Annotierende"), sub: L("κ = 0.78", "κ = 0.78", "κ = 0.78"), tone: "done" },
        { label: L("Adjudicate", "Dirimi", "Schlichten"), sub: L("expert decides", "decide l'esperto", "Expertin entscheidet"), tone: "active" } ] } },
    { caption: L("Coverage matters as much as correctness: a medical model trained on one hospital's scanners drops from 94% to 81% accuracy elsewhere. The data never represented other settings.", "La copertura conta quanto la correttezza: un modello medico addestrato sugli scanner di un ospedale scende dal 94% all'81% di accuratezza altrove. I dati non hanno mai rappresentato altri contesti.", "Abdeckung zählt so viel wie Korrektheit: Ein medizinisches Modell, trainiert auf den Scannern eines Krankenhauses, fällt anderswo von 94 % auf 81 % Accuracy. Die Daten repräsentierten andere Umgebungen nie."),
      viz: { kind: "bars", bars: [
        { label: L("Home hospital", "Ospedale di casa", "Heimatkrankenhaus"), value: 0.94, display: "94%", tone: "good" },
        { label: L("Other hospitals", "Altri ospedali", "Andere Krankenhäuser"), value: 0.81, display: "81%", tone: "warn" } ] } },
    { caption: L("So 'more data' is no fix: scaling the noisy 100k to 1M mostly teaches the 8% errors more confidently. A curated 40k set with 1% noise beats it in this comparison.", "Quindi «più dati» non è un rimedio: scalare i 100k rumorosi a 1M insegna soprattutto gli errori dell'8% con più sicurezza. Un set curato di 40k con rumore 1% lo batte in questo confronto.", "„Mehr Daten“ ist also kein Heilmittel: Die verrauschten 100k auf 1M zu skalieren lehrt vor allem die 8 % Fehler selbstsicherer. Ein kuratierter 40k-Satz mit 1 % Rauschen schlägt ihn in diesem Vergleich."),
      viz: { kind: "compare",
        left: { title: L("1M noisy (8% errors)", "1M rumorosi (8% errori)", "1M verrauscht (8 % Fehler)"), tone: "warn", lines: [L("Test accuracy 86%", "Accuratezza test 86%", "Test-Accuracy 86 %"), L("Errors learned firmly", "Errori imparati saldamente", "Fehler fest gelernt")] },
        right: { title: L("40k curated (1% errors)", "40k curati (1% errori)", "40k kuratiert (1 % Fehler)"), tone: "good", lines: [L("Test accuracy 91%", "Accuratezza test 91%", "Test-Accuracy 91 %"), L("Guidelines + audits", "Linee guida + verifiche", "Richtlinien + Prüfungen")] } },
      note: L("Garbage in, garbage out — at any scale.", "Garbage in, garbage out — a qualsiasi scala.", "Garbage in, garbage out — in jedem Maßstab.") },
  ] },
};
