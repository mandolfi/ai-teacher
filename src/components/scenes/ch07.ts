import { L, type SceneMap } from "./types";

export const SCENES: SceneMap = {
  "ai-agents": { steps: [
    { caption: L("Marco gives a goal, not a script: 'Fix the failing login test, change at most 3 files.' The agent must choose the steps itself, within those constraints.", "Marco dà un obiettivo, non uno script: «Correggi il test di login fallito, modifica al massimo 3 file». L'agente deve scegliere da solo i passi, entro quei vincoli.", "Marco gibt ein Ziel vor, kein Skript: „Repariere den fehlschlagenden Login-Test, ändere höchstens 3 Dateien.“ Der Agent muss die Schritte selbst wählen, innerhalb dieser Grenzen."),
      viz: { kind: "flow", items: [
        { icon: "🎯", label: L("Goal", "Obiettivo", "Ziel"), sub: L("fix login test", "correggi test login", "Login-Test reparieren"), tone: "active" },
        { icon: "📏", label: L("Constraints", "Vincoli", "Grenzen"), sub: L("≤3 files, no deploy", "≤3 file, niente deploy", "≤3 Dateien, kein Deploy") },
        { icon: "🤖", label: L("Agent", "Agente", "Agent"), sub: L("chooses steps", "sceglie i passi", "wählt Schritte") } ] } },
    { caption: L("It perceives before acting: the test log says 'expected 200, got 401 on /login'. That observation, not a guess, decides the first action: open the auth handler.", "Percepisce prima di agire: il log dice «atteso 200, ottenuto 401 su /login». È quell'osservazione, non un'ipotesi, a decidere la prima azione: aprire l'handler di autenticazione.", "Er nimmt wahr, bevor er handelt: Das Testprotokoll sagt „erwartet 200, erhalten 401 bei /login“. Diese Beobachtung, keine Vermutung, bestimmt die erste Aktion: den Auth-Handler öffnen."),
      viz: { kind: "cycle", active: 0, items: [
        { icon: "👁️", label: L("Perceive", "Percepire", "Wahrnehmen"), sub: L("401 on /login", "401 su /login", "401 bei /login"), tone: "active" },
        { icon: "🧠", label: L("Decide", "Decidere", "Entscheiden") },
        { icon: "🛠️", label: L("Act", "Agire", "Handeln") },
        { icon: "🔍", label: L("Observe", "Osservare", "Beobachten") } ] } },
    { caption: L("Three iterations follow: read auth.ts, patch the expired-token check, rerun tests. Each result is appended to memory, so step 3 knows exactly what step 2 changed.", "Seguono tre iterazioni: leggere auth.ts, correggere il controllo del token scaduto, rieseguire i test. Ogni risultato va in memoria: il passo 3 sa esattamente cosa ha cambiato il passo 2.", "Drei Iterationen folgen: auth.ts lesen, die Prüfung abgelaufener Token patchen, Tests erneut laufen lassen. Jedes Ergebnis kommt ins Gedächtnis, sodass Schritt 3 genau weiß, was Schritt 2 geändert hat."),
      viz: { kind: "sequence", memory: { label: L("Memory", "Memoria", "Gedächtnis"), value: 0.6 }, items: [
        { label: L("Read auth.ts", "Leggi auth.ts", "auth.ts lesen"), sub: L("token check found", "controllo token trovato", "Token-Prüfung gefunden"), tone: "done" },
        { label: L("Patch 1 file", "Modifica 1 file", "1 Datei patchen"), sub: L("+4 −2 lines", "+4 −2 righe", "+4 −2 Zeilen"), tone: "done" },
        { label: L("Run tests", "Esegui test", "Tests laufen lassen"), sub: L("42/42 pass", "42/42 ok", "42/42 bestehen"), tone: "active" } ] } },
    { caption: L("A chatbot answers once and stops; the agent keeps acting until the goal is verified — here 42/42 tests green. Same underlying model, different surrounding software.", "Un chatbot risponde una volta e si ferma; l'agente continua ad agire finché l'obiettivo è verificato: qui 42/42 test verdi. Stesso modello di base, software circostante diverso.", "Ein Chatbot antwortet einmal und stoppt; der Agent handelt weiter, bis das Ziel verifiziert ist — hier 42/42 Tests grün. Gleiches Grundmodell, andere umgebende Software."),
      viz: { kind: "compare",
        left: { title: L("Chatbot", "Chatbot", "Chatbot"), tone: "muted", lines: [L("1 prompt → 1 reply", "1 prompt → 1 risposta", "1 Prompt → 1 Antwort"), L("Suggests a fix", "Suggerisce una correzione", "Schlägt Fix vor"), L("Never runs tests", "Non esegue mai i test", "Führt nie Tests aus")] },
        right: { title: L("Agent", "Agente", "Agent"), tone: "good", lines: [L("Loop: act + observe", "Loop: agire + osservare", "Schleife: handeln + beobachten"), L("Edits real files", "Modifica file veri", "Ändert echte Dateien"), L("Stops at 42/42 ✓", "Si ferma a 42/42 ✓", "Stoppt bei 42/42 ✓")] } } },
    { caption: L("Autonomy needs a hard stop: this run used 3 of 20 allowed steps and 1 of 3 files. If tests still failed at step 20, the agent must report 'stuck', not loop forever.", "L'autonomia richiede uno stop rigido: questa esecuzione ha usato 3 dei 20 passi consentiti e 1 dei 3 file. Se al passo 20 i test fallissero ancora, l'agente deve segnalare «bloccato», non girare per sempre.", "Autonomie braucht einen harten Stopp: Dieser Lauf nutzte 3 von 20 erlaubten Schritten und 1 von 3 Dateien. Scheiterten die Tests bei Schritt 20 noch, muss der Agent „feststeckend“ melden, nicht endlos laufen."),
      viz: { kind: "gauge", label: L("Step budget used", "Budget passi usato", "Schrittbudget genutzt"), value: 0.15, display: "3 / 20", threshold: 1, tone: "good" },
      stats: [[L("Files changed", "File modificati", "Geänderte Dateien"), "1 / 3"], [L("Tests", "Test", "Tests"), "42/42"]] },
  ] },

  "agentic-loop": { steps: [
    { caption: L("Question: 'Which EU city had the hottest July 2025?' Iteration 1 perceives only the question, reasons 'I need data', and acts with a web search.", "Domanda: «Quale città UE ha avuto il luglio 2025 più caldo?» L'iterazione 1 percepisce solo la domanda, ragiona «mi servono dati» e agisce con una ricerca web.", "Frage: „Welche EU-Stadt hatte den heißesten Juli 2025?“ Iteration 1 nimmt nur die Frage wahr, schlussfolgert „Ich brauche Daten“ und handelt mit einer Websuche."),
      viz: { kind: "cycle", active: 2, items: [
        { label: L("Perceive", "Percepire", "Wahrnehmen"), sub: L("question only", "solo la domanda", "nur die Frage") },
        { label: L("Reason", "Ragionare", "Schlussfolgern"), sub: L("need data", "servono dati", "Daten nötig") },
        { label: L("Act", "Agire", "Handeln"), sub: L("search web", "cerca sul web", "Websuche"), tone: "active" },
        { label: L("Observe", "Osservare", "Beobachten") } ] } },
    { caption: L("The search returns 'Seville 38.1 °C average max'. But a second source says 37.4 °C — the observation contradicts itself, so the loop must not stop yet.", "La ricerca restituisce «Siviglia, massima media 38,1 °C». Ma una seconda fonte dice 37,4 °C: l'osservazione si contraddice, quindi il loop non deve fermarsi ancora.", "Die Suche liefert „Sevilla 38,1 °C mittlere Höchsttemperatur“. Doch eine zweite Quelle sagt 37,4 °C — die Beobachtung widerspricht sich, die Schleife darf noch nicht stoppen."),
      viz: { kind: "sequence", items: [
        { label: L("Source A", "Fonte A", "Quelle A"), sub: L("Sevilla 38.1 °C", "Sevilla 38.1 °C", "Sevilla 38.1 °C"), tone: "warn" },
        { label: L("Source B", "Fonte B", "Quelle B"), sub: L("Sevilla 37.4 °C", "Sevilla 37.4 °C", "Sevilla 37.4 °C"), tone: "warn" },
        { label: L("Conflict!", "Conflitto!", "Konflikt!"), sub: L("search again", "cerca di nuovo", "erneut suchen"), tone: "active" } ] } },
    { caption: L("Every observation is appended to the context: 400 tokens after iteration 1, 2,900 after iteration 4. The model is never retrained — it just reads a longer prompt each time.", "Ogni osservazione si aggiunge al contesto: 400 token dopo l'iterazione 1, 2.900 dopo la 4. Il modello non viene mai riaddestrato: legge solo un prompt più lungo ogni volta.", "Jede Beobachtung wird an den Kontext angehängt: 400 Token nach Iteration 1, 2.900 nach Iteration 4. Das Modell wird nie neu trainiert — es liest nur jedes Mal einen längeren Prompt."),
      viz: { kind: "bars", bars: [
        { label: L("Iter. 1", "Iter. 1", "Iter. 1"), value: 0.14, display: "400 tok" },
        { label: L("Iter. 2", "Iter. 2", "Iter. 2"), value: 0.41, display: "1,200 tok" },
        { label: L("Iter. 3", "Iter. 3", "Iter. 3"), value: 0.72, display: "2,100 tok" },
        { label: L("Iter. 4", "Iter. 4", "Iter. 4"), value: 1, display: "2,900 tok", tone: "active" } ] },
      note: L("Summarise or prune old observations before the window fills.", "Riassumi o pota le vecchie osservazioni prima che la finestra si riempia.", "Alte Beobachtungen zusammenfassen oder kürzen, bevor das Fenster voll ist.") },
    { caption: L("Iteration 3 checks the official station data: 37.4 °C is correct, 38.1 °C was a forecast. Now the evidence agrees and the agent writes the answer with a citation.", "L'iterazione 3 controlla i dati ufficiali della stazione: 37,4 °C è corretto, 38,1 °C era una previsione. Ora le evidenze concordano e l'agente scrive la risposta con citazione.", "Iteration 3 prüft die offiziellen Stationsdaten: 37,4 °C stimmt, 38,1 °C war eine Vorhersage. Jetzt stimmen die Belege überein, und der Agent schreibt die Antwort mit Zitat."),
      viz: { kind: "flow", items: [
        { label: L("Official data", "Dati ufficiali", "Offizielle Daten"), sub: L("37.4 °C ✓", "37.4 °C ✓", "37.4 °C ✓"), tone: "done" },
        { label: L("Evidence agrees", "Evidenze concordi", "Belege stimmen überein"), tone: "done" },
        { label: L("Answer + citation", "Risposta + citazione", "Antwort + Zitat"), tone: "active" } ] } },
    { caption: L("Three stopping rules were armed the whole time. Without them, an agent that keeps finding contradictions could search 100 times and burn the entire budget.", "Tre regole di arresto sono rimaste attive per tutto il tempo. Senza, un agente che continua a trovare contraddizioni potrebbe cercare 100 volte e bruciare tutto il budget.", "Drei Abbruchregeln waren die ganze Zeit scharf. Ohne sie könnte ein Agent, der immer neue Widersprüche findet, 100-mal suchen und das ganze Budget verbrennen."),
      viz: { kind: "table", headers: [L("Stop when…", "Fermati quando…", "Stopp, wenn…"), L("This run", "Questa esecuzione", "Dieser Lauf")], rows: [
        [L("Goal verified", "Obiettivo verificato", "Ziel verifiziert"), "✓ 37.4 °C"],
        [L("Steps > 10", "Passi > 10", "Schritte > 10"), "3 / 10"],
        [L("Cost > €0.50", "Costo > 0,50 €", "Kosten > 0,50 €"), "€0.06"] ], highlightRow: 0 } },
  ] },

  "reasoning-planning-react": { steps: [
    { caption: L("Goal: 'Cheapest train Munich→Berlin Friday, arriving before 14:00.' The agent first decomposes it: timetables, then prices, then booking — prices are useless before the deadline filter.", "Obiettivo: «Treno più economico Monaco→Berlino venerdì, arrivo prima delle 14:00». L'agente lo scompone: orari, poi prezzi, poi prenotazione — i prezzi sono inutili prima del filtro sulla scadenza.", "Ziel: „Günstigster Zug München→Berlin Freitag, Ankunft vor 14:00.“ Der Agent zerlegt es: Fahrpläne, dann Preise, dann Buchung — Preise sind vor dem Fristfilter nutzlos."),
      viz: { kind: "tree", levels: [
        [{ label: L("Munich→Berlin Fri <14:00", "Monaco→Berlino ven <14:00", "München→Berlin Fr <14:00"), tone: "active" }],
        [{ label: L("1. Timetables", "1. Orari", "1. Fahrpläne") }, { label: L("2. Prices", "2. Prezzi", "2. Preise") }, { label: L("3. Book", "3. Prenota", "3. Buchen") }] ] } },
    { caption: L("ReAct makes the reasoning explicit: Thought states the next sub-goal, Action calls the timetable tool, Observation returns three trains arriving 11:52, 13:47 and 15:10.", "ReAct rende esplicito il ragionamento: il Pensiero dichiara il sotto-obiettivo, l'Azione chiama lo strumento orari, l'Osservazione restituisce tre treni in arrivo alle 11:52, 13:47 e 15:10.", "ReAct macht das Schlussfolgern explizit: Der Gedanke nennt das nächste Teilziel, die Aktion ruft das Fahrplan-Tool auf, die Beobachtung liefert drei Züge mit Ankunft 11:52, 13:47 und 15:10."),
      viz: { kind: "sequence", items: [
        { icon: "💭", label: L("Thought", "Pensiero", "Gedanke"), sub: L("deadline first", "prima la scadenza", "Frist zuerst"), tone: "done" },
        { icon: "🛠️", label: L("Action", "Azione", "Aktion"), sub: L("timetable(MUC,BER)", "timetable(MUC,BER)", "timetable(MUC,BER)"), tone: "done" },
        { icon: "👁️", label: L("Observation", "Osservazione", "Beobachtung"), sub: L("11:52 · 13:47 · 15:10", "11:52 · 13:47 · 15:10", "11:52 · 13:47 · 15:10"), tone: "active" } ] } },
    { caption: L("The 15:10 train is cheapest (€29) but violates the deadline, so the plan prunes it before pricing. Only €59 (11:52) and €44 (13:47) remain — the €44 train wins.", "Il treno delle 15:10 è il più economico (29 €) ma viola la scadenza: il piano lo elimina prima dei prezzi. Restano 59 € (11:52) e 44 € (13:47): vince quello da 44 €.", "Der 15:10-Zug ist am günstigsten (29 €), verletzt aber die Frist, also streicht der Plan ihn vor den Preisen. Übrig bleiben 59 € (11:52) und 44 € (13:47) — der 44-€-Zug gewinnt."),
      viz: { kind: "bars", bars: [
        { label: L("arr. 11:52", "arr. 11:52", "Ank. 11:52"), value: 1, display: "€59" },
        { label: L("arr. 13:47", "arr. 13:47", "Ank. 13:47"), value: 0.75, display: "€44", tone: "good" },
        { label: L("arr. 15:10 ✗ late", "arr. 15:10 ✗ tardi", "Ank. 15:10 ✗ spät"), value: 0.49, display: "€29", tone: "bad" } ] } },
    { caption: L("Then reality intervenes: booking returns 'sold out'. A plan is a hypothesis, so the agent replans to the €59 train instead of retrying the dead option forever.", "Poi interviene la realtà: la prenotazione risponde «esaurito». Un piano è un'ipotesi: l'agente ripianifica sul treno da 59 € invece di riprovare per sempre l'opzione morta.", "Dann greift die Realität ein: Die Buchung meldet „ausverkauft“. Ein Plan ist eine Hypothese, also plant der Agent auf den 59-€-Zug um, statt die tote Option endlos zu wiederholen."),
      viz: { kind: "compare",
        left: { title: L("Plan A", "Piano A", "Plan A"), tone: "bad", lines: [L("13:47 train, €44", "Treno 13:47, 44 €", "13:47-Zug, 44 €"), L("Booking: sold out ✗", "Prenotazione: esaurito ✗", "Buchung: ausverkauft ✗")] },
        right: { title: L("Plan B (replan)", "Piano B (ripianifica)", "Plan B (umgeplant)"), tone: "good", lines: [L("11:52 train, €59", "Treno 11:52, 59 €", "11:52-Zug, 59 €"), L("Still before 14:00 ✓", "Ancora prima delle 14:00 ✓", "Immer noch vor 14:00 ✓")] } } },
    { caption: L("Caution: the Thought text is generated, not a transcript of internal computation. It organises behaviour well, but it can also rationalise a wrong choice after the fact.", "Attenzione: il testo del Pensiero è generato, non una trascrizione del calcolo interno. Organizza bene il comportamento, ma può anche razionalizzare a posteriori una scelta sbagliata.", "Vorsicht: Der Gedankentext ist generiert, kein Protokoll der internen Berechnung. Er organisiert Verhalten gut, kann aber auch eine falsche Wahl nachträglich rationalisieren."),
      viz: { kind: "timeline", events: [
        { label: L("Thought written", "Pensiero scritto", "Gedanke geschrieben"), sub: L("generated text", "testo generato", "generierter Text") },
        { label: L("Action taken", "Azione eseguita", "Aktion ausgeführt") },
        { label: L("Check vs reality", "Verifica con la realtà", "Prüfung an Realität"), sub: L("observation decides", "decide l'osservazione", "Beobachtung entscheidet"), tone: "active" } ] },
      note: L("Trust observations and outcomes, not the fluency of the reasoning.", "Fidati di osservazioni e risultati, non della fluidità del ragionamento.", "Vertraue Beobachtungen und Ergebnissen, nicht der Flüssigkeit der Begründung.") },
  ] },

  "tool-use": { steps: [
    { caption: L("The system advertises its tools with descriptions and argument schemas. The model can only pick from this menu — it cannot invent a 'send_money' tool that is not listed.", "Il sistema annuncia i suoi strumenti con descrizioni e schemi degli argomenti. Il modello può scegliere solo da questo menu: non può inventare uno strumento «send_money» non elencato.", "Das System kündigt seine Tools mit Beschreibungen und Argumentschemata an. Das Modell kann nur aus diesem Menü wählen — es kann kein nicht aufgeführtes „send_money“-Tool erfinden."),
      viz: { kind: "table", headers: [L("Tool", "Strumento", "Tool"), L("Arguments", "Argomenti", "Argumente")], rows: [
        ["fx_rate", "from, to"],
        ["calculator", "expression"],
        ["web_search", "query"],
        ["send_email", "to, subject, body"] ] } },
    { caption: L("'What is €250 in dollars today?' From memory the model might say $270 using last year's rate. Instead it selects fx_rate(EUR, USD) and waits for real data.", "«Quanto sono 250 € in dollari oggi?» A memoria il modello potrebbe dire 270 $ con il tasso dell'anno scorso. Invece seleziona fx_rate(EUR, USD) e aspetta dati reali.", "„Was sind 250 € heute in Dollar?“ Aus dem Gedächtnis könnte das Modell 270 $ mit dem Kurs vom Vorjahr sagen. Stattdessen wählt es fx_rate(EUR, USD) und wartet auf echte Daten."),
      viz: { kind: "compare",
        left: { title: L("From memory", "A memoria", "Aus Gedächtnis"), tone: "warn", lines: [L("Rate ≈ 1.08 (stale?)", "Tasso ≈ 1,08 (datato?)", "Kurs ≈ 1,08 (veraltet?)"), L("€250 → $270", "250 € → 270 $", "250 € → 270 $"), L("Unverifiable", "Non verificabile", "Nicht prüfbar")] },
        right: { title: L("With tool", "Con strumento", "Mit Tool"), tone: "good", lines: [L("fx_rate(EUR, USD)", "fx_rate(EUR, USD)", "fx_rate(EUR, USD)"), L("Live rate returned", "Tasso live restituito", "Live-Kurs zurückgegeben"), L("Then compute", "Poi calcola", "Dann rechnen")] } } },
    { caption: L("Crucially, the model does not execute anything. It emits a request; the surrounding software runs the API call and returns 1 EUR = 1.16 USD as new context.", "Punto cruciale: il modello non esegue nulla. Emette una richiesta; il software circostante esegue la chiamata API e restituisce 1 EUR = 1,16 USD come nuovo contesto.", "Entscheidend: Das Modell führt nichts aus. Es gibt eine Anfrage aus; die umgebende Software führt den API-Aufruf aus und liefert 1 EUR = 1,16 USD als neuen Kontext."),
      viz: { kind: "flow", items: [
        { icon: "🧠", label: L("Model proposes", "Il modello propone", "Modell schlägt vor"), sub: L("fx_rate(EUR,USD)", "fx_rate(EUR,USD)", "fx_rate(EUR,USD)") },
        { icon: "⚙️", label: L("Software executes", "Il software esegue", "Software führt aus"), sub: L("API call", "chiamata API", "API-Aufruf"), tone: "active" },
        { icon: "📥", label: L("Result returns", "Il risultato torna", "Ergebnis kommt zurück"), sub: L("1 EUR = 1.16 USD", "1 EUR = 1.16 USD", "1 EUR = 1.16 USD"), tone: "done" } ] } },
    { caption: L("Now the arithmetic is grounded: 250 × 1.16 = 290 dollars, computed by calculator, not guessed. Tools compensate for stale knowledge and weak mental arithmetic.", "Ora l'aritmetica è ancorata: 250 × 1,16 = 290 dollari, calcolati dalla calcolatrice, non indovinati. Gli strumenti compensano conoscenza datata e aritmetica mentale debole.", "Jetzt ist die Arithmetik verankert: 250 × 1,16 = 290 Dollar, vom Rechner berechnet, nicht geraten. Tools kompensieren veraltetes Wissen und schwaches Kopfrechnen."),
      viz: { kind: "formula", lines: ["fx_rate(EUR, USD)  →  1.16", "calculator(250 × 1.16)  →  290", "€250 = $290  ✓ (today's rate)"] },
      stats: [[L("Memory guess", "Stima a memoria", "Gedächtnisschätzung"), "$270"], [L("Tool-grounded", "Con strumento", "Tool-verankert"), "$290"]] },
    { caption: L("But tools can misfire: a vague description like 'search' for both web and files causes wrong picks, and bad arguments (fx_rate(€, $)) must be validated before execution.", "Ma gli strumenti possono sbagliare: una descrizione vaga come «search» per web e file causa scelte errate, e argomenti cattivi (fx_rate(€, $)) vanno validati prima dell'esecuzione.", "Aber Tools können fehlgehen: Eine vage Beschreibung wie „search“ für Web und Dateien verursacht falsche Auswahl, und schlechte Argumente (fx_rate(€, $)) müssen vor der Ausführung validiert werden."),
      viz: { kind: "sequence", items: [
        { label: L("Wrong tool picked", "Strumento sbagliato", "Falsches Tool gewählt"), sub: L("vague description", "descrizione vaga", "vage Beschreibung"), tone: "bad" },
        { label: L("Bad arguments", "Argomenti cattivi", "Schlechte Argumente"), sub: L("fx_rate(€, $)", "fx_rate(€, $)", "fx_rate(€, $)"), tone: "warn" },
        { label: L("Validate first", "Valida prima", "Erst validieren"), sub: L("then execute", "poi esegui", "dann ausführen"), tone: "active" } ] } },
  ] },

  "function-calling": { steps: [
    { caption: L("First the developer declares the function with a typed JSON schema: party_size must be an integer between 1 and 12, date a string. This contract is what the model must fill in.", "Prima lo sviluppatore dichiara la funzione con uno schema JSON tipizzato: party_size deve essere un intero tra 1 e 12, date una stringa. Questo contratto è ciò che il modello deve compilare.", "Zuerst deklariert die Entwicklerin die Funktion mit typisiertem JSON-Schema: party_size muss eine ganze Zahl zwischen 1 und 12 sein, date ein String. Diesen Vertrag muss das Modell ausfüllen."),
      viz: { kind: "formula", lines: ['reserve_table: {', '  "restaurant_id": {"type":"string"},', '  "date":  {"type":"string"},', '  "time":  {"type":"string"},', '  "party_size": {"type":"integer",', '                 "minimum":1,"maximum":12} }'] } },
    { caption: L("'Book a table for two Friday 20:00 at Luigi's' becomes structured JSON, not prose. The app can parse it reliably — no guessing where the date hides in a sentence.", "«Prenota un tavolo per due venerdì 20:00 da Luigi» diventa JSON strutturato, non prosa. L'app può parsarlo in modo affidabile, senza indovinare dove si nasconde la data in una frase.", "„Reserviere einen Tisch für zwei Freitag 20:00 bei Luigi“ wird strukturiertes JSON, keine Prosa. Die App kann es zuverlässig parsen — kein Raten, wo das Datum im Satz versteckt ist."),
      viz: { kind: "formula", lines: ['{"name": "reserve_table",', ' "arguments": {', '   "restaurant_id": "luigi-42",', '   "date": "2026-12-25",', '   "time": "20:00",', '   "party_size": 2 }}'] } },
    { caption: L("The host validates before running: party_size 2 is an integer in range ✓. Had the model emitted \"party_size\": \"two\" or 200, validation would reject the call before it reached the booking API.", "L'host valida prima di eseguire: party_size 2 è un intero nell'intervallo ✓. Se il modello avesse emesso «party_size»: «two» o 200, la validazione avrebbe rifiutato la chiamata prima dell'API di prenotazione.", "Der Host validiert vor der Ausführung: party_size 2 ist eine ganze Zahl im Bereich ✓. Hätte das Modell „party_size“: „two“ oder 200 ausgegeben, hätte die Validierung den Aufruf vor der Buchungs-API abgelehnt."),
      viz: { kind: "table", headers: [L("Field", "Campo", "Feld"), L("Value", "Valore", "Wert"), L("Check", "Controllo", "Prüfung")], rows: [
        ["party_size", "2", "✓ integer 1–12"],
        ["party_size", '"two"', "✗ not integer"],
        ["party_size", "200", "✗ > maximum 12"] ], highlightRow: 0 } },
    { caption: L("Schema-valid is not the same as right: 2026-12-25 is a perfectly typed date, but it is Christmas Day — maybe the user meant Friday 2027-01-01. Types check structure, not meaning.", "Valido per lo schema non significa giusto: 2026-12-25 è una data perfettamente tipizzata, ma è Natale — forse l'utente intendeva venerdì 2027-01-01. I tipi controllano la struttura, non il significato.", "Schema-valide ist nicht dasselbe wie richtig: 2026-12-25 ist ein perfekt typisiertes Datum, aber es ist Weihnachten — vielleicht meinte die Nutzerin Freitag, den 2027-01-01. Typen prüfen Struktur, nicht Bedeutung."),
      viz: { kind: "compare",
        left: { title: L("Schema says", "Lo schema dice", "Das Schema sagt"), tone: "good", lines: [L('"date": "2026-12-25"', '"date": "2026-12-25"', '"date": "2026-12-25"'), L("Valid string ✓", "Stringa valida ✓", "Gültiger String ✓"), L('"party_size": 2 ✓', '"party_size": 2 ✓', '"party_size": 2 ✓')] },
        right: { title: L("Reality says", "La realtà dice", "Die Realität sagt"), tone: "warn", lines: [L("25 Dec = Christmas", "25 dic = Natale", "25. Dez. = Weihnachten"), L("Restaurant closed?", "Ristorante chiuso?", "Restaurant geschlossen?"), L("Confirm with user", "Conferma con l'utente", "Mit Nutzerin bestätigen")] } } },
    { caption: L("Independent calls can run in parallel: weather and exchange rate in one turn, halving latency. The results return in dedicated tool messages for the model to use next.", "Chiamate indipendenti possono girare in parallelo: meteo e tasso di cambio in un turno, dimezzando la latenza. I risultati tornano in messaggi tool dedicati, pronti per il modello.", "Unabhängige Aufrufe können parallel laufen: Wetter und Wechselkurs in einem Zug, was die Latenz halbiert. Die Ergebnisse kommen in eigenen Tool-Nachrichten zurück, bereit für das Modell."),
      viz: { kind: "flow", items: [
        { label: L("get_weather(Berlin)", "get_weather(Berlin)", "get_weather(Berlin)"), sub: L("→ 4 °C, rain", "→ 4 °C, rain", "→ 4 °C, rain"), tone: "done" },
        { label: L("fx_rate(EUR,USD)", "fx_rate(EUR,USD)", "fx_rate(EUR,USD)"), sub: L("→ 1.16", "→ 1.16", "→ 1.16"), tone: "done" },
        { label: L("Model answers", "Il modello risponde", "Modell antwortet"), sub: L("uses both results", "usa entrambi i risultati", "nutzt beide Ergebnisse"), tone: "active" } ] },
      stats: [[L("Sequential", "Sequenziale", "Sequenziell"), "2 × 300 ms"], [L("Parallel", "Parallelo", "Parallel"), "≈300 ms"]] },
  ] },

  "model-context-protocol": { steps: [
    { caption: L("Before MCP: 4 AI apps × 5 tools = 20 bespoke integrations, each maintained separately. Every new tool had to be wired into every app by hand.", "Prima di MCP: 4 app AI × 5 strumenti = 20 integrazioni su misura, ciascuna mantenuta separatamente. Ogni nuovo strumento andava collegato a mano in ogni app.", "Vor MCP: 4 KI-Apps × 5 Tools = 20 maßgeschneiderte Integrationen, jede separat gepflegt. Jedes neue Tool musste von Hand in jede App verdrahtet werden."),
      viz: { kind: "matrix", rowLabels: [L("IDE", "IDE", "IDE"), L("Chat", "Chat", "Chat"), L("Agent", "Agente", "Agent"), L("Support", "Supporto", "Support")],
        colLabels: [L("GitHub", "GitHub", "GitHub"), L("DB", "DB", "DB"), L("Files", "File", "Dateien"), L("Slack", "Slack", "Slack"), L("Maps", "Maps", "Maps")],
        cells: [["✗","✗","✗","✗","✗"],["✗","✗","✗","✗","✗"],["✗","✗","✗","✗","✗"],["✗","✗","✗","✗","✗"]], heat: true },
      stats: [[L("Integrations", "Integrazioni", "Integrationen"), "4 × 5 = 20"]] },
    { caption: L("With MCP, each tool becomes one server and each app one host: 4 + 5 = 9 implementations instead of 20. Anthropic published the open standard in 2024 — the 'USB-C port' for AI apps.", "Con MCP, ogni strumento diventa un server e ogni app un host: 4 + 5 = 9 implementazioni invece di 20. Anthropic ha pubblicato lo standard aperto nel 2024: la «porta USB-C» per le app AI.", "Mit MCP wird jedes Tool ein Server und jede App ein Host: 4 + 5 = 9 Implementierungen statt 20. Anthropic veröffentlichte den offenen Standard 2024 — der „USB-C-Anschluss“ für KI-Apps."),
      viz: { kind: "flow", items: [
        { label: L("4 hosts", "4 host", "4 Hosts"), sub: L("IDE · chat · agent…", "IDE · chat · agent…", "IDE · chat · agent…") },
        { icon: "🔌", label: L("MCP", "MCP", "MCP"), sub: L("JSON-RPC", "JSON-RPC", "JSON-RPC"), tone: "active" },
        { label: L("5 servers", "5 server", "5 Server"), sub: L("GitHub · DB · files…", "GitHub · DB · files…", "GitHub · DB · files…") } ] },
      stats: [[L("Implementations", "Implementazioni", "Implementierungen"), "4 + 5 = 9"]] },
    { caption: L("A server exposes three primitives: tools the model can call (create_issue), resources it can read (repo README), and prompt templates users can reuse ('summarise this PR').", "Un server espone tre primitive: tool che il modello può chiamare (create_issue), risorse che può leggere (README del repo) e modelli di prompt riutilizzabili («riassumi questa PR»).", "Ein Server stellt drei Primitive bereit: Tools, die das Modell aufrufen kann (create_issue), Ressourcen, die es lesen kann (Repo-README), und Prompt-Vorlagen zur Wiederverwendung („Fasse diese PR zusammen“)."),
      viz: { kind: "stack", layers: [
        { icon: "🛠️", label: L("Tools — actions", "Tool — azioni", "Tools — Aktionen"), sub: L("create_issue, search_repos", "create_issue, search_repos", "create_issue, search_repos"), tone: "active" },
        { icon: "📄", label: L("Resources — data", "Risorse — dati", "Ressourcen — Daten"), sub: L("github://repo/README", "github://repo/README", "github://repo/README") },
        { icon: "💬", label: L("Prompts — templates", "Prompt — modelli", "Prompts — Vorlagen"), sub: L("'summarise this PR'", "«riassumi questa PR»", "„Fasse diese PR zusammen“") } ] } },
    { caption: L("The wire format is JSON-RPC: the host asks tools/list, the server replies with names and schemas, then tools/call executes one. Same messages for every host–server pair.", "Il formato sul filo è JSON-RPC: l'host chiede tools/list, il server risponde con nomi e schemi, poi tools/call ne esegue uno. Stessi messaggi per ogni coppia host–server.", "Das Drahtformat ist JSON-RPC: Der Host fragt tools/list, der Server antwortet mit Namen und Schemata, dann führt tools/call eines aus. Gleiche Nachrichten für jedes Host–Server-Paar."),
      viz: { kind: "sequence", items: [
        { label: L("Host → Server", "Host → Server", "Host → Server"), sub: L('{"method":"tools/list"}', '{"method":"tools/list"}', '{"method":"tools/list"}'), tone: "done" },
        { label: L("Server → Host", "Server → Host", "Server → Host"), sub: L("[create_issue, search…]", "[create_issue, search…]", "[create_issue, search…]"), tone: "done" },
        { label: L("Host → Server", "Host → Server", "Host → Server"), sub: L('{"method":"tools/call",…}', '{"method":"tools/call",…}', '{"method":"tools/call",…}'), tone: "active" } ] } },
    { caption: L("MCP standardises the plug, not trust. A malicious server can still lie or leak data, so the host must ask the user before granting a server access to files or credentials.", "MCP standardizza la spina, non la fiducia. Un server malevolo può comunque mentire o far trapelare dati: l'host deve chiedere all'utente prima di concedere accesso a file o credenziali.", "MCP standardisiert den Stecker, nicht das Vertrauen. Ein bösartiger Server kann immer noch lügen oder Daten lecken, also muss der Host die Nutzerin fragen, bevor er einem Server Zugriff auf Dateien oder Zugangsdaten gewährt."),
      viz: { kind: "compare",
        left: { title: L("MCP guarantees", "MCP garantisce", "MCP garantiert"), tone: "good", lines: [L("Common protocol", "Protocollo comune", "Gemeinsames Protokoll"), L("Discoverable tools", "Tool scopribili", "Auffindbare Tools"), L("Typed messages", "Messaggi tipizzati", "Typisierte Nachrichten")] },
        right: { title: L("MCP does not guarantee", "MCP non garantisce", "MCP garantiert nicht"), tone: "bad", lines: [L("Server honesty", "Onestà del server", "Ehrlichkeit des Servers"), L("Data safety", "Sicurezza dei dati", "Datensicherheit"), L("Safe permissions", "Permessi sicuri", "Sichere Berechtigungen")] } } },
  ] },

  "mcp-servers": { steps: [
    { caption: L("A filesystem MCP server wraps one folder, ~/project, and exposes list_files, read_file and search. Everything outside that folder is invisible to the assistant.", "Un server MCP per il filesystem incapsula una cartella, ~/project, ed espone list_files, read_file e search. Tutto ciò che è fuori da quella cartella è invisibile all'assistente.", "Ein Dateisystem-MCP-Server kapselt einen Ordner, ~/project, und stellt list_files, read_file und search bereit. Alles außerhalb dieses Ordners ist für den Assistenten unsichtbar."),
      viz: { kind: "stack", layers: [
        { icon: "🤖", label: L("Assistant", "Assistente", "Assistent"), sub: L("sees 3 tools", "vede 3 tool", "sieht 3 Tools") },
        { icon: "🖥️", label: L("Filesystem server", "Server filesystem", "Dateisystem-Server"), sub: L("list · read · search", "list · read · search", "list · read · search"), tone: "active" },
        { icon: "📁", label: L("~/project", "~/project", "~/project"), sub: L("only this folder", "solo questa cartella", "nur dieser Ordner"), tone: "good" } ] } },
    { caption: L("On startup the server announces capabilities with schemas. The host learns read_file needs a path string — before the model ever tries to call it.", "All'avvio il server annuncia le capacità con gli schemi. L'host apprende che read_file richiede una stringa path, prima che il modello provi a chiamarlo.", "Beim Start kündigt der Server seine Fähigkeiten mit Schemata an. Der Host erfährt, dass read_file einen Pfad-String braucht — bevor das Modell ihn je aufzurufen versucht."),
      viz: { kind: "table", headers: [L("Primitive", "Primitiva", "Primitiv"), L("Example", "Esempio", "Beispiel")], rows: [
        [L("Tool", "Tool", "Tool"), "read_file(path: string)"],
        [L("Resource", "Risorsa", "Ressource"), "file:///project/README.md"],
        [L("Prompt", "Prompt", "Prompt"), L("'explain this module'", "«spiega questo modulo»", "„Erkläre dieses Modul“")] ] } },
    { caption: L("A request arrives as JSON-RPC with an id, the server checks the path is inside ~/project, reads it, and replies with the same id. A path like ../../etc/passwd is rejected.", "Una richiesta arriva come JSON-RPC con un id, il server controlla che il percorso sia dentro ~/project, lo legge e risponde con lo stesso id. Un percorso come ../../etc/passwd viene rifiutato.", "Eine Anfrage kommt als JSON-RPC mit einer id, der Server prüft, ob der Pfad in ~/project liegt, liest ihn und antwortet mit derselben id. Ein Pfad wie ../../etc/passwd wird abgelehnt."),
      viz: { kind: "formula", lines: ['→ {"jsonrpc":"2.0","id":7,', '   "method":"tools/call",', '   "params":{"name":"read_file",', '     "arguments":{"path":"src/app.ts"}}}', '← {"jsonrpc":"2.0","id":7,', '   "result":{"content":"…code…"}}'] } },
    { caption: L("Transport is a deployment choice: local servers run as a subprocess over stdio; remote servers answer over HTTP and need authentication, e.g. an OAuth token per user.", "Il trasporto è una scelta di deployment: i server locali girano come sottoprocesso via stdio; quelli remoti rispondono via HTTP e richiedono autenticazione, ad esempio un token OAuth per utente.", "Der Transport ist eine Deployment-Entscheidung: Lokale Server laufen als Unterprozess über stdio; Remote-Server antworten über HTTP und brauchen Authentifizierung, etwa ein OAuth-Token pro Nutzerin."),
      viz: { kind: "compare",
        left: { title: L("Local (stdio)", "Locale (stdio)", "Lokal (stdio)"), lines: [L("Subprocess on your machine", "Sottoprocesso sulla tua macchina", "Unterprozess auf deinem Rechner"), L("Your file permissions", "I tuoi permessi sui file", "Deine Dateirechte"), L("No network needed", "Nessuna rete necessaria", "Kein Netzwerk nötig")] },
        right: { title: L("Remote (HTTP)", "Remoto (HTTP)", "Remote (HTTP)"), lines: [L("Hosted service", "Servizio ospitato", "Gehosteter Dienst"), L("OAuth per user", "OAuth per utente", "OAuth pro Nutzerin"), L("Shared, always on", "Condiviso, sempre attivo", "Geteilt, immer an")] } } },
    { caption: L("Installing a server means running someone else's code with your credentials. Least privilege: read-only, one folder, no shell — expand only when a task truly needs it.", "Installare un server significa eseguire codice altrui con le tue credenziali. Privilegio minimo: sola lettura, una cartella, niente shell — allarga solo quando un compito lo richiede davvero.", "Einen Server zu installieren heißt, fremden Code mit deinen Zugangsdaten auszuführen. Geringste Rechte: nur Lesen, ein Ordner, keine Shell — erweitern nur, wenn eine Aufgabe es wirklich braucht."),
      viz: { kind: "bars", bars: [
        { label: L("Read ~/project", "Leggi ~/project", "~/project lesen"), value: 1, display: "allowed", tone: "good" },
        { label: L("Write files", "Scrivi file", "Dateien schreiben"), value: 0.15, display: "ask first", tone: "warn" },
        { label: L("Shell / whole disk", "Shell / intero disco", "Shell / ganze Platte"), value: 0.02, display: "denied", tone: "bad" } ] } },
  ] },

  "mcp-clients-hosts": { steps: [
    { caption: L("An IDE is the host: the app Marco sees. Inside it, three MCP clients each hold one connection — to a Git server, a database server and a docs server.", "Un IDE è l'host: l'app che Marco vede. Dentro, tre client MCP mantengono ciascuno una connessione: a un server Git, uno di database e uno di documentazione.", "Eine IDE ist der Host: die App, die Marco sieht. Darin halten drei MCP-Clients je eine Verbindung — zu einem Git-Server, einem Datenbank-Server und einem Doku-Server."),
      viz: { kind: "tree", levels: [
        [{ label: L("Host: IDE", "Host: IDE", "Host: IDE"), sub: L("model + UI + consent", "modello + UI + consenso", "Modell + UI + Zustimmung"), tone: "active" }],
        [{ label: L("Client 1", "Client 1", "Client 1") }, { label: L("Client 2", "Client 2", "Client 2") }, { label: L("Client 3", "Client 3", "Client 3") }],
        [{ label: L("Git server", "Server Git", "Git-Server") }, { label: L("DB server", "Server DB", "DB-Server") }, { label: L("Docs server", "Server docs", "Doku-Server") }] ] } },
    { caption: L("At startup each client handshakes with its server: initialize exchanges protocol versions, then tools/list collects what that server offers. Three handshakes, three isolated channels.", "All'avvio ogni client fa l'handshake con il suo server: initialize scambia le versioni del protocollo, poi tools/list raccoglie ciò che quel server offre. Tre handshake, tre canali isolati.", "Beim Start macht jeder Client den Handshake mit seinem Server: initialize tauscht Protokollversionen aus, dann sammelt tools/list, was dieser Server anbietet. Drei Handshakes, drei isolierte Kanäle."),
      viz: { kind: "sequence", items: [
        { label: L("initialize", "initialize", "initialize"), sub: L("versions + capabilities", "versioni + capacità", "Versionen + Fähigkeiten"), tone: "done" },
        { label: L("tools/list", "tools/list", "tools/list"), sub: L("git: 6 · db: 4 · docs: 2", "git: 6 · db: 4 · docs: 2", "git: 6 · db: 4 · docs: 2"), tone: "done" },
        { label: L("Ready", "Pronto", "Bereit"), sub: L("12 tools total", "12 tool in totale", "12 Tools gesamt"), tone: "active" } ] } },
    { caption: L("The model sees all 12 tools together and picks freely — but routing stays per-client. A DB query can never accidentally travel down the Git connection.", "Il modello vede tutti i 12 tool insieme e sceglie liberamente, ma l'instradamento resta per client. Una query DB non può mai viaggiare per errore sulla connessione Git.", "Das Modell sieht alle 12 Tools gemeinsam und wählt frei — aber das Routing bleibt pro Client. Eine DB-Abfrage kann nie versehentlich über die Git-Verbindung laufen."),
      viz: { kind: "table", headers: [L("Model picks", "Il modello sceglie", "Modell wählt"), L("Routed via", "Instradato via", "Geroutet über")], rows: [
        ["git_log", "Client 1 → Git"],
        ["run_query", "Client 2 → DB"],
        ["search_docs", "Client 3 → Docs"] ], highlightRow: 1 } },
    { caption: L("The host, not the client, owns consent: when the DB server wants to run a DELETE, the IDE pops an approval dialog. The client merely carries the message.", "L'host, non il client, possiede il consenso: quando il server DB vuole eseguire un DELETE, l'IDE mostra una finestra di approvazione. Il client trasporta solo il messaggio.", "Der Host, nicht der Client, besitzt die Zustimmung: Will der DB-Server ein DELETE ausführen, zeigt die IDE einen Freigabedialog. Der Client trägt nur die Nachricht."),
      viz: { kind: "flow", items: [
        { label: L("DB server requests", "Il server DB chiede", "DB-Server fordert an"), sub: L("DELETE FROM users…", "DELETE FROM users…", "DELETE FROM users…") },
        { icon: "🖥️", label: L("Host asks Marco", "L'host chiede a Marco", "Host fragt Marco"), sub: L("approve / deny", "approva / nega", "freigeben / ablehnen"), tone: "warn" },
        { label: L("Client carries verdict", "Il client porta il verdetto", "Client trägt Urteil"), tone: "active" } ] } },
    { caption: L("'Client' does not mean the customer. Marco talks to the host; clients are invisible plumbing, one per server, which is exactly what keeps each server's view limited.", "«Client» non significa il cliente. Marco parla con l'host; i client sono idraulica invisibile, uno per server, ed è proprio questo a limitare la vista di ogni server.", "„Client“ bedeutet nicht die Kundin. Marco spricht mit dem Host; Clients sind unsichtbare Klempnerei, einer pro Server — genau das begrenzt die Sicht jedes Servers."),
      viz: { kind: "compare",
        left: { title: L("Common mix-up", "Confusione comune", "Häufige Verwechslung"), tone: "bad", lines: [L("Client = the user", "Client = l'utente", "Client = die Nutzerin"), L("Client = their laptop", "Client = il suo laptop", "Client = ihr Laptop")] },
        right: { title: L("Actually", "In realtà", "Tatsächlich"), tone: "good", lines: [L("Host = the app Marco uses", "Host = l'app che usa Marco", "Host = die App, die Marco nutzt"), L("Client = 1 connection inside it", "Client = 1 connessione dentro", "Client = 1 Verbindung darin")] } } },
  ] },

  "multi-agent-systems": { steps: [
    { caption: L("Task: a market report. An orchestrator splits it into roles with distinct prompts and tools: Researcher (web), Analyst (calculator + data), Writer (no tools), Reviewer (sources only).", "Compito: un rapporto di mercato. Un orchestratore lo divide in ruoli con prompt e strumenti distinti: Ricercatore (web), Analista (calcolatrice + dati), Scrittore (nessuno strumento), Revisore (solo fonti).", "Aufgabe: ein Marktbericht. Ein Orchestrator teilt sie in Rollen mit eigenen Prompts und Tools: Recherche (Web), Analyse (Rechner + Daten), Schreiben (keine Tools), Prüfung (nur Quellen)."),
      viz: { kind: "tree", levels: [
        [{ label: L("Orchestrator", "Orchestratore", "Orchestrator"), sub: L("assigns + merges", "assegna + fonde", "verteilt + führt zusammen"), tone: "active" }],
        [{ label: L("Researcher", "Ricercatore", "Recherche"), sub: L("web", "web", "web") }, { label: L("Analyst", "Analista", "Analyse"), sub: L("data", "dati", "Daten") }, { label: L("Writer", "Scrittore", "Schreiben") }, { label: L("Reviewer", "Revisore", "Prüfung"), sub: L("sources", "fonti", "Quellen") }] ] } },
    { caption: L("Agents communicate through structured messages, not telepathy: Researcher sends 12 sourced facts; Analyst replies with 3 computed growth rates. Anything not in the message is lost.", "Gli agenti comunicano con messaggi strutturati, non per telepatia: il Ricercatore invia 12 fatti con fonti; l'Analista risponde con 3 tassi di crescita calcolati. Ciò che non è nel messaggio è perso.", "Agenten kommunizieren über strukturierte Nachrichten, nicht per Telepathie: Die Recherche sendet 12 belegte Fakten; die Analyse antwortet mit 3 berechneten Wachstumsraten. Was nicht in der Nachricht steht, geht verloren."),
      viz: { kind: "sequence", items: [
        { label: L("Researcher → all", "Ricercatore → tutti", "Recherche → alle"), sub: L("12 facts + URLs", "12 fatti + URL", "12 Fakten + URLs"), tone: "done" },
        { label: L("Analyst → Writer", "Analista → Scrittore", "Analyse → Schreiben"), sub: L("+8.2% · +3.1% · −1.4%", "+8.2% · +3.1% · −1.4%", "+8.2% · +3.1% · −1.4%"), tone: "done" },
        { label: L("Writer → Reviewer", "Scrittore → Revisore", "Schreiben → Prüfung"), sub: L("draft, 900 words", "bozza, 900 parole", "Entwurf, 900 Wörter"), tone: "active" } ] } },
    { caption: L("The Reviewer checks every claim against the sources and rejects 2 of 14: one number was mis-copied, one claim had no source. The draft loops back for a fix.", "Il Revisore controlla ogni affermazione rispetto alle fonti e ne respinge 2 su 14: un numero copiato male, un'affermazione senza fonte. La bozza torna indietro per la correzione.", "Die Prüfung kontrolliert jede Aussage gegen die Quellen und lehnt 2 von 14 ab: eine Zahl falsch kopiert, eine Aussage ohne Quelle. Der Entwurf geht zur Korrektur zurück."),
      viz: { kind: "flow", loop: true, items: [
        { label: L("Draft", "Bozza", "Entwurf"), sub: L("14 claims", "14 affermazioni", "14 Aussagen") },
        { label: L("Reviewer", "Revisore", "Prüfung"), sub: L("2 rejected ✗", "2 respinte ✗", "2 abgelehnt ✗"), tone: "warn" },
        { label: L("Fix + resubmit", "Correggi + reinvia", "Korrigieren + erneut"), tone: "active" } ] },
      stats: [[L("Claims checked", "Affermazioni controllate", "Geprüfte Aussagen"), "14"], [L("Rejected", "Respinte", "Abgelehnt"), "2"]] },
    { caption: L("The bill: 4 agents used 48,000 tokens where one agent needed about 15,000. Parallelism and specialisation must earn that 3× cost — for a short question they never do.", "Il conto: 4 agenti hanno usato 48.000 token dove un agente ne richiedeva circa 15.000. Parallelismo e specializzazione devono ripagare quel costo 3×: per una domanda breve non lo fanno mai.", "Die Rechnung: 4 Agenten nutzten 48.000 Token, wo ein Agent etwa 15.000 brauchte. Parallelität und Spezialisierung müssen diese 3× Kosten verdienen — bei einer kurzen Frage tun sie das nie."),
      viz: { kind: "bars", bars: [
        { label: L("1 agent", "1 agente", "1 Agent"), value: 0.31, display: "15k tok", tone: "good" },
        { label: L("4 agents", "4 agenti", "4 Agenten"), value: 1, display: "48k tok", tone: "warn" } ] } },
    { caption: L("Errors also propagate: if the Researcher's fact #7 is wrong, Analyst and Writer build on it confidently. Clear interfaces and a reviewer matter more than agent count.", "Anche gli errori si propagano: se il fatto n. 7 del Ricercatore è sbagliato, Analista e Scrittore ci costruiscono sopra con sicurezza. Interfacce chiare e un revisore contano più del numero di agenti.", "Auch Fehler propagieren: Ist Fakt Nr. 7 der Recherche falsch, bauen Analyse und Schreiben zuversichtlich darauf auf. Klare Schnittstellen und eine Prüfung zählen mehr als die Agentenzahl."),
      viz: { kind: "compare",
        left: { title: L("Use multi-agent when", "Usa multi-agente quando", "Multi-Agenten, wenn"), tone: "good", lines: [L("Sub-tasks run in parallel", "Sotto-compiti in parallelo", "Teilaufgaben parallel laufen"), L("Roles need different tools", "Ruoli con strumenti diversi", "Rollen verschiedene Tools brauchen"), L("Independent review helps", "Revisione indipendente aiuta", "Unabhängige Prüfung hilft")] },
        right: { title: L("Use one agent when", "Usa un agente quando", "Ein Agent, wenn"), lines: [L("Task is short / sequential", "Compito breve / sequenziale", "Aufgabe kurz / sequenziell"), L("Context must stay whole", "Il contesto deve restare intero", "Kontext ganz bleiben muss"), L("Budget is tight", "Budget limitato", "Budget knapp ist")] } } },
  ] },

  "agent-harness": { steps: [
    { caption: L("Same model, two harnesses: raw chat forgets, loops and cannot act; wrapped in a harness it gets tools, memory, limits and logging. Reliability lives mostly in the wrapper.", "Stesso modello, due harness: la chat grezza dimentica, gira a vuoto e non può agire; avvolta in un harness ottiene strumenti, memoria, limiti e logging. L'affidabilità vive soprattutto nell'involucro.", "Gleiches Modell, zwei Harnesses: Roher Chat vergisst, läuft im Kreis und kann nicht handeln; in ein Harness gehüllt bekommt er Tools, Gedächtnis, Grenzen und Logging. Zuverlässigkeit lebt meist in der Hülle."),
      viz: { kind: "stack", layers: [
        { icon: "📜", label: L("Logging + traces", "Logging + tracce", "Logging + Spuren") },
        { icon: "🛡️", label: L("Permissions + sandbox", "Permessi + sandbox", "Berechtigungen + Sandbox"), tone: "active" },
        { icon: "🛠️", label: L("Tools + loop + memory", "Strumenti + loop + memoria", "Tools + Schleife + Gedächtnis") },
        { icon: "🧠", label: L("Model", "Modello", "Modell"), sub: L("unchanged weights", "pesi invariati", "unveränderte Gewichte") } ] } },
    { caption: L("Each turn the harness assembles the context: system prompt, history, retrieved files and tool definitions — 8,200 tokens here. The model only ever sees what the harness puts in.", "A ogni turno l'harness assembla il contesto: prompt di sistema, cronologia, file recuperati e definizioni degli strumenti — qui 8.200 token. Il modello vede solo ciò che l'harness inserisce.", "In jeder Runde stellt das Harness den Kontext zusammen: System-Prompt, Verlauf, abgerufene Dateien und Tool-Definitionen — hier 8.200 Token. Das Modell sieht nur, was das Harness hineinlegt."),
      viz: { kind: "bars", bars: [
        { label: L("System prompt", "Prompt di sistema", "System-Prompt"), value: 0.12, display: "1,000 tok" },
        { label: L("History", "Cronologia", "Verlauf"), value: 0.39, display: "3,200 tok" },
        { label: L("Retrieved files", "File recuperati", "Abgerufene Dateien"), value: 0.34, display: "2,800 tok" },
        { label: L("Tool definitions", "Definizioni strumenti", "Tool-Definitionen"), value: 0.15, display: "1,200 tok", tone: "active" } ] } },
    { caption: L("Every action is mediated against an allowlist: read_file passes, run_tests passes, delete_file needs Marco's approval, curl to an unknown host is denied outright.", "Ogni azione è mediata da una allowlist: read_file passa, run_tests passa, delete_file richiede l'approvazione di Marco, curl verso un host sconosciuto è negato del tutto.", "Jede Aktion wird gegen eine Allowlist vermittelt: read_file geht durch, run_tests geht durch, delete_file braucht Marcos Freigabe, curl zu einem unbekannten Host wird rundweg verweigert."),
      viz: { kind: "table", headers: [L("Requested action", "Azione richiesta", "Angeforderte Aktion"), L("Harness verdict", "Verdetto harness", "Harness-Urteil")], rows: [
        ["read_file(src/app.ts)", "✓ allow"],
        ["run_tests()", "✓ allow"],
        ["delete_file(old.db)", "⏸ ask Marco"],
        ["curl evil.example", "✗ deny"] ], highlightRow: 2 } },
    { caption: L("Budgets are enforced in code, not in the prompt: 14 of 20 steps and €0.31 of €0.50 used. A prompt saying 'please stop soon' cannot stop a runaway loop; a counter can.", "I budget sono imposti nel codice, non nel prompt: usati 14 passi su 20 e 0,31 € su 0,50 €. Un prompt che dice «fermati presto» non ferma un loop fuori controllo; un contatore sì.", "Budgets werden im Code erzwungen, nicht im Prompt: 14 von 20 Schritten und 0,31 € von 0,50 € genutzt. Ein Prompt mit „Bitte bald stoppen“ stoppt keine außer Kontrolle geratene Schleife; ein Zähler schon."),
      viz: { kind: "gauge", label: L("Cost budget", "Budget costi", "Kostenbudget"), value: 0.62, display: "€0.31 / €0.50", threshold: 1, tone: "warn" },
      stats: [[L("Steps", "Passi", "Schritte"), "14 / 20"], [L("Timeout", "Timeout", "Timeout"), "10 min"]] },
    { caption: L("When a tool fails, the harness recovers: the API call times out, it retries twice with backoff, truncates a 40,000-line log to 200 lines, and logs the whole trace for debugging.", "Quando uno strumento fallisce, l'harness recupera: la chiamata API va in timeout, riprova due volte con backoff, tronca un log di 40.000 righe a 200 e registra l'intera traccia per il debug.", "Scheitert ein Tool, erholt sich das Harness: Der API-Aufruf läuft in ein Timeout, es wiederholt zweimal mit Backoff, kürzt ein 40.000-zeiliges Log auf 200 Zeilen und protokolliert die ganze Spur zum Debuggen."),
      viz: { kind: "timeline", events: [
        { label: L("API timeout", "Timeout API", "API-Timeout"), sub: L("30 s", "30 s", "30 s"), tone: "bad" },
        { label: L("Retry ×2", "Riprova ×2", "Wiederholung ×2"), sub: L("backoff 1s, 4s", "backoff 1s, 4s", "Backoff 1s, 4s"), tone: "warn" },
        { label: L("Log truncated", "Log troncato", "Log gekürzt"), sub: L("40,000 → 200 lines", "40,000 → 200 lines", "40,000 → 200 lines") },
        { label: L("Trace saved", "Traccia salvata", "Spur gespeichert"), sub: L("auditable", "verificabile", "prüfbar"), tone: "good" } ] } },
  ] },
};
