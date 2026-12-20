"use client";

import { useMemo, useState } from "react";
import type { Lang } from "../data/types";
import { CONCEPT_BY_ID, PATH, stepKey } from "../data/concepts";
import { LAB_BY_ID } from "../data/labs";
import { BASE_CHAPTERS, BASE_LABS, BASE_LESSONS, BASE_PATH, baseStepKey } from "../data/base";
import { UI } from "../data/i18n";
import { activeBookmarks, type Extras } from "../lib/extras";
import { chapterStats, levelForXp, levelProgress, streakDays, totalActiveDays, xpToNextLevel } from "../lib/stats";

const TEXT = {
  en: {
    title: "Profile & statistics", back: "Back to the map",
    totalXp: "Total XP", level: "Level", toNext: (n: number) => `${n} XP to the next level`,
    streak: "Day streak", activeDays: "Active days", bookmarks: "Bookmarks",
    noBookmarks: "No bookmarks yet — tap ☆ on a lesson or lab to save it here.",
    base: "Base path", advanced: "Advanced path",
    lessonsDone: "lessons", labsDone: "lab challenges",
    chapter: "Chapter", badges: "Badges",
    certificate: "Certificate", print: "Print / save as PDF", share: "Share",
    certTitle: "Certificate of completion",
    certBody: (name: string, what: string) => `This certifies that ${name} completed ${what} on AI Teacher.`,
    certChapter: (n: number, name: string) => `Chapter ${n}: ${name}`,
    certPathBase: "the Base path (20 lessons)", certPathAdv: "the Advanced path (100 concepts)",
    certLocked: "Complete a chapter or a whole path to unlock a printable certificate.",
    copied: "Copied to clipboard ✅",
    open: "Open",
  },
  it: {
    title: "Profilo e statistiche", back: "Torna alla mappa",
    totalXp: "XP totali", level: "Livello", toNext: (n: number) => `${n} XP al prossimo livello`,
    streak: "Giorni di fila", activeDays: "Giorni attivi", bookmarks: "Segnalibri",
    noBookmarks: "Nessun segnalibro: tocca ☆ in una lezione o in un laboratorio per salvarlo qui.",
    base: "Percorso Base", advanced: "Percorso Avanzato",
    lessonsDone: "lezioni", labsDone: "challenge-laboratorio",
    chapter: "Capitolo", badges: "Badge",
    certificate: "Certificato", print: "Stampa / salva PDF", share: "Condividi",
    certTitle: "Certificato di completamento",
    certBody: (name: string, what: string) => `Si certifica che ${name} ha completato ${what} su AI Teacher.`,
    certChapter: (n: number, name: string) => `il Capitolo ${n}: ${name}`,
    certPathBase: "il percorso Base (20 lezioni)", certPathAdv: "il percorso Avanzato (100 concetti)",
    certLocked: "Completa un capitolo o un intero percorso per sbloccare un certificato stampabile.",
    copied: "Copiato negli appunti ✅",
    open: "Apri",
  },
  de: {
    title: "Profil & Statistiken", back: "Zurück zur Karte",
    totalXp: "XP gesamt", level: "Level", toNext: (n: number) => `${n} XP bis zum nächsten Level`,
    streak: "Tage in Folge", activeDays: "Aktive Tage", bookmarks: "Lesezeichen",
    noBookmarks: "Noch keine Lesezeichen — tippe auf ☆ in einer Lektion oder einem Labor.",
    base: "Basis-Weg", advanced: "Fortgeschrittenen-Weg",
    lessonsDone: "Lektionen", labsDone: "Labor-Herausforderungen",
    chapter: "Kapitel", badges: "Abzeichen",
    certificate: "Zertifikat", print: "Drucken / als PDF speichern", share: "Teilen",
    certTitle: "Abschlusszertifikat",
    certBody: (name: string, what: string) => `Hiermit wird bestätigt, dass ${name} ${what} auf AI Teacher abgeschlossen hat.`,
    certChapter: (n: number, name: string) => `Kapitel ${n}: ${name}`,
    certPathBase: "den Basis-Weg (20 Lektionen)", certPathAdv: "den Fortgeschrittenen-Weg (100 Konzepte)",
    certLocked: "Schließe ein Kapitel oder einen ganzen Weg ab, um ein druckbares Zertifikat freizuschalten.",
    copied: "In Zwischenablage kopiert ✅",
    open: "Öffnen",
  },
} as const;

