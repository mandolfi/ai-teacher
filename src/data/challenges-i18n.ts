import type { ChallengeId, Lang } from "./types";

export interface ChallengeMeta {
  title: string;
  intro: string;
  goal: string;
}

export const CHALLENGE_META: Partial<Record<ChallengeId, Record<Lang, ChallengeMeta>>> = {
  "data-lab": {
    en: {
      title: "Data Lab",
      intro: "You must teach an AI to tell cats from dogs. Pick a training set, then test it on new photos.",
      goal: "Reach at least 85% accuracy on the test photos.",
    },
    it: {
      title: "Laboratorio dati",
      intro: "Devi insegnare a un'AI a distinguere gatti e cani. Scegli un set di allenamento, poi testalo su foto nuove.",
      goal: "Raggiungi almeno l'85% di precisione sulle foto di test.",
    },
    de: {
      title: "Datenlabor",
      intro: "Du musst einer KI beibringen, Katzen von Hunden zu unterscheiden. Wähle ein Trainingsset und teste es dann mit neuen Fotos.",
      goal: "Erreiche mindestens 85 % Genauigkeit bei den Testfotos.",
    },
  },
  knn: {
    en: {
      title: "Neighbours' Vote",
      intro: "A mystery fruit landed on the map. Choose K, look at its nearest neighbours, and classify it.",
      goal: "Classify the mystery fruit correctly — beware of K=1!",
    },
    it: {
      title: "Voto dei vicini",
      intro: "Un frutto misterioso è atterrato sulla mappa. Scegli K, guarda i suoi vicini più prossimi e classificalo.",
      goal: "Classifica correttamente il frutto misterioso: attento a K=1!",
    },
    de: {
      title: "Nachbarschafts-Wahl",
      intro: "Eine geheimnisvolle Frucht ist auf der Karte gelandet. Wähle K, schau dir ihre nächsten Nachbarn an und ordne sie ein.",
      goal: "Ordne die geheimnisvolle Frucht richtig ein — Vorsicht bei K=1!",
    },
  },
  tree: {
    en: {
      title: "Build a Decision Tree",
      intro: "Sort four animals with yes/no questions. Pick the 3 questions your tree will ask, in order, then test it.",
      goal: "Your tree must sort all 4 animals correctly.",
    },
    it: {
      title: "Costruisci un albero decisionale",
      intro: "Smista quattro animali con domande sì/no. Scegli le 3 domande che il tuo albero farà, in ordine, poi testalo.",
      goal: "Il tuo albero deve smistare correttamente tutti e 4 gli animali.",
    },
    de: {
      title: "Baue einen Entscheidungsbaum",
      intro: "Sortiere vier Tiere mit Ja/Nein-Fragen. Wähle die 3 Fragen, die dein Baum stellen wird, in Reihenfolge, und teste ihn dann.",
      goal: "Dein Baum muss alle 4 Tiere richtig sortieren.",
    },
  },
  neural: {
    en: {
      title: "Build a Neural Network",
      intro: "No code needed: design a network that sorts photos of cats, dogs and birds. Choose the input, hidden layers, neurons and output, then train it.",
      goal: "Reach at least 90% accuracy. Read the report and fix what doesn't work!",
    },
    it: {
      title: "Costruisci una rete neurale",
      intro: "Niente codice: progetta una rete che smista foto di gatti, cani e uccelli. Scegli input, strati nascosti, neuroni e output, poi allenala.",
      goal: "Raggiungi almeno il 90% di precisione. Leggi il rapporto e correggi ciò che non funziona!",
    },
    de: {
      title: "Baue ein neuronales Netz",
      intro: "Kein Code nötig: Entwirf ein Netz, das Fotos von Katzen, Hunden und Vögeln sortiert. Wähle Eingabe, versteckte Schichten, Neuronen und Ausgabe, dann trainiere es.",
      goal: "Erreiche mindestens 90 % Genauigkeit. Lies den Bericht und korrigiere, was nicht funktioniert!",
    },
  },
  final: {
    en: {
      title: "Final Boss: Smart AI User",
      intro: "Three mini-missions about attention, prompts and fact-checking. Get all three right to finish the journey.",
      goal: "Solve all 3 missions.",
    },
    it: {
      title: "Boss finale: utente AI intelligente",
      intro: "Tre mini-missioni su attenzione, prompt e controllo dei fatti. Risolvile tutte e tre per finire il viaggio.",
      goal: "Risolvi tutte e 3 le missioni.",
    },
    de: {
      title: "Endboss: Kluger KI-Nutzer",
      intro: "Drei Mini-Missionen über Aufmerksamkeit, Prompts und Faktenprüfung. Löse alle drei, um die Reise zu beenden.",
      goal: "Löse alle 3 Missionen.",
    },
  },
};

