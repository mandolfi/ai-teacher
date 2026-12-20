import type { Lang } from "./types";

/**
 * Public-site copy (landing + legal pages) in EN / IT / DE.
 * The landing only describes the service: lesson content stays behind login.
 */

export const SITE_STORAGE_KEY = "ai-teacher-v1";

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "it" || value === "de";
}

/** Read the saved language from localStorage ("ai-teacher-v1" -> lang), default EN. */
export function readStoredLang(): Lang {
  try {
    const raw = window.localStorage.getItem(SITE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { lang?: unknown };
      if (isLang(parsed?.lang)) return parsed.lang;
    }
  } catch {
    /* ignore: private mode, corrupted JSON, ... */
  }
  return "en";
}

/** Persist the language, preserving any other saved state (progress, XP, ...). */
export function storeLang(lang: Lang): void {
  try {
    let saved: Record<string, unknown> = {};
    const raw = window.localStorage.getItem(SITE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object") saved = parsed as Record<string, unknown>;
    }
    window.localStorage.setItem(SITE_STORAGE_KEY, JSON.stringify({ ...saved, lang }));
  } catch {
    /* ignore */
  }
}

export interface SiteCard {
  icon: string;
  title: string;
  text: string;
}

export interface PathCard {
  badge: string;
  title: string;
  audience: string;
  stats: string[];
  features: string[];
  cta: string;
}

export interface SiteText {
  langLabel: string;
  nav: { paths: string; how: string; faq: string; startFree: string; login: string };
  hero: {
    eyebrow: string;
    title: string;
    sub: string;
    primary: string;
    secondary: string;
    points: SiteCard[];
    preview: {
      title: string;
      base: string;
      advanced: string;
      lab: string;
      labText: string;
      xp: string;
      sync: string;
    };
  };
  paths: {
    eyebrow: string;
    title: string;
    sub: string;
    base: PathCard;
    advanced: PathCard;
    note: string;
  };
  how: {
    eyebrow: string;
    title: string;
    sub: string;
    steps: SiteCard[];
    labsTitle: string;
    labsText: string;
    labs: string[];
  };
  topics: { eyebrow: string; title: string; sub: string; chips: string[] };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  finalCta: { title: string; text: string; cta: string; small: string };
  footer: { tagline: string; privacy: string; terms: string; note: string };
  legal: { back: string; home: string };
}

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDoc {
  title: string;
  intro: string;
  sections: LegalSection[];
}

