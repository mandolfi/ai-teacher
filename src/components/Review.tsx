"use client";

import { useMemo, useState } from "react";
import type { Lang } from "../data/types";
import { CONCEPTS } from "../data/concepts";
import { BASE_LESSONS } from "../data/base";
import type { Extras } from "../lib/extras";
import { dueCount, isDue, nextDueAt, orderDeck } from "../lib/review";

export interface FlashCard {
  id: string;
  lessonTitle: string;
  path: "base" | "advanced";
  front: string;
  back: string;
}

/** Flashcards from completed lessons: 3 takeaways + the quiz, per lesson. */
export function buildCards(lang: Lang, completed: ReadonlySet<string>): FlashCard[] {
  const cards: FlashCard[] = [];
  const takeawayPrompt = {
    en: (title: string, n: number) => `${title} — key point ${n} of 3. What was it?`,
    it: (title: string, n: number) => `${title} — concetto chiave ${n} di 3. Qual era?`,
    de: (title: string, n: number) => `${title} — Kernpunkt ${n} von 3. Was war er?`,
  }[lang];

  for (const concept of CONCEPTS) {
    if (!completed.has(`lesson:${concept.id}`)) continue;
    const text = concept.text[lang];
    text.takeaways.forEach((takeaway, i) => {
      cards.push({
        id: `adv:${concept.id}:t${i}`,
        lessonTitle: text.title,
        path: "advanced",
        front: takeawayPrompt(text.title, i + 1),
        back: takeaway,
      });
    });
    cards.push({
      id: `adv:${concept.id}:quiz`,
      lessonTitle: text.title,
      path: "advanced",
      front: text.quiz.q,
      back: `${text.quiz.options[text.quiz.correct]} — ${text.quiz.explain}`,
    });
  }

  for (const lesson of BASE_LESSONS) {
    if (!completed.has(`base-lesson:${lesson.id}`)) continue;
    const text = lesson.text[lang];
    text.takeaways.forEach((takeaway, i) => {
      cards.push({
        id: `base:${lesson.id}:t${i}`,
        lessonTitle: text.title,
        path: "base",
        front: takeawayPrompt(text.title, i + 1),
        back: takeaway,
      });
    });
    cards.push({
      id: `base:${lesson.id}:quiz`,
      lessonTitle: text.title,
      path: "base",
      front: text.quiz.q,
      back: `${text.quiz.options[text.quiz.correct]} — ${text.quiz.explain}`,
    });
  }

  return cards;
}

const TEXT = {
  en: {
    title: "Review", back: "Back to the map",
    intro: "Flashcards from the lessons you completed. Cards you know come back later; cards you miss return tomorrow.",
    empty: "Complete a lesson first — its 3 key points and quiz become flashcards here.",
    noneDue: "Nothing due right now. 🎉",
    nextDue: (d: string) => `Next cards are due on ${d}.`,
    practiceAnyway: "Practice anyway",
    reveal: "Show answer", know: "I know it ✅", dontKnow: "Not yet 🔁",
    cardOf: (a: number, b: number) => `Card ${a} of ${b}`,
    doneTitle: "Session complete!",
    doneBody: (known: number, total: number) =>
      `You knew ${known} of ${total}. The rest will come back tomorrow — that is how memory grows.`,
    again: "Review again", dueNow: (n: number) => `${n} card${n === 1 ? "" : "s"} due`,
    base: "Base", advanced: "Advanced",
  },
  it: {
    title: "Ripasso", back: "Torna alla mappa",
    intro: "Flashcard dalle lezioni completate. Le carte che sai tornano più tardi; quelle che sbagli tornano domani.",
    empty: "Completa prima una lezione: i suoi 3 concetti chiave e il quiz diventeranno flashcard qui.",
    noneDue: "Niente da ripassare adesso. 🎉",
    nextDue: (d: string) => `Le prossime carte scadono il ${d}.`,
    practiceAnyway: "Ripassa comunque",
    reveal: "Mostra la risposta", know: "Lo so ✅", dontKnow: "Non ancora 🔁",
    cardOf: (a: number, b: number) => `Carta ${a} di ${b}`,
    doneTitle: "Sessione completata!",
    doneBody: (known: number, total: number) =>
      `Ne sapevi ${known} su ${total}. Le altre tornano domani: è così che la memoria cresce.`,
    again: "Ripassa ancora", dueNow: (n: number) => `${n} cart${n === 1 ? "a" : "e"} da ripassare`,
    base: "Base", advanced: "Avanzato",
  },
  de: {
    title: "Wiederholung", back: "Zurück zur Karte",
    intro: "Karteikarten aus deinen abgeschlossenen Lektionen. Karten, die du kannst, kommen später zurück; verpasste morgen.",
    empty: "Schließe zuerst eine Lektion ab — ihre 3 Kernpunkte und das Quiz werden hier zu Karteikarten.",
    noneDue: "Gerade ist nichts fällig. 🎉",
    nextDue: (d: string) => `Die nächsten Karten sind am ${d} fällig.`,
    practiceAnyway: "Trotzdem üben",
    reveal: "Antwort zeigen", know: "Kann ich ✅", dontKnow: "Noch nicht 🔁",
    cardOf: (a: number, b: number) => `Karte ${a} von ${b}`,
    doneTitle: "Sitzung abgeschlossen!",
    doneBody: (known: number, total: number) =>
      `Du konntest ${known} von ${total}. Der Rest kommt morgen zurück — so wächst das Gedächtnis.`,
    again: "Noch einmal wiederholen", dueNow: (n: number) => `${n} Karte${n === 1 ? "" : "n"} fällig`,
    base: "Basis", advanced: "Fortgeschritten",
  },
} as const;

