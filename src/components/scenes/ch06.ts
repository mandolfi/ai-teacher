import { L, type SceneMap } from "./types";

export const SCENES: SceneMap = {
  "context-window": {
    steps: [
      {
        caption: L(
          "The context window is a token budget shared by everything: system prompt, conversation history, pasted documents — and the answer being generated. With a 128k window, a 2k system prompt plus 60k of chat history plus a 50k document already use 112k, leaving only 16k tokens for the reply.",
          "La finestra di contesto è un budget di token condiviso da tutto: system prompt, cronologia della conversazione, documenti incollati — e la risposta in generazione. Con una finestra da 128k, un system prompt da 2k più 60k di cronologia più un documento da 50k usano già 112k, lasciando solo 16k token per la risposta.",
          "Das Kontextfenster ist ein Token-Budget, das sich alles teilt: System-Prompt, Gesprächsverlauf, eingefügte Dokumente — und die entstehende Antwort. Bei einem 128k-Fenster verbrauchen ein 2k-System-Prompt plus 60k Verlauf plus ein 50k-Dokument bereits 112k, nur 16k Tokens bleiben für die Antwort.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("system prompt", "system prompt", "System-Prompt"), value: 0.016, display: "2k" },
            { label: L("chat history", "cronologia chat", "Chatverlauf"), value: 0.47, display: "60k", tone: "warn" },
            { label: L("pasted document", "documento incollato", "eingefügtes Dokument"), value: 0.39, display: "50k" },
            { label: L("left for the answer", "rimasti per la risposta", "übrig für die Antwort"), value: 0.125, display: "16k", tone: "active" },
          ],
        },
        stats: [[L("window size", "dimensione finestra", "Fenstergröße"), "128k tokens"]],
      },
      {
        caption: L(
          "Every new token — yours or the model's — is appended, and attention can look back at all tokens still inside. The model has no memory beyond this: what is not in the window does not exist for it, however important it was an hour ago.",
          "Ogni nuovo token — tuo o del modello — viene aggiunto in coda, e l'attention può guardare indietro a tutti i token ancora dentro. Il modello non ha memoria oltre questo: ciò che non è nella finestra per lui non esiste, per quanto fosse importante un'ora fa.",
          "Jedes neue Token — deines oder das des Modells — wird angehängt, und Attention kann auf alle Tokens zurückblicken, die noch drinnen sind. Das Modell hat kein Gedächtnis darüber hinaus: Was nicht im Fenster ist, existiert für es nicht, egal wie wichtig es vor einer Stunde war.",
        ),
        viz: {
          kind: "sequence",
          items: [
            { label: L("system 2k", "system 2k", "System 2k"), tone: "done" },
            { label: L("history 60k", "cronologia 60k", "Verlauf 60k"), tone: "done" },
            { label: L("document 50k", "documento 50k", "Dokument 50k"), tone: "done" },
            { label: L("your question", "la tua domanda", "deine Frage"), tone: "active" },
            { label: L("answer…", "risposta…", "Antwort…"), tone: "warn" },
          ],
          memory: { label: L("window filled", "finestra riempita", "Fenster gefüllt"), value: 0.875 },
        },
      },
      {
        caption: L(
          "When the budget overflows, something must go. Systems typically drop the oldest messages (truncation), replace them with a summary, or retrieve only relevant chunks. If the first message said 'my name is Marco' and it gets truncated, the model will genuinely no longer know it — it is not pretending.",
          "Quando il budget trabocca, qualcosa deve uscire. I sistemi di solito eliminano i messaggi più vecchi (troncamento), li sostituiscono con un riassunto o recuperano solo i frammenti rilevanti. Se il primo messaggio diceva 'mi chiamo Marco' e viene troncato, il modello davvero non lo saprà più: non sta fingendo.",
          "Läuft das Budget über, muss etwas raus. Systeme werfen typischerweise die ältesten Nachrichten hinaus (Kürzung), ersetzen sie durch eine Zusammenfassung oder rufen nur relevante Abschnitte ab. Sagte die erste Nachricht 'ich heiße Marco' und wird sie gekürzt, weiß das Modell es wirklich nicht mehr — es tut nicht nur so.",
        ),
        viz: {
          kind: "table",
          headers: [L("strategy", "strategia", "Strategie"), L("keeps", "conserva", "behält"), L("loses", "perde", "verliert")],
          rows: [
            [L("truncate oldest", "tronca i più vecchi", "Älteste kürzen"), L("recent detail", "dettaglio recente", "jüngstes Detail"), L("early facts", "fatti iniziali", "frühe Fakten")],
            [L("summarize history", "riassumi la cronologia", "Verlauf zusammenfassen"), L("gist of everything", "essenza di tutto", "Kern von allem"), L("exact wording/numbers", "parole/numeri esatti", "genauer Wortlaut/Zahlen")],
            [L("retrieve chunks (RAG)", "recupera frammenti (RAG)", "Abschnitte abrufen (RAG)"), L("relevant passages", "passaggi rilevanti", "relevante Passagen"), L("global context", "contesto globale", "globaler Kontext")],
          ],
        },
      },
      {
        caption: L(
          "Even inside the window, position matters: models typically use facts at the very start and end of a long context better than facts buried in the middle — the 'lost in the middle' effect. In a 128k document, a key number at token 64,000 is more likely to be missed than the same number on the first or last page.",
          "Anche dentro la finestra la posizione conta: i modelli di solito usano meglio i fatti all'inizio e alla fine di un contesto lungo che quelli sepolti nel mezzo: l'effetto 'lost in the middle'. In un documento da 128k, un numero chiave al token 64.000 ha più probabilità di sfuggire dello stesso numero in prima o ultima pagina.",
          "Selbst im Fenster zählt die Position: Modelle nutzen Fakten ganz am Anfang und Ende eines langen Kontexts typischerweise besser als in der Mitte vergrabene — der 'Lost in the Middle'-Effekt. In einem 128k-Dokument wird eine Schlüsselzahl bei Token 64.000 eher übersehen als dieselbe Zahl auf der ersten oder letzten Seite.",
        ),
        viz: {
          kind: "curve",
          series: [
            {
              label: L("recall accuracy (illustrative)", "accuratezza di richiamo (illustrativa)", "Abrufgenauigkeit (illustrativ)"),
              points: [[0, 0.95], [0.15, 0.82], [0.35, 0.68], [0.5, 0.62], [0.65, 0.7], [0.85, 0.86], [1, 0.96]],
              tone: "warn",
            },
          ],
          xLabel: L("position in context (start → end)", "posizione nel contesto (inizio → fine)", "Position im Kontext (Anfang → Ende)"),
          yLabel: L("fact used correctly", "fatto usato correttamente", "Fakt korrekt genutzt"),
          marker: [0.5, 0.62],
        },
        note: L(
          "Curve shape is schematic, based on the reported lost-in-the-middle effect.",
          "La forma della curva è schematica, basata sull'effetto lost-in-the-middle riportato in letteratura.",
          "Die Kurvenform ist schematisch, basierend auf dem berichteten Lost-in-the-Middle-Effekt.",
        ),
      },
    ],
  },

  pretraining: {
    steps: [
      {
        caption: L(
          "Pretraining feeds the model a massive cleaned corpus — books, web text, code — tokenized into sequences. A modern run may see around 15 trillion tokens, roughly 100,000 years of non-stop reading for a human. No one labels anything: the text itself is the teacher.",
          "Il pre-addestramento alimenta il modello con un corpus enorme e ripulito — libri, testo web, codice — tokenizzato in sequenze. Un addestramento moderno può vedere circa 15 trilioni di token, più o meno 100.000 anni di lettura ininterrotta per un umano. Nessuno etichetta nulla: il testo stesso è l'insegnante.",
          "Vortraining füttert das Modell mit einem riesigen bereinigten Korpus — Bücher, Webtext, Code — tokenisiert in Sequenzen. Ein moderner Lauf sieht etwa 15 Billionen Tokens, grob 100.000 Jahre ununterbrochenes Lesen für einen Menschen. Niemand labelt etwas: Der Text selbst ist der Lehrer.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("web text", "testo web", "Webtext"), value: 0.6, display: "≈ 60%" },
            { label: L("books", "libri", "Bücher"), value: 0.15, display: "≈ 15%" },
            { label: L("code", "codice", "Code"), value: 0.15, display: "≈ 15%" },
            { label: L("science/other", "scienza/altro", "Wissenschaft/Sonstiges"), value: 0.1, display: "≈ 10%" },
          ],
        },
        stats: [[L("training tokens", "token di addestramento", "Trainings-Tokens"), "≈ 15 trillion"]],
        note: L(
          "Mix proportions are illustrative; exact recipes vary and are often undisclosed.",
          "Le proporzioni sono illustrative; le ricette esatte variano e spesso non sono divulgate.",
          "Die Mischungsverhältnisse sind illustrativ; genaue Rezepte variieren und sind oft nicht offengelegt.",
        ),
      },
      {
        caption: L(
          "The task at every position is: predict the next token. Given 'The capital of France is', the model outputs probabilities over its whole vocabulary — say P(Paris) = 0.85, P(Lyon) = 0.02. The loss is −ln P(correct token), so being right and confident costs almost nothing, being wrong costs a lot.",
          "Il compito a ogni posizione è: prevedi il token successivo. Dato 'La capitale della Francia è', il modello produce probabilità su tutto il vocabolario: diciamo P(Parigi) = 0,85, P(Lione) = 0,02. La loss è −ln P(token corretto): avere ragione con sicurezza costa quasi nulla, sbagliare costa molto.",
          "Die Aufgabe an jeder Position lautet: Sage das nächste Token vorher. Bei 'Die Hauptstadt von Frankreich ist' gibt das Modell Wahrscheinlichkeiten über sein ganzes Vokabular aus — etwa P(Paris) = 0,85, P(Lyon) = 0,02. Der Loss ist −ln P(korrektes Token): Richtig und sicher kostet fast nichts, falsch kostet viel.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "loss = −ln P(next token)",
            "P = 0.85 → loss 0.16      P = 0.01 → loss 4.61",
            "P = 0.50 → loss 0.69      P = 1/50000 → loss 10.8",
          ],
        },
      },
      {
        caption: L(
          "At initialization the model guesses uniformly over a 50,000-token vocabulary, so the loss starts near ln(50,000) ≈ 10.8. As training consumes more tokens, average loss falls smoothly — around 2.5 after a trillion tokens, near 2.0 by the end. A loss of 2.0 means the model is typically as surprised as if choosing among e² ≈ 7.4 equally likely tokens.",
          "All'inizializzazione il modello indovina uniformemente su un vocabolario di 50.000 token, così la loss parte vicino a ln(50.000) ≈ 10,8. Man mano che l'addestramento consuma token, la loss media scende in modo regolare: circa 2,5 dopo un trilione di token, vicino a 2,0 alla fine. Una loss di 2,0 significa che il modello è sorpreso come se scegliesse tra e² ≈ 7,4 token equiprobabili.",
          "Bei der Initialisierung rät das Modell gleichmäßig über ein Vokabular von 50.000 Tokens, der Loss startet also nahe ln(50.000) ≈ 10,8. Während das Training Tokens verbraucht, fällt der mittlere Loss glatt — etwa 2,5 nach einer Billion Tokens, nahe 2,0 am Ende. Ein Loss von 2,0 heißt: Das Modell ist so überrascht, als wählte es unter e² ≈ 7,4 gleich wahrscheinlichen Tokens.",
        ),
        viz: {
          kind: "curve",
          series: [
            {
              label: L("training loss", "loss di addestramento", "Trainings-Loss"),
              points: [[0, 1], [0.05, 0.55], [0.15, 0.38], [0.3, 0.3], [0.55, 0.24], [0.8, 0.21], [1, 0.19]],
              tone: "active",
            },
          ],
          xLabel: L("tokens seen (0 → 15 trillion)", "token visti (0 → 15 trilioni)", "gesehene Tokens (0 → 15 Billionen)"),
          yLabel: L("loss (10.8 → ≈2.0)", "loss (10,8 → ≈2,0)", "Loss (10,8 → ≈2,0)"),
        },
        stats: [
          [L("initial loss", "loss iniziale", "Anfangs-Loss"), "≈ 10.8"],
          [L("final loss", "loss finale", "End-Loss"), "≈ 2.0"],
        ],
      },
      {
        caption: L(
          "Scaling laws say this curve is predictable: more parameters, data and compute reliably lower the loss, which is why labs spend most of a model's total compute budget here. But knowledge ends up compressed statistically into weights — there is no searchable fact database inside, which later explains fluent falsehoods.",
          "Le leggi di scala dicono che questa curva è prevedibile: più parametri, dati e calcolo abbassano la loss in modo affidabile, ed è per questo che i laboratori spendono qui la maggior parte del budget di calcolo totale. Ma la conoscenza finisce compressa statisticamente nei pesi: dentro non c'è un database di fatti ricercabile, il che spiega poi le falsità fluenti.",
          "Skalierungsgesetze sagen, diese Kurve ist vorhersagbar: Mehr Parameter, Daten und Rechenleistung senken den Loss zuverlässig, weshalb Labore hier den Großteil des gesamten Rechenbudgets eines Modells ausgeben. Aber Wissen landet statistisch komprimiert in den Gewichten — es gibt keine durchsuchbare Faktendatenbank im Inneren, was später flüssige Falschaussagen erklärt.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "📚", label: L("corpus", "corpus", "Korpus"), sub: L("≈ 15T tokens", "≈ 15 trilioni di token", "≈ 15 Bio. Tokens") },
            { icon: "🔮", label: L("next-token prediction", "previsione token successivo", "Nächstes-Token-Vorhersage"), tone: "active" },
            { icon: "📉", label: L("loss 10.8 → 2.0", "loss 10,8 → 2,0", "Loss 10,8 → 2,0") },
            { icon: "🧠", label: L("base model", "modello base", "Basismodell"), sub: L("completes, doesn't answer yet", "completa, non risponde ancora", "vervollständigt, antwortet noch nicht"), tone: "warn" },
          ],
        },
      },
    ],
  },

  "instruction-tuning": {
    steps: [
      {
        caption: L(
          "A base model only knows how to continue text. Asked 'What is the capital of France?', it might continue with more quiz questions — 'What is the capital of Spain? …' — because that is what such text looks like in its training data. It has the knowledge; it lacks the assistant behaviour.",
          "Un modello base sa solo continuare il testo. Alla domanda 'Qual è la capitale della Francia?' potrebbe continuare con altre domande da quiz — 'Qual è la capitale della Spagna? …' — perché è così che quel testo appare nei suoi dati. Ha la conoscenza; gli manca il comportamento da assistente.",
          "Ein Basismodell kann nur Text fortsetzen. Auf 'Was ist die Hauptstadt von Frankreich?' könnte es mit weiteren Quizfragen fortfahren — 'Was ist die Hauptstadt von Spanien? …' — weil so solcher Text in seinen Trainingsdaten aussieht. Es hat das Wissen; ihm fehlt das Assistentenverhalten.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("Base model output", "Output modello base", "Ausgabe Basismodell"),
            lines: [
              L("Q: Capital of France?", "D: Capitale della Francia?", "F: Hauptstadt von Frankreich?"),
              L("Q: Capital of Spain? Q: Capital of Italy?", "D: Capitale della Spagna? D: Capitale dell'Italia?", "F: Hauptstadt von Spanien? F: Hauptstadt von Italien?"),
              L("(continues the pattern)", "(continua lo schema)", "(setzt das Muster fort)"),
            ],
            tone: "bad",
          },
          right: {
            title: L("After instruction tuning", "Dopo l'instruction tuning", "Nach Instruction Tuning"),
            lines: [
              L("Q: Capital of France?", "D: Capitale della Francia?", "F: Hauptstadt von Frankreich?"),
              L("A: Paris.", "R: Parigi.", "A: Paris."),
              L("(answers, then stops)", "(risponde, poi si ferma)", "(antwortet, dann Stopp)"),
            ],
            tone: "good",
          },
        },
      },
      {
        caption: L(
          "Instruction tuning (SFT) fine-tunes the base model on curated instruction–response pairs — tens of thousands to millions of examples like 'Summarize this article → [summary]'. Compared with 15 trillion pretraining tokens, this dataset is tiny: its job is to reshape behaviour, not teach new knowledge.",
          "L'instruction tuning (SFT) affina il modello base su coppie istruzione–risposta curate: da decine di migliaia a milioni di esempi come 'Riassumi questo articolo → [riassunto]'. Rispetto ai 15 trilioni di token del pre-addestramento, questo dataset è minuscolo: il suo compito è rimodellare il comportamento, non insegnare nuove conoscenze.",
          "Instruction Tuning (SFT) feintunt das Basismodell auf kuratierten Anweisung–Antwort-Paaren — Zehntausende bis Millionen Beispiele wie 'Fasse diesen Artikel zusammen → [Zusammenfassung]'. Gegenüber 15 Billionen Vortrainings-Tokens ist dieser Datensatz winzig: Seine Aufgabe ist, Verhalten zu formen, nicht neues Wissen zu lehren.",
        ),
        viz: {
          kind: "table",
          headers: [L("instruction", "istruzione", "Anweisung"), L("desired response", "risposta desiderata", "gewünschte Antwort")],
          rows: [
            [L("Summarize this article…", "Riassumi questo articolo…", "Fasse diesen Artikel zusammen…"), L("3-sentence summary", "riassunto in 3 frasi", "Zusammenfassung in 3 Sätzen")],
            [L("Rewrite this email politely…", "Riscrivi questa email con cortesia…", "Schreibe diese E-Mail höflich um…"), L("polite version", "versione cortese", "höfliche Version")],
            [L("Write a haiku about rain", "Scrivi un haiku sulla pioggia", "Schreibe ein Haiku über Regen"), L("5-7-5 haiku", "haiku 5-7-5", "5-7-5-Haiku")],
          ],
        },
        stats: [[L("SFT examples", "esempi SFT", "SFT-Beispiele"), "10⁴–10⁶"]],
      },
      {
        caption: L(
          "During SFT the loss is usually computed only on the response tokens, not on the instruction — the model is not trained to generate questions, only good answers. If an example has 40 instruction tokens and 60 response tokens, only those 60 contribute to the gradient.",
          "Durante l'SFT la loss è di solito calcolata solo sui token della risposta, non sull'istruzione: il modello non viene addestrato a generare domande, solo buone risposte. Se un esempio ha 40 token di istruzione e 60 di risposta, solo quei 60 contribuiscono al gradiente.",
          "Beim SFT wird der Loss meist nur auf den Antwort-Tokens berechnet, nicht auf der Anweisung — das Modell wird nicht trainiert, Fragen zu erzeugen, nur gute Antworten. Hat ein Beispiel 40 Anweisungs- und 60 Antwort-Tokens, tragen nur diese 60 zum Gradienten bei.",
        ),
        viz: {
          kind: "sequence",
          items: [
            { label: L("instruction (40 tok)", "istruzione (40 tok)", "Anweisung (40 Tok)"), sub: L("loss masked", "loss mascherata", "Loss maskiert"), tone: "muted" },
            { label: L("response (60 tok)", "risposta (60 tok)", "Antwort (60 Tok)"), sub: L("loss counted", "loss conteggiata", "Loss gezählt"), tone: "active" },
            { label: L("<end>", "<fine>", "<Ende>"), sub: L("learns to stop", "impara a fermarsi", "lernt zu stoppen"), tone: "good" },
          ],
        },
      },
      {
        caption: L(
          "The model generalizes the format to instructions it never saw, because pretraining already built the underlying skills — SFT mainly unlocks and formats them. But narrow or low-quality SFT data can make it refuse too much or lock into one style, and it cannot fix facts the base model never learned.",
          "Il modello generalizza il formato a istruzioni mai viste, perché il pre-addestramento ha già costruito le abilità sottostanti: l'SFT soprattutto le sblocca e le formatta. Ma dati SFT ristretti o di bassa qualità possono farlo rifiutare troppo o bloccarlo in uno stile, e non può correggere fatti che il modello base non ha mai imparato.",
          "Das Modell verallgemeinert das Format auf nie gesehene Anweisungen, weil das Vortraining die zugrunde liegenden Fähigkeiten schon aufgebaut hat — SFT schaltet sie vor allem frei und formatiert sie. Aber enge oder schlechte SFT-Daten können es zu viel ablehnen lassen oder auf einen Stil festlegen, und Fakten, die das Basismodell nie lernte, kann es nicht reparieren.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "🧠", label: L("base model", "modello base", "Basismodell"), sub: L("skills, no manners", "abilità, niente modi", "Fähigkeiten, keine Manieren") },
            { icon: "🎓", label: L("SFT", "SFT", "SFT"), sub: L("instruction–response pairs", "coppie istruzione–risposta", "Anweisung–Antwort-Paare"), tone: "active" },
            { icon: "💬", label: L("assistant behaviour", "comportamento assistente", "Assistentenverhalten"), tone: "good" },
            { icon: "⚖️", label: L("then preference tuning", "poi preference tuning", "dann Preference Tuning"), sub: L("RLHF / DPO", "RLHF / DPO", "RLHF / DPO") },
          ],
        },
      },
    ],
  },

  "rlhf-preference-tuning": {
    steps: [
      {
        caption: L(
          "SFT teaches the format, but 'which of two good answers is better?' needs preferences. For one medical prompt, the model samples several answers; human annotators rank them, preferring the cautious one that recommends seeing a doctor over the confident one that diagnoses directly.",
          "L'SFT insegna il formato, ma 'quale di due buone risposte è migliore?' richiede preferenze. Per un prompt medico, il modello campiona più risposte; annotatori umani le classificano, preferendo quella prudente che consiglia di vedere un medico rispetto a quella sicura che diagnostica direttamente.",
          "SFT lehrt das Format, aber 'welche von zwei guten Antworten ist besser?' braucht Präferenzen. Für einen medizinischen Prompt erzeugt das Modell mehrere Antworten; menschliche Annotatoren ranken sie und bevorzugen die vorsichtige, die einen Arztbesuch empfiehlt, gegenüber der sicheren, die direkt diagnostiziert.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("Answer A (preferred ✓)", "Risposta A (preferita ✓)", "Antwort A (bevorzugt ✓)"),
            lines: [
              L("'This could have several causes.", "'Potrebbe avere diverse cause.", "'Das kann mehrere Ursachen haben."),
              L("Please see a doctor promptly.'", "Per favore, veda presto un medico.'", "Bitte suchen Sie bald einen Arzt auf.'"),
            ],
            tone: "good",
          },
          right: {
            title: L("Answer B (rejected ✗)", "Risposta B (rifiutata ✗)", "Antwort B (abgelehnt ✗)"),
            lines: [
              L("'You definitely have condition X.", "'Ha certamente la condizione X.", "'Sie haben definitiv Krankheit X."),
              L("Take medication Y.'", "Prenda il farmaco Y.'", "Nehmen Sie Medikament Y.'"),
            ],
            tone: "bad",
          },
        },
      },
      {
        caption: L(
          "Thousands of such rankings train a reward model that scores any response with a single number — here +2.3 for the cautious answer and −1.1 for the reckless one. The gap of 3.4 implies the reward model believes humans would prefer A with probability 1/(1+e^−3.4) ≈ 97%.",
          "Migliaia di queste classifiche addestrano un reward model che valuta qualsiasi risposta con un singolo numero: qui +2,3 per la risposta prudente e −1,1 per quella avventata. Il divario di 3,4 implica che il reward model crede che gli umani preferirebbero A con probabilità 1/(1+e^−3,4) ≈ 97%.",
          "Tausende solcher Rankings trainieren ein Reward-Modell, das jede Antwort mit einer einzigen Zahl bewertet — hier +2,3 für die vorsichtige und −1,1 für die leichtsinnige Antwort. Die Differenz von 3,4 bedeutet: Das Reward-Modell glaubt, Menschen würden A mit Wahrscheinlichkeit 1/(1+e^−3,4) ≈ 97 % bevorzugen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("reward, answer A", "reward, risposta A", "Reward, Antwort A"), value: 0.85, display: "+2.3", tone: "good" },
            { label: L("reward, answer B", "reward, risposta B", "Reward, Antwort B"), value: 0.15, display: "−1.1", tone: "bad" },
            { label: L("P(humans prefer A)", "P(umani preferiscono A)", "P(Menschen bevorzugen A)"), value: 0.97, display: "97%", tone: "active" },
          ],
        },
      },
      {
        caption: L(
          "Classic RLHF then optimizes the language model (the policy) to earn high reward, with a KL penalty that charges it for drifting too far from the SFT model. Without that leash, the policy would wander into degenerate text that happens to score well. DPO skips the reward model and optimizes directly on the preference pairs.",
          "L'RLHF classico poi ottimizza il modello linguistico (la policy) per guadagnare reward alto, con una penalità KL che lo punisce se si allontana troppo dal modello SFT. Senza quel guinzaglio, la policy vagherebbe in testo degenerato che per caso ottiene punteggi alti. DPO salta il reward model e ottimizza direttamente sulle coppie di preferenze.",
          "Klassisches RLHF optimiert dann das Sprachmodell (die Policy) auf hohen Reward, mit einer KL-Strafe für zu weites Abdriften vom SFT-Modell. Ohne diese Leine würde die Policy in degenerierten Text abwandern, der zufällig gut abschneidet. DPO überspringt das Reward-Modell und optimiert direkt auf den Präferenzpaaren.",
        ),
        viz: {
          kind: "formula",
          lines: [
            "objective = reward(answer) − β · KL(policy ‖ SFT model)",
            "β too small → drift & gaming    β too large → no change",
          ],
        },
      },
      {
        caption: L(
          "The reward model is itself a learned approximation, so optimizing it hard invites reward hacking: answers get longer, more flattering and more confident — reward keeps rising while true quality peaks and then falls. This is why preference data quality, the KL leash and human evaluation remain essential.",
          "Il reward model è a sua volta un'approssimazione appresa, così ottimizzarlo duramente invita al reward hacking: le risposte diventano più lunghe, più adulatorie e più sicure — il reward continua a salire mentre la qualità vera raggiunge un picco e poi scende. Per questo qualità dei dati di preferenza, guinzaglio KL e valutazione umana restano essenziali.",
          "Das Reward-Modell ist selbst eine gelernte Näherung, es hart zu optimieren lädt also zu Reward Hacking ein: Antworten werden länger, schmeichlerischer und sicherer — der Reward steigt weiter, während die wahre Qualität gipfelt und dann fällt. Deshalb bleiben Präferenzdatenqualität, KL-Leine und menschliche Evaluation unverzichtbar.",
        ),
        viz: {
          kind: "curve",
          series: [
            {
              label: L("reward model score", "punteggio reward model", "Reward-Modell-Wert"),
              points: [[0, 0.2], [0.3, 0.5], [0.6, 0.75], [1, 0.95]],
              tone: "warn",
            },
            {
              label: L("true human quality", "qualità umana vera", "wahre menschliche Qualität"),
              points: [[0, 0.2], [0.3, 0.55], [0.55, 0.72], [0.8, 0.6], [1, 0.42]],
              tone: "good",
            },
          ],
          xLabel: L("optimization pressure", "pressione di ottimizzazione", "Optimierungsdruck"),
          yLabel: L("score", "punteggio", "Wert"),
        },
      },
    ],
  },

  "prompt-engineering": {
    steps: [
      {
        caption: L(
          "Prompt engineering changes the input, not the weights. The same model, asked vaguely to 'tell me about the dates in this contract', returns prose; asked to extract dates as a JSON list with an empty-list fallback, it returns something a program can parse. Specification is the lever.",
          "Il prompt engineering cambia l'input, non i pesi. Lo stesso modello, a cui si chiede vagamente 'parlami delle date in questo contratto', restituisce prosa; a cui si chiede di estrarre le date come lista JSON con fallback a lista vuota, restituisce qualcosa che un programma può analizzare. La specifica è la leva.",
          "Prompt Engineering ändert die Eingabe, nicht die Gewichte. Dasselbe Modell, vage gefragt 'erzähl mir von den Daten in diesem Vertrag', liefert Prosa; aufgefordert, Daten als JSON-Liste mit Leerlisten-Fallback zu extrahieren, liefert es etwas, das ein Programm parsen kann. Die Spezifikation ist der Hebel.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("Vague prompt", "Prompt vago", "Vager Prompt"),
            lines: [
              L("'Tell me about the dates…'", "'Parlami delle date…'", "'Erzähl mir von den Daten…'"),
              L("→ rambling prose, unparseable", "→ prosa vaga, non analizzabile", "→ ausufernde Prosa, nicht parsebar"),
            ],
            tone: "bad",
          },
          right: {
            title: L("Engineered prompt", "Prompt progettato", "Engineerter Prompt"),
            lines: [
              L("'Extract dates as JSON list; none → []'", "'Estrai le date come lista JSON; nessuna → []'", "'Extrahiere Daten als JSON-Liste; keine → []'"),
              L("→ [\"2027-03-01\", \"2027-09-15\"]", "→ [\"2027-03-01\", \"2027-09-15\"]", "→ [\"2027-03-01\", \"2027-09-15\"]"),
            ],
            tone: "good",
          },
        },
      },
      {
        caption: L(
          "A reliable prompt usually combines four ingredients: a clear task, the relevant context, constraints and edge cases, and an explicit output format. Examples beat adjectives: showing one correct input–output pair often fixes format errors that paragraphs of description do not.",
          "Un prompt affidabile combina di solito quattro ingredienti: un compito chiaro, il contesto rilevante, vincoli e casi limite, e un formato di output esplicito. Gli esempi battono gli aggettivi: mostrare una coppia input–output corretta spesso sistema errori di formato che paragrafi di descrizione non sistemano.",
          "Ein zuverlässiger Prompt kombiniert meist vier Zutaten: eine klare Aufgabe, den relevanten Kontext, Einschränkungen und Grenzfälle sowie ein explizites Ausgabeformat. Beispiele schlagen Adjektive: Ein korrektes Eingabe–Ausgabe-Paar zu zeigen behebt oft Formatfehler, die Absätze von Beschreibung nicht beheben.",
        ),
        viz: {
          kind: "stack",
          layers: [
            { icon: "🎯", label: L("task", "compito", "Aufgabe"), sub: L("'Extract all dates'", "'Estrai tutte le date'", "'Extrahiere alle Daten'") },
            { icon: "📄", label: L("context", "contesto", "Kontext"), sub: L("the contract text", "il testo del contratto", "der Vertragstext") },
            { icon: "🚧", label: L("constraints / edge cases", "vincoli / casi limite", "Einschränkungen / Grenzfälle"), sub: L("'none → []'", "'nessuna → []'", "'keine → []'") },
            { icon: "🧾", label: L("output format + example", "formato output + esempio", "Ausgabeformat + Beispiel"), sub: L("[\"2027-03-01\"]", "[\"2027-03-01\"]", "[\"2027-03-01\"]"), tone: "active" },
          ],
        },
      },
      {
        caption: L(
          "Prompts should be tested like code, not judged by one lucky answer. Run the same 100 contracts through both prompts: the vague one yields parseable output maybe 42 times, the engineered one 91 times. That measurement — not a magic phrase — is what makes prompt engineering engineering.",
          "I prompt vanno testati come codice, non giudicati da una risposta fortunata. Fai passare gli stessi 100 contratti in entrambi i prompt: quello vago produce output analizzabile forse 42 volte, quello progettato 91 volte. Quella misura — non una frase magica — è ciò che rende il prompt engineering ingegneria.",
          "Prompts sollten wie Code getestet werden, nicht an einer glücklichen Antwort beurteilt. Lass dieselben 100 Verträge durch beide Prompts laufen: Der vage liefert vielleicht 42-mal parsebare Ausgabe, der engineerte 91-mal. Diese Messung — keine magische Phrase — macht Prompt Engineering zu Engineering.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("vague prompt, parseable", "prompt vago, analizzabile", "vager Prompt, parsebar"), value: 0.42, display: "42/100", tone: "bad" },
            { label: L("engineered prompt, parseable", "prompt progettato, analizzabile", "engineerter Prompt, parsebar"), value: 0.91, display: "91/100", tone: "good" },
          ],
        },
        note: L(
          "Counts are an illustrative evaluation, not a published benchmark.",
          "I conteggi sono una valutazione illustrativa, non un benchmark pubblicato.",
          "Die Zahlen sind eine illustrative Evaluation, kein veröffentlichter Benchmark.",
        ),
      },
      {
        caption: L(
          "Techniques are tools, not spells: 'think step by step' helps multi-step reasoning but wastes tokens and can hurt simple extraction. And a prompt tuned on one model version may behave differently on the next, so keep your test set and re-run it after upgrades.",
          "Le tecniche sono strumenti, non incantesimi: 'pensa passo dopo passo' aiuta il ragionamento multi-passo ma spreca token e può nuocere a un'estrazione semplice. E un prompt ottimizzato su una versione del modello può comportarsi diversamente sulla successiva: tieni il tuo test set e rieseguilo dopo gli aggiornamenti.",
          "Techniken sind Werkzeuge, keine Zaubersprüche: 'Denke Schritt für Schritt' hilft mehrstufigem Reasoning, verschwendet aber Tokens und kann einfacher Extraktion schaden. Und ein auf eine Modellversion abgestimmter Prompt kann sich auf der nächsten anders verhalten — behalte dein Testset und führe es nach Upgrades erneut aus.",
        ),
        viz: {
          kind: "cycle",
          items: [
            { icon: "✍️", label: L("draft prompt", "bozza prompt", "Prompt entwerfen") },
            { icon: "🧪", label: L("test on 100 cases", "testa su 100 casi", "auf 100 Fällen testen") },
            { icon: "🔍", label: L("inspect failures", "ispeziona i fallimenti", "Fehler inspizieren") },
            { icon: "🔧", label: L("clarify / add examples", "chiarisci / aggiungi esempi", "klären / Beispiele ergänzen") },
          ],
          active: 1,
        },
      },
    ],
  },

  "in-context-few-shot-learning": {
    steps: [
      {
        caption: L(
          "Show the model three labelled product reviews in a consistent format, then a fourth without its label. It continues the pattern and labels the fourth — it has inferred the task from the prompt alone. No weights changed; this is in-context (few-shot) learning.",
          "Mostra al modello tre recensioni di prodotto etichettate in formato coerente, poi una quarta senza etichetta. Continua lo schema ed etichetta la quarta: ha inferito il compito dal solo prompt. Nessun peso è cambiato: è apprendimento in-context (few-shot).",
          "Zeige dem Modell drei gelabelte Produktbewertungen in konsistentem Format, dann eine vierte ohne Label. Es setzt das Muster fort und labelt die vierte — es hat die Aufgabe allein aus dem Prompt erschlossen. Keine Gewichte änderten sich; das ist In-Context- (Few-Shot-)Learning.",
        ),
        viz: {
          kind: "sequence",
          items: [
            { label: L("'Great battery!' → positive", "'Batteria ottima!' → positivo", "'Toller Akku!' → positiv"), tone: "done" },
            { label: L("'Broke in a week' → negative", "'Rotto in una settimana' → negativo", "'Nach einer Woche kaputt' → negativ"), tone: "done" },
            { label: L("'Love the screen' → positive", "'Adoro lo schermo' → positivo", "'Liebe das Display' → positiv"), tone: "done" },
            { label: L("'Charger died fast' → ?", "'Caricatore morto presto' → ?", "'Ladegerät schnell tot' → ?"), tone: "active" },
          ],
        },
      },
      {
        caption: L(
          "The number of demonstrations matters, with diminishing returns: zero-shot relies on the instruction alone, a few examples fix the label format and conventions, and beyond about 8 examples gains flatten. The examples also cost context tokens on every single request.",
          "Il numero di dimostrazioni conta, con rendimenti decrescenti: lo zero-shot si affida alla sola istruzione, pochi esempi fissano formato e convenzioni delle etichette, e oltre circa 8 esempi i guadagni si appiattiscono. Gli esempi costano anche token di contesto a ogni singola richiesta.",
          "Die Zahl der Demonstrationen zählt, mit abnehmendem Ertrag: Zero-Shot verlässt sich allein auf die Anweisung, wenige Beispiele fixieren Label-Format und Konventionen, und jenseits von etwa 8 Beispielen flachen die Gewinne ab. Die Beispiele kosten zudem bei jeder Anfrage Kontext-Tokens.",
        ),
        viz: {
          kind: "curve",
          series: [
            {
              label: L("accuracy (illustrative)", "accuratezza (illustrativa)", "Genauigkeit (illustrativ)"),
              points: [[0, 0.55], [0.125, 0.68], [0.25, 0.74], [0.5, 0.79], [0.75, 0.81], [1, 0.82]],
              tone: "active",
            },
          ],
          xLabel: L("examples in prompt (0 → 16)", "esempi nel prompt (0 → 16)", "Beispiele im Prompt (0 → 16)"),
          yLabel: L("task accuracy", "accuratezza compito", "Aufgabengenauigkeit"),
        },
        stats: [
          [L("0-shot", "0-shot", "0-Shot"), "55%"],
          [L("4-shot", "4-shot", "4-Shot"), "79%"],
          [L("16-shot", "16-shot", "16-Shot"), "82%"],
        ],
      },
      {
        caption: L(
          "Attention over the examples is the mechanism: when labelling the new review, the model can attend back to the demonstrations and copy their format and decision style. This is why consistent formatting matters so much — sloppy, inconsistent examples teach a sloppy, inconsistent task.",
          "L'attention sugli esempi è il meccanismo: etichettando la nuova recensione, il modello può attendere indietro alle dimostrazioni e copiarne formato e stile decisionale. Per questo la formattazione coerente conta così tanto: esempi sciatti e incoerenti insegnano un compito sciatto e incoerente.",
          "Attention über die Beispiele ist der Mechanismus: Beim Labeln der neuen Bewertung kann das Modell auf die Demonstrationen zurückachten und ihr Format und ihren Entscheidungsstil kopieren. Darum zählt konsistentes Formatieren so sehr — schlampige, inkonsistente Beispiele lehren eine schlampige, inkonsistente Aufgabe.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "📝", label: L("3 demonstrations", "3 dimostrazioni", "3 Demonstrationen") },
            { icon: "🎯", label: L("attention copies pattern", "l'attention copia lo schema", "Attention kopiert Muster"), tone: "active" },
            { icon: "🏷️", label: L("new review labelled", "nuova recensione etichettata", "neue Bewertung gelabelt"), tone: "good" },
            { icon: "🧊", label: L("weights unchanged", "pesi invariati", "Gewichte unverändert"), tone: "warn" },
          ],
        },
      },
      {
        caption: L(
          "Crucially, nothing persists: close the conversation and the 'learning' is gone, because it lived only in the context window. Performance is also sensitive to example choice and order, and the model may copy surface format while missing the underlying rule — few-shot is a substitute for fine-tuning, not magic.",
          "Fondamentalmente, nulla persiste: chiudi la conversazione e l''apprendimento' è sparito, perché viveva solo nella finestra di contesto. Le prestazioni sono anche sensibili a scelta e ordine degli esempi, e il modello può copiare il formato superficiale perdendo la regola sottostante: il few-shot sostituisce il fine-tuning, non è magia.",
          "Entscheidend: Nichts bleibt bestehen — schließe das Gespräch, und das 'Lernen' ist weg, weil es nur im Kontextfenster lebte. Die Leistung ist auch empfindlich gegenüber Beispielwahl und -reihenfolge, und das Modell kann das Oberflächenformat kopieren und die zugrunde liegende Regel verfehlen — Few-Shot ersetzt Fine-Tuning, ist aber keine Magie.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("Few-shot (in-context)", "Few-shot (in-context)", "Few-Shot (In-Context)"),
            lines: [
              L("examples in every prompt", "esempi in ogni prompt", "Beispiele in jedem Prompt"),
              L("no training, instant to change", "niente training, cambio istantaneo", "kein Training, sofort änderbar"),
              L("forgotten after the chat", "dimenticato dopo la chat", "nach dem Chat vergessen"),
            ],
          },
          right: {
            title: L("Fine-tuning (SFT)", "Fine-tuning (SFT)", "Fine-Tuning (SFT)"),
            lines: [
              L("examples baked into weights", "esempi incorporati nei pesi", "Beispiele in Gewichte gebacken"),
              L("training cost, slower to change", "costo di training, cambio lento", "Trainingskosten, langsam änderbar"),
              L("persists across chats", "persiste tra le chat", "bleibt über Chats bestehen"),
            ],
          },
        },
      },
    ],
  },

  "sampling-temperature-top-p": {
    steps: [
      {
        caption: L(
          "After 'The cat sat on the', the model outputs a probability distribution over next tokens: mat 50%, floor 25%, roof 15%, chair 7%, sofa 3% (simplified to five candidates). Sampling parameters decide how to pick from this distribution — the model itself only provides the odds.",
          "Dopo 'Il gatto sedeva sul', il modello produce una distribuzione di probabilità sui token successivi: tappeto 50%, pavimento 25%, tetto 15%, sedia 7%, divano 3% (semplificato a cinque candidati). I parametri di sampling decidono come scegliere da questa distribuzione: il modello fornisce solo le probabilità.",
          "Nach 'Die Katze saß auf der' gibt das Modell eine Wahrscheinlichkeitsverteilung über nächste Tokens aus: Matte 50 %, Boden 25 %, Dach 15 %, Stuhl 7 %, Sofa 3 % (auf fünf Kandidaten vereinfacht). Sampling-Parameter entscheiden, wie daraus gewählt wird — das Modell selbst liefert nur die Chancen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("mat", "tappeto", "Matte"), value: 0.5, display: "50%", tone: "active" },
            { label: L("floor", "pavimento", "Boden"), value: 0.25, display: "25%" },
            { label: L("roof", "tetto", "Dach"), value: 0.15, display: "15%" },
            { label: L("chair", "sedia", "Stuhl"), value: 0.07, display: "7%" },
            { label: L("sofa", "divano", "Sofa"), value: 0.03, display: "3%" },
          ],
        },
        stats: [[L("temperature", "temperatura", "Temperatur"), "T = 1.0"]],
      },
      {
        caption: L(
          "Temperature divides the logits before softmax. At T = 0.2 the distribution sharpens dramatically: 'mat' rises from 50% to about 97%, so output is nearly deterministic — good for extraction and code. At T = 0 the model would always take the single most likely token (greedy decoding).",
          "La temperatura divide i logit prima della softmax. A T = 0,2 la distribuzione si concentra drasticamente: 'tappeto' sale dal 50% a circa il 97%, così l'output è quasi deterministico: bene per estrazione e codice. A T = 0 il modello prenderebbe sempre il singolo token più probabile (decodifica greedy).",
          "Die Temperatur teilt die Logits vor der Softmax. Bei T = 0,2 schärft sich die Verteilung dramatisch: 'Matte' steigt von 50 % auf etwa 97 %, die Ausgabe ist fast deterministisch — gut für Extraktion und Code. Bei T = 0 nähme das Modell immer das eine wahrscheinlichste Token (Greedy Decoding).",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("mat", "tappeto", "Matte"), value: 0.97, display: "97%", tone: "active" },
            { label: L("floor", "pavimento", "Boden"), value: 0.03, display: "3%" },
            { label: L("roof", "tetto", "Dach"), value: 0.002, display: "0.2%", tone: "muted" },
            { label: L("chair", "sedia", "Stuhl"), value: 0.0001, display: "≈0%", tone: "muted" },
            { label: L("sofa", "divano", "Sofa"), value: 0.0001, display: "≈0%", tone: "muted" },
          ],
        },
        stats: [[L("temperature", "temperatura", "Temperatur"), "T = 0.2"]],
      },
      {
        caption: L(
          "At T = 2.0 the distribution flattens: mat 35%, floor 25%, roof 19%, chair 13%, sofa 9%. Now even unlikely continuations get picked often, which can spark variety in brainstorming but also derails factual text into nonsense — higher temperature is more random, not more creative in any guaranteed sense.",
          "A T = 2,0 la distribuzione si appiattisce: tappeto 35%, pavimento 25%, tetto 19%, sedia 13%, divano 9%. Ora anche continuazioni improbabili vengono scelte spesso, il che può stimolare varietà nel brainstorming ma deraglia anche il testo fattuale nel nonsense: temperatura più alta è più casuale, non più creativa in alcun senso garantito.",
          "Bei T = 2,0 flacht die Verteilung ab: Matte 35 %, Boden 25 %, Dach 19 %, Stuhl 13 %, Sofa 9 %. Jetzt werden selbst unwahrscheinliche Fortsetzungen oft gewählt, was beim Brainstorming Vielfalt bringen, Faktentext aber auch in Unsinn entgleisen lassen kann — höhere Temperatur ist zufälliger, nicht in irgendeinem garantierten Sinn kreativer.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("mat", "tappeto", "Matte"), value: 0.35, display: "35%", tone: "active" },
            { label: L("floor", "pavimento", "Boden"), value: 0.25, display: "25%" },
            { label: L("roof", "tetto", "Dach"), value: 0.19, display: "19%" },
            { label: L("chair", "sedia", "Stuhl"), value: 0.13, display: "13%", tone: "warn" },
            { label: L("sofa", "divano", "Sofa"), value: 0.09, display: "9%", tone: "warn" },
          ],
        },
        stats: [[L("temperature", "temperatura", "Temperatur"), "T = 2.0"]],
      },
      {
        caption: L(
          "Top-p (nucleus sampling) instead cuts the tail adaptively: sort tokens by probability and keep the smallest set whose cumulative probability reaches p. With p = 0.9 at T = 1, mat + floor + roof already sum to 0.90, so chair and sofa are excluded and the remaining three are renormalized to 56% / 28% / 17% before sampling.",
          "Top-p (nucleus sampling) invece taglia la coda in modo adattivo: ordina i token per probabilità e tieni il più piccolo insieme la cui probabilità cumulativa raggiunge p. Con p = 0,9 a T = 1, tappeto + pavimento + tetto sommano già 0,90, così sedia e divano sono esclusi e i tre rimasti sono rinormalizzati a 56% / 28% / 17% prima del campionamento.",
          "Top-p (Nucleus Sampling) schneidet stattdessen den Schwanz adaptiv ab: Sortiere Tokens nach Wahrscheinlichkeit und behalte die kleinste Menge, deren kumulative Wahrscheinlichkeit p erreicht. Mit p = 0,9 bei T = 1 summieren sich Matte + Boden + Dach schon auf 0,90, Stuhl und Sofa fallen raus, und die drei übrigen werden vor dem Sampling auf 56 % / 28 % / 17 % renormiert.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("mat (cum. 0.50)", "tappeto (cum. 0,50)", "Matte (kum. 0,50)"), value: 0.56, display: "56%", tone: "good" },
            { label: L("floor (cum. 0.75)", "pavimento (cum. 0,75)", "Boden (kum. 0,75)"), value: 0.28, display: "28%", tone: "good" },
            { label: L("roof (cum. 0.90)", "tetto (cum. 0,90)", "Dach (kum. 0,90)"), value: 0.17, display: "17%", tone: "good" },
            { label: L("chair — cut", "sedia — tagliata", "Stuhl — abgeschnitten"), value: 0.07, display: "excluded", tone: "bad" },
            { label: L("sofa — cut", "divano — tagliato", "Sofa — abgeschnitten"), value: 0.03, display: "excluded", tone: "bad" },
          ],
        },
        stats: [[L("top-p", "top-p", "Top-p"), "p = 0.9, T = 1.0"]],
      },
      {
        caption: L(
          "Rule of thumb: factual extraction, classification and code want low temperature (0–0.3) for stability; open-ended writing tolerates 0.7–1.0 with top-p around 0.9–0.95. Neither setting changes what the model knows — only how adventurously it picks among what it believes.",
          "Regola pratica: estrazione fattuale, classificazione e codice vogliono temperatura bassa (0–0,3) per stabilità; la scrittura aperta tollera 0,7–1,0 con top-p circa 0,9–0,95. Nessuna impostazione cambia ciò che il modello sa: solo quanto avventurosamente sceglie tra ciò che crede.",
          "Faustregel: Faktische Extraktion, Klassifikation und Code wollen niedrige Temperatur (0–0,3) für Stabilität; offenes Schreiben verträgt 0,7–1,0 mit Top-p um 0,9–0,95. Keine Einstellung ändert, was das Modell weiß — nur, wie abenteuerlich es unter dem wählt, was es glaubt.",
        ),
        viz: {
          kind: "table",
          headers: [L("task", "compito", "Aufgabe"), L("temperature", "temperatura", "Temperatur"), L("top-p", "top-p", "Top-p")],
          rows: [
            [L("data extraction / code", "estrazione dati / codice", "Datenextraktion / Code"), "0–0.3", "—"],
            [L("factual Q&A", "Q&A fattuale", "faktische Q&A"), "0.2–0.5", "0.9"],
            [L("brainstorming / stories", "brainstorming / storie", "Brainstorming / Geschichten"), "0.7–1.0", "0.9–0.95"],
          ],
        },
      },
    ],
  },

  hallucination: {
    steps: [
      {
        caption: L(
          "Ask for references and a model may produce a flawless-looking citation: authors, journal, year, even a DOI. The format is statistically plausible — it has seen millions of citations — but this particular paper may not exist. Fluency is generated; existence is not checked.",
          "Chiedi le referenze e un modello può produrre una citazione dall'aspetto impeccabile: autori, rivista, anno, perfino un DOI. Il formato è statisticamente plausibile — ha visto milioni di citazioni — ma questo articolo specifico potrebbe non esistere. La fluidità è generata; l'esistenza non è verificata.",
          "Bitte um Referenzen, und ein Modell kann ein makellos aussehendes Zitat erzeugen: Autoren, Zeitschrift, Jahr, sogar eine DOI. Das Format ist statistisch plausibel — es hat Millionen von Zitaten gesehen — aber dieses konkrete Paper existiert vielleicht nicht. Flüssigkeit wird generiert; Existenz wird nicht geprüft.",
        ),
        viz: {
          kind: "compare",
          left: {
            title: L("Model's citation", "Citazione del modello", "Zitat des Modells"),
            lines: [
              L("Rossi, M. & Weber, J. (2021).", "Rossi, M. & Weber, J. (2021).", "Rossi, M. & Weber, J. (2021)."),
              L("'Attention in Alpine Botany.'", "'Attention in Alpine Botany.'", "'Attention in Alpine Botany.'"),
              L("J. Imagined Studies, 14(2), 101–119.", "J. Imagined Studies, 14(2), 101–119.", "J. Imagined Studies, 14(2), 101–119."),
              L("DOI: 10.1234/jis.2021.0042", "DOI: 10.1234/jis.2021.0042", "DOI: 10.1234/jis.2021.0042"),
            ],
            tone: "warn",
          },
          right: {
            title: L("Verification", "Verifica", "Überprüfung"),
            lines: [
              L("DOI lookup: not found ✗", "Ricerca DOI: non trovato ✗", "DOI-Suche: nicht gefunden ✗"),
              L("Journal archive: no such article ✗", "Archivio rivista: articolo inesistente ✗", "Zeitschriftenarchiv: kein solcher Artikel ✗"),
              L("Authors: no such paper ✗", "Autori: nessun articolo del genere ✗", "Autoren: kein solches Paper ✗"),
            ],
            tone: "bad",
          },
        },
        note: L(
          "The citation shown is an invented example of an invented citation.",
          "La citazione mostrata è un esempio inventato di citazione inventata.",
          "Das gezeigte Zitat ist ein erfundenes Beispiel für ein erfundenes Zitat.",
        ),
      },
      {
        caption: L(
          "The mechanism is ordinary next-token prediction: each token is chosen for plausibility, and nowhere in that process is there a fact-checking step. Where training knowledge is sparse — obscure topics, very specific numbers, false premises in the question — plausible filler wins over 'I don't know', unless the model was specifically trained to abstain.",
          "Il meccanismo è la normale previsione del token successivo: ogni token è scelto per plausibilità, e in quel processo non c'è alcun passo di verifica dei fatti. Dove la conoscenza di addestramento è rada — temi oscuri, numeri molto specifici, premesse false nella domanda — il riempimento plausibile vince sul 'non lo so', a meno che il modello sia stato addestrato apposta ad astenersi.",
          "Der Mechanismus ist gewöhnliche Nächstes-Token-Vorhersage: Jedes Token wird nach Plausibilität gewählt, und nirgends in diesem Prozess gibt es einen Faktencheck-Schritt. Wo Trainingswissen spärlich ist — obskure Themen, sehr spezifische Zahlen, falsche Prämissen in der Frage — gewinnt plausibles Füllmaterial über 'Ich weiß es nicht', außer das Modell wurde eigens auf Enthaltung trainiert.",
        ),
        viz: {
          kind: "flow",
          items: [
            { icon: "❓", label: L("question with a gap", "domanda con un vuoto", "Frage mit Wissenslücke") },
            { icon: "🔮", label: L("most plausible continuation", "continuazione più plausibile", "plausibelste Fortsetzung"), tone: "active" },
            { icon: "🗣️", label: L("fluent, confident answer", "risposta fluente e sicura", "flüssige, sichere Antwort"), tone: "warn" },
            { icon: "🚫", label: L("no fact-check step", "nessun passo di verifica", "kein Faktencheck-Schritt"), tone: "bad" },
          ],
        },
      },
      {
        caption: L(
          "Confidence of tone carries no information about correctness: the invented citation is delivered in exactly the same voice as a real one. Asking 'are you sure?' is weak evidence too — the model may fluently defend the fabrication, or flip to apologizing for a true statement.",
          "La sicurezza del tono non porta alcuna informazione sulla correttezza: la citazione inventata è consegnata esattamente con la stessa voce di una vera. Anche chiedere 'sei sicuro?' è una prova debole: il modello può difendere fluentemente l'invenzione, o ribaltarsi a scusarsi per un'affermazione vera.",
          "Die Sicherheit des Tons trägt keine Information über Korrektheit: Das erfundene Zitat wird in exakt derselben Stimme geliefert wie ein echtes. Auch 'Bist du sicher?' ist schwache Evidenz — das Modell kann die Erfindung flüssig verteidigen oder sich für eine wahre Aussage entschuldigen.",
        ),
        viz: {
          kind: "bars",
          bars: [
            { label: L("tone confidence, true claim", "sicurezza tono, affermazione vera", "Tonsicherheit, wahre Aussage"), value: 0.92, display: "92%", tone: "good" },
            { label: L("tone confidence, invented claim", "sicurezza tono, affermazione inventata", "Tonsicherheit, erfundene Aussage"), value: 0.9, display: "90%", tone: "bad" },
            { label: L("actual reliability of tone", "affidabilità reale del tono", "tatsächliche Verlässlichkeit des Tons"), value: 0.05, display: "≈ 0", tone: "muted" },
          ],
        },
        note: L(
          "Bars are schematic: the point is that tone does not separate true from invented.",
          "Le barre sono schematiche: il punto è che il tono non separa vero da inventato.",
          "Die Balken sind schematisch: Der Punkt ist, dass der Ton Wahres nicht von Erfundenem trennt.",
        ),
      },
      {
        caption: L(
          "Mitigations ground the model in checkable sources: retrieval (RAG) puts real documents in the context and asks for citations to them, tools verify DOIs or run calculations, and calibrated abstention lets it say 'not found'. These reduce hallucination a lot — but the model can still misquote a retrieved source, so verification stays necessary where stakes are high.",
          "Le mitigazioni ancorano il modello a fonti verificabili: il retrieval (RAG) mette documenti reali nel contesto e chiede citazioni a essi, gli strumenti verificano DOI o eseguono calcoli, e l'astensione calibrata gli permette di dire 'non trovato'. Queste riducono molto l'allucinazione, ma il modello può ancora citare male una fonte recuperata: la verifica resta necessaria dove la posta è alta.",
          "Gegenmaßnahmen verankern das Modell in prüfbaren Quellen: Retrieval (RAG) legt echte Dokumente in den Kontext und verlangt Zitate daraus, Werkzeuge prüfen DOIs oder rechnen, und kalibrierte Enthaltung lässt es 'nicht gefunden' sagen. Das reduziert Halluzination stark — aber das Modell kann eine abgerufene Quelle immer noch falsch zitieren, Überprüfung bleibt also nötig, wo viel auf dem Spiel steht.",
        ),
        viz: {
          kind: "table",
          headers: [L("mitigation", "mitigazione", "Gegenmaßnahme"), L("how it helps", "come aiuta", "wie es hilft"), L("limit", "limite", "Grenze")],
          rows: [
            [L("retrieval (RAG)", "retrieval (RAG)", "Retrieval (RAG)"), L("real docs in context", "documenti reali nel contesto", "echte Dokumente im Kontext"), L("can still misquote", "può ancora citare male", "kann noch falsch zitieren")],
            [L("tools (DOI, calc)", "strumenti (DOI, calcoli)", "Werkzeuge (DOI, Rechnen)"), L("checks existence/numbers", "verifica esistenza/numeri", "prüft Existenz/Zahlen"), L("only what tools cover", "solo ciò che coprono", "nur was Werkzeuge abdecken")],
            [L("abstention training", "training all'astensione", "Enthaltungstraining"), L("'not found' is allowed", "'non trovato' è permesso", "'nicht gefunden' ist erlaubt"), L("may over-refuse", "può rifiutare troppo", "kann zu viel ablehnen")],
            [L("human verification", "verifica umana", "menschliche Überprüfung"), L("catches the rest", "cattura il resto", "fängt den Rest"), L("costs time", "costa tempo", "kostet Zeit")],
          ],
        },
      },
    ],
  },
};