export interface BadgeInfo { icon: string; name: string; earned: boolean }

export default function Profile({ lang, userName, completed, xpMap, extras, badges, onBack, onOpenKey }: {
  lang: Lang;
  userName: string;
  completed: ReadonlySet<string>;
  xpMap: Record<string, number>;
  extras: Extras;
  badges: BadgeInfo[];
  onBack: () => void;
  onOpenKey: (key: string) => void;
}) {
  const t = TEXT[lang];
  const [copied, setCopied] = useState(false);
  const [certWhat, setCertWhat] = useState<string | null>(null);

  const totalXp = Object.values(xpMap).reduce((a, b) => a + b, 0);
  const level = levelForXp(totalXp);
  const streak = streakDays(extras.activityDays, new Date());
  const active = totalActiveDays(extras.activityDays);
  const marks = useMemo(() => [...activeBookmarks(extras)], [extras]);

  const advStepsByChapter = useMemo(() => {
    const groups: string[][] = Array.from({ length: 10 }, () => []);
    for (const step of PATH) {
      const chapter = step.kind === "lesson"
        ? CONCEPT_BY_ID[step.conceptId].chapter
        : LAB_BY_ID[step.labId].chapter;
      groups[chapter].push(stepKey(step));
    }
    return groups;
  }, []);
  const baseStepsByChapter = useMemo(() => {
    const groups: string[][] = Array.from({ length: BASE_CHAPTERS.length }, () => []);
    for (const step of BASE_PATH) {
      const chapter = step.kind === "lesson"
        ? BASE_LESSONS.find((l) => l.id === step.id)!.chapter
        : BASE_LABS.find((l) => l.id === step.id)!.chapter;
      groups[chapter].push(baseStepKey(step));
    }
    return groups;
  }, []);

  const advStats = chapterStats(advStepsByChapter, completed);
  const baseStats = chapterStats(baseStepsByChapter, completed);
  const advDone = PATH.filter((s) => completed.has(stepKey(s))).length;
  const baseDone = BASE_PATH.filter((s) => completed.has(baseStepKey(s))).length;

  const certOptions: { id: string; label: string; what: string }[] = [];
  if (baseDone === BASE_PATH.length) {
    certOptions.push({ id: "path-base", label: t.base, what: t.certPathBase });
  }
  if (advDone === PATH.length) {
    certOptions.push({ id: "path-adv", label: t.advanced, what: t.certPathAdv });
  }
  baseStats.forEach((s) => {
    if (s.done === s.total && s.total > 0) {
      const name = BASE_CHAPTERS[s.chapter].title[lang];
      certOptions.push({
        id: `base-ch${s.chapter}`,
        label: `${t.base} · ${t.chapter} ${s.chapter + 1}`,
        what: t.certChapter(s.chapter + 1, name),
      });
    }
  });
  advStats.forEach((s) => {
    if (s.done === s.total && s.total > 0) {
      const name = UI[lang].chapters[s.chapter];
      certOptions.push({
        id: `adv-ch${s.chapter}`,
        label: `${t.advanced} · ${t.chapter} ${s.chapter + 1}`,
        what: t.certChapter(s.chapter + 1, name),
      });
    }
  });
  const selectedCert = certOptions.find((c) => c.id === certWhat) ?? certOptions[0] ?? null;

  const keyTitle = (key: string): string => {
    if (key.startsWith("lesson:")) return CONCEPT_BY_ID[key.slice(7)]?.text[lang].title ?? key;
    if (key.startsWith("lab:")) return LAB_BY_ID[key.slice(4)]?.title[lang] ?? key;
    if (key.startsWith("base-lesson:")) {
      return BASE_LESSONS.find((l) => l.id === key.slice(12))?.text[lang].title ?? key;
    }
    if (key.startsWith("base-lab:")) {
      return BASE_LABS.find((l) => l.id === key.slice(9))?.title[lang] ?? key;
    }
    return key;
  };

  const share = async () => {
    if (!selectedCert) return;
    const text = `🎓 ${t.certBody(userName, selectedCert.what)}`;
    try {
      if (navigator.share) await navigator.share({ title: "AI Teacher", text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch { /* user cancelled */ }
  };

  const chapterRows = (
    stats: ReturnType<typeof chapterStats>,
    names: string[],
  ) => (
    <div>
      {stats.map((s) => (
        <div key={s.chapter} className="bar-row">
          <span>{t.chapter} {s.chapter + 1}: {names[s.chapter]}</span>
          <div className="bar-track" role="progressbar" aria-valuenow={s.pct} aria-valuemin={0} aria-valuemax={100}
            aria-label={`${names[s.chapter]} ${s.pct}%`}>
            <div className="bar-fill" style={{ width: `${s.pct}%` }} />
          </div>
          <span>{s.done}/{s.total} · {s.pct}%</span>
        </div>
      ))}
    </div>
  );

  return (
    <main className="step-view">
      <button type="button" className="btn ghost" onClick={onBack}>← {t.back}</button>
      <h1>👤 {t.title}</h1>

      <div className="stat-row">
        <span className="stat"><small>{t.totalXp}</small><strong>⭐ {totalXp}</strong></span>
        <span className="stat"><small>{t.level}</small><strong>🏅 {level}</strong></span>
        <span className="stat"><small>{t.streak}</small><strong>🔥 {streak}</strong></span>
        <span className="stat"><small>{t.activeDays}</small><strong>📅 {active}</strong></span>
      </div>
      <div className="progress-wrap">
        <div className="progress-bar" role="progressbar"
          aria-valuenow={Math.round(levelProgress(totalXp) * 100)} aria-valuemin={0} aria-valuemax={100}
          aria-label={`${t.level} ${level}`}>
          <div style={{ width: `${Math.round(levelProgress(totalXp) * 100)}%` }} />
        </div>
        <span>{t.level} {level} · {t.toNext(xpToNextLevel(totalXp))}</span>
      </div>

      <h3>🌱 {t.base} — {baseDone}/{BASE_PATH.length}</h3>
      {chapterRows(baseStats, BASE_CHAPTERS.map((c) => c.title[lang]))}
      <h3>🚀 {t.advanced} — {advDone}/{PATH.length}</h3>
      {chapterRows(advStats, [...UI[lang].chapters])}

      <h3>🏅 {t.badges}</h3>
      <div className="badges" style={{ marginBottom: 8 }}>
        {badges.map((b) => (
          <div key={b.name} className={`badge ${b.earned ? "earned" : ""}`}
            style={{ background: b.earned ? "#eafff5" : "#eef0fb", color: "var(--ink)" }}>
            <span className="badge-icon" aria-hidden="true">{b.icon}</span>
            <span>{b.name}</span>
          </div>
        ))}
      </div>

      <h3>🔖 {t.bookmarks}</h3>
      {marks.length === 0 ? (
        <p className="hint">{t.noBookmarks}</p>
      ) : (
        <ul className="report-list">
          {marks.map((key) => (
            <li key={key}>
              <button type="button" className="btn small" onClick={() => onOpenKey(key)}>
                {t.open}: {keyTitle(key)} →
              </button>
            </li>
          ))}
        </ul>
      )}

      <h3>🎓 {t.certificate}</h3>
      {selectedCert === null ? (
        <p className="hint">{t.certLocked}</p>
      ) : (
        <div>
          {certOptions.length > 1 && (
            <div className="chip-row" role="group" aria-label={t.certificate}>
              {certOptions.map((c) => (
                <button key={c.id} type="button"
                  className={`chip ${selectedCert.id === c.id ? "selected" : ""}`}
                  aria-pressed={selectedCert.id === c.id}
                  onClick={() => setCertWhat(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          )}
          <div className="certificate" id="certificate">
            <p className="certificate-icon" aria-hidden="true">🎓</p>
            <h2>{t.certTitle}</h2>
            <p>{t.certBody(userName, selectedCert.what)}</p>
            <p className="hint">AI Teacher · ⭐ {totalXp} XP · {t.level} {level}</p>
          </div>
          <div className="button-row">
            <button type="button" className="btn primary" onClick={() => window.print()}>{t.print}</button>
            <button type="button" className="btn" onClick={share}>{t.share}</button>
            {copied && <span aria-live="polite">{t.copied}</span>}
          </div>
        </div>
      )}
    </main>
  );
}