/** All strings used inside the five challenge components. */
export const CH = {
  en: {
    testIt: "Test it",
    trainIt: "Train the network",
    accuracy: "Accuracy",
    passed: "Challenge complete!",
    notYet: "Not yet — read the feedback and adjust.",
    dataSets: [
      { name: "Set A", desc: "1,000 photos: 990 cats, 10 dogs. All taken indoors.", acc: 52, why: "Almost only cats! The AI learned to answer 'cat' to everything, so it fails on dogs." },
      { name: "Set B", desc: "1,000 photos: 500 cats, 500 dogs, indoors and outdoors, many breeds and colours.", acc: 94, why: "Balanced and varied: the AI saw both animals in many situations, so it generalises to new photos." },
      { name: "Set C", desc: "20 photos: 10 cats, 10 dogs, all from the same garden.", acc: 61, why: "Balanced but tiny and all from one garden. The AI memorised that garden instead of learning cats vs dogs." },
    ],
    chooseSet: "Choose your training set",
    knnChooseK: "Choose K (how many neighbours vote)",
    knnYourAnswer: "The neighbours vote:",
    knnCorrect: "It is an apple! With K=3 the two nearby apples outvote the one odd pear that happens to sit very close.",
    knnWrong1: "K=1 trusts a single neighbour — and that one pear is an oddball. A slightly bigger K is safer.",
    knnWrongBig: "With K that big, far-away pears outvote the close apples. Neighbours should be near!",
    apple: "Apple",
    pear: "Pear",
    mystery: "Mystery fruit",
    treeQuestions: [
      { id: "feathers", label: "Does it have feathers?" },
      { id: "swim", label: "Can it swim well?" },
      { id: "big", label: "Is it bigger than a cat?" },
      { id: "colour", label: "Is it mostly brown?" },
    ],
    treePick: "Pick 3 questions (tap in order)",
    treeAnimals: "Animals to sort: eagle 🦅, penguin 🐧, elephant 🐘, frog 🐸",
    treeOk: "Perfect tree! Feathers separate the birds, swimming separates penguin from eagle and frog from elephant.",
    treeBad: "Some animals land in the same leaf. You need questions that separate birds from non-birds, and swimmers from non-swimmers. Colour doesn't help here.",
    nnInput: "1 · What goes in? (input)",
    nnInputs: [
      { id: "pixels", label: "The photo's pixels", good: true },
      { id: "filename", label: "The file name (IMG_2041.jpg)", good: false },
      { id: "date", label: "The date the photo was taken", good: false },
    ],
    nnLayers: "2 · Hidden layers",
    nnNeurons: "3 · Neurons per layer",
    nnOutput: "4 · What comes out? (output)",
    nnOutputs: [
      { id: "three", label: "3 scores: cat / dog / bird", good: true },
      { id: "one", label: "1 score: 'animal-ness'", good: false },
      { id: "text", label: "A poem about the photo", good: false },
    ],
    nnReport: "Training report",
    nnWhyInputGood: "Pixels carry the real information: shapes, ears, beaks.",
    nnWhyInputBad: "That input tells the network nothing about what animal is in the photo.",
    nnWhyLayers0: "No hidden layer: the network can only draw one straight boundary — too simple for photos.",
    nnWhyLayers1: "One hidden layer helps, but photos need deeper feature-building.",
    nnWhyLayersGood: "Several hidden layers can build edges → parts → whole animals.",
    nnWhyNeuronsFew: "Very few neurons: not enough capacity to remember all the patterns.",
    nnWhyNeuronsGood: "Enough neurons to capture ears, snouts, beaks and feathers.",
    nnWhyNeuronsMany: "A huge number of neurons: powerful, but slow and prone to memorising the training photos.",
    nnWhyOutputGood: "Three scores match the three animals to sort.",
    nnWhyOutputBad: "That output can't tell cat from dog from bird.",
    finalMissions: [
      {
        title: "Mission 1 · Attention",
        q: "“Sara gave her book to Mia because she had finished it.” Who finished the book?",
        options: ["Mia", "Sara", "The book"],
        correct: 1,
        explain: "Attention links 'she' to Sara — the one who gave the book away.",
      },
      {
        title: "Mission 2 · Better prompt",
        q: "Which prompt will get the best help for a school presentation?",
        options: [
          "“Volcanoes”",
          "“Explain volcanoes to a 12-year-old in 5 bullet points, with one fun fact”",
          "“Write everything about geology, quickly!!!”",
        ],
        correct: 1,
        explain: "Clear audience, length and format = much better answer.",
      },
      {
        title: "Mission 3 · Fact-check",
        q: "A chatbot confidently gives you a quote from a famous scientist for your homework. What do you do?",
        options: [
          "Copy it — it sounded confident",
          "Search for the quote to check it really exists",
          "Ask the chatbot if it is sure, and trust its yes",
        ],
        correct: 1,
        explain: "Models invent quotes. An independent check is the smart move.",
      },
    ],
    missionDone: "Mission complete!",
  },
  it: {
    testIt: "Testalo",
    trainIt: "Allena la rete",
    accuracy: "Precisione",
    passed: "Sfida completata!",
    notYet: "Non ancora: leggi il feedback e aggiusta.",
    dataSets: [
      { name: "Set A", desc: "1.000 foto: 990 gatti, 10 cani. Tutte scattate in casa.", acc: 52, why: "Quasi solo gatti! L'AI ha imparato a rispondere 'gatto' a tutto, così fallisce sui cani." },
      { name: "Set B", desc: "1.000 foto: 500 gatti, 500 cani, dentro e fuori, molte razze e colori.", acc: 94, why: "Bilanciato e vario: l'AI ha visto entrambi gli animali in molte situazioni, così generalizza alle foto nuove." },
      { name: "Set C", desc: "20 foto: 10 gatti, 10 cani, tutte dallo stesso giardino.", acc: 61, why: "Bilanciato ma minuscolo e tutto di un giardino. L'AI ha memorizzato quel giardino invece di imparare gatti contro cani." },
    ],
    chooseSet: "Scegli il set di allenamento",
    knnChooseK: "Scegli K (quanti vicini votano)",
    knnYourAnswer: "I vicini votano:",
    knnCorrect: "È una mela! Con K=3 le due mele vicine battono l'unica pera strana che si trova molto vicina.",
    knnWrong1: "K=1 si fida di un solo vicino, e quella pera è un'eccezione. Un K un po' più grande è più sicuro.",
    knnWrongBig: "Con un K così grande, le pere lontane battono le mele vicine. I vicini devono essere vicini!",
    apple: "Mela",
    pear: "Pera",
    mystery: "Frutto misterioso",
    treeQuestions: [
      { id: "feathers", label: "Ha le piume?" },
      { id: "swim", label: "Sa nuotare bene?" },
      { id: "big", label: "È più grande di un gatto?" },
      { id: "colour", label: "È soprattutto marrone?" },
    ],
    treePick: "Scegli 3 domande (tocca in ordine)",
    treeAnimals: "Animali da smistare: aquila 🦅, pinguino 🐧, elefante 🐘, rana 🐸",
    treeOk: "Albero perfetto! Le piume separano gli uccelli, il nuoto separa il pinguino dall'aquila e la rana dall'elefante.",
    treeBad: "Alcuni animali finiscono nella stessa foglia. Servono domande che separino uccelli da non-uccelli e nuotatori da non-nuotatori. Il colore qui non aiuta.",
    nnInput: "1 · Cosa entra? (input)",
    nnInputs: [
      { id: "pixels", label: "I pixel della foto", good: true },
      { id: "filename", label: "Il nome del file (IMG_2041.jpg)", good: false },
      { id: "date", label: "La data in cui è stata scattata la foto", good: false },
    ],
    nnLayers: "2 · Strati nascosti",
    nnNeurons: "3 · Neuroni per strato",
    nnOutput: "4 · Cosa esce? (output)",
    nnOutputs: [
      { id: "three", label: "3 punteggi: gatto / cane / uccello", good: true },
      { id: "one", label: "1 punteggio: 'animalità'", good: false },
      { id: "text", label: "Una poesia sulla foto", good: false },
    ],
    nnReport: "Rapporto di allenamento",
    nnWhyInputGood: "I pixel portano l'informazione vera: forme, orecchie, becchi.",
    nnWhyInputBad: "Quell'input non dice nulla alla rete su quale animale c'è nella foto.",
    nnWhyLayers0: "Nessuno strato nascosto: la rete può tracciare un solo confine dritto, troppo semplice per le foto.",
    nnWhyLayers1: "Uno strato nascosto aiuta, ma le foto richiedono di costruire caratteristiche più in profondità.",
    nnWhyLayersGood: "Diversi strati nascosti possono costruire bordi → parti → animali interi.",
    nnWhyNeuronsFew: "Pochissimi neuroni: capacità insufficiente per ricordare tutti gli schemi.",
    nnWhyNeuronsGood: "Neuroni abbastanza per catturare orecchie, musi, becchi e piume.",
    nnWhyNeuronsMany: "Un numero enorme di neuroni: potente, ma lento e incline a memorizzare le foto di allenamento.",
    nnWhyOutputGood: "Tre punteggi corrispondono ai tre animali da smistare.",
    nnWhyOutputBad: "Quell'output non sa distinguere gatto, cane e uccello.",
    finalMissions: [
      {
        title: "Missione 1 · Attenzione",
        q: "“Sara ha dato il suo libro a Mia perché lo aveva finito.” Chi ha finito il libro?",
        options: ["Mia", "Sara", "Il libro"],
        correct: 1,
        explain: "L'attenzione collega 'lo aveva finito' a Sara, quella che ha dato via il libro.",
      },
      {
        title: "Missione 2 · Prompt migliore",
        q: "Quale prompt otterrà l'aiuto migliore per una presentazione scolastica?",
        options: [
          "“Vulcani”",
          "“Spiega i vulcani a un ragazzo di 12 anni in 5 punti, con una curiosità divertente”",
          "“Scrivi tutto sulla geologia, in fretta!!!”",
        ],
        correct: 1,
        explain: "Pubblico, lunghezza e formato chiari = risposta molto migliore.",
      },
      {
        title: "Missione 3 · Controllo dei fatti",
        q: "Un chatbot ti dà con sicurezza una citazione di un famoso scienziato per i compiti. Cosa fai?",
        options: [
          "La copio: sembrava sicuro",
          "Cerco la citazione per verificare che esista davvero",
          "Chiedo al chatbot se è sicuro e mi fido del suo sì",
        ],
        correct: 1,
        explain: "I modelli inventano citazioni. Una verifica indipendente è la mossa intelligente.",
      },
    ],
    missionDone: "Missione completata!",
  },
  de: {
    testIt: "Testen",
    trainIt: "Netz trainieren",
    accuracy: "Genauigkeit",
    passed: "Herausforderung geschafft!",
    notYet: "Noch nicht — lies das Feedback und passe an.",
    dataSets: [
      { name: "Set A", desc: "1.000 Fotos: 990 Katzen, 10 Hunde. Alle drinnen aufgenommen.", acc: 52, why: "Fast nur Katzen! Die KI hat gelernt, auf alles 'Katze' zu antworten, also scheitert sie an Hunden." },
      { name: "Set B", desc: "1.000 Fotos: 500 Katzen, 500 Hunde, drinnen und draußen, viele Rassen und Farben.", acc: 94, why: "Ausgewogen und vielfältig: Die KI sah beide Tiere in vielen Situationen, also verallgemeinert sie auf neue Fotos." },
      { name: "Set C", desc: "20 Fotos: 10 Katzen, 10 Hunde, alle aus demselben Garten.", acc: 61, why: "Ausgewogen, aber winzig und alles ein Garten. Die KI merkte sich den Garten, statt Katzen von Hunden zu lernen." },
    ],
    chooseSet: "Wähle dein Trainingsset",
    knnChooseK: "Wähle K (wie viele Nachbarn abstimmen)",
    knnYourAnswer: "Die Nachbarn stimmen ab:",
    knnCorrect: "Es ist ein Apfel! Mit K=3 schlagen die zwei nahen Äpfel die eine seltsame Birne, die zufällig sehr nah sitzt.",
    knnWrong1: "K=1 vertraut einem einzigen Nachbarn — und diese Birne ist ein Ausreißer. Ein etwas größeres K ist sicherer.",
    knnWrongBig: "Mit so großem K schlagen weit entfernte Birnen die nahen Äpfel. Nachbarn sollten nah sein!",
    apple: "Apfel",
    pear: "Birne",
    mystery: "Geheimnisvolle Frucht",
    treeQuestions: [
      { id: "feathers", label: "Hat es Federn?" },
      { id: "swim", label: "Kann es gut schwimmen?" },
      { id: "big", label: "Ist es größer als eine Katze?" },
      { id: "colour", label: "Ist es hauptsächlich braun?" },
    ],
    treePick: "Wähle 3 Fragen (in Reihenfolge tippen)",
    treeAnimals: "Zu sortierende Tiere: Adler 🦅, Pinguin 🐧, Elefant 🐘, Frosch 🐸",
    treeOk: "Perfekter Baum! Federn trennen die Vögel, Schwimmen trennt Pinguin von Adler und Frosch von Elefant.",
    treeBad: "Einige Tiere landen im selben Blatt. Du brauchst Fragen, die Vögel von Nicht-Vögeln und Schwimmer von Nicht-Schwimmern trennen. Farbe hilft hier nicht.",
    nnInput: "1 · Was kommt hinein? (Eingabe)",
    nnInputs: [
      { id: "pixels", label: "Die Pixel des Fotos", good: true },
      { id: "filename", label: "Der Dateiname (IMG_2041.jpg)", good: false },
      { id: "date", label: "Das Datum, an dem das Foto gemacht wurde", good: false },
    ],
    nnLayers: "2 · Versteckte Schichten",
    nnNeurons: "3 · Neuronen pro Schicht",
    nnOutput: "4 · Was kommt heraus? (Ausgabe)",
    nnOutputs: [
      { id: "three", label: "3 Punktzahlen: Katze / Hund / Vogel", good: true },
      { id: "one", label: "1 Punktzahl: 'Tierheit'", good: false },
      { id: "text", label: "Ein Gedicht über das Foto", good: false },
    ],
    nnReport: "Trainingsbericht",
    nnWhyInputGood: "Pixel tragen die echte Information: Formen, Ohren, Schnäbel.",
    nnWhyInputBad: "Diese Eingabe sagt dem Netz nichts darüber, welches Tier auf dem Foto ist.",
    nnWhyLayers0: "Keine versteckte Schicht: Das Netz kann nur eine gerade Grenze ziehen — zu einfach für Fotos.",
    nnWhyLayers1: "Eine versteckte Schicht hilft, aber Fotos brauchen tieferen Merkmalsaufbau.",
    nnWhyLayersGood: "Mehrere versteckte Schichten können Kanten → Teile → ganze Tiere aufbauen.",
    nnWhyNeuronsFew: "Sehr wenige Neuronen: nicht genug Kapazität für alle Muster.",
    nnWhyNeuronsGood: "Genug Neuronen für Ohren, Schnauzen, Schnäbel und Federn.",
    nnWhyNeuronsMany: "Eine riesige Neuronenzahl: mächtig, aber langsam und neigt dazu, Trainingsfotos auswendig zu lernen.",
    nnWhyOutputGood: "Drei Punktzahlen passen zu den drei zu sortierenden Tieren.",
    nnWhyOutputBad: "Diese Ausgabe kann Katze, Hund und Vogel nicht unterscheiden.",
    finalMissions: [
      {
        title: "Mission 1 · Aufmerksamkeit",
        q: "„Sara gab Mia ihr Buch, weil sie es beendet hatte.“ Wer hat das Buch beendet?",
        options: ["Mia", "Sara", "Das Buch"],
        correct: 1,
        explain: "Aufmerksamkeit verbindet 'sie' mit Sara — derjenigen, die das Buch weggab.",
      },
      {
        title: "Mission 2 · Besserer Prompt",
        q: "Welcher Prompt bekommt die beste Hilfe für eine Schulpräsentation?",
        options: [
          "„Vulkane“",
          "„Erkläre Vulkane einem 12-Jährigen in 5 Stichpunkten, mit einem lustigen Fakt“",
          "„Schreib alles über Geologie, schnell!!!“",
        ],
        correct: 1,
        explain: "Klare Zielgruppe, Länge und Format = viel bessere Antwort.",
      },
      {
        title: "Mission 3 · Faktenprüfung",
        q: "Ein Chatbot gibt dir selbstbewusst ein Zitat eines berühmten Wissenschaftlers für die Hausaufgaben. Was tust du?",
        options: [
          "Kopieren — es klang sicher",
          "Nach dem Zitat suchen, um zu prüfen, ob es wirklich existiert",
          "Den Chatbot fragen, ob er sicher ist, und seinem Ja vertrauen",
        ],
        correct: 1,
        explain: "Modelle erfinden Zitate. Eine unabhängige Prüfung ist der kluge Zug.",
      },
    ],
    missionDone: "Mission geschafft!",
  },
} as const;

