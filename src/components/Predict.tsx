"use client";

import { useRef, useState } from "react";
import type { Lang } from "../data/types";

/**
 * Checkpoint "Predici prima di vedere": l'utente sceglie una previsione
 * PRIMA della spiegazione; dopo la scelta arriva la rivelazione.
 * Niente XP qui: il parent li gestisce via onAnswered, chiamato una sola
 * volta con correctFirstTry. Se alreadyDone, mostra lo stato completato
 * con la risposta corretta senza ri-chiedere (e senza chiamare onAnswered).
 * Solo classi esistenti (quiz, option-grid, option-card, feedback) + inline.
 */

export interface PredictProps {
  lang: Lang;
  question: string;
  options: string[];
  correct: number;
  explain: string;
  alreadyDone: boolean;
  onAnswered: (correctFirstTry: boolean) => void;
}

const UI: Record<
  Lang,
  {
    heading: string;
    instruction: string;
    correctTitle: string;
    wrongTitle: string;
    yourPrediction: string;
    correctAnswer: string;
    done: string;
  }
> = {
  en: {
    heading: "🔮 Predict before you peek",
    instruction: "Make your prediction first — the explanation appears only after you choose.",
    correctTitle: "🎯 Exactly right!",
    wrongTitle: "Good prediction to test — here's what actually happens:",
    yourPrediction: "Your prediction",
    correctAnswer: "Correct answer",
    done: "✅ Already done",
  },
  it: {
    heading: "🔮 Predici prima di vedere",
    instruction: "Fai prima la tua previsione — la spiegazione appare solo dopo la scelta.",
    correctTitle: "🎯 Esatto!",
    wrongTitle: "Buona previsione da mettere alla prova — ecco cosa succede davvero:",
    yourPrediction: "La tua previsione",
    correctAnswer: "Risposta corretta",
    done: "✅ Già fatto",
  },
  de: {
    heading: "🔮 Sage voraus, bevor du schaust",
    instruction: "Triff zuerst deine Vorhersage — die Erklärung erscheint erst nach deiner Wahl.",
    correctTitle: "🎯 Genau richtig!",
    wrongTitle: "Gute Vorhersage zum Testen — so läuft es wirklich:",
    yourPrediction: "Deine Vorhersage",
    correctAnswer: "Richtige Antwort",
    done: "✅ Bereits erledigt",
  },
};

export default function Predict({
  lang, question, options, correct, explain, alreadyDone, onAnswered,
}: PredictProps) {
  const ui = UI[lang];
  const [chosen, setChosen] = useState<number | null>(null);
  const answeredRef = useRef(false);

  const choose = (index: number) => {
    if (chosen !== null || alreadyDone) return;
    setChosen(index);
    if (!answeredRef.current) {
      answeredRef.current = true;
      onAnswered(index === correct);
    }
  };

  // Completato in una sessione precedente: niente nuova domanda.
  if (alreadyDone && chosen === null) {
    return (
      <section className="quiz" aria-label={ui.heading}>
        <p className="quiz-q" style={{ marginBottom: 8 }}>{ui.heading}</p>
        <p style={{ margin: "0 0 10px", lineHeight: 1.6 }}>{question}</p>
        <p className="feedback ok" role="status">
          {ui.done} · {ui.correctAnswer}: <strong>{options[correct]}</strong>
        </p>
        {explain ? <p style={{ margin: "10px 0 0", lineHeight: 1.6 }}>{explain}</p> : null}
      </section>
    );
  }

  const revealed = chosen !== null;
  const wasCorrect = chosen === correct;

  return (
    <section className="quiz" aria-label={ui.heading}>
      <p className="quiz-q" style={{ marginBottom: 8 }}>{ui.heading}</p>
      <p style={{ margin: "0 0 6px", lineHeight: 1.6, fontWeight: 600 }}>{question}</p>
      {!revealed ? (
        <p style={{ margin: "0 0 4px", lineHeight: 1.55, opacity: 0.85 }}>{ui.instruction}</p>
      ) : null}

      <div className="option-grid" role="group" aria-label={question}>
        {options.map((option, index) => {
          const isChosen = chosen === index;
          const isCorrect = index === correct;
          const cls = revealed
            ? isCorrect
              ? "option-card correct"
              : isChosen
                ? "option-card wrong"
                : "option-card"
            : "option-card";
          return (
            <button
              key={index}
              type="button"
              className={cls}
              disabled={revealed}
              aria-pressed={isChosen}
              style={{ minHeight: 52, touchAction: "manipulation", font: "inherit", cursor: revealed ? "default" : "pointer" }}
              onClick={() => choose(index)}
            >
              <span style={{ color: "inherit" }}>
                {revealed && isCorrect ? "✅ " : revealed && isChosen ? "❌ " : ""}
                {option}
              </span>
            </button>
          );
        })}
      </div>

      {revealed ? (
        <div aria-live="polite">
          <p className={wasCorrect ? "feedback ok" : "feedback bad"} role="status">
            {wasCorrect ? ui.correctTitle : ui.wrongTitle}
            {!wasCorrect && chosen !== null ? (
              <>
                {" "}{ui.yourPrediction}: «{options[chosen]}» · {ui.correctAnswer}: «{options[correct]}».
              </>
            ) : null}
          </p>
          {explain ? <p style={{ margin: "10px 0 0", lineHeight: 1.65 }}>{explain}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
