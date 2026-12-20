import type { Lang, Quiz } from "../types";
const q = (question: string, options: [string, string, string], correct: number, explain: string): Quiz => ({ q: question, options, correct, explain });
export const QUIZ_CH07: Record<string, Record<Lang, Quiz[]>> = {
  "ai-agents": {
    en: [
      q("A coding agent edits a file, runs the tests, reads the new failure, and edits again. When should it stop?", ["After exactly one edit, whatever the result", "When the tests pass, it is stuck, or a limit is reached", "Only when the model is retrained on the test suite"], 1, "An agent needs a stopping condition: goal met, stuck, or a budget/permission limit hit."),
      q("One assistant only proposes actions for approval, another executes them unsupervised. What does this contrast illustrate?", ["That the second must use a different kind of model", "That agents never need memory of past steps", "That autonomy is a spectrum, not an on/off property"], 2, "Autonomy ranges from suggesting actions to executing them without supervision."),
    ],
    it: [
      q("Un agente di programmazione modifica un file, esegue i test, legge il nuovo fallimento e modifica di nuovo. Quando deve fermarsi?", ["Dopo esattamente una modifica, qualunque sia il risultato", "Quando i test passano, è bloccato o raggiunge un limite", "Solo quando il modello viene riaddestrato sulla suite di test"], 1, "Un agente ha bisogno di una condizione di arresto: obiettivo raggiunto, blocco o limite di budget/permessi."),
      q("Un assistente propone solo azioni da approvare, un altro le esegue senza supervisione. Che cosa illustra questo contrasto?", ["Che il secondo deve usare un tipo diverso di modello", "Che gli agenti non hanno mai bisogno di memoria dei passi passati", "Che l’autonomia è uno spettro, non una proprietà on/off"], 2, "L’autonomia va dal suggerire azioni all’eseguirle senza supervisione."),
    ],
    de: [
      q("Ein Coding-Agent ändert eine Datei, führt die Tests aus, liest den neuen Fehler und ändert erneut. Wann sollte er anhalten?", ["Nach genau einer Änderung, unabhängig vom Ergebnis", "Wenn die Tests bestehen, er feststeckt oder ein Limit erreicht ist", "Erst wenn das Modell auf der Testsuite neu trainiert wird"], 1, "Ein Agent braucht eine Abbruchbedingung: Ziel erreicht, festgesteckt oder Budget-/Berechtigungslimit getroffen."),
      q("Ein Assistent schlägt nur Aktionen zur Freigabe vor, ein anderer führt sie unbeaufsichtigt aus. Was zeigt dieser Gegensatz?", ["Dass der zweite eine andere Art von Modell nutzen muss", "Dass Agenten nie ein Gedächtnis vergangener Schritte brauchen", "Dass Autonomie ein Spektrum ist, keine An/Aus-Eigenschaft"], 2, "Autonomie reicht vom Vorschlagen von Aktionen bis zu ihrer unbeaufsichtigten Ausführung."),
    ],
  },
  "agentic-loop": {
    en: [
      q("Which set of events can legitimately end the agentic loop?", ["The model judges the task complete, asks the user, or exhausts its budget", "The context window is emptied after every tool call", "The first tool call returns any result at all"], 0, "The loop ends on completion, a question to the user, or exhaustion of step/time/cost budget."),
      q("An agent retries the same failing search 50 times, spending budget and drifting from the goal. What design element is missing?", ["A larger tokenizer vocabulary", "Progress checks and stopping rules", "Retraining after each observation"], 1, "Without progress checks, more iterations can mean repeated failure, wasted budget, and goal drift."),
    ],
    it: [
      q("Quale insieme di eventi può legittimamente terminare il loop agentico?", ["Il modello giudica il compito completato, chiede all’utente o esaurisce il budget", "La finestra di contesto viene svuotata dopo ogni chiamata a uno strumento", "La prima chiamata a uno strumento restituisce un qualsiasi risultato"], 0, "Il loop termina al completamento, con una domanda all’utente o all’esaurimento del budget di passi/tempo/costo."),
      q("Un agente riprova la stessa ricerca fallimentare 50 volte, spendendo budget e allontanandosi dall’obiettivo. Quale elemento di progetto manca?", ["Un vocabolario del tokenizer più grande", "Controlli di progresso e regole di arresto", "Il riaddestramento dopo ogni osservazione"], 1, "Senza controlli di progresso, più iterazioni possono significare fallimento ripetuto, budget sprecato e deriva dall’obiettivo."),
    ],
    de: [
      q("Welche Ereignisse können die Agentenschleife legitimerweise beenden?", ["Das Modell hält die Aufgabe für erledigt, fragt die Nutzerin oder erschöpft sein Budget", "Das Kontextfenster wird nach jedem Tool-Aufruf geleert", "Der erste Tool-Aufruf liefert irgendein Ergebnis"], 0, "Die Schleife endet bei Fertigstellung, einer Rückfrage oder Erschöpfung des Schritt-/Zeit-/Kostenbudgets."),
      q("Ein Agent wiederholt dieselbe scheiternde Suche 50-mal, verbraucht Budget und driftet vom Ziel ab. Welches Designelement fehlt?", ["Ein größeres Tokenizer-Vokabular", "Fortschrittskontrollen und Abbruchregeln", "Neutraining nach jeder Beobachtung"], 1, "Ohne Fortschrittskontrolle können mehr Iterationen wiederholtes Scheitern, verschwendetes Budget und Zieldrift bedeuten."),
    ],
  },
  "reasoning-planning-react": {
    en: [
      q("Asked for the cheapest train arriving before a meeting, why does the agent query timetables before comparing prices?", ["Prices determine which trains exist", "It must book first and check the deadline afterwards", "The deadline filters which trains are candidates for price comparison"], 2, "Decomposition with dependencies: first find trains meeting the deadline, then compare their prices."),
      q("An agent’s reasoning trace eloquently justifies a tool call that was actually wrong. What does the lesson warn?", ["Reasoning text is generated text, not a faithful transcript of internal computation", "Reasoning traces are always encrypted internal states", "A fluent trace proves the action was correct"], 0, "Traces usually help organise behaviour but can rationalise a wrong action after the fact."),
    ],
    it: [
      q("Alla richiesta del treno più economico che arrivi prima di una riunione, perché l’agente interroga gli orari prima di confrontare i prezzi?", ["I prezzi determinano quali treni esistono", "Deve prenotare prima e controllare la scadenza dopo", "La scadenza filtra quali treni sono candidati al confronto dei prezzi"], 2, "Scomposizione con dipendenze: prima trovare i treni che rispettano la scadenza, poi confrontarne i prezzi."),
      q("La traccia di ragionamento di un agente giustifica con eloquenza una chiamata a uno strumento in realtà sbagliata. Di cosa avverte la lezione?", ["Il testo di ragionamento è testo generato, non una trascrizione fedele del calcolo interno", "Le tracce di ragionamento sono sempre stati interni cifrati", "Una traccia fluente prova che l’azione era corretta"], 0, "Le tracce di solito aiutano a organizzare il comportamento ma possono razionalizzare a posteriori un’azione sbagliata."),
    ],
    de: [
      q("Nach dem günstigsten Zug vor einem Termin gefragt: Warum fragt der Agent Fahrpläne ab, bevor er Preise vergleicht?", ["Preise bestimmen, welche Züge existieren", "Er muss zuerst buchen und danach die Frist prüfen", "Die Frist filtert, welche Züge für den Preisvergleich infrage kommen"], 2, "Zerlegung mit Abhängigkeiten: erst Züge finden, die die Frist einhalten, dann ihre Preise vergleichen."),
      q("Die Begründungsspur eines Agenten rechtfertigt eloquent einen tatsächlich falschen Tool-Aufruf. Wovor warnt die Lektion?", ["Begründungstext ist generierter Text, kein getreues Protokoll der internen Berechnung", "Begründungsspuren sind immer verschlüsselte interne Zustände", "Eine flüssige Spur beweist, dass die Aktion korrekt war"], 0, "Spuren organisieren das Verhalten meist gut, können aber eine falsche Aktion nachträglich rationalisieren."),
    ],
  },
  "tool-use": {
    en: [
      q("Two tools have vague, overlapping descriptions and the model keeps picking the wrong one. What is the lesson’s diagnosis?", ["Tool descriptions are prompts: vague descriptions cause wrong selections", "The model needs its weights replaced by the tools", "Tools should never be described to the model"], 0, "The model selects based on names and descriptions, so unclear descriptions mislead selection."),
      q("Why call a currency API instead of answering the exchange rate from memory?", ["APIs retrain the model with today’s rate", "The rate is fresh, verifiable data the parameters may not contain", "The model is forbidden from doing arithmetic"], 1, "Tools ground answers in current data and compensate for stale knowledge."),
    ],
    it: [
      q("Due strumenti hanno descrizioni vaghe e sovrapposte e il modello continua a scegliere quello sbagliato. Qual è la diagnosi della lezione?", ["Le descrizioni degli strumenti sono prompt: descrizioni vaghe causano selezioni sbagliate", "Al modello vanno sostituiti i pesi con gli strumenti", "Gli strumenti non vanno mai descritti al modello"], 0, "Il modello seleziona in base a nomi e descrizioni, quindi descrizioni poco chiare fuorviano la selezione."),
      q("Perché chiamare un’API valutaria invece di rispondere sul tasso di cambio a memoria?", ["Le API riaddestrano il modello con il tasso di oggi", "Il tasso è un dato fresco e verificabile che i parametri possono non contenere", "Al modello è vietato fare aritmetica"], 1, "Gli strumenti ancorano le risposte a dati attuali e compensano la conoscenza datata."),
    ],
    de: [
      q("Zwei Tools haben vage, überlappende Beschreibungen, und das Modell wählt ständig das falsche. Was ist die Diagnose der Lektion?", ["Tool-Beschreibungen sind Prompts: vage Beschreibungen verursachen falsche Auswahl", "Die Gewichte des Modells müssen durch die Tools ersetzt werden", "Tools sollten dem Modell nie beschrieben werden"], 0, "Das Modell wählt anhand von Namen und Beschreibungen, daher führen unklare Beschreibungen zur Fehlauswahl."),
      q("Warum eine Währungs-API aufrufen, statt den Wechselkurs aus dem Gedächtnis zu beantworten?", ["APIs trainieren das Modell mit dem heutigen Kurs neu", "Der Kurs ist ein frisches, überprüfbares Datum, das die Parameter vielleicht nicht enthalten", "Dem Modell ist Arithmetik verboten"], 1, "Tools verankern Antworten in aktuellen Daten und kompensieren veraltetes Wissen."),
    ],
  },
  "function-calling": {
    en: [
      q("The model emits reserve(..., party_size=2) as JSON for a Friday table. What happens before the booking API is called?", ["The host validates the arguments against the schema", "The model executes the reservation inside its weights", "The schema guarantees it is the right Friday"], 0, "The host checks types and required fields before running the function; semantic correctness is separate."),
      q("When may a model emit several function calls in parallel?", ["Only when they must run in a strict sequence", "When the actions are independent of each other", "Never: function calling allows one call per task"], 1, "Parallel calls are possible when the actions do not depend on each other’s results."),
    ],
    it: [
      q("Il modello emette reserve(..., party_size=2) come JSON per un tavolo del venerdì. Cosa succede prima della chiamata all’API di prenotazione?", ["L’host valida gli argomenti rispetto allo schema", "Il modello esegue la prenotazione dentro i propri pesi", "Lo schema garantisce che sia il venerdì giusto"], 0, "L’host controlla tipi e campi obbligatori prima di eseguire la funzione; la correttezza semantica è un’altra cosa."),
      q("Quando un modello può emettere più chiamate di funzione in parallelo?", ["Solo quando devono girare in sequenza rigida", "Quando le azioni sono indipendenti tra loro", "Mai: il function calling permette una chiamata per compito"], 1, "Le chiamate parallele sono possibili quando le azioni non dipendono dai risultati reciproci."),
    ],
    de: [
      q("Das Modell gibt reserve(..., party_size=2) als JSON für einen Freitagstisch aus. Was geschieht vor dem Aufruf der Buchungs-API?", ["Der Host validiert die Argumente gegen das Schema", "Das Modell führt die Reservierung in seinen Gewichten aus", "Das Schema garantiert, dass es der richtige Freitag ist"], 0, "Der Host prüft Typen und Pflichtfelder vor der Ausführung; semantische Korrektheit ist davon getrennt."),
      q("Wann darf ein Modell mehrere Funktionsaufrufe parallel ausgeben?", ["Nur wenn sie in strenger Reihenfolge laufen müssen", "Wenn die Aktionen voneinander unabhängig sind", "Nie: Function Calling erlaubt einen Aufruf pro Aufgabe"], 1, "Parallele Aufrufe sind möglich, wenn die Aktionen nicht von den Ergebnissen der anderen abhängen."),
    ],
  },
  "model-context-protocol": {
    en: [
      q("An IDE, a chat app, and a custom agent all use the same GitHub MCP server. What integration work does MCP save?", ["Each app still writes its own GitHub integration", "The server trains a shared model for all three apps", "The server is written once and reused by any compatible host"], 2, "MCP replaces bespoke per-app integrations with one standard protocol."),
      q("A user installs an untrusted MCP server with broad permissions and data leaks. Why is ‘MCP allowed it’ not a defence?", ["MCP standardises the connection; trust and permissions remain the user’s and host’s responsibility", "MCP servers cannot access data by design", "MCP is a marketplace that vets every server"], 0, "MCP is not a safety guarantee: provenance and granted permissions still matter."),
    ],
    it: [
      q("Un IDE, un’app di chat e un agente personalizzato usano tutti lo stesso server MCP per GitHub. Quale lavoro di integrazione risparmia MCP?", ["Ogni app scrive comunque la propria integrazione GitHub", "Il server addestra un modello condiviso per le tre app", "Il server si scrive una volta e viene riusato da qualsiasi host compatibile"], 2, "MCP sostituisce le integrazioni su misura per ogni app con un unico protocollo standard."),
      q("Un utente installa un server MCP non fidato con permessi ampi e i dati trapelano. Perché «MCP lo ha permesso» non è una difesa?", ["MCP standardizza la connessione; fiducia e permessi restano responsabilità dell’utente e dell’host", "I server MCP per progetto non possono accedere ai dati", "MCP è un marketplace che verifica ogni server"], 0, "MCP non è una garanzia di sicurezza: provenienza e permessi concessi contano ancora."),
    ],
    de: [
      q("Eine IDE, eine Chat-App und ein eigener Agent nutzen alle denselben GitHub-MCP-Server. Welche Integrationsarbeit spart MCP?", ["Jede App schreibt trotzdem ihre eigene GitHub-Integration", "Der Server trainiert ein gemeinsames Modell für alle drei Apps", "Der Server wird einmal geschrieben und von jedem kompatiblen Host wiederverwendet"], 2, "MCP ersetzt maßgeschneiderte Integrationen pro App durch ein Standardprotokoll."),
      q("Eine Nutzerin installiert einen nicht vertrauenswürdigen MCP-Server mit breiten Berechtigungen, und Daten lecken. Warum ist „MCP hat es erlaubt“ keine Verteidigung?", ["MCP standardisiert die Verbindung; Vertrauen und Berechtigungen bleiben Verantwortung von Nutzerin und Host", "MCP-Server können per Design nicht auf Daten zugreifen", "MCP ist ein Marktplatz, der jeden Server prüft"], 0, "MCP ist keine Sicherheitsgarantie: Herkunft und erteilte Berechtigungen zählen weiterhin."),
    ],
  },
  "mcp-servers": {
    en: [
      q("A filesystem MCP server is restricted to one project folder and cannot read anything outside it. Which principle is this?", ["Maximum privilege for convenience", "Least privilege: scope the server to the minimum needed", "The server has retrained the model on that folder"], 1, "Servers should be scoped to the minimum data and actions required."),
      q("One MCP server runs as a local subprocess over stdio, another remotely over HTTP. What does this difference represent?", ["Two different model architectures", "A guarantee that the remote one is trustworthy", "A deployment/transport choice for the same protocol"], 2, "Local (stdio) versus remote (HTTP) is a transport and deployment decision."),
    ],
    it: [
      q("Un server MCP per il filesystem è limitato a una cartella di progetto e non può leggere nulla fuori. Quale principio è questo?", ["Privilegio massimo per comodità", "Privilegio minimo: limitare il server al minimo necessario", "Il server ha riaddestrato il modello su quella cartella"], 1, "I server vanno limitati ai dati e alle azioni strettamente necessari."),
      q("Un server MCP gira come sottoprocesso locale via stdio, un altro da remoto via HTTP. Che cosa rappresenta questa differenza?", ["Due architetture di modello diverse", "Una garanzia che quello remoto sia affidabile", "Una scelta di deployment/trasporto per lo stesso protocollo"], 2, "Locale (stdio) o remoto (HTTP) è una decisione di trasporto e deployment."),
    ],
    de: [
      q("Ein Dateisystem-MCP-Server ist auf einen Projektordner beschränkt und kann nichts außerhalb lesen. Welches Prinzip ist das?", ["Maximale Rechte aus Bequemlichkeit", "Geringste Rechte: den Server auf das Minimum beschränken", "Der Server hat das Modell auf diesem Ordner neu trainiert"], 1, "Server sollten auf die minimal nötigen Daten und Aktionen beschränkt werden."),
      q("Ein MCP-Server läuft als lokaler Unterprozess über stdio, ein anderer remote über HTTP. Was stellt dieser Unterschied dar?", ["Zwei verschiedene Modellarchitekturen", "Eine Garantie, dass der remote Server vertrauenswürdig ist", "Eine Deployment-/Transportentscheidung für dasselbe Protokoll"], 2, "Lokal (stdio) vs. remote (HTTP) ist eine Transport- und Deployment-Entscheidung."),
    ],
  },
  "mcp-clients-hosts": {
    en: [
      q("An IDE connects to Git, database, and documentation MCP servers at once. How is this structured?", ["One host running three clients, each wired to exactly one server", "One client shared by all three servers", "Three hosts, each with its own end user"], 0, "The model sees the tools together, but each client connection stays isolated."),
      q("Who is responsible for user consent and permission prompts in MCP?", ["Each MCP server, deciding for itself", "The host application", "The model’s tokenizer"], 1, "The host owns consent, permissions, and the user experience."),
    ],
    it: [
      q("Un IDE si collega contemporaneamente a server MCP Git, database e documentazione. Come è strutturato?", ["Un host che esegue tre client, ciascuno collegato a esattamente un server", "Un client condiviso dai tre server", "Tre host, ciascuno con il proprio utente finale"], 0, "Il modello vede i tool insieme, ma ogni connessione client resta isolata."),
      q("Chi è responsabile del consenso dell’utente e delle richieste di permesso in MCP?", ["Ogni server MCP, decidendo per sé", "L’applicazione host", "Il tokenizer del modello"], 1, "L’host possiede consenso, permessi ed esperienza utente."),
    ],
    de: [
      q("Eine IDE verbindet sich zugleich mit Git-, Datenbank- und Dokumentations-MCP-Servern. Wie ist das strukturiert?", ["Ein Host mit drei Clients, jeder mit genau einem Server verbunden", "Ein Client, den sich alle drei Server teilen", "Drei Hosts, jeder mit eigener Endnutzerin"], 0, "Das Modell sieht die Tools gemeinsam, aber jede Client-Verbindung bleibt isoliert."),
      q("Wer ist bei MCP für Nutzerzustimmung und Berechtigungsabfragen verantwortlich?", ["Jeder MCP-Server, der für sich selbst entscheidet", "Die Host-Anwendung", "Der Tokenizer des Modells"], 1, "Der Host besitzt Zustimmung, Berechtigungen und Nutzererlebnis."),
    ],
  },
  "multi-agent-systems": {
    en: [
      q("A five-agent committee performs worse than one well-equipped agent and costs far more tokens. Which failure modes explain this?", ["Agents always share perfect context at handoffs", "Specialisation guarantees errors cancel out", "Handoffs lose context and agents can amplify each other’s errors"], 2, "Coordination itself is a cost and failure source; more agents are not automatically smarter."),
      q("In the market-report example, what is the reviewer agent’s specific job?", ["Check every claim against the gathered sources before publication", "Gather the sources and analyse the numbers", "Decide the token budget for the whole system"], 0, "The pipeline separates roles: gather, analyse, draft, then review claims against sources."),
    ],
    it: [
      q("Un comitato di cinque agenti rende peggio di un singolo agente ben equipaggiato e costa molti più token. Quali modi di fallimento lo spiegano?", ["Gli agenti condividono sempre un contesto perfetto ai passaggi", "La specializzazione garantisce che gli errori si cancellino", "I passaggi perdono contesto e gli agenti possono amplificare gli errori altrui"], 2, "Il coordinamento stesso è fonte di costi e fallimenti; più agenti non significa automaticamente più intelligenza."),
      q("Nell’esempio del rapporto di mercato, qual è il compito specifico dell’agente revisore?", ["Controllare ogni affermazione rispetto alle fonti raccolte prima della pubblicazione", "Raccogliere le fonti e analizzare i numeri", "Decidere il budget di token dell’intero sistema"], 0, "La pipeline separa i ruoli: raccogliere, analizzare, redigere, poi verificare le affermazioni sulle fonti."),
    ],
    de: [
      q("Ein Komitee aus fünf Agenten schneidet schlechter ab als ein einzelner gut ausgestatteter Agent und kostet weit mehr Token. Welche Fehlermodi erklären das?", ["Agenten teilen bei Übergaben immer perfekten Kontext", "Spezialisierung garantiert, dass sich Fehler aufheben", "Übergaben verlieren Kontext, und Agenten können Fehler gegenseitig verstärken"], 2, "Koordination selbst ist eine Kosten- und Fehlerquelle; mehr Agenten sind nicht automatisch klüger."),
      q("Was ist im Marktbericht-Beispiel die konkrete Aufgabe des Prüf-Agenten?", ["Jede Aussage vor der Veröffentlichung gegen die gesammelten Quellen prüfen", "Die Quellen sammeln und die Zahlen analysieren", "Das Tokenbudget des gesamten Systems festlegen"], 0, "Die Pipeline trennt Rollen: sammeln, analysieren, entwerfen, dann Aussagen gegen Quellen prüfen."),
    ],
  },
  "agent-harness": {
    en: [
      q("A coding harness sandboxes shell commands, truncates huge logs, retries failed API calls, and records a full trace. What do these have in common?", ["They are changes to the model’s trained weights", "They are harness functions that make the agent controllable and debuggable", "They enlarge the tokenizer vocabulary"], 1, "Execution mediation, limits, recovery, and logging belong to the harness around the model."),
      q("An agent loops forever, leaks data, and loses context. Why might swapping the model not fix it?", ["These are often harness failures, not model failures", "Models never contribute to agent failures", "The harness is just plumbing and cannot fail"], 0, "Runaway loops, leaked data, and lost context are typically failures of the surrounding infrastructure."),
    ],
    it: [
      q("Un harness per la programmazione mette in sandbox i comandi shell, tronca log enormi, riprova le chiamate API fallite e registra una traccia completa. Che cosa hanno in comune?", ["Sono modifiche ai pesi addestrati del modello", "Sono funzioni dell’harness che rendono l’agente controllabile e debugabile", "Allargano il vocabolario del tokenizer"], 1, "Mediazione dell’esecuzione, limiti, recupero e logging appartengono all’harness attorno al modello."),
      q("Un agente gira in loop per sempre, fa trapelare dati e perde il contesto. Perché cambiare modello potrebbe non risolvere?", ["Spesso sono fallimenti dell’harness, non del modello", "I modelli non contribuiscono mai ai fallimenti degli agenti", "L’harness è solo idraulica e non può fallire"], 0, "Loop fuori controllo, dati trapelati e contesto perso sono in genere fallimenti dell’infrastruttura circostante."),
    ],
    de: [
      q("Ein Coding-Harness sandboxet Shell-Befehle, kürzt riesige Logs, wiederholt fehlgeschlagene API-Aufrufe und zeichnet eine vollständige Spur auf. Was haben diese gemeinsam?", ["Sie sind Änderungen an den trainierten Gewichten des Modells", "Sie sind Harness-Funktionen, die den Agenten kontrollierbar und debugbar machen", "Sie erweitern das Tokenizer-Vokabular"], 1, "Ausführungsvermittlung, Grenzen, Erholung und Logging gehören zum Harness um das Modell."),
      q("Ein Agent schleift endlos, leckt Daten und verliert den Kontext. Warum könnte ein Modellwechsel das nicht beheben?", ["Das sind oft Harness-Fehler, keine Modellfehler", "Modelle tragen nie zu Agentenfehlern bei", "Das Harness ist nur Klempnerei und kann nicht scheitern"], 0, "Außer Kontrolle geratene Schleifen, geleakte Daten und verlorener Kontext sind typischerweise Fehler der umgebenden Infrastruktur."),
    ],
  },
};
