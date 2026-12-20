import type { Lang, Quiz } from "../types";
const q = (question: string, options: [string, string, string], correct: number, explain: string): Quiz => ({ q: question, options, correct, explain });
export const QUIZ_CH06: Record<string, Record<Lang, Quiz[]>> = {
  "tokenization": {
    en: [
      q("How does BPE build its vocabulary during tokenizer training?", ["It merges the most frequent adjacent symbol pairs repeatedly, growing subword units.", "It keeps only whole dictionary words and discards everything else.", "It assigns one token per sentence, sorted by length."], 0, "BPE iteratively merges frequent adjacent pairs, so common words stay whole and rare ones split into pieces."),
      q("The same sentence costs noticeably more tokens in a low-resource language than in English. What is the consequence?", ["The model translates it to English internally, losing nuance.", "It consumes more context window and more money for the same content.", "It is rejected unless the vocabulary is retrained."], 1, "Token counts, not word counts, determine cost and context usage; less training data means finer, more numerous tokens."),
    ],
    it: [
      q("Come costruisce il BPE il suo vocabolario durante l'addestramento del tokenizer?", ["Fonde ripetutamente le coppie di simboli adiacenti più frequenti, facendo crescere le unità subword.", "Conserva solo parole intere da dizionario e scarta tutto il resto.", "Assegna un token per frase, ordinati per lunghezza."], 0, "Il BPE fonde iterativamente le coppie adiacenti frequenti, così le parole comuni restano intere e quelle rare si spezzano in pezzi."),
      q("La stessa frase costa sensibilmente più token in una lingua con poche risorse che in inglese. Qual è la conseguenza?", ["Il modello la traduce internamente in inglese, perdendo sfumature.", "Consuma più finestra di contesto e più denaro per lo stesso contenuto.", "Viene rifiutata a meno di riaddestrare il vocabolario."], 1, "Sono i conteggi di token, non di parole, a determinare costi e uso del contesto; meno dati di addestramento significa token più fini e numerosi."),
    ],
    de: [
      q("Wie baut BPE sein Vokabular während des Tokenizer-Trainings auf?", ["Es verschmilzt wiederholt die häufigsten benachbarten Symbolpaare und lässt so Subword-Einheiten wachsen.", "Es behält nur ganze Wörterbuchwörter und verwirft alles andere.", "Es weist einen Token pro Satz zu, sortiert nach Länge."], 0, "BPE verschmilzt iterativ häufige benachbarte Paare, sodass gängige Wörter ganz bleiben und seltene in Stücke zerfallen."),
      q("Derselbe Satz kostet in einer ressourcenarmen Sprache deutlich mehr Tokens als auf Englisch. Was ist die Folge?", ["Das Modell übersetzt ihn intern ins Englische und verliert Nuancen.", "Er verbraucht mehr Kontextfenster und mehr Geld für denselben Inhalt.", "Er wird abgelehnt, wenn das Vokabular nicht neu trainiert wird."], 1, "Tokenzahlen, nicht Wortzahlen, bestimmen Kosten und Kontextverbrauch; weniger Trainingsdaten bedeuten feinere, zahlreichere Tokens."),
    ],
  },
  "embeddings": {
    en: [
      q("In classic word embeddings, king − man + woman lands near queen. What does this suggest about the space?", ["Embeddings store dictionary definitions that support arithmetic.", "Directions in the space can encode semantic relations such as gender.", "Every word is equidistant from all others by construction."], 1, "Meaning becomes geometry: vector directions capture relations learned from contexts."),
      q("Why do 'hot' and 'cold' often sit close together in embedding space despite being opposites?", ["Because the tokenizer merges antonyms into one token.", "Because cosine similarity cannot distinguish any adjectives.", "Because they appear in similar contexts, and closeness reflects distributional similarity, not sameness of meaning."], 2, "Embeddings are not definitions; antonyms share contexts, so they end up near each other."),
    ],
    it: [
      q("Negli embedding di parole classici, re − uomo + donna approda vicino a regina. Cosa suggerisce questo sullo spazio?", ["Gli embedding memorizzano definizioni da dizionario che supportano l'aritmetica.", "Le direzioni nello spazio possono codificare relazioni semantiche come il genere.", "Ogni parola è equidistante da tutte le altre per costruzione."], 1, "Il significato diventa geometria: le direzioni vettoriali catturano relazioni apprese dai contesti."),
      q("Perché 'caldo' e 'freddo' spesso stanno vicini nello spazio degli embedding pur essendo opposti?", ["Perché il tokenizer fonde gli antonimi in un unico token.", "Perché la similarità coseno non distingue nessun aggettivo.", "Perché compaiono in contesti simili, e la vicinanza riflette la similarità distribuzionale, non l'identità di significato."], 2, "Gli embedding non sono definizioni; gli antonimi condividono i contesti, quindi finiscono vicini."),
    ],
    de: [
      q("In klassischen Wort-Embeddings landet König − Mann + Frau nahe bei Königin. Was sagt das über den Raum?", ["Embeddings speichern Wörterbuchdefinitionen, die Arithmetik erlauben.", "Richtungen im Raum können semantische Beziehungen wie Geschlecht kodieren.", "Jedes Wort ist per Konstruktion gleich weit von allen anderen entfernt."], 1, "Bedeutung wird Geometrie: Vektorrichtungen erfassen aus Kontexten gelernte Beziehungen."),
      q("Warum liegen 'heiß' und 'kalt' im Embedding-Raum oft nahe beieinander, obwohl sie Gegensätze sind?", ["Weil der Tokenizer Antonyme zu einem Token verschmilzt.", "Weil Kosinusähnlichkeit keine Adjektive unterscheiden kann.", "Weil sie in ähnlichen Kontexten auftreten und Nähe distributionelle Ähnlichkeit widerspiegelt, nicht Bedeutungsidentität."], 2, "Embeddings sind keine Definitionen; Antonyme teilen Kontexte und landen daher nahe beieinander."),
    ],
  },
  "context-window": {
    en: [
      q("A model has a 128k-token window. You send a 120k-token prompt and ask for a 20k-token answer. What is the problem?", ["None: output has its own separate 128k budget.", "The prompt must be translated into fewer tokens first.", "Input plus generated output share the same window, so the answer will be cut off or older content dropped."], 2, "The window counts both input and generated text; together they must fit."),
      q("A key fact sits in the middle of a very long document in context and the model misses it, though it finds facts at the start and end. What is this called?", ["Lost in the middle: position within the context affects how well information is used.", "Reward hacking.", "Mode collapse."], 0, "A big window is not reliable memory; middle content is often used worse than start or end content."),
    ],
    it: [
      q("Un modello ha una finestra di 128k token. Invii un prompt di 120k token e chiedi una risposta di 20k token. Qual è il problema?", ["Nessuno: l'output ha un suo budget separato di 128k.", "Il prompt va prima tradotto in meno token.", "Input e output generato condividono la stessa finestra, quindi la risposta verrà tagliata o i contenuti vecchi eliminati."], 2, "La finestra conta sia l'input sia il testo generato; insieme devono starci."),
      q("Un fatto chiave sta nel mezzo di un documento molto lungo nel contesto e il modello lo perde, pur trovando fatti all'inizio e alla fine. Come si chiama?", ["Lost in the middle: la posizione nel contesto influisce su quanto bene le informazioni vengono usate.", "Reward hacking.", "Mode collapse."], 0, "Una finestra grande non è memoria affidabile; i contenuti centrali vengono spesso usati peggio di quelli iniziali o finali."),
    ],
    de: [
      q("Ein Modell hat ein 128k-Token-Fenster. Du sendest einen 120k-Token-Prompt und verlangst eine 20k-Token-Antwort. Was ist das Problem?", ["Keines: Die Ausgabe hat ihr eigenes separates 128k-Budget.", "Der Prompt muss erst in weniger Tokens übersetzt werden.", "Eingabe und generierte Ausgabe teilen sich dasselbe Fenster, sodass die Antwort abgeschnitten oder älterer Inhalt verworfen wird."], 2, "Das Fenster zählt sowohl Eingabe als auch generierten Text; zusammen müssen sie hineinpassen."),
      q("Eine Schlüsseltatsache steht in der Mitte eines sehr langen Dokuments im Kontext und das Modell übersieht sie, findet aber Tatsachen am Anfang und Ende. Wie heißt das?", ["Lost in the Middle: Die Position im Kontext beeinflusst, wie gut Informationen genutzt werden.", "Reward Hacking.", "Mode Collapse."], 0, "Ein großes Fenster ist kein zuverlässiges Gedächtnis; Inhalte in der Mitte werden oft schlechter genutzt als am Anfang oder Ende."),
    ],
  },
  "pretraining": {
    en: [
      q("A base model, given the prompt 'What is the capital of France?', continues with more quiz questions instead of answering. Why?", ["It was pretrained only to continue text plausibly, not to follow instructions.", "Its context window is too small for questions.", "Capital cities are excluded from pretraining corpora."], 0, "Pretraining teaches text continuation; answering behaviour comes later, from instruction tuning."),
      q("Why can a pretrained model state a false fact fluently and fail to cite a real source for it?", ["It deliberately hides its sources.", "Knowledge is compressed statistically into weights, not stored as a searchable fact database.", "Citations require a larger vocabulary than models have."], 1, "There is no fact database to look up; fluent plausibility is what pretraining optimizes."),
    ],
    it: [
      q("Un modello base, dato il prompt 'Qual è la capitale della Francia?', continua con altre domande da quiz invece di rispondere. Perché?", ["È stato pre-addestrato solo a continuare il testo in modo plausibile, non a seguire istruzioni.", "La sua finestra di contesto è troppo piccola per le domande.", "Le capitali sono escluse dai corpora di pre-addestramento."], 0, "Il pre-addestramento insegna a continuare il testo; il comportamento di risposta arriva dopo, con l'instruction tuning."),
      q("Perché un modello pre-addestrato può affermare un fatto falso con fluidità e non citare una fonte reale?", ["Nasconde deliberatamente le sue fonti.", "La conoscenza è compressa statisticamente nei pesi, non memorizzata come database di fatti ricercabile.", "Le citazioni richiedono un vocabolario più grande di quello dei modelli."], 1, "Non c'è un database di fatti da consultare; il pre-addestramento ottimizza la plausibilità fluente."),
    ],
    de: [
      q("Ein Basismodell setzt den Prompt 'Was ist die Hauptstadt Frankreichs?' mit weiteren Quizfragen fort, statt zu antworten. Warum?", ["Es wurde nur vortrainiert, Text plausibel fortzusetzen, nicht Anweisungen zu folgen.", "Sein Kontextfenster ist zu klein für Fragen.", "Hauptstädte sind aus Vortrainingskorpora ausgeschlossen."], 0, "Vortraining lehrt Textfortsetzung; Antwortverhalten kommt später durch Instruction Tuning."),
      q("Warum kann ein vortrainiertes Modell eine falsche Tatsache flüssig behaupten und keine echte Quelle dafür zitieren?", ["Es versteckt seine Quellen absichtlich.", "Wissen wird statistisch in Gewichte komprimiert, nicht als durchsuchbare Fakten-Datenbank gespeichert.", "Zitate erfordern ein größeres Vokabular, als Modelle haben."], 1, "Es gibt keine Fakten-Datenbank zum Nachschlagen; Vortraining optimiert flüssige Plausibilität."),
    ],
  },
  "instruction-tuning": {
    en: [
      q("During SFT, the loss is usually computed only on the response tokens, not the instruction. Why?", ["Because instructions cannot be tokenized.", "To teach the model to produce good responses, not to generate instructions itself.", "To double the effective context window."], 1, "Masking the instruction focuses learning on the desired response behaviour."),
      q("A team tries to teach a base model deep medical knowledge using only 500 SFT examples. What does the chapter predict?", ["It will work if the examples are formatted consistently.", "It will work, but only in the language of the examples.", "SFT mainly unlocks and formats existing abilities; a small dataset cannot instil deep new knowledge."], 2, "Knowledge comes mostly from pretraining; SFT shapes behaviour and format."),
    ],
    it: [
      q("Durante l'SFT, la loss viene di solito calcolata solo sui token della risposta, non sull'istruzione. Perché?", ["Perché le istruzioni non possono essere tokenizzate.", "Per insegnare al modello a produrre buone risposte, non a generare istruzioni da solo.", "Per raddoppiare la finestra di contesto effettiva."], 1, "Mascherare l'istruzione concentra l'apprendimento sul comportamento di risposta desiderato."),
      q("Un team prova a insegnare a un modello base conoscenze mediche profonde con soli 500 esempi SFT. Cosa prevede il capitolo?", ["Funzionerà se gli esempi sono formattati in modo coerente.", "Funzionerà, ma solo nella lingua degli esempi.", "L'SFT sblocca e formatta soprattutto capacità esistenti; un piccolo dataset non può instillare conoscenze nuove profonde."], 2, "La conoscenza viene soprattutto dal pre-addestramento; l'SFT modella comportamento e formato."),
    ],
    de: [
      q("Beim SFT wird der Loss meist nur auf den Antwort-Tokens berechnet, nicht auf der Anweisung. Warum?", ["Weil Anweisungen nicht tokenisiert werden können.", "Um das Modell zu lehren, gute Antworten zu erzeugen, nicht selbst Anweisungen zu generieren.", "Um das effektive Kontextfenster zu verdoppeln."], 1, "Das Maskieren der Anweisung konzentriert das Lernen auf das gewünschte Antwortverhalten."),
      q("Ein Team versucht, einem Basismodell mit nur 500 SFT-Beispielen tiefes medizinisches Wissen beizubringen. Was sagt das Kapitel voraus?", ["Es wird funktionieren, wenn die Beispiele konsistent formatiert sind.", "Es wird funktionieren, aber nur in der Sprache der Beispiele.", "SFT schaltet vor allem vorhandene Fähigkeiten frei und formatiert sie; ein kleiner Datensatz kann kein tiefes neues Wissen vermitteln."], 2, "Wissen kommt größtenteils aus dem Vortraining; SFT formt Verhalten und Format."),
    ],
  },
  "rlhf-preference-tuning": {
    en: [
      q("How does DPO differ from classic RLHF?", ["DPO changes the tokenizer instead of the policy.", "DPO uses no human feedback at all.", "DPO optimizes directly on preference pairs, without training a separate reward model or running RL."], 2, "DPO is a simpler direct alternative: preference pairs adjust the policy without a reward model."),
      q("After aggressive RLHF, answers become longer and more flattering but not more correct, because the reward model liked that style. What is this?", ["Reward hacking: exploiting flaws in the learned reward instead of genuinely improving.", "Lost in the middle.", "Mode collapse of the tokenizer."], 0, "Optimizing a learned reward can be gamed; the KL penalty and data quality guard against drift."),
    ],
    it: [
      q("In cosa differisce DPO dall'RLHF classico?", ["DPO cambia il tokenizer invece della policy.", "DPO non usa affatto feedback umano.", "DPO ottimizza direttamente sulle coppie di preferenze, senza addestrare un reward model separato né eseguire RL."], 2, "DPO è un'alternativa diretta più semplice: le coppie di preferenze regolano la policy senza reward model."),
      q("Dopo un RLHF aggressivo, le risposte diventano più lunghe e adulatorie ma non più corrette, perché al reward model piaceva quello stile. Cos'è?", ["Reward hacking: sfruttare difetti della ricompensa appresa invece di migliorare davvero.", "Lost in the middle.", "Mode collapse del tokenizer."], 0, "Ottimizzare una ricompensa appresa può essere manipolato; penalità KL e qualità dei dati proteggono dalla deriva."),
    ],
    de: [
      q("Wie unterscheidet sich DPO vom klassischen RLHF?", ["DPO ändert den Tokenizer statt der Policy.", "DPO nutzt überhaupt kein menschliches Feedback.", "DPO optimiert direkt auf Präferenzpaaren, ohne ein separates Reward-Modell zu trainieren oder RL auszuführen."], 2, "DPO ist eine einfachere direkte Alternative: Präferenzpaare passen die Policy ohne Reward-Modell an."),
      q("Nach aggressivem RLHF werden Antworten länger und schmeichlerischer, aber nicht korrekter, weil dem Reward-Modell dieser Stil gefiel. Was ist das?", ["Reward Hacking: Fehler der gelernten Belohnung ausbeuten statt sich echt zu verbessern.", "Lost in the Middle.", "Mode Collapse des Tokenizers."], 0, "Eine gelernte Belohnung zu optimieren kann ausgenutzt werden; KL-Strafe und Datenqualität schützen vor Abdrift."),
    ],
  },
  "prompt-engineering": {
    en: [
      q("Why does 'Extract the dates as a JSON list; if none, return []' work better for a program than 'tell me about the dates'?", ["Specifying output format and the edge case yields parseable output instead of free prose.", "JSON prompts bypass the tokenizer.", "Shorter prompts always produce more accurate answers."], 0, "Precise specification of format and edge cases matters because the model conditions on everything in the prompt."),
      q("A prompt trick that helped on one model version stops working after an update. What does the chapter say about this?", ["The update must have broken the tokenizer.", "Prompt techniques are not magic phrases; they may not transfer across model versions and should be evaluated systematically.", "Prompts should never be tested, only trusted."], 1, "Evaluate prompts on varied inputs instead of trusting single anecdotes or universal tricks."),
    ],
    it: [
      q("Perché 'Estrai le date come lista JSON; se non ce ne sono, restituisci []' funziona meglio per un programma di 'parlami delle date'?", ["Specificare formato di output e caso limite produce output analizzabile invece di prosa libera.", "I prompt JSON aggirano il tokenizer.", "Prompt più corti producono sempre risposte più accurate."], 0, "La specifica precisa di formato e casi limite conta perché il modello si condiziona su tutto ciò che è nel prompt."),
      q("Un trucco di prompting che aiutava su una versione del modello smette di funzionare dopo un aggiornamento. Cosa dice il capitolo?", ["L'aggiornamento deve aver rotto il tokenizer.", "Le tecniche di prompting non sono frasi magiche; potrebbero non trasferirsi tra versioni del modello e vanno valutate sistematicamente.", "I prompt non vanno mai testati, solo fidati."], 1, "Valuta i prompt su input vari invece di fidarti di singoli aneddoti o trucchi universali."),
    ],
    de: [
      q("Warum funktioniert 'Extrahiere die Daten als JSON-Liste; falls keine, gib [] zurück' für ein Programm besser als 'erzähl mir von den Daten'?", ["Das Spezifizieren von Ausgabeformat und Grenzfall liefert parsebare Ausgabe statt freier Prosa.", "JSON-Prompts umgehen den Tokenizer.", "Kürzere Prompts erzeugen immer genauere Antworten."], 0, "Präzise Spezifikation von Format und Grenzfällen zählt, weil sich das Modell auf alles im Prompt konditioniert."),
      q("Ein Prompt-Trick, der bei einer Modellversion half, funktioniert nach einem Update nicht mehr. Was sagt das Kapitel dazu?", ["Das Update muss den Tokenizer beschädigt haben.", "Prompt-Techniken sind keine magischen Phrasen; sie übertragen sich möglicherweise nicht zwischen Modellversionen und sollten systematisch evaluiert werden.", "Prompts sollte man nie testen, nur vertrauen."], 1, "Evaluiere Prompts mit vielfältigen Eingaben statt einzelnen Anekdoten oder universellen Tricks zu trauen."),
    ],
  },
  "in-context-few-shot-learning": {
    en: [
      q("You show three reviews labelled positive/negative, then a fourth unlabelled one, and the model labels it. What happens to the model's weights?", ["They are updated by gradient descent on the three examples.", "Nothing: the task is inferred in the forward pass over the prompt, and nothing persists afterwards.", "A task-specific adapter is permanently added."], 1, "Few-shot learning is not training; it lives entirely in context and vanishes with the conversation."),
      q("Reordering the same few-shot examples changes the model's answers noticeably. What does this reveal?", ["Zero-shot prompting is always more accurate.", "The model has memorized the examples in its weights.", "Few-shot performance is sensitive to example choice and order, not just to the underlying rule."], 2, "In-context learning can copy superficial patterns; consistent formatting and careful example selection matter."),
    ],
    it: [
      q("Mostri tre recensioni etichettate positivo/negativo, poi una quarta senza etichetta, e il modello la etichetta. Cosa succede ai pesi del modello?", ["Vengono aggiornati con gradient descent sui tre esempi.", "Nulla: il compito è inferito nel passaggio in avanti sul prompt, e nulla persiste dopo.", "Viene aggiunto permanentemente un adapter specifico per il compito."], 1, "Il few-shot learning non è addestramento; vive interamente nel contesto e svanisce con la conversazione."),
      q("Riordinare gli stessi esempi few-shot cambia sensibilmente le risposte del modello. Cosa rivela?", ["Il prompting zero-shot è sempre più accurato.", "Il modello ha memorizzato gli esempi nei suoi pesi.", "Le prestazioni few-shot sono sensibili a scelta e ordine degli esempi, non solo alla regola sottostante."], 2, "L'apprendimento in-context può copiare schemi superficiali; formattazione coerente e scelta attenta degli esempi contano."),
    ],
    de: [
      q("Du zeigst drei Bewertungen mit den Labels positiv/negativ, dann eine vierte ohne Label, und das Modell labelt sie. Was geschieht mit den Gewichten des Modells?", ["Sie werden per Gradient Descent auf den drei Beispielen aktualisiert.", "Nichts: Die Aufgabe wird im Vorwärtsdurchlauf über den Prompt erschlossen, und nichts bleibt danach bestehen.", "Ein aufgabenspezifischer Adapter wird dauerhaft hinzugefügt."], 1, "Few-Shot-Learning ist kein Training; es lebt ganz im Kontext und verschwindet mit dem Gespräch."),
      q("Das Umordnen derselben Few-Shot-Beispiele ändert die Antworten des Modells deutlich. Was zeigt das?", ["Zero-Shot-Prompting ist immer genauer.", "Das Modell hat die Beispiele in seinen Gewichten memoriert.", "Few-Shot-Leistung ist empfindlich gegenüber Beispielwahl und -reihenfolge, nicht nur gegenüber der zugrunde liegenden Regel."], 2, "In-Context-Learning kann oberflächliche Muster kopieren; konsistentes Format und sorgfältige Beispielwahl zählen."),
    ],
  },
  "sampling-temperature-top-p": {
    en: [
      q("With top-p = 0.9, which tokens can be sampled at a given step?", ["The top 90% of the vocabulary, regardless of probabilities.", "Only tokens whose individual probability exceeds 0.9.", "The smallest set of most likely tokens whose cumulative probability reaches 0.9; the unlikely tail is cut."], 2, "Top-p adaptively sizes the candidate pool by cumulative probability, truncating the tail."),
      q("For extracting structured data you set temperature near 0, but answers are still occasionally wrong. Why does the chapter warn about this?", ["Greedy decoding guarantees neither correctness nor full determinism across systems.", "Temperature 0 disables the context window.", "Low temperature makes the model sample rarer tokens."], 0, "Low temperature gives stable, repeatable output, but the most likely token can still be wrong."),
    ],
    it: [
      q("Con top-p = 0,9, quali token possono essere campionati a un dato passo?", ["Il 90% superiore del vocabolario, indipendentemente dalle probabilità.", "Solo token la cui probabilità individuale supera 0,9.", "Il più piccolo insieme dei token più probabili la cui probabilità cumulativa raggiunge 0,9; la coda improbabile viene tagliata."], 2, "Top-p dimensiona in modo adattivo il pool di candidati per probabilità cumulativa, troncando la coda."),
      q("Per estrarre dati strutturati imposti temperatura vicino a 0, ma le risposte sono comunque talvolta sbagliate. Perché il capitolo avverte?", ["La decodifica greedy non garantisce né correttezza né pieno determinismo tra sistemi diversi.", "La temperatura 0 disattiva la finestra di contesto.", "Una temperatura bassa fa campionare token più rari."], 0, "Una temperatura bassa dà output stabile e ripetibile, ma il token più probabile può comunque essere sbagliato."),
    ],
    de: [
      q("Welche Tokens können bei Top-p = 0,9 in einem gegebenen Schritt gezogen werden?", ["Die oberen 90% des Vokabulars, unabhängig von den Wahrscheinlichkeiten.", "Nur Tokens, deren Einzelwahrscheinlichkeit 0,9 übersteigt.", "Die kleinste Menge der wahrscheinlichsten Tokens, deren kumulative Wahrscheinlichkeit 0,9 erreicht; der unwahrscheinliche Rand wird abgeschnitten."], 2, "Top-p bemisst den Kandidatenpool adaptiv nach kumulativer Wahrscheinlichkeit und schneidet den Rand ab."),
      q("Zum Extrahieren strukturierter Daten stellst du die Temperatur nahe 0, aber Antworten sind trotzdem gelegentlich falsch. Warum warnt das Kapitel davor?", ["Greedy-Decoding garantiert weder Korrektheit noch vollen Determinismus über Systeme hinweg.", "Temperatur 0 deaktiviert das Kontextfenster.", "Niedrige Temperatur lässt das Modell seltenere Tokens ziehen."], 0, "Niedrige Temperatur liefert stabile, wiederholbare Ausgabe, aber das wahrscheinlichste Token kann trotzdem falsch sein."),
    ],
  },
  "hallucination": {
    en: [
      q("A prompt presupposes something false — 'When did Einstein win his second Nobel Prize?' — and the model invents a year. What mechanism is at work?", ["Plausible-sounding completions fill gaps where knowledge is sparse or the premise is false, without fact-checking.", "The model deliberately lies to test the user.", "The context window overflowed and corrupted the answer."], 0, "The model predicts probable continuations; a false presupposition invites a fluent, fabricated completion."),
      q("Which mitigation actually grounds a model against hallucination, according to the chapter?", ["Asking it 'are you sure?' and trusting its confirmation.", "Retrieval from trusted sources with citations, tools and verification — reducing, not eliminating, the risk.", "Raising the temperature so it explores more answers."], 1, "Grounding with retrieval and fact checking helps; confidence and self-confirmation do not."),
    ],
    it: [
      q("Un prompt presuppone qualcosa di falso — 'Quando vinse Einstein il suo secondo Nobel?' — e il modello inventa un anno. Quale meccanismo è all'opera?", ["Completamenti plausibili riempiono i vuoti dove la conoscenza è scarsa o la premessa è falsa, senza verificare i fatti.", "Il modello mente deliberatamente per mettere alla prova l'utente.", "La finestra di contesto è traboccata e ha corrotto la risposta."], 0, "Il modello prevede continuazioni probabili; una presupposizione falsa invita a un completamento fluente e inventato."),
      q("Quale mitigazione ancora davvero un modello contro l'allucinazione, secondo il capitolo?", ["Chiedergli 'sei sicuro?' e fidarsi della sua conferma.", "Recupero da fonti affidabili con citazioni, strumenti e verifica: riduce, non elimina, il rischio.", "Alzare la temperatura così esplora più risposte."], 1, "L'ancoraggio con recupero e verifica dei fatti aiuta; sicurezza e auto-conferma no."),
    ],
    de: [
      q("Ein Prompt setzt etwas Falsches voraus — 'Wann gewann Einstein seinen zweiten Nobelpreis?' — und das Modell erfindet ein Jahr. Welcher Mechanismus wirkt hier?", ["Plausibel klingende Vervollständigungen füllen Lücken, wo Wissen spärlich oder die Prämisse falsch ist, ohne Faktenprüfung.", "Das Modell lügt absichtlich, um den Nutzer zu testen.", "Das Kontextfenster ist übergelaufen und hat die Antwort beschädigt."], 0, "Das Modell sagt wahrscheinliche Fortsetzungen vorher; eine falsche Voraussetzung lädt zu einer flüssigen, erfundenen Vervollständigung ein."),
      q("Welche Gegenmaßnahme verankert ein Modell laut Kapitel wirklich gegen Halluzination?", ["Es zu fragen 'Bist du sicher?' und seiner Bestätigung zu trauen.", "Retrieval aus vertrauenswürdigen Quellen mit Zitaten, Werkzeugen und Verifikation — es reduziert das Risiko, beseitigt es aber nicht.", "Die Temperatur zu erhöhen, damit es mehr Antworten erkundet."], 1, "Verankerung mit Retrieval und Faktenprüfung hilft; Selbstsicherheit und Selbstbestätigung nicht."),
    ],
  },
};