export const SITE: Record<Lang, SiteText> = {
  en: {
    langLabel: "Language",
    nav: { paths: "Paths", how: "How it works", faq: "FAQ", startFree: "Start free", login: "Log in" },
    hero: {
      eyebrow: "Free AI lessons · English / Italiano / Deutsch",
      title: "Understand AI by playing with it, not just reading about it.",
      sub: "AI Teacher is a free learning path that explains how artificial intelligence really works: short lessons, step-by-step animations and real interactive labs you operate yourself. Create an account, choose your path, and pick up exactly where you left off — on any device.",
      primary: "Start free",
      secondary: "See the paths",
      points: [
        { icon: "🎁", title: "Completely free", text: "No paywall, no ads, no tracking. Every lesson is free for everyone." },
        { icon: "🌍", title: "Three languages", text: "English, Italian and German. Switch whenever you like; your progress stays the same." },
        { icon: "☁️", title: "Progress on your account", text: "Completed steps, XP and badges are saved to your account and synced across devices." },
        { icon: "🧪", title: "Real interactive labs", text: "Train a neural network, tune a classifier, explore attention — real simulations, not videos." },
      ],
      preview: {
        title: "Your learning map",
        base: "Base path · 20 lessons",
        advanced: "Advanced · 100 lessons",
        lab: "Lab challenge",
        labText: "Train the network until it learns",
        xp: "XP & badges",
        sync: "Synced on every device",
      },
    },
    paths: {
      eyebrow: "Two paths, one goal",
      title: "Start where you are. Go as far as you want.",
      sub: "After signing in, you choose the path that fits you. Both are free, both are interactive, and both save your progress to your account.",
      base: {
        badge: "🌱 Base",
        title: "AI from zero, in simple words",
        audience: "For middle-school students (about 11–14) and anyone starting from scratch.",
        stats: ["20 lessons", "Simple language", "Easy challenges"],
        features: [
          "What AI is, what data and algorithms are, and how machines learn — with everyday examples",
          "Short lessons with step-by-step animations and mini-quizzes",
          "Gentle hands-on challenges: no code, no maths background needed",
          "XP and badges to celebrate every step you complete",
        ],
        cta: "Start the Base path",
      },
      advanced: {
        badge: "🚀 Advanced",
        title: "The full AI curriculum, hands-on",
        audience: "For final-year high-school students and seriously curious adults.",
        stats: ["100 lessons", "22 lab challenges", "Precise, technical language"],
        features: [
          "From regression and classic machine learning to neural networks, Transformers and LLMs",
          "Agents, MCP, RAG, evaluation, safety, ethics and the EU AI Act",
          "22 chapter-end lab challenges with real simulations and a goal to reach",
          "Train networks, tune models and design a safe agent — still no code required",
        ],
        cta: "Start the Advanced path",
      },
      note: "The lessons open after you create a free account, so your progress, XP and badges belong to you — not to a single browser.",
    },
    how: {
      eyebrow: "How it works",
      title: "Short lessons. Real experiments. Visible progress.",
      sub: "Every chapter follows the same rhythm: understand the idea, check yourself, then prove it in a lab.",
      steps: [
        { icon: "🎬", title: "Watch it move", text: "Each lesson is short and visual: step-by-step animations with real numbers show exactly what happens inside the model." },
        { icon: "❓", title: "Check yourself", text: "A mini-quiz with instant feedback and 3 key ideas to remember close every lesson." },
        { icon: "🧪", title: "Beat the lab challenge", text: "At the end of each chapter, a lab challenge puts you in control of a real simulation: change the parameters and watch the result change live." },
        { icon: "⭐", title: "Earn XP and badges", text: "Completing steps earns XP, unlocks the next ones and fills your badge shelf." },
        { icon: "☁️", title: "Continue anywhere", text: "Your progress is saved on your account, so phone, tablet and computer always show the same map." },
      ],
      labsTitle: "Labs you actually operate",
      labsText: "These are not animations to watch: they are working simulations with a goal. A few of the 22 lab challenges in the Advanced path:",
      labs: [
        "Trainable neural network",
        "Gradient descent",
        "KNN classifier",
        "CNN convolution",
        "Attention explorer",
        "Agent + MCP simulator",
        "RAG search",
        "Fairness check",
      ],
    },
    topics: {
      eyebrow: "A taste of the topics",
      title: "From first principles to today's AI frontier",
      sub: "Just some of the themes waiting inside — the lessons themselves open after sign-in.",
      chips: [
        "What is AI?", "Data & datasets", "Algorithms", "Supervised learning", "Regression",
        "Decision trees", "KNN", "Neural networks", "Deep learning", "CNNs & images",
        "RNNs & sequences", "Transformers", "Attention", "Tokenization", "Embeddings",
        "LLMs", "Prompting", "Agents", "MCP & tools", "Multi-agent systems", "RAG",
        "Hallucinations", "Evaluation", "Bias & fairness", "Privacy", "EU AI Act",
      ],
    },
    faq: {
      eyebrow: "FAQ",
      title: "Questions, answered",
      items: [
        {
          q: "Is it really free?",
          a: "Yes. AI Teacher is completely free: no subscription, no paywall hiding the good lessons, no advertising. You only need an account so your progress can be saved.",
        },
        {
          q: "Why do I need an account?",
          a: "The lessons sit behind a login so that your completed steps, XP and badges are saved to you and follow you across devices. You can sign in with Google or with email and password — it takes about a minute. This page and the legal pages are public for everyone.",
        },
        {
          q: "Which path is right for me?",
          a: "The Base path (20 lessons, simple language) is designed for middle-school students, roughly ages 11–14, and for absolute beginners of any age. The Advanced path (100 lessons, 22 lab challenges) is written for final-year high-school students and curious adults who want the precise, technical picture. Choose by confidence, not just by age.",
        },
        {
          q: "Which languages are available?",
          a: "English (the default), Italian and German — the full service, lessons included. You can switch language at any time and your progress stays exactly where it was.",
        },
        {
          q: "What happens to my progress and my data?",
          a: "Your progress is stored on your account and synced between your devices. We keep only the minimum: your account email and name, your chosen path and language, and your learning progress. No tracking, no analytics, no ads, no selling data. The details are in the Privacy policy linked in the footer.",
        },
        {
          q: "I'm a parent. Can my child use AI Teacher?",
          a: "Yes — the Base path is made for young students, and there is no chat, no social features and no advertising. If your child is below the age of digital consent in your country (indicatively 14 in Italy and 16 in Germany), a parent or guardian should create or approve the account and supervise its use.",
        },
      ],
    },
    finalCta: {
      title: "Your first AI lesson is a few clicks away",
      text: "Create your free account, choose Base or Advanced, and start earning XP today.",
      cta: "Start free",
      small: "Free forever · EN / IT / DE · No tracking",
    },
    footer: {
      tagline: "AI Teacher — free, interactive AI lessons in English, Italian and German.",
      privacy: "Privacy",
      terms: "Terms",
      note: "No ads. No tracking. Just learning.",
    },
    legal: { back: "← Back to home", home: "AI Teacher home" },
  },

  it: {
    langLabel: "Lingua",
    nav: { paths: "Percorsi", how: "Come funziona", faq: "FAQ", startFree: "Inizia gratis", login: "Accedi" },
    hero: {
      eyebrow: "Lezioni di AI gratuite · English / Italiano / Deutsch",
      title: "Capisci l'AI giocandoci, non solo leggendone.",
      sub: "AI Teacher è un percorso gratuito che spiega come funziona davvero l'intelligenza artificiale: lezioni brevi, animazioni passo dopo passo e laboratori interattivi veri, da usare in prima persona. Crea un account, scegli il percorso e riprendi esattamente da dove avevi lasciato, su qualsiasi dispositivo.",
      primary: "Inizia gratis",
      secondary: "Vedi i percorsi",
      points: [
        { icon: "🎁", title: "Completamente gratuito", text: "Niente paywall, niente pubblicità, niente tracciamento. Ogni lezione è gratuita per tutti." },
        { icon: "🌍", title: "Tre lingue", text: "Inglese, italiano e tedesco. Cambi quando vuoi: i progressi restano gli stessi." },
        { icon: "☁️", title: "Progressi sul tuo account", text: "Passi completati, XP e badge sono salvati sul tuo account e sincronizzati tra dispositivi." },
        { icon: "🧪", title: "Laboratori interattivi veri", text: "Alleni una rete neurale, regoli un classificatore, esplori l'attenzione: simulazioni vere, non video." },
      ],
      preview: {
        title: "La tua mappa di apprendimento",
        base: "Percorso Base · 20 lezioni",
        advanced: "Avanzato · 100 lezioni",
        lab: "Challenge-laboratorio",
        labText: "Allena la rete finché impara",
        xp: "XP e badge",
        sync: "Sincronizzato su ogni dispositivo",
      },
    },
    paths: {
      eyebrow: "Due percorsi, un obiettivo",
      title: "Parti da dove sei. Arriva fin dove vuoi.",
      sub: "Dopo l'accesso scegli il percorso adatto a te. Entrambi sono gratuiti, interattivi e salvano i progressi sul tuo account.",
      base: {
        badge: "🌱 Base",
        title: "L'AI da zero, con parole semplici",
        audience: "Per studenti delle medie (circa 11–14 anni) e per chi parte da zero a qualsiasi età.",
        stats: ["20 lezioni", "Linguaggio semplice", "Challenge facili"],
        features: [
          "Cos'è l'AI, cosa sono dati e algoritmi e come imparano le macchine, con esempi di tutti i giorni",
          "Lezioni brevi con animazioni passo dopo passo e mini-quiz",
          "Challenge pratiche e gentili: niente codice, niente matematica richiesta",
          "XP e badge per festeggiare ogni passo completato",
        ],
        cta: "Inizia il percorso Base",
      },
      advanced: {
        badge: "🚀 Avanzato",
        title: "Tutto il programma di AI, in pratica",
        audience: "Per studenti dell'ultimo anno delle superiori e adulti seriamente curiosi.",
        stats: ["100 lezioni", "22 challenge-laboratorio", "Linguaggio preciso e tecnico"],
        features: [
          "Dalla regressione e dal ML classico alle reti neurali, ai Transformer e agli LLM",
          "Agenti, MCP, RAG, valutazione, sicurezza, etica e AI Act europeo",
          "22 challenge-laboratorio a fine capitolo, con simulazioni vere e un obiettivo da raggiungere",
          "Alleni reti, regoli modelli e progetti un agente sicuro — sempre senza scrivere codice",
        ],
        cta: "Inizia il percorso Avanzato",
      },
      note: "Le lezioni si aprono dopo la creazione di un account gratuito, così progressi, XP e badge sono tuoi — non di un singolo browser.",
    },
    how: {
      eyebrow: "Come funziona",
      title: "Lezioni brevi. Esperimenti veri. Progressi visibili.",
      sub: "Ogni capitolo segue lo stesso ritmo: capisci l'idea, ti metti alla prova, poi la dimostri in laboratorio.",
      steps: [
        { icon: "🎬", title: "Guardala muoversi", text: "Ogni lezione è breve e visiva: animazioni passo dopo passo con numeri veri mostrano esattamente cosa succede dentro il modello." },
        { icon: "❓", title: "Mettiti alla prova", text: "Un mini-quiz con feedback immediato e 3 concetti chiave da ricordare chiudono ogni lezione." },
        { icon: "🧪", title: "Vinci la challenge-laboratorio", text: "A fine capitolo, una challenge-laboratorio ti mette ai comandi di una simulazione vera: cambi i parametri e vedi il risultato cambiare in diretta." },
        { icon: "⭐", title: "Guadagna XP e badge", text: "Completare i passi fa guadagnare XP, sblocca i successivi e riempie la tua bacheca dei badge." },
        { icon: "☁️", title: "Continua ovunque", text: "I progressi sono salvati sul tuo account: telefono, tablet e computer mostrano sempre la stessa mappa." },
      ],
      labsTitle: "Laboratori da usare davvero",
      labsText: "Non sono animazioni da guardare: sono simulazioni funzionanti con un obiettivo. Alcune delle 22 challenge-laboratorio del percorso Avanzato:",
      labs: [
        "Rete neurale allenabile",
        "Gradient descent",
        "Classificatore KNN",
        "Convoluzione CNN",
        "Esploratore dell'attenzione",
        "Simulatore agente + MCP",
        "Ricerca RAG",
        "Controllo di equità",
      ],
    },
    topics: {
      eyebrow: "Un assaggio degli argomenti",
      title: "Dai principi fondamentali alla frontiera dell'AI di oggi",
      sub: "Solo alcuni dei temi che ti aspettano dentro: le lezioni si aprono dopo l'accesso.",
      chips: [
        "Cos'è l'AI?", "Dati e dataset", "Algoritmi", "Apprendimento supervisionato", "Regressione",
        "Alberi decisionali", "KNN", "Reti neurali", "Deep learning", "CNN e immagini",
        "RNN e sequenze", "Transformer", "Attenzione", "Tokenizzazione", "Embedding",
        "LLM", "Prompting", "Agenti", "MCP e strumenti", "Sistemi multi-agente", "RAG",
        "Allucinazioni", "Valutazione", "Bias ed equità", "Privacy", "AI Act europeo",
      ],
    },
    faq: {
      eyebrow: "FAQ",
      title: "Domande e risposte",
      items: [
        {
          q: "È davvero gratuito?",
          a: "Sì. AI Teacher è completamente gratuito: niente abbonamento, niente paywall che nasconde le lezioni migliori, niente pubblicità. Serve solo un account per salvare i tuoi progressi.",
        },
        {
          q: "Perché serve un account?",
          a: "Le lezioni stanno dietro il login così passi completati, XP e badge sono salvati su di te e ti seguono tra dispositivi. Puoi accedere con Google o con email e password: ci vuole circa un minuto. Questa pagina e le pagine legali sono pubbliche per tutti.",
        },
        {
          q: "Quale percorso fa per me?",
          a: "Il percorso Base (20 lezioni, linguaggio semplice) è pensato per studenti delle medie, circa 11–14 anni, e per principianti assoluti di ogni età. Il percorso Avanzato (100 lezioni, 22 challenge-laboratorio) è scritto per studenti dell'ultimo anno delle superiori e adulti curiosi che vogliono il quadro preciso e tecnico. Scegli in base alla sicurezza, non solo all'età.",
        },
        {
          q: "In quali lingue è disponibile?",
          a: "Inglese (predefinito), italiano e tedesco: tutto il servizio, lezioni incluse. Puoi cambiare lingua in qualsiasi momento e i progressi restano esattamente dove erano.",
        },
        {
          q: "Cosa succede ai miei progressi e ai miei dati?",
          a: "I progressi sono salvati sul tuo account e sincronizzati tra i tuoi dispositivi. Conserviamo solo il minimo: email e nome dell'account, percorso e lingua scelti, progressi di apprendimento. Niente tracciamento, niente analytics, niente pubblicità, niente vendita di dati. I dettagli sono nella Privacy policy linkata nel footer.",
        },
        {
          q: "Sono un genitore: mio figlio può usare AI Teacher?",
          a: "Sì: il percorso Base è pensato per i giovani studenti e non ci sono chat, funzioni social né pubblicità. Se tuo figlio è sotto l'età del consenso digitale del tuo Paese (indicativamente 14 anni in Italia e 16 in Germania), un genitore o tutore dovrebbe creare o approvare l'account e supervisionarne l'uso.",
        },
      ],
    },
    finalCta: {
      title: "La tua prima lezione di AI è a pochi clic",
      text: "Crea il tuo account gratuito, scegli Base o Avanzato e inizia a guadagnare XP oggi stesso.",
      cta: "Inizia gratis",
      small: "Gratuito per sempre · EN / IT / DE · Niente tracciamento",
    },
    footer: {
      tagline: "AI Teacher — lezioni di AI gratuite e interattive in inglese, italiano e tedesco.",
      privacy: "Privacy",
      terms: "Termini",
      note: "Niente pubblicità. Niente tracciamento. Solo imparare.",
    },
    legal: { back: "← Torna alla home", home: "Home di AI Teacher" },
  },

  de: {
    langLabel: "Sprache",
    nav: { paths: "Lernwege", how: "So funktioniert es", faq: "FAQ", startFree: "Kostenlos starten", login: "Anmelden" },
    hero: {
      eyebrow: "Kostenlose KI-Lektionen · English / Italiano / Deutsch",
      title: "Verstehe KI, indem du mit ihr spielst — nicht nur darüber liest.",
      sub: "AI Teacher ist ein kostenloser Lernweg, der erklärt, wie künstliche Intelligenz wirklich funktioniert: kurze Lektionen, Schritt-für-Schritt-Animationen und echte interaktive Labore, die du selbst bedienst. Erstelle ein Konto, wähle deinen Weg und mache genau dort weiter, wo du aufgehört hast — auf jedem Gerät.",
      primary: "Kostenlos starten",
      secondary: "Lernwege ansehen",
      points: [
        { icon: "🎁", title: "Komplett kostenlos", text: "Keine Paywall, keine Werbung, kein Tracking. Jede Lektion ist für alle kostenlos." },
        { icon: "🌍", title: "Drei Sprachen", text: "Englisch, Italienisch und Deutsch. Wechsle jederzeit; dein Fortschritt bleibt derselbe." },
        { icon: "☁️", title: "Fortschritt auf deinem Konto", text: "Abgeschlossene Schritte, XP und Abzeichen werden auf deinem Konto gespeichert und geräteübergreifend synchronisiert." },
        { icon: "🧪", title: "Echte interaktive Labore", text: "Trainiere ein neuronales Netz, stelle einen Klassifikator ein, erkunde Attention — echte Simulationen, keine Videos." },
      ],
      preview: {
        title: "Deine Lernkarte",
        base: "Basisweg · 20 Lektionen",
        advanced: "Fortgeschritten · 100 Lektionen",
        lab: "Labor-Herausforderung",
        labText: "Trainiere das Netz, bis es lernt",
        xp: "XP & Abzeichen",
        sync: "Auf jedem Gerät synchronisiert",
      },
    },
    paths: {
      eyebrow: "Zwei Wege, ein Ziel",
      title: "Starte, wo du bist. Geh so weit, wie du willst.",
      sub: "Nach der Anmeldung wählst du den Weg, der zu dir passt. Beide sind kostenlos, interaktiv und speichern deinen Fortschritt auf deinem Konto.",
      base: {
        badge: "🌱 Basis",
        title: "KI von null, in einfachen Worten",
        audience: "Für Schüler der Mittelstufe (etwa 11–14 Jahre) und alle, die bei null anfangen.",
        stats: ["20 Lektionen", "Einfache Sprache", "Leichte Herausforderungen"],
        features: [
          "Was KI ist, was Daten und Algorithmen sind und wie Maschinen lernen — mit Alltagsbeispielen",
          "Kurze Lektionen mit Schritt-für-Schritt-Animationen und Mini-Quiz",
          "Sanfte praktische Herausforderungen: kein Code, kein Mathe-Vorwissen nötig",
          "XP und Abzeichen, um jeden abgeschlossenen Schritt zu feiern",
        ],
        cta: "Basisweg starten",
      },
      advanced: {
        badge: "🚀 Fortgeschritten",
        title: "Das komplette KI-Curriculum, praktisch",
        audience: "Für Schüler im Abschlussjahr und ernsthaft neugierige Erwachsene.",
        stats: ["100 Lektionen", "22 Labor-Herausforderungen", "Präzise, technische Sprache"],
        features: [
          "Von Regression und klassischem ML bis zu neuronalen Netzen, Transformern und LLMs",
          "Agenten, MCP, RAG, Evaluation, Sicherheit, Ethik und der EU AI Act",
          "22 Labor-Herausforderungen am Kapitelende mit echten Simulationen und einem Ziel",
          "Netze trainieren, Modelle einstellen, einen sicheren Agenten entwerfen — weiterhin ohne Code",
        ],
        cta: "Fortgeschrittenen Weg starten",
      },
      note: "Die Lektionen öffnen sich, nachdem du ein kostenloses Konto erstellt hast — so gehören Fortschritt, XP und Abzeichen dir, nicht einem einzelnen Browser.",
    },
    how: {
      eyebrow: "So funktioniert es",
      title: "Kurze Lektionen. Echte Experimente. Sichtbarer Fortschritt.",
      sub: "Jedes Kapitel folgt demselben Rhythmus: Idee verstehen, sich selbst prüfen, dann im Labor beweisen.",
      steps: [
        { icon: "🎬", title: "Sieh es in Bewegung", text: "Jede Lektion ist kurz und visuell: Schritt-für-Schritt-Animationen mit echten Zahlen zeigen genau, was im Modell passiert." },
        { icon: "❓", title: "Prüfe dich selbst", text: "Ein Mini-Quiz mit sofortigem Feedback und 3 Schlüsselideen zum Mitnehmen schließen jede Lektion ab." },
        { icon: "🧪", title: "Meistere die Labor-Herausforderung", text: "Am Ende jedes Kapitels steuerst du in einer Labor-Herausforderung eine echte Simulation: Ändere die Parameter und sieh live, wie sich das Ergebnis verändert." },
        { icon: "⭐", title: "Verdiene XP und Abzeichen", text: "Abgeschlossene Schritte bringen XP, schalten die nächsten frei und füllen dein Abzeichen-Regal." },
        { icon: "☁️", title: "Mach überall weiter", text: "Dein Fortschritt ist auf deinem Konto gespeichert: Handy, Tablet und Computer zeigen immer dieselbe Karte." },
      ],
      labsTitle: "Labore, die du wirklich bedienst",
      labsText: "Das sind keine Animationen zum Zuschauen, sondern funktionierende Simulationen mit einem Ziel. Einige der 22 Labor-Herausforderungen des fortgeschrittenen Wegs:",
      labs: [
        "Trainierbares neuronales Netz",
        "Gradient Descent",
        "KNN-Klassifikator",
        "CNN-Faltung",
        "Attention-Explorer",
        "Agent + MCP-Simulator",
        "RAG-Suche",
        "Fairness-Check",
      ],
    },
    topics: {
      eyebrow: "Ein Vorgeschmack auf die Themen",
      title: "Von den Grundlagen bis zur KI-Frontier von heute",
      sub: "Nur einige der Themen, die drinnen warten — die Lektionen selbst öffnen sich nach der Anmeldung.",
      chips: [
        "Was ist KI?", "Daten & Datensätze", "Algorithmen", "Überwachtes Lernen", "Regression",
        "Entscheidungsbäume", "KNN", "Neuronale Netze", "Deep Learning", "CNNs & Bilder",
        "RNNs & Sequenzen", "Transformer", "Attention", "Tokenisierung", "Embeddings",
        "LLMs", "Prompting", "Agenten", "MCP & Tools", "Multi-Agenten-Systeme", "RAG",
        "Halluzinationen", "Evaluation", "Bias & Fairness", "Privatsphäre", "EU AI Act",
      ],
    },
    faq: {
      eyebrow: "FAQ",
      title: "Fragen und Antworten",
      items: [
        {
          q: "Ist das wirklich kostenlos?",
          a: "Ja. AI Teacher ist komplett kostenlos: kein Abo, keine Paywall vor den guten Lektionen, keine Werbung. Du brauchst nur ein Konto, damit dein Fortschritt gespeichert werden kann.",
        },
        {
          q: "Warum brauche ich ein Konto?",
          a: "Die Lektionen liegen hinter einer Anmeldung, damit deine abgeschlossenen Schritte, XP und Abzeichen bei dir gespeichert sind und dir auf alle Geräte folgen. Du kannst dich mit Google oder mit E-Mail und Passwort anmelden — das dauert etwa eine Minute. Diese Seite und die rechtlichen Seiten sind für alle öffentlich.",
        },
        {
          q: "Welcher Weg passt zu mir?",
          a: "Der Basisweg (20 Lektionen, einfache Sprache) ist für Schüler der Mittelstufe gedacht, etwa 11–14 Jahre, und für absolute Anfänger jeden Alters. Der fortgeschrittene Weg (100 Lektionen, 22 Labor-Herausforderungen) richtet sich an Schüler im Abschlussjahr und neugierige Erwachsene, die das präzise, technische Bild wollen. Wähle nach Sicherheit, nicht nur nach Alter.",
        },
        {
          q: "Welche Sprachen gibt es?",
          a: "Englisch (Standard), Italienisch und Deutsch — der komplette Service inklusive Lektionen. Du kannst die Sprache jederzeit wechseln, dein Fortschritt bleibt genau dort, wo er war.",
        },
        {
          q: "Was passiert mit meinem Fortschritt und meinen Daten?",
          a: "Dein Fortschritt wird auf deinem Konto gespeichert und zwischen deinen Geräten synchronisiert. Wir behalten nur das Minimum: E-Mail und Name deines Kontos, gewählten Weg und Sprache sowie deinen Lernfortschritt. Kein Tracking, keine Analytics, keine Werbung, kein Datenverkauf. Details stehen in der Datenschutzerklärung im Footer.",
        },
        {
          q: "Ich bin Elternteil. Darf mein Kind AI Teacher nutzen?",
          a: "Ja — der Basisweg ist für junge Schüler gemacht, und es gibt keinen Chat, keine Social-Funktionen und keine Werbung. Ist dein Kind jünger als das Alter der digitalen Einwilligung in deinem Land (richtungsweisend 14 in Italien und 16 in Deutschland), sollte ein Elternteil oder Erziehungsberechtigter das Konto erstellen oder genehmigen und die Nutzung begleiten.",
        },
      ],
    },
    finalCta: {
      title: "Deine erste KI-Lektion ist nur wenige Klicks entfernt",
      text: "Erstelle dein kostenloses Konto, wähle Basis oder Fortgeschritten und sammle noch heute XP.",
      cta: "Kostenlos starten",
      small: "Für immer kostenlos · EN / IT / DE · Kein Tracking",
    },
    footer: {
      tagline: "AI Teacher — kostenlose, interaktive KI-Lektionen auf Englisch, Italienisch und Deutsch.",
      privacy: "Datenschutz",
      terms: "Nutzungsbedingungen",
      note: "Keine Werbung. Kein Tracking. Nur Lernen.",
    },
    legal: { back: "← Zurück zur Startseite", home: "AI Teacher Startseite" },
  },
};

