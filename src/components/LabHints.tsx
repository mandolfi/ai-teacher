"use client";

import type { Lang } from "../data/types";
import { LAB_HINTS } from "../data/lab-hints";

const TEXT = {
  en: {
    title: "💡 Stuck? Hints",
    show: (n: number) => `Show hint ${n} of 3`,
    used: (n: number) => `Hints used: ${n}/3`,
    level: ["Think about the concept", "Try this strategy", "Almost there"],
    note: "Hints never cost XP — using them is part of learning.",
  },
  it: {
    title: "💡 Bloccato? Suggerimenti",
    show: (n: number) => `Mostra suggerimento ${n} di 3`,
    used: (n: number) => `Suggerimenti usati: ${n}/3`,
    level: ["Pensa al concetto", "Prova questa strategia", "Quasi arrivato"],
    note: "I suggerimenti non costano XP: usarli fa parte dell'imparare.",
  },
  de: {
    title: "💡 Festgefahren? Hinweise",
    show: (n: number) => `Hinweis ${n} von 3 zeigen`,
    used: (n: number) => `Genutzte Hinweise: ${n}/3`,
    level: ["Denk ans Konzept", "Versuch diese Strategie", "Fast geschafft"],
    note: "Hinweise kosten keine XP — sie zu nutzen gehört zum Lernen.",
  },
} as const;

/**
 * Progressive hints for a lab challenge: concept -> strategy -> almost
 * the move, never the exact numeric solution. The revealed level is
 * stored in extras (synced), shown as a count, and costs no XP.
 */
export default function LabHints({ stepKey, lang, level, onReveal }: {
  stepKey: string;
  lang: Lang;
  level: number;
  onReveal: (level: number) => void;
}) {
  const hints = LAB_HINTS[stepKey]?.[lang];
  if (!hints) return null;
  const t = TEXT[lang];
  const shown = Math.min(level, hints.length);
  return (
    <section className="lab-hints" aria-label={t.title}>
      <div className="lab-hints-head">
        <strong>{t.title}</strong>
        <span className="hint">{t.used(shown)}</span>
      </div>
      {hints.slice(0, shown).map((hint, i) => (
        <p key={i} className="lab-hint">
          <strong>{i + 1}. {t.level[i]}:</strong> {hint}
        </p>
      ))}
      {shown < hints.length && (
        <button type="button" className="btn small" onClick={() => onReveal(shown + 1)}>
          💡 {t.show(shown + 1)}
        </button>
      )}
      <p className="hint lab-hints-note">{t.note}</p>
    </section>
  );
}
