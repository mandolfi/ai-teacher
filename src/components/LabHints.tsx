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
    useToken: (n: number) => `🎟️ Use a hint token to reveal all (you have ${n})`,
  },
  it: {
    title: "💡 Bloccato? Suggerimenti",
    show: (n: number) => `Mostra suggerimento ${n} di 3`,
    used: (n: number) => `Suggerimenti usati: ${n}/3`,
    level: ["Pensa al concetto", "Prova questa strategia", "Quasi arrivato"],
    note: "I suggerimenti non costano XP: usarli fa parte dell'imparare.",
    useToken: (n: number) => `🎟️ Usa un token per rivelarli tutti (ne hai ${n})`,
  },
  de: {
    title: "💡 Festgefahren? Hinweise",
    show: (n: number) => `Hinweis ${n} von 3 zeigen`,
    used: (n: number) => `Genutzte Hinweise: ${n}/3`,
    level: ["Denk ans Konzept", "Versuch diese Strategie", "Fast geschafft"],
    note: "Hinweise kosten keine XP — sie zu nutzen gehört zum Lernen.",
    useToken: (n: number) => `🎟️ Token nutzen, um alle zu zeigen (du hast ${n})`,
  },
} as const;

/**
 * Progressive hints for a lab challenge: concept -> strategy -> almost
 * the move, never the exact numeric solution. The revealed level is
 * stored in extras (synced), shown as a count, and costs no XP.
 */
export default function LabHints({ stepKey, lang, level, onReveal, hintTokens = 0, onUseToken }: {
  stepKey: string;
  lang: Lang;
  level: number;
  onReveal: (level: number) => void;
  hintTokens?: number;
  onUseToken?: () => void;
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
        <div className="button-row">
          <button type="button" className="btn small" onClick={() => onReveal(shown + 1)}>
            💡 {t.show(shown + 1)}
          </button>
          {hintTokens > 0 && onUseToken && shown < hints.length - 1 && (
            <button type="button" className="btn small" onClick={onUseToken}>
              {t.useToken(hintTokens)}
            </button>
          )}
        </div>
      )}
      <p className="hint lab-hints-note">{t.note}</p>
    </section>
  );
}