export const LEGAL: Record<Lang, Record<"privacy" | "terms", LegalDoc>> = {
  en: {
    privacy: {
      title: "Privacy policy",
      intro:
        "AI Teacher is a free educational service. We collect as little data as possible: only what your account needs to work and to remember your learning progress. No tracking, no analytics, no advertising.",
      sections: [
        {
          heading: "What data we collect",
          bullets: [
            "Account data: your email address and name, provided by Google sign-in or by email-and-password registration through Neon Auth.",
            "Learning data: your chosen path (Base or Advanced), your language, and your progress — completed lessons and challenges, XP and badges.",
            "Technical data strictly needed to keep you signed in and to remember your language on your device.",
          ],
          paragraphs: ["We do not ask for your location, contacts, photos or payment details: the service is free and needs none of them."],
        },
        {
          heading: "Why we use it",
          paragraphs: [
            "Your data is used only to sign you in, to save and sync your learning progress across your devices, and to show you the path and language you chose. We never sell your data and never use it for advertising or profiling.",
          ],
        },
        {
          heading: "No tracking",
          paragraphs: [
            "AI Teacher uses no analytics, no advertising and no third-party tracking cookies. The only storage on your device is technical: keeping your session active and remembering preferences such as language.",
          ],
        },
        {
          heading: "Service providers",
          paragraphs: [
            "We rely on a small number of providers to run the service: Vercel for hosting, Neon for the database and for authentication (Neon Auth), and Google if you choose Google sign-in. These providers process data on our behalf, or — for Google sign-in — under their own terms, only as needed to provide the service.",
          ],
        },
        {
          heading: "How long we keep it, and deletion",
          paragraphs: [
            "Your data is kept while your account exists. You can ask for your account and all related learning data to be deleted at any time; we will delete them, apart from copies that may remain briefly in routine backups until they are overwritten.",
          ],
        },
        {
          heading: "Your rights",
          paragraphs: [
            "Depending on where you live, you have rights over your data, including access, rectification, deletion, restriction of processing, data portability and objection. To exercise them, contact the operator of this website (see Contact below). You also have the right to complain to your local data protection authority.",
          ],
        },
        {
          heading: "Children and minors",
          paragraphs: [
            "If you are below the age of digital consent in your country — indicatively 14 in Italy and 16 in Germany, other countries may differ — a parent or guardian must create or approve your account and supervise its use. If we learn that an account was created without the required consent, we may delete it.",
          ],
        },
        {
          heading: "Changes to this policy",
          paragraphs: [
            "We may update this policy when the service changes. The current version is always the one published on this page; significant changes will be highlighted in the service where possible.",
          ],
        },
        {
          heading: "Contact",
          paragraphs: [
            "For privacy questions, or to request access to or deletion of your data, contact the operator of this website through the contact channel provided with the service.",
          ],
        },
      ],
    },
    terms: {
      title: "Terms of use",
      intro:
        "AI Teacher is a free educational service that explains artificial intelligence through lessons, quizzes and interactive labs. By creating an account or using the service, you accept these terms.",
      sections: [
        {
          heading: "The service",
          paragraphs: [
            "AI Teacher offers two free learning paths — Base (about 20 lessons) and Advanced (100 lessons with lab challenges) — in English, Italian and German. This landing page and the legal pages are public; the lessons require a free account so your progress can be saved.",
          ],
        },
        {
          heading: "Your account",
          paragraphs: [
            "Your account is personal: provide accurate information, keep your credentials to yourself, and you are responsible for activity under your account. If you are below the age of digital consent in your country, a parent or guardian must create or approve your account, as described in the Privacy policy.",
          ],
        },
        {
          heading: "Acceptable use",
          bullets: [
            "Do not try to break the security of the service, access other people's accounts, or overload the infrastructure.",
            "Do not use the service for anything unlawful, or to mislead others about what AI systems can do.",
            "Do not copy the lessons wholesale to republish them as your own commercial product; sharing links to AI Teacher is always welcome.",
          ],
        },
        {
          heading: "Educational content — and AI can be wrong",
          paragraphs: [
            "The content is provided for learning. Explanations are simplified and may contain errors or become outdated. AI systems themselves can make mistakes and hallucinate, which is one of the things the lessons teach. Always verify important information from reliable sources; nothing here is professional advice (medical, legal, financial or otherwise).",
          ],
        },
        {
          heading: "Availability",
          paragraphs: [
            "AI Teacher is a free service provided “as is”. We may change, suspend or discontinue features, and we cannot guarantee uninterrupted availability or that progress will never be lost — although we do our best to keep both safe.",
          ],
        },
        {
          heading: "Content ownership",
          paragraphs: [
            "The lessons, texts, animations and labs belong to the operator of this website or its licensors and are provided for your personal learning. Your progress, XP and badges are yours.",
          ],
        },
        {
          heading: "Liability",
          paragraphs: [
            "To the extent permitted by law, the operator is not liable for damages arising from the use of this free educational service or from reliance on its content. Nothing in these terms limits rights that cannot be limited by law, in particular consumer rights.",
          ],
        },
        {
          heading: "Changes and contact",
          paragraphs: [
            "We may update these terms when the service evolves; the current version is always published on this page, and continuing to use the service means you accept it. Questions about these terms can be sent to the operator of this website through the contact channel provided with the service.",
          ],
        },
      ],
    },
  },

  it: {
    privacy: {
      title: "Privacy policy",
      intro:
        "AI Teacher è un servizio educativo gratuito. Raccogliamo meno dati possibile: solo quelli che servono al tuo account per funzionare e per ricordare i tuoi progressi. Niente tracciamento, niente analytics, niente pubblicità.",
      sections: [
        {
          heading: "Quali dati raccogliamo",
          bullets: [
            "Dati dell'account: email e nome, forniti dall'accesso con Google o dalla registrazione email-password tramite Neon Auth.",
            "Dati di apprendimento: percorso scelto (Base o Avanzato), lingua e progressi — lezioni e challenge completate, XP e badge.",
            "Dati tecnici strettamente necessari per mantenerti connesso e ricordare la lingua sul tuo dispositivo.",
          ],
          paragraphs: ["Non chiediamo posizione, contatti, foto né dati di pagamento: il servizio è gratuito e non ne ha bisogno."],
        },
        {
          heading: "Perché li usiamo",
          paragraphs: [
            "I tuoi dati servono solo per farti accedere, salvare e sincronizzare i progressi tra i tuoi dispositivi e mostrarti percorso e lingua scelti. Non vendiamo mai i tuoi dati e non li usiamo per pubblicità o profilazione.",
          ],
        },
        {
          heading: "Niente tracciamento",
          paragraphs: [
            "AI Teacher non usa analytics, pubblicità né cookie di tracciamento di terze parti. L'unico salvataggio sul tuo dispositivo è tecnico: mantenere attiva la sessione e ricordare preferenze come la lingua.",
          ],
        },
        {
          heading: "Fornitori del servizio",
          paragraphs: [
            "Per far funzionare il servizio ci affidiamo a pochi fornitori: Vercel per l'hosting, Neon per il database e l'autenticazione (Neon Auth) e Google se scegli l'accesso con Google. Questi fornitori trattano i dati per nostro conto o — per l'accesso Google — secondo le proprie condizioni, solo quanto serve a erogare il servizio.",
          ],
        },
        {
          heading: "Conservazione e cancellazione",
          paragraphs: [
            "I dati sono conservati finché esiste il tuo account. Puoi chiedere in qualsiasi momento la cancellazione dell'account e di tutti i dati di apprendimento collegati; li elimineremo, salvo copie che possono restare brevemente nei backup di routine finché non vengono sovrascritte.",
          ],
        },
        {
          heading: "I tuoi diritti",
          paragraphs: [
            "A seconda di dove vivi, hai diritti sui tuoi dati: accesso, rettifica, cancellazione, limitazione del trattamento, portabilità e opposizione. Per esercitarli, contatta il gestore di questo sito (vedi Contatti). Hai anche diritto di reclamo all'autorità di protezione dei dati del tuo Paese.",
          ],
        },
        {
          heading: "Bambini e minori",
          paragraphs: [
            "Se sei sotto l'età del consenso digitale del tuo Paese — indicativamente 14 anni in Italia e 16 in Germania, altri Paesi possono differire — un genitore o tutore deve creare o approvare il tuo account e supervisionarne l'uso. Se veniamo a sapere che un account è stato creato senza il consenso richiesto, possiamo cancellarlo.",
          ],
        },
        {
          heading: "Modifiche a questa policy",
          paragraphs: [
            "Possiamo aggiornare questa policy quando il servizio cambia. La versione valida è sempre quella pubblicata in questa pagina; le modifiche importanti saranno evidenziate nel servizio quando possibile.",
          ],
        },
        {
          heading: "Contatti",
          paragraphs: [
            "Per domande sulla privacy, o per chiedere accesso o cancellazione dei tuoi dati, contatta il gestore di questo sito tramite il canale di contatto fornito con il servizio.",
          ],
        },
      ],
    },
    terms: {
      title: "Termini di utilizzo",
      intro:
        "AI Teacher è un servizio educativo gratuito che spiega l'intelligenza artificiale con lezioni, quiz e laboratori interattivi. Creando un account o usando il servizio, accetti questi termini.",
      sections: [
        {
          heading: "Il servizio",
          paragraphs: [
            "AI Teacher offre due percorsi gratuiti — Base (circa 20 lezioni) e Avanzato (100 lezioni con challenge-laboratorio) — in inglese, italiano e tedesco. Questa pagina di presentazione e le pagine legali sono pubbliche; le lezioni richiedono un account gratuito per salvare i progressi.",
          ],
        },
        {
          heading: "Il tuo account",
          paragraphs: [
            "L'account è personale: fornisci informazioni accurate, custodisci le tue credenziali e sei responsabile dell'attività svolta con il tuo account. Se sei sotto l'età del consenso digitale del tuo Paese, un genitore o tutore deve creare o approvare il tuo account, come descritto nella Privacy policy.",
          ],
        },
        {
          heading: "Uso corretto",
          bullets: [
            "Non provare a violare la sicurezza del servizio, accedere ad account altrui o sovraccaricare l'infrastruttura.",
            "Non usare il servizio per scopi illeciti o per ingannare altri su cosa possono fare i sistemi di AI.",
            "Non copiare le lezioni in blocco per ripubblicarle come prodotto commerciale tuo; condividere link ad AI Teacher è sempre benvenuto.",
          ],
        },
        {
          heading: "Contenuti educativi — e l'AI può sbagliare",
          paragraphs: [
            "I contenuti sono forniti a scopo didattico. Le spiegazioni sono semplificate e possono contenere errori o diventare obsolete. I sistemi di AI stessi possono sbagliare e allucinare: è una delle cose che le lezioni insegnano. Verifica sempre le informazioni importanti da fonti affidabili; nulla qui è consulenza professionale (medica, legale, finanziaria o altro).",
          ],
        },
        {
          heading: "Disponibilità",
          paragraphs: [
            "AI Teacher è un servizio gratuito fornito «così com'è». Possiamo modificare, sospendere o interrompere funzioni e non garantiamo disponibilità ininterrotta né che i progressi non possano mai andare persi — anche se facciamo del nostro meglio per proteggere entrambi.",
          ],
        },
        {
          heading: "Proprietà dei contenuti",
          paragraphs: [
            "Lezioni, testi, animazioni e laboratori appartengono al gestore di questo sito o ai suoi licenzianti e sono forniti per il tuo apprendimento personale. Progressi, XP e badge sono tuoi.",
          ],
        },
        {
          heading: "Responsabilità",
          paragraphs: [
            "Nei limiti consentiti dalla legge, il gestore non è responsabile dei danni derivanti dall'uso di questo servizio educativo gratuito o dall'affidamento sui suoi contenuti. Nulla in questi termini limita i diritti che non possono essere limitati per legge, in particolare i diritti dei consumatori.",
          ],
        },
        {
          heading: "Modifiche e contatti",
          paragraphs: [
            "Possiamo aggiornare questi termini quando il servizio evolve; la versione valida è sempre quella pubblicata in questa pagina e continuare a usare il servizio significa accettarla. Le domande su questi termini possono essere inviate al gestore di questo sito tramite il canale di contatto fornito con il servizio.",
          ],
        },
      ],
    },
  },

  de: {
    privacy: {
      title: "Datenschutzerklärung",
      intro:
        "AI Teacher ist ein kostenloser Bildungsdienst. Wir sammeln so wenige Daten wie möglich: nur, was dein Konto zum Funktionieren braucht und um deinen Lernfortschritt zu speichern. Kein Tracking, keine Analytics, keine Werbung.",
      sections: [
        {
          heading: "Welche Daten wir sammeln",
          bullets: [
            "Kontodaten: deine E-Mail-Adresse und dein Name, bereitgestellt durch die Google-Anmeldung oder durch die Registrierung mit E-Mail und Passwort über Neon Auth.",
            "Lerndaten: dein gewählter Weg (Basis oder Fortgeschritten), deine Sprache und dein Fortschritt — abgeschlossene Lektionen und Herausforderungen, XP und Abzeichen.",
            "Technische Daten, die unbedingt nötig sind, um dich angemeldet zu halten und deine Sprache auf deinem Gerät zu merken.",
          ],
          paragraphs: ["Wir fragen nicht nach Standort, Kontakten, Fotos oder Zahlungsdaten: Der Dienst ist kostenlos und braucht nichts davon."],
        },
        {
          heading: "Warum wir sie verwenden",
          paragraphs: [
            "Deine Daten dienen nur dazu, dich anzumelden, deinen Lernfortschritt zu speichern und zwischen deinen Geräten zu synchronisieren und dir den gewählten Weg und die Sprache zu zeigen. Wir verkaufen deine Daten nie und nutzen sie nie für Werbung oder Profiling.",
          ],
        },
        {
          heading: "Kein Tracking",
          paragraphs: [
            "AI Teacher nutzt keine Analytics, keine Werbung und keine Tracking-Cookies von Drittanbietern. Die einzige Speicherung auf deinem Gerät ist technisch: deine Sitzung aktiv halten und Einstellungen wie die Sprache merken.",
          ],
        },
        {
          heading: "Dienstleister",
          paragraphs: [
            "Wir verlassen uns auf wenige Anbieter, um den Dienst zu betreiben: Vercel für das Hosting, Neon für die Datenbank und die Authentifizierung (Neon Auth) und Google, wenn du die Google-Anmeldung wählst. Diese Anbieter verarbeiten Daten in unserem Auftrag oder — bei der Google-Anmeldung — nach ihren eigenen Bedingungen, nur soweit es für den Dienst nötig ist.",
          ],
        },
        {
          heading: "Speicherdauer und Löschung",
          paragraphs: [
            "Deine Daten werden gespeichert, solange dein Konto existiert. Du kannst jederzeit die Löschung deines Kontos und aller damit verbundenen Lerndaten verlangen; wir löschen sie, abgesehen von Kopien, die kurz in Routine-Backups bleiben können, bis sie überschrieben werden.",
          ],
        },
        {
          heading: "Deine Rechte",
          paragraphs: [
            "Je nachdem, wo du lebst, hast du Rechte an deinen Daten, darunter Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Wende dich dafür an den Betreiber dieser Website (siehe Kontakt). Du hast außerdem das Recht, dich bei deiner Datenschutzbehörde zu beschweren.",
          ],
        },
        {
          heading: "Kinder und Minderjährige",
          paragraphs: [
            "Bist du jünger als das Alter der digitalen Einwilligung in deinem Land — richtungsweisend 14 in Italien und 16 in Deutschland, andere Länder können abweichen — muss ein Elternteil oder Erziehungsberechtigter dein Konto erstellen oder genehmigen und die Nutzung begleiten. Erfahren wir, dass ein Konto ohne die erforderliche Einwilligung erstellt wurde, können wir es löschen.",
          ],
        },
        {
          heading: "Änderungen dieser Erklärung",
          paragraphs: [
            "Wir können diese Erklärung aktualisieren, wenn sich der Dienst ändert. Gültig ist immer die auf dieser Seite veröffentlichte Version; wesentliche Änderungen werden nach Möglichkeit im Dienst hervorgehoben.",
          ],
        },
        {
          heading: "Kontakt",
          paragraphs: [
            "Bei Fragen zum Datenschutz oder um Auskunft oder Löschung deiner Daten zu verlangen, kontaktiere den Betreiber dieser Website über den mit dem Dienst bereitgestellten Kontaktweg.",
          ],
        },
      ],
    },
    terms: {
      title: "Nutzungsbedingungen",
      intro:
        "AI Teacher ist ein kostenloser Bildungsdienst, der künstliche Intelligenz mit Lektionen, Quiz und interaktiven Laboren erklärt. Mit der Erstellung eines Kontos oder der Nutzung des Dienstes akzeptierst du diese Bedingungen.",
      sections: [
        {
          heading: "Der Dienst",
          paragraphs: [
            "AI Teacher bietet zwei kostenlose Lernwege — Basis (etwa 20 Lektionen) und Fortgeschritten (100 Lektionen mit Labor-Herausforderungen) — auf Englisch, Italienisch und Deutsch. Diese Startseite und die rechtlichen Seiten sind öffentlich; die Lektionen erfordern ein kostenloses Konto, damit dein Fortschritt gespeichert werden kann.",
          ],
        },
        {
          heading: "Dein Konto",
          paragraphs: [
            "Dein Konto ist persönlich: Gib korrekte Angaben an, behalte deine Zugangsdaten für dich und sei für Aktivitäten unter deinem Konto verantwortlich. Bist du jünger als das Alter der digitalen Einwilligung in deinem Land, muss ein Elternteil oder Erziehungsberechtigter dein Konto erstellen oder genehmigen, wie in der Datenschutzerklärung beschrieben.",
          ],
        },
        {
          heading: "Zulässige Nutzung",
          bullets: [
            "Versuche nicht, die Sicherheit des Dienstes zu brechen, auf fremde Konten zuzugreifen oder die Infrastruktur zu überlasten.",
            "Nutze den Dienst nicht für rechtswidrige Zwecke oder um andere darüber zu täuschen, was KI-Systeme können.",
            "Kopiere die Lektionen nicht massenhaft, um sie als eigenes kommerzielles Produkt zu veröffentlichen; Links zu AI Teacher zu teilen ist immer willkommen.",
          ],
        },
        {
          heading: "Bildungsinhalte — und KI kann sich irren",
          paragraphs: [
            "Die Inhalte dienen dem Lernen. Erklärungen sind vereinfacht und können Fehler enthalten oder veralten. KI-Systeme selbst können Fehler machen und halluzinieren — das ist eines der Dinge, die die Lektionen lehren. Prüfe wichtige Informationen immer anhand verlässlicher Quellen; nichts hier ist professionelle Beratung (medizinisch, rechtlich, finanziell oder sonstig).",
          ],
        },
        {
          heading: "Verfügbarkeit",
          paragraphs: [
            "AI Teacher ist ein kostenloser Dienst, bereitgestellt „wie besehen“. Wir können Funktionen ändern, aussetzen oder einstellen und garantieren keine ununterbrochene Verfügbarkeit und nicht, dass Fortschritt niemals verloren geht — auch wenn wir unser Bestes tun, beides zu schützen.",
          ],
        },
        {
          heading: "Eigentum an Inhalten",
          paragraphs: [
            "Lektionen, Texte, Animationen und Labore gehören dem Betreiber dieser Website oder seinen Lizenzgebern und werden für dein persönliches Lernen bereitgestellt. Dein Fortschritt, deine XP und Abzeichen gehören dir.",
          ],
        },
        {
          heading: "Haftung",
          paragraphs: [
            "Soweit gesetzlich zulässig, haftet der Betreiber nicht für Schäden aus der Nutzung dieses kostenlosen Bildungsdienstes oder aus dem Vertrauen auf seine Inhalte. Nichts in diesen Bedingungen schränkt Rechte ein, die gesetzlich nicht eingeschränkt werden können, insbesondere Verbraucherrechte.",
          ],
        },
        {
          heading: "Änderungen und Kontakt",
          paragraphs: [
            "Wir können diese Bedingungen aktualisieren, wenn sich der Dienst weiterentwickelt; gültig ist immer die auf dieser Seite veröffentlichte Version, und die weitere Nutzung bedeutet, dass du sie akzeptierst. Fragen zu diesen Bedingungen kannst du an den Betreiber dieser Website über den mit dem Dienst bereitgestellten Kontaktweg senden.",
          ],
        },
      ],
    },
  },
};