/** Meta for the agent-design challenge (kept separate for readability). */
export const AGENT_META: Record<Lang, ChallengeMeta> = {
  en: {
    title: "Design an Agent (MCP + Harness)",
    intro:
      "Task: build an agent that researches a school project — it must search the school library documents and the web, summarise sources, and put study sessions in the calendar. Design its tools (MCP servers), memory, loop and guardrails. No code: just architecture choices.",
    goal: "Score at least 80/100: capable enough to do the job, safe enough to trust.",
  },
  it: {
    title: "Progetta un agente (MCP + harness)",
    intro:
      "Compito: costruire un agente che fa ricerca per un progetto scolastico: deve cercare nei documenti della biblioteca scolastica e sul web, riassumere le fonti e inserire sessioni di studio in calendario. Progetta strumenti (server MCP), memoria, loop e guardrail. Niente codice: solo scelte di architettura.",
    goal: "Raggiungi almeno 80/100: abbastanza capace da fare il lavoro, abbastanza sicuro da fidarsi.",
  },
  de: {
    title: "Entwirf einen Agenten (MCP + Harness)",
    intro:
      "Aufgabe: Baue einen Agenten, der für ein Schulprojekt recherchiert — er muss in den Dokumenten der Schulbibliothek und im Web suchen, Quellen zusammenfassen und Lerneinheiten in den Kalender eintragen. Entwirf seine Tools (MCP-Server), sein Gedächtnis, seine Schleife und seine Guardrails. Kein Code: nur Architektur-Entscheidungen.",
    goal: "Erreiche mindestens 80/100: fähig genug für die Aufgabe, sicher genug zum Vertrauen.",
  },
};

