"use client";

import { useEffect, useState } from "react";
import type { Lang } from "../data/types";
import { UI } from "../data/i18n";
import { loadChapter } from "../lib/load-concept";
import { BASE_CHAPTERS, BASE_LESSONS } from "../data/base";

const TEXT = {
  en: { back: "← Back to the map", print: "🖨️ Print / save as PDF", sheet: "Printable chapter sheet",
    remember: "3 things to remember", notes: "My notes", loading: "Loading sheet…",
    lab: "Chapter lab challenge" },
  it: { back: "← Torna alla mappa", print: "🖨️ Stampa / salva PDF", sheet: "Scheda stampabile del capitolo",
    remember: "3 cose da ricordare", notes: "I miei appunti", loading: "Carico la scheda…",
    lab: "Challenge-laboratorio del capitolo" },
  de: { back: "← Zurück zur Karte", print: "🖨️ Drucken / als PDF speichern", sheet: "Druckbares Kapitelblatt",
    remember: "3 Dinge zum Merken", notes: "Meine Notizen", loading: "Blatt wird geladen…",
    lab: "Labor-Herausforderung des Kapitels" },
} as const;

interface SheetLesson {
  icon: string;
  title: string;
  idea: string;
  takeaways: string[];
}

/**
 * Printable chapter sheet: key idea + 3 takeaways per lesson and lined
 * note space. Print CSS isolates #chapter-sheet (see globals.css).
 */
export default function ChapterSheet({ path, chapter, lang, onBack }: {
  path: "base" | "advanced";
  chapter: number;
  lang: Lang;
  onBack: () => void;
}) {
  const t = TEXT[lang];
  const [lessons, setLessons] = useState<SheetLesson[] | null>(null);

  useEffect(() => {
    document.body.classList.add("printing-sheet");
    return () => document.body.classList.remove("printing-sheet");
  }, []);

  useEffect(() => {
    let alive = true;
    if (path === "base") {
      setLessons(BASE_LESSONS.filter((l) => l.chapter === chapter).map((l) => ({
        icon: l.icon, title: l.text[lang].title, idea: l.text[lang].idea,
        takeaways: [...l.text[lang].takeaways],
      })));
    } else {
      loadChapter(chapter).then((concepts) => {
        if (!alive) return;
        setLessons(concepts.map((c) => ({
          icon: c.icon, title: c.text[lang].title, idea: c.text[lang].idea,
          takeaways: [...c.text[lang].takeaways],
        })));
      });
    }
    return () => { alive = false; };
  }, [path, chapter, lang]);

  const chapterName = path === "base"
    ? BASE_CHAPTERS[chapter].title[lang]
    : UI[lang].chapters[chapter];

  return (
    <main className="step-view">
      <div className="button-row no-print" style={{ justifyContent: "space-between" }}>
        <button type="button" className="btn ghost" onClick={onBack}>{t.back}</button>
        <button type="button" className="btn primary" onClick={() => window.print()}>{t.print}</button>
      </div>
      <div id="chapter-sheet" className="chapter-sheet">
        <p className="sheet-kicker">🎓 AI Teacher · {t.sheet}</p>
        <h1>{UI[lang].chapter} {chapter + 1}: {chapterName}</h1>
        {!lessons && <p className="hint" role="status">{t.loading}</p>}
        {lessons?.map((lesson, i) => (
          <section key={i} className="sheet-lesson">
            <h2>{lesson.icon} {lesson.title}</h2>
            <p>{lesson.idea}</p>
            <h3>⭐ {t.remember}</h3>
            <ul>{lesson.takeaways.map((s, j) => <li key={j}>{s}</li>)}</ul>
            <div className="sheet-notes" aria-hidden="true">
              <span>{t.notes}</span>
              <div className="sheet-lines" />
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
