"use client";

import type { Lang } from "../data/types";
import { CONCEPTS } from "../data/concepts";
import { LABS } from "../data/labs";
import { BASE_LABS, BASE_LESSONS } from "../data/base";

const TEXT = {
  en: { results: "Search results (both paths)", base: "Base", advanced: "Advanced",
    lesson: "Lesson", lab: "Lab challenge", done: "done", none: "No matches. Try another word." },
  it: { results: "Risultati della ricerca (entrambi i percorsi)", base: "Base", advanced: "Avanzato",
    lesson: "Lezione", lab: "Challenge-laboratorio", done: "completata", none: "Nessun risultato. Prova un'altra parola." },
  de: { results: "Suchergebnisse (beide Wege)", base: "Basis", advanced: "Fortgeschritten",
    lesson: "Lektion", lab: "Labor-Herausforderung", done: "abgeschlossen", none: "Keine Treffer. Versuche ein anderes Wort." },
} as const;

interface Hit {
  key: string;
  icon: string;
  title: string;
  meta: string;
}

/** Cross-path search: advanced concepts/labs and base lessons/labs. */
export default function Search({ lang, query, completed, onOpenKey }: {
  lang: Lang;
  query: string;
  completed: ReadonlySet<string>;
  onOpenKey: (key: string) => void;
}) {
  const t = TEXT[lang];
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const hit = (...fields: string[]) => fields.some((f) => f.toLowerCase().includes(q));

  const hits: Hit[] = [];
  for (const c of CONCEPTS) {
    if (hit(c.id, c.text.en.title, c.text[lang].title, c.text[lang].idea)) {
      hits.push({ key: `lesson:${c.id}`, icon: c.icon, title: c.text[lang].title,
        meta: `${t.advanced} · ${t.lesson}` });
    }
  }
  for (const lab of LABS) {
    if (hit(lab.id, lab.title.en, lab.title[lang], lab.desc[lang])) {
      hits.push({ key: `lab:${lab.id}`, icon: lab.icon, title: lab.title[lang],
        meta: `${t.advanced} · ${t.lab}` });
    }
  }
  for (const lesson of BASE_LESSONS) {
    if (hit(lesson.id, lesson.text.en.title, lesson.text[lang].title, lesson.text[lang].idea)) {
      hits.push({ key: `base-lesson:${lesson.id}`, icon: lesson.icon,
        title: lesson.text[lang].title, meta: `${t.base} · ${t.lesson}` });
    }
  }
  for (const lab of BASE_LABS) {
    if (hit(lab.id, lab.title.en, lab.title[lang])) {
      hits.push({ key: `base-lab:${lab.id}`, icon: lab.icon, title: lab.title[lang],
        meta: `${t.base} · ${t.lab}` });
    }
  }

  return (
    <section className="chapter" aria-label={t.results}>
      <h2>{t.results}</h2>
      {hits.length === 0 ? (
        <p className="hint">{t.none}</p>
      ) : (
        <div className="path-grid">
          {hits.slice(0, 30).map((h) => (
            <button key={h.key} type="button"
              className={`node ${completed.has(h.key) ? "done" : ""}`}
              onClick={() => onOpenKey(h.key)}>
              <span className="node-icon" aria-hidden="true">
                {completed.has(h.key) ? "✅" : h.icon}
              </span>
              <span className="node-title">{h.title}</span>
              <span className="node-meta">
                {h.meta}{completed.has(h.key) ? ` · ${t.done}` : ""}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