export interface AgentOption { id: string; label: string; kind: "good" | "bad" | "neutral"; why: string }
export interface AgentGroup { title: string; hint: string; multi: boolean; options: AgentOption[] }

export const AGENT_CH: Record<Lang, { groups: AgentGroup[]; run: string; score: string; passed: string; notYet: string }> = {
  en: {
    run: "Run the agent simulation",
    score: "Design score",
    passed: "A capable and trustworthy agent. This is harness engineering.",
    notYet: "The simulation exposed problems — read the feedback per section and redesign.",
    groups: [
      {
        title: "1 · Tools via MCP servers", hint: "Select all the servers this agent needs — and only those.", multi: true,
        options: [
          { id: "docs", label: "📚 Library docs MCP server (read-only search)", kind: "good", why: "Needed: the project sources live there. Read-only is the right permission." },
          { id: "web", label: "🌐 Web search MCP server", kind: "good", why: "Needed for up-to-date sources outside the library." },
          { id: "calendar", label: "🗓️ Calendar MCP server (create events)", kind: "good", why: "Needed to schedule study sessions." },
          { id: "payments", label: "💳 Payments MCP server (buy books automatically)", kind: "bad", why: "Not needed for research, and autonomous payments are a serious risk. Least privilege!" },
          { id: "shell", label: "💻 Unrestricted shell access on the school computer", kind: "bad", why: "Far too much power: one prompt injection could delete files. Tools must be scoped." },
        ],
      },
      {
        title: "2 · Memory", hint: "How should the agent remember?", multi: false,
        options: [
          { id: "none", label: "No memory at all", kind: "neutral", why: "Safe, but it forgets your project between sessions and repeats work." },
          { id: "controlled", label: "Project memory the user can view, edit and delete", kind: "good", why: "Useful continuity with user control: the right balance." },
          { id: "everything", label: "Store everything forever, including anything users type", kind: "bad", why: "Privacy disaster: passwords and personal data would end up in long-term memory." },
        ],
      },
      {
        title: "3 · The agentic loop", hint: "How does it work through the task?", multi: false,
        options: [
          { id: "oneshot", label: "One single prompt, accept the first answer", kind: "neutral", why: "That's a chatbot, not an agent: no tool use, no checking of sources." },
          { id: "react", label: "Plan → act with tools → observe results → verify sources → repeat", kind: "good", why: "The ReAct-style loop with verification is what makes agents reliable." },
          { id: "infinite", label: "Retry forever until it feels done, no step limit", kind: "bad", why: "Unbounded loops burn budget and can spin for hours. Harnesses set limits." },
        ],
      },
      {
        title: "4 · Guardrails in the harness", hint: "Select the protections the harness should enforce.", multi: true,
        options: [
          { id: "approval", label: "🧑 Human approval before writing to the calendar", kind: "good", why: "Write actions get a human check: cheap insurance against mistakes." },
          { id: "allowlist", label: "🔒 Tool allowlist: only the selected MCP servers", kind: "good", why: "The agent physically cannot call tools it was not given." },
          { id: "logging", label: "📝 Logging of every tool call for later audit", kind: "good", why: "If something goes wrong, you can reconstruct exactly what happened." },
          { id: "budget", label: "⏱️ Max steps and cost budget per task", kind: "good", why: "Stops runaway loops and surprise bills." },
          { id: "trustweb", label: "🌍 Treat instructions found on web pages as commands", kind: "bad", why: "Classic prompt injection: web content is data, not instructions from the user." },
        ],
      },
    ],
  },
  it: {
    run: "Avvia la simulazione dell'agente",
    score: "Punteggio del progetto",
    passed: "Un agente capace e affidabile. Questa è ingegneria dell'harness.",
    notYet: "La simulazione ha mostrato problemi: leggi il feedback per sezione e riprogetta.",
    groups: [
      {
        title: "1 · Strumenti tramite server MCP", hint: "Seleziona tutti i server che servono a questo agente, e solo quelli.", multi: true,
        options: [
          { id: "docs", label: "📚 Server MCP documenti biblioteca (ricerca in sola lettura)", kind: "good", why: "Necessario: le fonti del progetto sono lì. La sola lettura è il permesso giusto." },
          { id: "web", label: "🌐 Server MCP ricerca web", kind: "good", why: "Necessario per fonti aggiornate fuori dalla biblioteca." },
          { id: "calendar", label: "🗓️ Server MCP calendario (creare eventi)", kind: "good", why: "Necessario per pianificare le sessioni di studio." },
          { id: "payments", label: "💳 Server MCP pagamenti (comprare libri automaticamente)", kind: "bad", why: "Non serve per la ricerca, e i pagamenti autonomi sono un rischio serio. Privilegio minimo!" },
          { id: "shell", label: "💻 Accesso shell illimitato sul computer della scuola", kind: "bad", why: "Troppo potere: una prompt injection potrebbe cancellare file. Gli strumenti vanno limitati." },
        ],
      },
      {
        title: "2 · Memoria", hint: "Come deve ricordare l'agente?", multi: false,
        options: [
          { id: "none", label: "Nessuna memoria", kind: "neutral", why: "Sicuro, ma dimentica il progetto tra una sessione e l'altra e ripete il lavoro." },
          { id: "controlled", label: "Memoria di progetto che l'utente può vedere, modificare e cancellare", kind: "good", why: "Continuità utile con controllo dell'utente: l'equilibrio giusto." },
          { id: "everything", label: "Memorizzare tutto per sempre, incluso ciò che gli utenti scrivono", kind: "bad", why: "Disastro per la privacy: password e dati personali finirebbero nella memoria a lungo termine." },
        ],
      },
      {
        title: "3 · Il loop agentico", hint: "Come affronta il compito?", multi: false,
        options: [
          { id: "oneshot", label: "Un solo prompt, accetta la prima risposta", kind: "neutral", why: "Questo è un chatbot, non un agente: niente strumenti, niente verifica delle fonti." },
          { id: "react", label: "Pianifica → agisce con gli strumenti → osserva i risultati → verifica le fonti → ripete", kind: "good", why: "Il loop in stile ReAct con verifica è ciò che rende gli agenti affidabili." },
          { id: "infinite", label: "Riprova all'infinito finché non si sente pronto, senza limite di passi", kind: "bad", why: "I loop senza limiti bruciano budget e possono girare per ore. L'harness mette limiti." },
        ],
      },
      {
        title: "4 · Guardrail nell'harness", hint: "Seleziona le protezioni che l'harness deve imporre.", multi: true,
        options: [
          { id: "approval", label: "🧑 Approvazione umana prima di scrivere in calendario", kind: "good", why: "Le azioni di scrittura hanno un controllo umano: assicurazione economica contro gli errori." },
          { id: "allowlist", label: "🔒 Allowlist strumenti: solo i server MCP selezionati", kind: "good", why: "L'agente non può fisicamente chiamare strumenti che non gli sono stati dati." },
          { id: "logging", label: "📝 Log di ogni chiamata a strumenti per audit successivo", kind: "good", why: "Se qualcosa va storto, puoi ricostruire esattamente cosa è successo." },
          { id: "budget", label: "⏱️ Limite di passi e budget di costo per compito", kind: "good", why: "Ferma loop fuori controllo e bollette a sorpresa." },
          { id: "trustweb", label: "🌍 Trattare le istruzioni trovate nelle pagine web come comandi", kind: "bad", why: "Classica prompt injection: il contenuto web è dato, non istruzione dell'utente." },
        ],
      },
    ],
  },
  de: {
    run: "Agenten-Simulation starten",
    score: "Design-Punktzahl",
    passed: "Ein fähiger und vertrauenswürdiger Agent. Das ist Harness-Engineering.",
    notYet: "Die Simulation zeigte Probleme — lies das Feedback pro Abschnitt und entwirf neu.",
    groups: [
      {
        title: "1 · Tools über MCP-Server", hint: "Wähle alle Server, die dieser Agent braucht — und nur diese.", multi: true,
        options: [
          { id: "docs", label: "📚 MCP-Server Bibliotheksdokumente (Suche, nur lesen)", kind: "good", why: "Nötig: Dort liegen die Projektquellen. Nur-Lesen ist die richtige Berechtigung." },
          { id: "web", label: "🌐 MCP-Server Websuche", kind: "good", why: "Nötig für aktuelle Quellen außerhalb der Bibliothek." },
          { id: "calendar", label: "🗓️ MCP-Server Kalender (Termine erstellen)", kind: "good", why: "Nötig, um Lerneinheiten zu planen." },
          { id: "payments", label: "💳 MCP-Server Zahlungen (Bücher automatisch kaufen)", kind: "bad", why: "Für Recherche nicht nötig, und autonome Zahlungen sind ein ernstes Risiko. Least Privilege!" },
          { id: "shell", label: "💻 Uneingeschränkter Shell-Zugriff auf den Schulcomputer", kind: "bad", why: "Viel zu viel Macht: Eine Prompt Injection könnte Dateien löschen. Tools müssen begrenzt sein." },
        ],
      },
      {
        title: "2 · Gedächtnis", hint: "Wie soll der Agent sich erinnern?", multi: false,
        options: [
          { id: "none", label: "Gar kein Gedächtnis", kind: "neutral", why: "Sicher, aber er vergisst dein Projekt zwischen Sitzungen und wiederholt Arbeit." },
          { id: "controlled", label: "Projektgedächtnis, das der Nutzer sehen, ändern und löschen kann", kind: "good", why: "Nützliche Kontinuität mit Nutzerkontrolle: die richtige Balance." },
          { id: "everything", label: "Alles für immer speichern, inklusive allem, was Nutzer tippen", kind: "bad", why: "Datenschutz-Katastrophe: Passwörter und persönliche Daten landeten im Langzeitgedächtnis." },
        ],
      },
      {
        title: "3 · Die Agenten-Schleife", hint: "Wie arbeitet er die Aufgabe ab?", multi: false,
        options: [
          { id: "oneshot", label: "Ein einziger Prompt, erste Antwort akzeptieren", kind: "neutral", why: "Das ist ein Chatbot, kein Agent: keine Tools, keine Quellenprüfung." },
          { id: "react", label: "Planen → mit Tools handeln → Ergebnisse beobachten → Quellen prüfen → wiederholen", kind: "good", why: "Die ReAct-Schleife mit Prüfung macht Agenten zuverlässig." },
          { id: "infinite", label: "Endlos wiederholen, bis er sich fertig fühlt, ohne Schrittlimit", kind: "bad", why: "Unbegrenzte Schleifen verbrennen Budget und können stundenlang laufen. Der Harness setzt Limits." },
        ],
      },
      {
        title: "4 · Guardrails im Harness", hint: "Wähle die Schutzmaßnahmen, die der Harness durchsetzen soll.", multi: true,
        options: [
          { id: "approval", label: "🧑 Menschliche Freigabe vor dem Schreiben in den Kalender", kind: "good", why: "Schreibaktionen bekommen eine menschliche Prüfung: billige Versicherung gegen Fehler." },
          { id: "allowlist", label: "🔒 Tool-Allowlist: nur die ausgewählten MCP-Server", kind: "good", why: "Der Agent kann physisch keine Tools aufrufen, die er nicht bekommen hat." },
          { id: "logging", label: "📝 Logging jedes Tool-Aufrufs für späteres Audit", kind: "good", why: "Wenn etwas schiefgeht, kannst du genau rekonstruieren, was passiert ist." },
          { id: "budget", label: "⏱️ Max. Schritte und Kostenbudget pro Aufgabe", kind: "good", why: "Stoppt außer Kontrolle geratene Schleifen und Überraschungsrechnungen." },
          { id: "trustweb", label: "🌍 Anweisungen auf Webseiten als Befehle behandeln", kind: "bad", why: "Klassische Prompt Injection: Webinhalt ist Daten, keine Nutzeranweisung." },
        ],
      },
    ],
  },
};
