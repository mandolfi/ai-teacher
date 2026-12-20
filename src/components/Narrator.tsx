"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "../data/types";

/**
 * Lesson narration with the browser's built-in speech synthesis:
 * no external service, no cost, nothing leaves the device.
 * Reads the lesson section by section, highlighting the current one
 * (sections opt in with data-narrate="<index>").
 */

const TEXT = {
  en: {
    listen: "Listen to the lesson", pause: "Pause", resume: "Resume",
    stop: "Stop", unsupported: "Audio narration is not supported by this browser.",
    noVoice: "No voice for this language is installed on this device; using the default voice.",
  },
  it: {
    listen: "Ascolta la lezione", pause: "Pausa", resume: "Riprendi",
    stop: "Ferma", unsupported: "La narrazione audio non è supportata da questo browser.",
    noVoice: "Nessuna voce per questa lingua è installata sul dispositivo; uso la voce predefinita.",
  },
  de: {
    listen: "Lektion anhören", pause: "Pause", resume: "Weiter",
    stop: "Stopp", unsupported: "Audio-Wiedergabe wird von diesem Browser nicht unterstützt.",
    noVoice: "Keine Stimme für diese Sprache auf dem Gerät installiert; Standardstimme wird verwendet.",
  },
} as const;

const VOICE_LANG: Record<Lang, string> = { en: "en-US", it: "it-IT", de: "de-DE" };

export interface NarrationSection {
  heading: string;
  text: string;
}

type State = "idle" | "playing" | "paused" | "unsupported";

export default function Narrator({ lang, sections }: {
  lang: Lang;
  sections: NarrationSection[];
}) {
  const t = TEXT[lang];
  const [state, setState] = useState<State>("idle");
  const [current, setCurrent] = useState(-1);
  const [voiceWarning, setVoiceWarning] = useState(false);
  const runRef = useRef(0);

  // Stop narration when leaving the lesson or switching language.
  useEffect(() => {
    return () => {
      runRef.current++;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      highlight(-1);
    };
  }, [lang]);

  const highlight = (index: number) => {
    document.querySelectorAll("[data-narrate]").forEach((el) => {
      el.classList.toggle(
        "narrating",
        index >= 0 && el.getAttribute("data-narrate") === String(index),
      );
    });
  };

  const stop = () => {
    runRef.current++;
    window.speechSynthesis.cancel();
    setState("idle");
    setCurrent(-1);
    highlight(-1);
  };

  const play = () => {
    if (!("speechSynthesis" in window)) {
      setState("unsupported");
      return;
    }
    const synth = window.speechSynthesis;
    if (state === "paused") {
      synth.resume();
      setState("playing");
      return;
    }
    synth.cancel();
    const run = ++runRef.current;
    const voices = synth.getVoices();
    const voice =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang)) ?? null;
    setVoiceWarning(voices.length > 0 && voice === null);
    setState("playing");

    const speakFrom = (index: number) => {
      if (runRef.current !== run) return;
      if (index >= sections.length) {
        setState("idle");
        setCurrent(-1);
        highlight(-1);
        return;
      }
      setCurrent(index);
      highlight(index);
      const section = sections[index];
      const utter = new SpeechSynthesisUtterance(
        `${section.heading}. ${section.text}`,
      );
      utter.lang = VOICE_LANG[lang];
      if (voice) utter.voice = voice;
      utter.rate = 0.98;
      utter.onend = () => speakFrom(index + 1);
      utter.onerror = () => {
        if (runRef.current === run) {
          setState("idle");
          setCurrent(-1);
          highlight(-1);
        }
      };
      synth.speak(utter);
    };
    speakFrom(0);
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setState("paused");
  };

  if (state === "unsupported") {
    return <p className="hint" role="status">🔇 {t.unsupported}</p>;
  }

  return (
    <div className="narrator" role="group" aria-label={t.listen}>
      {state === "idle" && (
        <button type="button" className="btn small" onClick={play}>
          🔊 {t.listen}
        </button>
      )}
      {state === "playing" && (
        <>
          <button type="button" className="btn small" onClick={pause}>
            ⏸️ {t.pause}
          </button>
          <button type="button" className="btn small ghost" onClick={stop}>
            ⏹️ {t.stop}
          </button>
          <span className="hint" aria-live="polite">
            {current >= 0 ? sections[current]?.heading : ""}
          </span>
        </>
      )}
      {state === "paused" && (
        <>
          <button type="button" className="btn small" onClick={play}>
            ▶️ {t.resume}
          </button>
          <button type="button" className="btn small ghost" onClick={stop}>
            ⏹️ {t.stop}
          </button>
        </>
      )}
      {voiceWarning && state !== "idle" && (
        <span className="hint">{t.noVoice}</span>
      )}
    </div>
  );
}
