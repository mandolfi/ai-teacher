"use client";

import { useEffect, useId, useMemo, useState } from "react";
import type { Lang } from "../data/types";
import {
  computeSim,
  getMiniSim,
  regimeIndex,
  type MiniSim as MiniSimDef,
  type MiniSimParam,
} from "../data/mini-sims";

/**
 * Mini-simulazione manipolabile dentro la lezione: slider + input numerico
 * esatto + stepper, risultato e curva aggiornati subito.
 * Usa solo classi esistenti (lab-controls, control, stat, bar-row, lab-note)
 * e stili inline: nessuna classe CSS nuova da aggiungere a globals.css.
 */

const UI: Record<Lang, { tryIt: string; notice: string; reset: string; curve: string; less: string; more: string }> = {
  en: { tryIt: "Try it yourself", notice: "What to notice", reset: "Reset", curve: "How the result changes as you move the parameter", less: "Decrease", more: "Increase" },
  it: { tryIt: "Prova tu", notice: "Cosa notare", reset: "Ripristina", curve: "Come cambia il risultato muovendo il parametro", less: "Diminuisci", more: "Aumenta" },
  de: { tryIt: "Probier es selbst", notice: "Worauf du achten solltest", reset: "Zurücksetzen", curve: "Wie sich das Ergebnis verändert, wenn du den Parameter verschiebst", less: "Verringern", more: "Erhöhen" },
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Decimali impliciti nello step (0.01 -> 2, 50 -> 0). */
function stepDecimals(step: number): number {
  const s = String(step);
  return s.includes(".") ? s.split(".")[1].length : 0;
}

function formatValue(v: number, decimals: number, lang: Lang): string {
  return v.toLocaleString(lang === "en" ? "en-GB" : lang, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function ParamControl({
  param, value, lang, onChange,
}: {
  param: MiniSimParam;
  value: number;
  lang: Lang;
  onChange: (v: number) => void;
}) {
  const ui = UI[lang];
  const decimals = stepDecimals(param.step);
  const label = param.label[lang];
  const [text, setText] = useState(() => String(value));
  const [focused, setFocused] = useState(false);
  const sliderId = useId();
  const numberId = useId();

  // Sincronizza il campo numerico quando il valore cambia da slider/stepper.
  useEffect(() => {
    if (!focused) setText(String(Number(value.toFixed(decimals))));
  }, [value, decimals, focused]);

  const snap = (v: number) => {
    const snapped = param.min + Math.round((v - param.min) / param.step) * param.step;
    return Number(clamp(snapped, param.min, param.max).toFixed(10));
  };

  const stepperBtn: React.CSSProperties = {
    minWidth: 44, minHeight: 44, borderRadius: 12, border: "2px solid #dfe2f5",
    background: "#fff", fontWeight: 800, fontSize: "1.1rem", cursor: "pointer",
    touchAction: "manipulation",
  };

  return (
    <div className="control">
      <span className="control-label" id={sliderId}>
        {label}{" "}
        <strong>
          {formatValue(value, decimals, lang)}
          {param.unit ?? ""}
        </strong>
      </span>
      <input
        type="range"
        min={param.min}
        max={param.max}
        step={param.step}
        value={value}
        aria-labelledby={sliderId}
        onChange={(e) => onChange(snap(Number(e.target.value)))}
      />
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button
          type="button"
          style={stepperBtn}
          aria-label={`${ui.less}: ${label}`}
          disabled={value <= param.min}
          onClick={() => onChange(snap(value - param.step))}
        >
          −
        </button>
        <input
          id={numberId}
          type="number"
          inputMode="decimal"
          min={param.min}
          max={param.max}
          step={param.step}
          value={text}
          aria-label={label}
          style={{
            width: 110, minHeight: 44, borderRadius: 12, border: "2px solid #dfe2f5",
            padding: "6px 10px", font: "inherit", fontWeight: 700, textAlign: "center",
          }}
          onFocus={() => setFocused(true)}
          onChange={(e) => {
            setText(e.target.value);
            const v = Number(e.target.value.replace(",", "."));
            if (e.target.value.trim() !== "" && Number.isFinite(v) && v >= param.min && v <= param.max) {
              onChange(v);
            }
          }}
          onBlur={() => {
            setFocused(false);
            const v = Number(text.replace(",", "."));
            onChange(Number.isFinite(v) ? snap(v) : param.initial);
          }}
        />
        <button
          type="button"
          style={stepperBtn}
          aria-label={`${ui.more}: ${label}`}
          disabled={value >= param.max}
          onClick={() => onChange(snap(value + param.step))}
        >
          +
        </button>
        {param.unit ? <span aria-hidden="true" style={{ fontWeight: 700 }}>{param.unit.trim()}</span> : null}
      </div>
    </div>
  );
}

/** Curva SVG del risultato principale (e del secondario, se stessa scala). */
function Curve({ sim, values, lang }: { sim: MiniSimDef; values: number[]; lang: Lang }) {
  const W = 320;
  const H = 110;
  const PAD = 10;
  const { points, points2, marker } = useMemo(() => {
    const N = 28;
    const samples = Array.from({ length: N + 1 }, (_, i) => {
      const x = sim.param.min + ((sim.param.max - sim.param.min) * i) / N;
      return { x, r: computeSim(sim.engine, [x, values[1]], sim.coeffs) };
    });
    const all = samples.flatMap((s) =>
      sim.secondarySameScale && s.r.secondary !== undefined
        ? [s.r.primary, s.r.secondary]
        : [s.r.primary],
    );
    let lo = Math.min(...all);
    let hi = Math.max(...all);
    if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
    const px = (x: number) =>
      PAD + ((x - sim.param.min) / (sim.param.max - sim.param.min)) * (W - 2 * PAD);
    const py = (v: number) => H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD);
    const line = (get: (s: (typeof samples)[number]) => number) =>
      samples.map((s) => `${px(s.x).toFixed(1)},${py(get(s)).toFixed(1)}`).join(" ");
    const current = computeSim(sim.engine, values, sim.coeffs);
    return {
      points: line((s) => s.r.primary),
      points2:
        sim.secondarySameScale && samples[0].r.secondary !== undefined
          ? line((s) => s.r.secondary ?? s.r.primary)
          : null,
      marker: { cx: px(values[0]), cy: py(current.primary) },
    };
  }, [sim, values]);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={UI[lang].curve}
      style={{
        width: "100%", height: "auto", display: "block", background: "#fff",
        border: "2px solid #dfe2f5", borderRadius: 12,
      }}
    >
      {points2 ? (
        <polyline points={points2} fill="none" stroke="#e67e22" strokeWidth={2.5} strokeDasharray="5 4" />
      ) : null}
      <polyline points={points} fill="none" stroke="var(--accent, #6c5ce7)" strokeWidth={3} />
      <circle cx={marker.cx} cy={marker.cy} r={6} fill="#fff" stroke="var(--accent, #6c5ce7)" strokeWidth={3} />
    </svg>
  );
}

function ResultBar({
  label, display, fraction, dashed,
}: {
  label: string;
  display: string;
  fraction: number;
  dashed?: boolean;
}) {
  return (
    <div className="bar-row">
      <span style={{ fontWeight: 700 }}>{dashed ? "┄ " : ""}{label}</span>
      <div className="bar-track" aria-hidden="true">
        <div
          className="bar-fill"
          style={{
            width: `${clamp(fraction, 0, 1) * 100}%`,
            ...(dashed ? { background: "linear-gradient(90deg,#e67e22,#f39c12)" } : null),
          }}
        />
      </div>
      <strong>{display}</strong>
    </div>
  );
}

export default function MiniSim({ chapterKey, lang }: { chapterKey: string; lang: Lang }) {
  const sim = getMiniSim(chapterKey);
  const [values, setValues] = useState<number[]>(() =>
    sim ? [sim.param.initial, sim.secondParam?.initial ?? 0] : [0, 0],
  );
  // Se il capitolo cambia (navigazione tra lezioni), riparti dai valori iniziali.
  const [seenKey, setSeenKey] = useState(chapterKey);
  if (sim && seenKey !== chapterKey) {
    setSeenKey(chapterKey);
    setValues([sim.param.initial, sim.secondParam?.initial ?? 0]);
  }
  if (!sim) return null;

  const ui = UI[lang];
  const result = computeSim(sim.engine, values, sim.coeffs);
  const regime = sim.regimes[regimeIndex(sim, values[0])];
  const primaryDisplay =
    formatValue(result.primary, sim.resultDecimals ?? 1, lang) + (sim.resultUnit ?? "");
  const secondaryDisplay =
    result.secondary !== undefined && sim.secondaryLabel
      ? formatValue(result.secondary, sim.secondaryDecimals ?? 1, lang) + (sim.secondaryUnit ?? "")
      : null;

  const setValue = (index: number) => (v: number) =>
    setValues((prev) => prev.map((p, i) => (i === index ? v : p)));

  return (
    <section className="lab-controls" aria-label={`${ui.tryIt}: ${sim.title[lang]}`}>
      <div>
        <h4 style={{ margin: "0 0 6px", fontSize: "1.08rem" }}>
          {sim.icon} {ui.tryIt}: {sim.title[lang]}
        </h4>
        <p style={{ margin: 0, lineHeight: 1.6 }}>{sim.intro[lang]}</p>
      </div>

      <ParamControl param={sim.param} value={values[0]} lang={lang} onChange={setValue(0)} />
      {sim.secondParam ? (
        <ParamControl param={sim.secondParam} value={values[1]} lang={lang} onChange={setValue(1)} />
      ) : null}

      <div aria-live="polite">
        <div className="stat-row" style={{ margin: "2px 0 10px" }}>
          <span className="stat">
            <small>{sim.resultLabel[lang]}</small>
            <strong>{primaryDisplay}</strong>
          </span>
          {secondaryDisplay && sim.secondaryLabel ? (
            <span className="stat">
              <small>{sim.secondaryLabel[lang]}</small>
              <strong>{secondaryDisplay}</strong>
            </span>
          ) : null}
        </div>

        <Curve sim={sim} values={values} lang={lang} />

        {sim.resultMax ? (
          <ResultBar
            label={sim.resultLabel[lang]}
            display={primaryDisplay}
            fraction={result.primary / sim.resultMax}
          />
        ) : null}
        {secondaryDisplay && sim.secondaryLabel && sim.secondaryMax && result.secondary !== undefined ? (
          <ResultBar
            label={sim.secondaryLabel[lang]}
            display={secondaryDisplay}
            fraction={result.secondary / sim.secondaryMax}
            dashed={sim.secondarySameScale}
          />
        ) : null}

        <p className="lab-note" style={{ marginTop: 12 }}>
          <strong>{ui.notice}:</strong> {regime.note[lang].replace(/^(Notice|Nota|Beachte):\s*/, "")}
        </p>
      </div>

      <div>
        <button
          type="button"
          className="btn small"
          style={{ minHeight: 44, touchAction: "manipulation" }}
          onClick={() => setValues([sim.param.initial, sim.secondParam?.initial ?? 0])}
        >
          ↺ {ui.reset}
        </button>
      </div>
    </section>
  );
}
