"use client";

import { useMemo, useState } from "react";
import type { Lang } from "../data/types";
import { CONCEPT_META_BY_ID, PATH, stepKey } from "../data/concepts-meta";
import { LAB_BY_ID } from "../data/labs";
import {
  BASE_CHAPTER_TITLES, BASE_LAB_META, BASE_LESSON_META, BASE_PATH, baseStepKey,
} from "../data/base-meta";
import { authClient } from "../lib/auth/client";
import { UI } from "../data/i18n";
import { activeBookmarks, type Extras } from "../lib/extras";
import { chapterStats, levelForXp, levelProgress, streakDays, totalActiveDays, xpToNextLevel } from "../lib/stats";
import { nextReward, starBalance } from "../lib/rewards";
import { REWARD_TEXT, SHOP_ITEMS } from "../data/rewards";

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
    account: "Your account & data",
    exportData: "Download my data (JSON)",
    exportHint: "Profile, progress, XP, review cards, bookmarks and activity — everything stored about you.",
    deleteAccount: "Delete account and data",
    deleteHint: "This permanently deletes your progress, XP, review cards and bookmarks. There is no undo.",
    deleteStep1: "I understand, continue",
    deleteType: "Type DELETE to confirm",
    deleteConfirm: "Delete forever",
    cancel: "Cancel",
    deleting: "Deleting…",
    deleteFailed: "Deletion failed. Please try again.",
    tour: "🧭 Replay the welcome tour",
    authRemains: "Your learning data was deleted. The sign-in account itself could not be deleted automatically; you have been signed out. Contact us to remove it fully.",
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
    account: "Il tuo account e i tuoi dati",
    exportData: "Scarica i miei dati (JSON)",
    exportHint: "Profilo, progressi, XP, flashcard, segnalibri e attività: tutto ciò che è salvato su di te.",
    deleteAccount: "Cancella account e dati",
    deleteHint: "Cancella per sempre progressi, XP, flashcard e segnalibri. Non si può annullare.",
    deleteStep1: "Ho capito, continua",
    deleteType: "Scrivi DELETE per confermare",
    deleteConfirm: "Cancella per sempre",
    cancel: "Annulla",
    deleting: "Cancellazione…",
    deleteFailed: "Cancellazione non riuscita. Riprova.",
    tour: "🧭 Rivedi il tour di benvenuto",
    authRemains: "I tuoi dati di apprendimento sono stati cancellati. L'account di accesso non è stato cancellato automaticamente; sei stato disconnesso. Contattaci per rimuoverlo del tutto.",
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
    account: "Dein Konto & deine Daten",
    exportData: "Meine Daten herunterladen (JSON)",
    exportHint: "Profil, Fortschritt, XP, Wiederholungskarten, Lesezeichen und Aktivität — alles, was über dich gespeichert ist.",
    deleteAccount: "Konto und Daten löschen",
    deleteHint: "Löscht Fortschritt, XP, Karten und Lesezeichen endgültig. Kein Zurück.",
    deleteStep1: "Verstanden, weiter",
    deleteType: "Tippe DELETE zur Bestätigung",
    deleteConfirm: "Endgültig löschen",
    cancel: "Abbrechen",
    deleting: "Löschen…",
    deleteFailed: "Löschen fehlgeschlagen. Bitte erneut versuchen.",
    tour: "🧭 Willkommenstour erneut ansehen",
    authRemains: "Deine Lerndaten wurden gelöscht. Das Anmeldekonto selbst konnte nicht automatisch gelöscht werden; du wurdest abgemeldet. Kontaktiere uns für die vollständige Entfernung.",
  },
} as const;

export interface BadgeInfo { icon: string; name: string; earned: boolean }