const SESSION_LIMIT = 20;

export default function Review({ lang, completed, extras, onGrade, onBack }: {
  lang: Lang;
  completed: ReadonlySet<string>;
  extras: Extras;
  onGrade: (cardId: string, known: boolean) => void;
  onBack: () => void;
}) {
  const t = TEXT[lang];
  const [now] = useState(() => Date.now());
  const cards = useMemo(() => buildCards(lang, completed), [lang, completed]);
  const [practiceAll, setPracticeAll] = useState(false);
  const [session, setSession] = useState<FlashCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [knownCount, setKnownCount] = useState(0);

  const due = dueCount(cards.map((c) => c.id), extras.review, now);
  const upcoming = nextDueAt(cards.map((c) => c.id), extras.review, now);

  const start = (all: boolean) => {
    const ordered = orderDeck(cards, extras.review, Date.now());
    const picked = (all ? ordered : ordered.filter((c) => isDue(extras.review[c.id], Date.now())))
      .slice(0, SESSION_LIMIT);
    setSession(picked);
    setIndex(0);
    setRevealed(false);
    setKnownCount(0);
  };

  const grade = (known: boolean) => {
    if (!session) return;
    onGrade(session[index].id, known);
    if (known) setKnownCount((k) => k + 1);
    setRevealed(false);
    setIndex((i) => i + 1);
  };

  const dateFmt = new Intl.DateTimeFormat(
    lang === "it" ? "it-IT" : lang === "de" ? "de-DE" : "en-GB",
    { day: "numeric", month: "long" },
  );

  return (
    <main className="step-view">
      <button type="button" className="btn ghost" onClick={onBack}>← {t.back}</button>
      <h1>🃏 {t.title}</h1>
      <p className="challenge-intro">{t.intro}</p>

      {cards.length === 0 ? (
        <p className="lab-note">{t.empty}</p>
      ) : session === null ? (
        <div>
          <p className="challenge-goal">
            {due > 0 ? t.dueNow(Math.min(due, SESSION_LIMIT)) : t.noneDue}
            {due === 0 && upcoming ? ` ${t.nextDue(dateFmt.format(new Date(upcoming)))}` : ""}
          </p>
          <div className="button-row">
            {due > 0 && (
              <button type="button" className="btn primary big" onClick={() => start(false)}>
                {t.title} →
              </button>
            )}
            <button type="button" className="btn" onClick={() => { setPracticeAll(true); start(true); }}>
              {t.practiceAnyway}
            </button>
          </div>
          {practiceAll && <span className="sr-only">{t.practiceAnyway}</span>}
        </div>
      ) : index >= session.length ? (
        <div>
          <p className="lab-win">🏆 {t.doneTitle} {t.doneBody(knownCount, session.length)}</p>
          <div className="button-row">
            <button type="button" className="btn primary" onClick={() => setSession(null)}>{t.again}</button>
            <button type="button" className="btn" onClick={onBack}>← {t.back}</button>
          </div>
        </div>
      ) : (
        <div>
          <div className="progress-wrap" aria-label={t.cardOf(index + 1, session.length)}>
            <div className="progress-bar">
              <div style={{ width: `${(index / session.length) * 100}%` }} />
            </div>
            <span>{t.cardOf(index + 1, session.length)}</span>
          </div>
          <article className="flashcard" aria-live="polite">
            <p className="lesson-meta">
              {session[index].path === "base" ? t.base : t.advanced} · {session[index].lessonTitle}
            </p>
            <p className="flashcard-front">{session[index].front}</p>
            {revealed && <p className="flashcard-back">{session[index].back}</p>}
          </article>
          <div className="button-row">
            {!revealed ? (
              <button type="button" className="btn primary big" onClick={() => setRevealed(true)}>
                {t.reveal}
              </button>
            ) : (
              <>
                <button type="button" className="btn primary big" onClick={() => grade(true)}>{t.know}</button>
                <button type="button" className="btn big" onClick={() => grade(false)}>{t.dontKnow}</button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
