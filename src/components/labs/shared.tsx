"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Lang } from "../../data/types";

export interface LabProps {
  lang: Lang;
  /** Called once when the learner reaches the lab objective (awards XP). */
  onComplete?: () => void;
}

export function useInterval(cb: () => void, ms: number, active: boolean) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [ms, active]);
}

export function Slider({ label, value, display, min, max, step, onChange }: {
  label: string; value: number; display: string;
  min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  return (
    <label className="control">
      <span className="control-label">{label} <strong>{display}</strong></span>
      <input type="range" min={min} max={max} step={step} value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Seg<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="control">
      <span className="control-label">{label}</span>
      <div className="seg" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.value)} type="button"
            className={o.value === value ? "seg-btn active" : "seg-btn"}
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <label className="control toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function Stats({ items }: { items: [string, string][] }) {
  return (
    <div className="stat-row">
      {items.map(([k, v]) => (
        <span key={k} className="stat"><small>{k}</small><strong>{v}</strong></span>
      ))}
    </div>
  );
}

export function LabIntro({ goal, children }: { goal: string; children: ReactNode }) {
  return (
    <>
      <p className="challenge-intro">{children}</p>
      <p className="challenge-goal">🎯 {goal}</p>
    </>
  );
}

export const pct = (v: number) => `${Math.round(v * 100)}%`;
export const fmt = (v: number, d = 2) =>
  Math.abs(v) >= 1000 || (Math.abs(v) < 0.001 && v !== 0) ? v.toExponential(1) : v.toFixed(d);
