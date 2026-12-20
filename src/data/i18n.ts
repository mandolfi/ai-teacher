import type { Lang } from "./types";

export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "it", label: "IT" },
  { code: "de", label: "DE" },
];

export interface UiText {
  tagline: string;
  heroTitle: string;
  heroSub: string;
  start: string;
  continueJourney: string;
  exploreAll: string;
  exploreHint: string;
  level: string;
  xp: string;
  progress: string;
  badges: string;
  locked: string;
  completed: string;
  challenge: string;
  lesson: string;
  chapters: string[];
  chapter: string;
  idea30: string;
  realExample: string;
  howItWorks: string;
  commonMistake: string;
  takeaways: string;
  miniQuiz: string;
  replay: string;
  correct: string;
  notQuite: string;
  tryAgain: string;
  firstTryBonus: string;
  backToMap: string;
  nextStep: string;
  finish: string;
  youEarned: string;
  searchPlaceholder: string;
  resetProgress: string;
  resetConfirm: string;
  footer: string;
  labsTitle: string;
  labsSub: string;
  lab: string;
  openLab: string;
  backToLabs: string;
  badgeNames: { first: string; explorer: string; builder: string; architect: string; champion: string };
  badgeHints: { first: string; explorer: string; builder: string; architect: string; champion: string };
}

