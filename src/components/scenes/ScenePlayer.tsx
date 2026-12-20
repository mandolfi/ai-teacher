"use client";

/**
 * Step player for the data-driven scenes (all concepts except the 8
 * flagship bespoke scenes in Explainer.tsx). Chapter scene data is
 * loaded on demand so it stays out of the initial bundle.
 */
import { useEffect, useState, type KeyboardEvent } from "react";
import type { Lang } from "../../data/types";
import SceneViz from "./SceneViz";
import { L, type Scene, type SceneMap } from "./types";

const LOADERS: Record<number, () => Promise<{ SCENES: SceneMap }>> = {
  0: () => import("./ch01"),
  1: () => import("./ch02"),
  2: () => import("./ch03"),
  3: () => import("./ch04"),
  4: () => import("./ch05"),
  5: () => import("./ch06"),
  6: () => import("./ch07"),
  7: () => import("./ch08"),
  8: () => import("./ch09"),
  9: () => import("./ch10"),
};

const UI = {
  play: L("Play", "Avvia", "Abspielen"),
  pause: L("Pause", "Pausa", "Pause"),
  prev: L("Back", "Indietro", "Zurück"),
  next: L("Next", "Avanti", "Weiter"),
  restart: L("Restart", "Ricomincia", "Neustart"),
  step: L("Step", "Passo", "Schritt"),
  loading: L("Loading animation…", "Carico l'animazione…", "Animation wird geladen…"),
};

export default function ScenePlayer({ conceptId, chapter, lang }: {
  conceptId: string; chapter: number; lang: Lang;
}) {
  const [scene, setScene] = useState<Scene | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let alive = true;
    setScene(null); setStep(0); setPlaying(false);
    LOADERS[chapter]().then((mod) => {
      if (alive) setScene(mod.SCENES[conceptId] ?? null);
    }).catch(() => { if (alive) setScene(null); });
    return () => { alive = false; };
  }, [conceptId, chapter]);

  const last = scene ? scene.steps.length - 1 : 0;
  useEffect(() => {
    if (!playing || !scene) return;
    const id = setInterval(() => {
      if (step >= last) setPlaying(false);
      else setStep(step + 1);
    }, 2600);
    return () => clearInterval(id);
  }, [playing, step, last, scene]);

  if (!scene) return <p className="hint" style={{ padding: 24 }}>{UI.loading[lang]}</p>;
  const current = scene.steps[Math.min(step, last)];
  const go = (s: number) => { setPlaying(false); setStep(Math.max(0, Math.min(last, s))); };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(step + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(step - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === " " && e.target === e.currentTarget) {
      e.preventDefault();
      if (!playing && step >= last) setStep(0);
      setPlaying(!playing);
    }
  };

  return (
    <div className="step-player" tabIndex={0} role="region"
      aria-label={`${UI.step[lang]} ${step + 1}/${scene.steps.length}`}
      onKeyDown={onKeyDown}>
      <SceneViz viz={current.viz} lang={lang} />
      {current.stats && (
        <div className="stat-row" style={{ justifyContent: "center" }}>
          {current.stats.map(([k, v], i) => (
            <span key={i} className="stat"><small>{k[lang]}</small><strong>{v}</strong></span>
          ))}
        </div>
      )}
      {current.note && <p className="lab-note" style={{ textAlign: "left" }}>{current.note[lang]}</p>}
      <p className="step-caption" aria-live="polite">
        <strong>{UI.step[lang]} {step + 1}/{scene.steps.length}.</strong>{" "}
        {current.caption[lang]}
      </p>
      <div className="step-controls">
        <button type="button" className="btn small ghost" onClick={() => go(0)}
          aria-label={UI.restart[lang]}>⏮ {UI.restart[lang]}</button>
        <button type="button" className="btn small" disabled={step === 0}
          onClick={() => go(step - 1)}>◀ {UI.prev[lang]}</button>
        <button type="button" className="btn small primary" aria-pressed={playing}
          onClick={() => { if (!playing && step >= last) setStep(0); setPlaying(!playing); }}>
          {playing ? `⏸ ${UI.pause[lang]}` : `▶ ${UI.play[lang]}`}
        </button>
        <button type="button" className="btn small" disabled={step === last}
          onClick={() => go(step + 1)}>{UI.next[lang]} ▶</button>
      </div>
      <div className="step-dots">
        {scene.steps.map((_, i) => (
          <button key={i} type="button" className={i === step ? "active" : ""}
            aria-label={`${UI.step[lang]} ${i + 1}`} aria-current={i === step}
            onClick={() => go(i)}>{i + 1}</button>
        ))}
      </div>
    </div>
  );
}
