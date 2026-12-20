import type { Lang } from "../../data/types";

/** Trilingual text used by every scene caption / label. */
export type LText = Record<Lang, string>;
export const L = (en: string, it: string, de: string): LText => ({ en, it, de });

export type Tone = "normal" | "active" | "done" | "bad" | "good" | "warn" | "muted";

export interface FlowItem { icon?: string; label: LText; sub?: LText; tone?: Tone }
export interface BarItem { label: LText; /** 0..1 */ value: number; display: string; tone?: Tone }
export interface ScatterPoint { x: number; y: number; group: number; label?: string; big?: boolean }

/**
 * Visual families for step-by-step explanatory scenes.
 * Coordinates for curve/scatter are normalised to 0..1 (y up).
 * Every family is rendered by SceneViz.tsx; scene data files only
 * declare content, never markup.
 */
export type Viz =
  | { kind: "flow"; items: FlowItem[]; loop?: boolean }
  | { kind: "cycle"; items: FlowItem[]; active?: number }
  | { kind: "bars"; bars: BarItem[] }
  | { kind: "curve"; series: { label: LText; points: [number, number][]; tone?: Tone; dashed?: boolean }[];
      xLabel?: LText; yLabel?: LText; marker?: [number, number] }
  | { kind: "scatter"; points: ScatterPoint[]; centers?: { x: number; y: number; group: number }[];
      line?: [number, number, number, number]; xLabel?: LText; yLabel?: LText }
  | { kind: "matrix"; rowLabels?: LText[]; colLabels?: LText[];
      cells: (string | number)[][]; highlight?: [number, number][]; heat?: boolean }
  | { kind: "sequence"; items: FlowItem[]; memory?: { label: LText; value: number } }
  | { kind: "compare"; left: { title: LText; lines: LText[]; tone?: Tone };
      right: { title: LText; lines: LText[]; tone?: Tone } }
  | { kind: "tree"; levels: FlowItem[][] }
  | { kind: "table"; headers: LText[]; rows: (string | LText)[][]; highlightRow?: number }
  | { kind: "grid"; rows: string[]; legend?: { swatch: string; label: LText }[] }
  | { kind: "formula"; lines: string[] }
  | { kind: "timeline"; events: FlowItem[] }
  | { kind: "network"; layers: number[]; layerLabels?: LText[]; activeLayer?: number }
  | { kind: "stack"; layers: FlowItem[] }
  | { kind: "gauge"; label: LText; value: number; display: string; threshold?: number; tone?: Tone };

export interface SceneStep {
  caption: LText;
  viz: Viz;
  stats?: [LText, string][];
  note?: LText;
}

export interface Scene { steps: SceneStep[] }

/** A chapter scene file exports this: conceptId -> scene. */
export type SceneMap = Record<string, Scene>;
