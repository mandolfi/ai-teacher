"use client";

import { useEffect, useState } from "react";
import type { Lang } from "../data/types";

const TEXT = {
  en: {
    skip: "Skip tour", back: "← Back", next: "Next →", start: "Start learning 🚀",
    step: (i: number, n: number) => `Step ${i} of ${n}`,
    slides: [
      { icon: "🗺️", title: "Your path, chapter by chapter",
        body: "Lessons unlock in order. Finish a lesson's mini-quiz to move on — or switch on “Explore everything” to jump anywhere for revision." },
      { icon: "🧪", title: "Labs are the chapter challenges",
        body: "Every chapter ends with a hands-on lab: train a real neural network, guide an agent, fix a dataset. Stuck? Progressive hints are always there, and they never cost XP." },
      { icon: "🃏", title: "Review and the daily challenge",
        body: "Flashcards bring back what you learned at growing intervals, and a small daily challenge keeps the streak alive. Quiz questions rotate, so revisiting really tests you." },
      { icon: "👤", title: "Profile, bookmarks and certificates",
        body: "Your XP, badges, bookmarks and printable chapter sheets live in your profile. Progress is saved on your account and syncs across devices." },
    ],
  },
  it: {
    skip: "Salta il tour", back: "← Indietro", next: "Avanti →", start: "Inizia a imparare 🚀",
    step: (i: number, n: number) => `Passo ${i} di ${n}`,
    slides: [
      { icon: "🗺️", title: "Il tuo percorso, capitolo per capitolo",
        body: "Le lezioni si sbloccano in ordine. Completa il mini-quiz di una lezione per avanzare — oppure attiva «Esplora tutto» per saltare ovunque in ripasso." },
      { icon: "🧪", title: "I laboratori sono le challenge di fine capitolo",
        body: "Ogni capitolo finisce con un laboratorio pratico: alleni una rete neurale vera, guidi un agente, sistemi un dataset. Bloccato? Ci sono suggerimenti progressivi, e non costano mai XP." },
      { icon: "🃏", title: "Ripasso e sfida del giorno",
        body: "Le flashcard riportano ciò che hai imparato a intervalli crescenti, e una piccola sfida quotidiana mantiene viva la serie. Le domande dei quiz ruotano: rivedere una lezione ti mette davvero alla prova." },
      { icon: "👤", title: "Profilo, segnalibri e certificati",
        body: "XP, badge, segnalibri e schede stampabili dei capitoli vivono nel tuo profilo. I progressi sono salvati sull'account e sincronizzati tra dispositivi." },
    ],
  },
  de: {
    skip: "Tour überspringen", back: "← Zurück", next: "Weiter →", start: "Los geht's 🚀",
    step: (i: number, n: number) => `Schritt ${i} von ${n}`,
    slides: [
      { icon: "🗺️", title: "Dein Weg, Kapitel für Kapitel",
        body: "Lektionen schalten sich der Reihe nach frei. Schließe das Mini-Quiz einer Lektion ab, um weiterzugehen — oder aktiviere „Alles erkunden“, um zum Wiederholen überallhin zu springen." },
      { icon: "🧪", title: "Labore sind die Kapitel-Herausforderungen",
        body: "Jedes Kapitel endet mit einem praktischen Labor: ein echtes neuronales Netz trainieren, einen Agenten steuern, einen Datensatz reparieren. Festgefahren? Es gibt schrittweise Hinweise, und sie kosten nie XP." },
      { icon: "🃏", title: "Wiederholung und Tagesaufgabe",
        body: "Karteikarten bringen Gelerntes in wachsenden Abständen zurück, und eine kleine Tagesaufgabe hält die Serie am Leben. Quizfragen rotieren, damit Wiederholen dich wirklich testet." },
      { icon: "👤", title: "Profil, Lesezeichen und Zertifikate",
        body: "XP, Abzeichen, Lesezeichen und druckbare Kapitelblätter leben in deinem Profil. Fortschritt wird in deinem Konto gespeichert und geräteübergreifend synchronisiert." },
    ],
  },
} as const;

/** Four-screen welcome tour; skippable, shown once, replayable. */
export default function Tour({ lang, onClose }: {
  lang: Lang;
  onClose: () => void;
}) {
  const t = TEXT[lang];
  const [i, setI] = useState(0);
  const slide = t.slides[i];
  const last = i === t.slides.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((v) => Math.min(v + 1, t.slides.length - 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(v - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, t.slides.length]);

  return (
    <div className="tour-overlay" role="dialog" aria-modal="true" aria-label={slide.title}>
      <div className="tour-card">
        <p className="tour-icon" aria-hidden="true">{slide.icon}</p>
        <h2>{slide.title}</h2>
        <p className="tour-body">{slide.body}</p>
        <div className="step-dots" aria-label={t.step(i + 1, t.slides.length)}>
          {t.slides.map((_, d) => (
            <button key={d} type="button" aria-label={t.step(d + 1, t.slides.length)}
              className={d === i ? "active" : ""} onClick={() => setI(d)}>{d + 1}</button>
          ))}
        </div>
        <div className="button-row tour-actions">
          <button type="button" className="btn ghost" onClick={onClose}>{t.skip}</button>
          <span className="tour-spacer" />
          {i > 0 && (
            <button type="button" className="btn" onClick={() => setI(i - 1)}>{t.back}</button>
          )}
          {last
            ? <button type="button" className="btn primary" onClick={onClose}>{t.start}</button>
            : <button type="button" className="btn primary" onClick={() => setI(i + 1)}>{t.next}</button>}
        </div>
      </div>
    </div>
  );
}