export const UI: Record<Lang, UiText> = {
  en: {
    tagline: "AI, explained properly",
    heroTitle: "100 AI concepts, from regression to agents",
    heroSub:
      "A complete path for final-year students and the seriously curious: foundations, classic ML, neural networks, Transformers, agents and MCP, RAG, safety and the EU AI Act. Precise language, concrete examples, hands-on challenges.",
    start: "Start the path",
    continueJourney: "Continue the path",
    exploreAll: "Explore everything",
    exploreHint: "Unlock every step for free review",
    level: "Level",
    xp: "XP",
    progress: "Progress",
    badges: "Badges",
    locked: "Locked — finish the previous step first",
    completed: "Completed",
    challenge: "Challenge",
    lesson: "Lesson",
    chapter: "Chapter",
    chapters: [
      "Foundations & Data", "Learning Paradigms", "Classic ML Algorithms",
      "Neural Network Basics", "Deep Architectures", "Language Models",
      "Agents & Tools", "Memory, Retrieval & Evaluation",
      "Perception & Applications", "Safety, Ethics & Deployment",
    ],
    idea30: "The key idea",
    realExample: "In practice",
    howItWorks: "How it works",
    commonMistake: "Common misconception",
    takeaways: "3 things to take away",
    miniQuiz: "Check yourself",
    replay: "Replay animation",
    correct: "Correct.",
    notQuite: "Not quite — try again.",
    tryAgain: "Try again",
    firstTryBonus: "First-try bonus!",
    backToMap: "Back to the map",
    nextStep: "Next step",
    finish: "Finish",
    youEarned: "You earned",
    searchPlaceholder: "Search a concept… (e.g. MCP, overfitting)",
    resetProgress: "Reset progress",
    resetConfirm: "Delete all progress, XP and badges on this device?",
    footer:
      "AI Teacher is free for everyone. Progress is saved only in your browser (localStorage) — no account, no tracking.",
    labsTitle: "Interactive labs",
    labsSub: "Real simulations you can manipulate — train a network, break gradient descent, design an agent. Not quizzes: experiments.",
    lab: "Lab",
    openLab: "Open the interactive lab",
    backToLabs: "Back to the map",
  badgeNames: { first: "First step", explorer: "Data scientist", builder: "Network builder", architect: "Agent architect", champion: "AI champion" },
    badgeHints: {
      first: "Complete your first lesson",
      explorer: "Win the Data Lab challenge",
      builder: "Build a working neural network",
      architect: "Design a safe, working agent",
      champion: "Finish the whole path",
    },
  },
  it: {
    tagline: "L'AI, spiegata sul serio",
    heroTitle: "100 concetti di AI, dalla regressione agli agenti",
    heroSub:
      "Un percorso completo per studenti dell'ultimo anno e curiosi seri: fondamenti, ML classico, reti neurali, Transformer, agenti e MCP, RAG, sicurezza e AI Act europeo. Linguaggio preciso, esempi concreti, sfide pratiche.",
    start: "Inizia il percorso",
    continueJourney: "Continua il percorso",
    exploreAll: "Esplora tutto",
    exploreHint: "Sblocca ogni passo per ripassare liberamente",
    level: "Livello",
    xp: "XP",
    progress: "Progressi",
    badges: "Badge",
    locked: "Bloccato — completa prima il passo precedente",
    completed: "Completato",
    challenge: "Sfida",
    lesson: "Lezione",
    chapter: "Capitolo",
    chapters: [
      "Fondamenti e dati", "Paradigmi di apprendimento", "Algoritmi ML classici",
      "Basi delle reti neurali", "Architetture deep", "Modelli linguistici",
      "Agenti e strumenti", "Memoria, retrieval e valutazione",
      "Percezione e applicazioni", "Sicurezza, etica e deployment",
    ],
    idea30: "L'idea chiave",
    realExample: "In pratica",
    howItWorks: "Come funziona",
    commonMistake: "Equivoco comune",
    takeaways: "3 concetti da ricordare",
    miniQuiz: "Mettiti alla prova",
    replay: "Rivedi l'animazione",
    correct: "Corretto.",
    notQuite: "Non proprio: riprova.",
    tryAgain: "Riprova",
    firstTryBonus: "Bonus al primo colpo!",
    backToMap: "Torna alla mappa",
    nextStep: "Prossimo passo",
    finish: "Fine",
    youEarned: "Hai guadagnato",
    searchPlaceholder: "Cerca un concetto… (es. MCP, overfitting)",
    resetProgress: "Azzera i progressi",
    resetConfirm: "Cancellare progressi, XP e badge su questo dispositivo?",
    footer:
      "AI Teacher è gratuito per tutti. I progressi restano solo nel tuo browser (localStorage): niente account, niente tracciamento.",
    labsTitle: "Laboratori interattivi",
    labsSub: "Simulazioni vere da manipolare: allena una rete, rompi la discesa del gradiente, progetta un agente. Non quiz: esperimenti.",
    lab: "Laboratorio",
    openLab: "Apri il laboratorio interattivo",
    backToLabs: "Torna alla mappa",
  badgeNames: { first: "Primo passo", explorer: "Data scientist", builder: "Costruttore di reti", architect: "Architetto di agenti", champion: "Campione di AI" },
    badgeHints: {
      first: "Completa la prima lezione",
      explorer: "Vinci la sfida Laboratorio dati",
      builder: "Costruisci una rete neurale che funziona",
      architect: "Progetta un agente sicuro e funzionante",
      champion: "Finisci tutto il percorso",
    },
  },
  de: {
    tagline: "KI, richtig erklärt",
    heroTitle: "100 KI-Konzepte, von Regression bis Agenten",
    heroSub:
      "Ein kompletter Weg für Schüler im Abschlussjahr und ernsthaft Neugierige: Grundlagen, klassisches ML, neuronale Netze, Transformer, Agenten und MCP, RAG, Sicherheit und der EU AI Act. Präzise Sprache, konkrete Beispiele, praktische Herausforderungen.",
    start: "Weg starten",
    continueJourney: "Weg fortsetzen",
    exploreAll: "Alles erkunden",
    exploreHint: "Jeden Schritt zum freien Wiederholen freischalten",
    level: "Level",
    xp: "XP",
    progress: "Fortschritt",
    badges: "Abzeichen",
    locked: "Gesperrt — beende zuerst den vorherigen Schritt",
    completed: "Abgeschlossen",
    challenge: "Herausforderung",
    lesson: "Lektion",
    chapter: "Kapitel",
    chapters: [
      "Grundlagen & Daten", "Lernparadigmen", "Klassische ML-Algorithmen",
      "Grundlagen neuronaler Netze", "Tiefe Architekturen", "Sprachmodelle",
      "Agenten & Tools", "Gedächtnis, Retrieval & Evaluation",
      "Wahrnehmung & Anwendungen", "Sicherheit, Ethik & Deployment",
    ],
    idea30: "Die Schlüsselidee",
    realExample: "In der Praxis",
    howItWorks: "So funktioniert es",
    commonMistake: "Häufiges Missverständnis",
    takeaways: "3 Dinge zum Mitnehmen",
    miniQuiz: "Prüfe dich selbst",
    replay: "Animation wiederholen",
    correct: "Richtig.",
    notQuite: "Nicht ganz — versuch es noch einmal.",
    tryAgain: "Nochmal versuchen",
    firstTryBonus: "Bonus beim ersten Versuch!",
    backToMap: "Zurück zur Karte",
    nextStep: "Nächster Schritt",
    finish: "Fertig",
    youEarned: "Du hast verdient",
    searchPlaceholder: "Konzept suchen… (z. B. MCP, Overfitting)",
    resetProgress: "Fortschritt zurücksetzen",
    resetConfirm: "Fortschritt, XP und Abzeichen auf diesem Gerät löschen?",
    footer:
      "AI Teacher ist für alle kostenlos. Der Fortschritt bleibt nur in deinem Browser (localStorage) — kein Konto, kein Tracking.",
    labsTitle: "Interaktive Labore",
    labsSub: "Echte Simulationen zum Manipulieren: trainiere ein Netz, brich den Gradientenabstieg, entwirf einen Agenten. Keine Quizze: Experimente.",
    lab: "Labor",
    openLab: "Interaktives Labor öffnen",
    backToLabs: "Zurück zur Karte",
  badgeNames: { first: "Erster Schritt", explorer: "Data Scientist", builder: "Netz-Baumeister", architect: "Agenten-Architekt", champion: "KI-Champion" },
    badgeHints: {
      first: "Schließe deine erste Lektion ab",
      explorer: "Gewinne die Datenlabor-Herausforderung",
      builder: "Baue ein funktionierendes neuronales Netz",
      architect: "Entwirf einen sicheren, funktionierenden Agenten",
      champion: "Beende den ganzen Weg",
    },
  },
};
