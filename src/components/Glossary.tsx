"use client";

import { useMemo, useState } from "react";
import type { Lang } from "../data/types";
import { GLOSSARY } from "../data/glossary";

const TEXT = {
  en: {
    title: "AI Glossary", back: "Back to the map",
    search: "Search a term…", all: "All", base: "Base", advanced: "Advanced",
    both: "Both paths", openLesson: "Open the lesson", none: "No term matches. Try another word.",
    count: (n: number) => `${n} terms`,
  },
  it: {
    title: "Glossario AI", back: "Torna alla mappa",
    search: "Cerca un termine…", all: "Tutti", base: "Base", advanced: "Avanzato",
    both: "Entrambi i percorsi", openLesson: "Apri la lezione", none: "Nessun termine trovato. Prova un'altra parola.",
    count: (n: number) => `${n} termini`,
  },
  de: {
    title: "KI-Glossar", back: "Zurück zur Karte",
    search: "Begriff suchen…", all: "Alle", base: "Basis", advanced: "Fortgeschritten",
    both: "Beide Wege", openLesson: "Lektion öffnen", none: "Kein Begriff gefunden. Versuche ein anderes Wort.",
    count: (n: number) => `${n} Begriffe`,
  },
} as const;

type PathFilter = "all" | "base" | "advanced" | "both";

export default function Glossary({ lang, onBack, onOpenKey }: {
  lang: Lang;
  onBack: () => void;
  onOpenKey: (key: string) => void;
}) {
  const t = TEXT[lang];
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const [path, setPath] = useState<PathFilter>("all");

  const letters = useMemo(() => {
    const set = new Set(GLOSSARY.map((g) => g.term[lang].charAt(0).toUpperCase()));
    return [...set].sort((a, b) => a.localeCompare(b, lang));
  }, [lang]);

  const terms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY
      .filter((g) => path === "all" || g.path === path || (path !== "both" && g.path === "both"))
      .filter((g) => !letter || g.term[lang].charAt(0).toUpperCase() === letter)
      .filter((g) => !q
        || g.term.en.toLowerCase().includes(q)
        || g.term[lang].toLowerCase().includes(q)
        || g.definition[lang].toLowerCase().includes(q))
      .sort((a, b) => a.term[lang].localeCompare(b.term[lang], lang));
  }, [lang, query, letter, path]);

  return (
    <main className="step-view">
      <button type="button" className="btn ghost" onClick={onBack}>← {t.back}</button>
      <h1>📖 {t.title}</h1>
      <input className="search" type="search" value={query}
        placeholder={t.search} aria-label={t.search}
        onChange={(e) => setQuery(e.target.value)} />
      <div className="chip-row" role="group" aria-label={t.title}>
        {(["all", "base", "advanced", "both"] as const).map((f) => (
          <button key={f} type="button" aria-pressed={path === f}
            className={`chip ${path === f ? "selected" : ""}`}
            onClick={() => setPath(f)}>
            {f === "all" ? t.all : f === "base" ? `🌱 ${t.base}`
              : f === "advanced" ? `🚀 ${t.advanced}` : t.both}
          </button>
        ))}
      </div>
      <div className="chip-row" role="group" aria-label="A–Z">
        <button type="button" aria-pressed={letter === null}
          className={`chip ${letter === null ? "selected" : ""}`}
          onClick={() => setLetter(null)}>
          A–Z
        </button>
        {letters.map((l) => (
          <button key={l} type="button" aria-pressed={letter === l}
            className={`chip ${letter === l ? "selected" : ""}`}
            onClick={() => setLetter(letter === l ? null : l)}>
            {l}
          </button>
        ))}
      </div>
      <p className="hint" aria-live="polite">{t.count(terms.length)}</p>
      {terms.length === 0 ? (
        <p className="hint">{t.none}</p>
      ) : (
        <dl className="glossary-list">
          {terms.map((g) => (
            <div key={g.id} className="glossary-term">
              <dt>
                {g.term[lang]}
                <span className="hint">
                  {" · "}{g.path === "base" ? t.base : g.path === "advanced" ? t.advanced : t.both}
                </span>
              </dt>
              <dd>
                {g.definition[lang]}{" "}
                <button type="button" className="btn small ghost"
                  onClick={() => onOpenKey(g.link)}>
                  {t.openLesson} →
                </button>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </main>
  );
}