export default function Profile({ lang, userName, completed, xpMap, extras, badges, onBack, onOpenKey, onAccountDeleted, onReplayTour }: {
  lang: Lang;
  userName: string;
  completed: ReadonlySet<string>;
  xpMap: Record<string, number>;
  extras: Extras;
  badges: BadgeInfo[];
  onBack: () => void;
  onOpenKey: (key: string) => void;
  onAccountDeleted: () => void;
  onReplayTour?: () => void;
}) {
  const t = TEXT[lang];
  const [copied, setCopied] = useState(false);
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);
  const [deleteText, setDeleteText] = useState("");
  const [deleteState, setDeleteState] = useState<"idle" | "working" | "failed" | "auth-remains">("idle");

  const exportData = async () => {
    const res = await fetch("/api/account", { credentials: "same-origin" });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-teacher-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteAccount = async () => {
    setDeleteState("working");
    try {
      const res = await fetch("/api/account", {
        method: "DELETE", credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmation: deleteText }),
      });
      if (!res.ok) throw new Error("delete failed");
    } catch {
      setDeleteState("failed");
      return;
    }
    // App data is gone; now try deleting the Neon Auth user itself.
    // Better Auth only allows this when enabled server-side (and may
    // require a password for credential accounts), so a failure here
    // must be reported honestly instead of pretending full deletion.
    let authDeleted = false;
    try {
      const result = await authClient.deleteUser({});
      authDeleted = !result?.error;
    } catch { /* fall through */ }
    if (authDeleted) {
      onAccountDeleted();
      return;
    }
    try { await authClient.signOut(); } catch { /* still leave */ }
    setDeleteState("auth-remains");
    setTimeout(onAccountDeleted, 6000);
  };
  const [certWhat, setCertWhat] = useState<string | null>(null);

  const totalXp = Object.values(xpMap).reduce((a, b) => a + b, 0);
  const level = levelForXp(totalXp);
  const streak = streakDays(extras.activityDays, new Date(), extras.game.protectedDays);
  const active = totalActiveDays(extras.activityDays);
  const marks = useMemo(() => [...activeBookmarks(extras)], [extras]);

  const advStepsByChapter = useMemo(() => {
    const groups: string[][] = Array.from({ length: 10 }, () => []);
    for (const step of PATH) {
      const chapter = step.kind === "lesson"
        ? CONCEPT_META_BY_ID[step.conceptId].chapter
        : LAB_BY_ID[step.labId].chapter;
      groups[chapter].push(stepKey(step));
    }
    return groups;
  }, []);
  const baseStepsByChapter = useMemo(() => {
    const groups: string[][] = Array.from({ length: BASE_CHAPTER_TITLES.length }, () => []);
    for (const step of BASE_PATH) {
      const chapter = step.kind === "lesson"
        ? BASE_LESSON_META.find((l) => l.id === step.id)!.chapter
        : BASE_LAB_META.find((l) => l.id === step.id)!.chapter;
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
      const name = BASE_CHAPTER_TITLES[s.chapter].title[lang];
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
    if (key.startsWith("lesson:")) return CONCEPT_META_BY_ID[key.slice(7)]?.title[lang] ?? key;
    if (key.startsWith("lab:")) return LAB_BY_ID[key.slice(4)]?.title[lang] ?? key;
    if (key.startsWith("base-lesson:")) {
      return BASE_LESSON_META.find((l) => l.id === key.slice(12))?.title[lang] ?? key;
    }
    if (key.startsWith("base-lab:")) {
      return BASE_LAB_META.find((l) => l.id === key.slice(9))?.title[lang] ?? key;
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
        <span className="stat"><small>{t.totalXp}</small><strong>✨ {totalXp}</strong></span>
        <span className="stat"><small>{REWARD_TEXT[lang].stars}</small><strong>⭐ {starBalance(extras.game)}</strong></span>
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

      {(() => { const nx = nextReward(extras.game, SHOP_ITEMS); return nx ? (
        <p className="next-reward">
          <strong>⭐ {starBalance(extras.game)}</strong>
          <span>{REWARD_TEXT[lang].nextReward}: {nx.item.icon} <strong>{nx.item.name[lang]}</strong>
            {" · "}{nx.missing > 0
              ? REWARD_TEXT[lang].missingStars.replace("{n}", String(nx.missing))
              : REWARD_TEXT[lang].canAffordNow}</span>
        </p>) : null; })()}

      <h3>🌱 {t.base} — {baseDone}/{BASE_PATH.length}</h3>
      {chapterRows(baseStats, BASE_CHAPTER_TITLES.map((c) => c.title[lang]))}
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

      {onReplayTour && (
        <div className="button-row">
          <button type="button" className="btn" onClick={onReplayTour}>{t.tour}</button>
        </div>
      )}

      <h3>🔐 {t.account}</h3>
      <p className="hint">{t.exportHint}</p>
      <div className="button-row">
        <button type="button" className="btn" onClick={exportData}>
          ⬇️ {t.exportData}
        </button>
      </div>
      <div className="danger-zone">
        <strong>{t.deleteAccount}</strong>
        <p className="hint">{t.deleteHint}</p>
        {deleteState === "auth-remains" ? (
          <p className="feedback bad" role="status">{t.authRemains}</p>
        ) : deleteStep === 0 ? (
          <button type="button" className="btn danger" onClick={() => setDeleteStep(1)}>
            {t.deleteAccount}
          </button>
        ) : deleteStep === 1 ? (
          <div className="button-row">
            <button type="button" className="btn danger" onClick={() => setDeleteStep(2)}>
              {t.deleteStep1}
            </button>
            <button type="button" className="btn ghost" onClick={() => setDeleteStep(0)}>
              {t.cancel}
            </button>
          </div>
        ) : (
          <div>
            <label>
              {t.deleteType}
              <input className="search" type="text" value={deleteText}
                autoComplete="off" aria-label={t.deleteType}
                onChange={(e) => setDeleteText(e.target.value)} />
            </label>
            <div className="button-row">
              <button type="button" className="btn danger"
                disabled={deleteText.trim().toUpperCase() !== "DELETE" || deleteState === "working"}
                onClick={deleteAccount}>
                {deleteState === "working" ? t.deleting : t.deleteConfirm}
              </button>
              <button type="button" className="btn ghost"
                onClick={() => { setDeleteStep(0); setDeleteText(""); }}>
                {t.cancel}
              </button>
            </div>
            {deleteState === "failed" && (
              <p className="feedback bad" role="status">{t.deleteFailed}</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
