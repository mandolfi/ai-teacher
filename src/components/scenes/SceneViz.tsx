"use client";

/**
 * Renderer for the data-driven scene families declared in types.ts.
 * Pure presentation: all numbers/labels come from the scene data files.
 */
import type { Lang } from "../../data/types";
import type { FlowItem, Tone, Viz } from "./types";
import { L } from "./types";

const TONE: Record<Tone, { bg: string; border: string; fg: string }> = {
  normal: { bg: "#ffffff", border: "#dfe2f5", fg: "#1c1e33" },
  active: { bg: "#efeaff", border: "#6c5ce7", fg: "#1c1e33" },
  done: { bg: "#e2fbe9", border: "#00b894", fg: "#1c1e33" },
  good: { bg: "#e2fbe9", border: "#00b894", fg: "#1c1e33" },
  bad: { bg: "#ffe9e9", border: "#e74c3c", fg: "#1c1e33" },
  warn: { bg: "#fff7e6", border: "#e0a800", fg: "#1c1e33" },
  muted: { bg: "#eef0fb", border: "#dfe2f5", fg: "#5b5f7a" },
};
const GROUP_COLORS = ["#6c5ce7", "#e84393", "#00b894", "#e0a800", "#0984e3", "#e74c3c"];
const toneColor = (t?: Tone) =>
  t === "bad" ? "#e74c3c" : t === "good" || t === "done" ? "#00b894"
  : t === "warn" ? "#e0a800" : t === "muted" ? "#aab0dd" : "#6c5ce7";

function FlowCard({ item, lang }: { item: FlowItem; lang: Lang }) {
  const c = TONE[item.tone ?? "normal"];
  return (
    <div style={{
      background: c.bg, border: `3px solid ${c.border}`, color: c.fg,
      borderRadius: 14, padding: "10px 12px", minWidth: 104, maxWidth: 190,
      flex: "1 1 104px", textAlign: "center", lineHeight: 1.35,
      opacity: item.tone === "muted" ? 0.65 : 1,
    }}>
      {item.icon && <div style={{ fontSize: "1.5rem" }} aria-hidden>{item.icon}</div>}
      <div style={{ fontWeight: 800 }}>{item.label[lang]}</div>
      {item.sub && <div style={{ color: "#5b5f7a", fontSize: "0.86rem", fontWeight: 600 }}>{item.sub[lang]}</div>}
    </div>
  );
}

function Flow({ items, lang, loop }: { items: FlowItem[]; lang: Lang; loop?: boolean }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "stretch", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
        {items.map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, flex: "1 1 104px", maxWidth: 210 }}>
            <FlowCard item={item} lang={lang} />
            {i < items.length - 1 && <span aria-hidden style={{ fontWeight: 900, color: "#6c5ce7", fontSize: "1.2rem" }}>→</span>}
          </div>
        ))}
      </div>
      {loop && <p style={{ color: "#6c5ce7", fontWeight: 800, margin: "8px 0 0" }}>↺ {L("…and repeat", "…e si ripete", "…und wiederholen")[lang]}</p>}
    </div>
  );
}

function Cycle({ items, lang, active }: { items: FlowItem[]; lang: Lang; active?: number }) {
  const n = items.length;
  const cx = 320, cy = 165, r = 118;
  return (
    <svg viewBox="0 0 640 330" className="explainer-svg" role="img" style={{ maxWidth: 560 }}>
      <defs>
        <marker id="sc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#6c5ce7" />
        </marker>
      </defs>
      {items.map((_, i) => {
        const a1 = (i / n) * Math.PI * 2 - Math.PI / 2 + 0.32;
        const a2 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - 0.32;
        return (
          <path key={i}
            d={`M ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}`}
            fill="none" stroke="#6c5ce7" strokeWidth="3" markerEnd="url(#sc-arrow)" opacity="0.75" />
        );
      })}
      {items.map((item, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        const c = TONE[item.tone ?? (i === active ? "active" : "normal")];
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={i === active ? 44 : 38} fill={c.bg} stroke={c.border} strokeWidth={i === active ? 5 : 3} />
            {item.icon && <text x={x} y={y - 4} textAnchor="middle" fontSize="22">{item.icon}</text>}
            <text x={x} y={y + (item.icon ? 20 : 5)} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={c.fg}>
              {item.label[lang]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Bars({ viz, lang }: { viz: Extract<Viz, { kind: "bars" }>; lang: Lang }) {
  return (
    <div style={{ maxWidth: 580, margin: "8px auto", textAlign: "left" }}>
      {viz.bars.map((b, i) => (
        <div key={i} className="bar-row">
          <span style={{ fontWeight: b.tone === "active" ? 800 : 600 }}>{b.label[lang]}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{
              width: `${Math.max(0, Math.min(1, b.value)) * 100}%`,
              background: toneColor(b.tone),
            }} />
          </div>
          <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{b.display}</span>
        </div>
      ))}
    </div>
  );
}

const PLOT = { x0: 64, x1: 600, y0: 292, y1: 26 };
const px = (v: number) => PLOT.x0 + v * (PLOT.x1 - PLOT.x0);
const py = (v: number) => PLOT.y0 - v * (PLOT.y0 - PLOT.y1);

function Axes({ xLabel, yLabel, lang }: { xLabel?: { en: string; it: string; de: string }; yLabel?: { en: string; it: string; de: string }; lang: Lang }) {
  return (
    <>
      <line x1={PLOT.x0} y1={PLOT.y0} x2={PLOT.x1} y2={PLOT.y0} stroke="#aab0dd" strokeWidth="2" />
      <line x1={PLOT.x0} y1={PLOT.y0} x2={PLOT.x0} y2={PLOT.y1} stroke="#aab0dd" strokeWidth="2" />
      {xLabel && <text x={(PLOT.x0 + PLOT.x1) / 2} y={PLOT.y0 + 30} textAnchor="middle" fontSize="14" fontWeight="700" fill="#5b5f7a">{xLabel[lang]}</text>}
      {yLabel && (
        <text x={22} y={(PLOT.y0 + PLOT.y1) / 2} textAnchor="middle" fontSize="14" fontWeight="700" fill="#5b5f7a"
          transform={`rotate(-90 22 ${(PLOT.y0 + PLOT.y1) / 2})`}>{yLabel[lang]}</text>
      )}
    </>
  );
}

function Curve({ viz, lang }: { viz: Extract<Viz, { kind: "curve" }>; lang: Lang }) {
  return (
    <svg viewBox="0 0 640 335" className="explainer-svg" role="img">
      <Axes xLabel={viz.xLabel} yLabel={viz.yLabel} lang={lang} />
      {viz.series.map((s, i) => (
        <g key={i}>
          <polyline points={s.points.map(([x, y]) => `${px(x)},${py(y)}`).join(" ")}
            fill="none" stroke={toneColor(s.tone)} strokeWidth="3.5"
            strokeDasharray={s.dashed ? "7 5" : undefined} strokeLinejoin="round" />
          {s.points.map(([x, y], j) => (
            <circle key={j} cx={px(x)} cy={py(y)} r="4" fill={toneColor(s.tone)} />
          ))}
          <text x={px(s.points[s.points.length - 1][0]) - 6}
            y={py(s.points[s.points.length - 1][1]) - 12}
            textAnchor="end" fontSize="14" fontWeight="800" fill={toneColor(s.tone)}>
            {s.label[lang]}
          </text>
        </g>
      ))}
      {viz.marker && (
        <g>
          <circle cx={px(viz.marker[0])} cy={py(viz.marker[1])} r="10" fill="#fdcb6e" stroke="#e0a800" strokeWidth="3" />
          <text x={px(viz.marker[0])} y={py(viz.marker[1]) - 18} textAnchor="middle" fontSize="18">★</text>
        </g>
      )}
    </svg>
  );
}

function Scatter({ viz, lang }: { viz: Extract<Viz, { kind: "scatter" }>; lang: Lang }) {
  return (
    <svg viewBox="0 0 640 335" className="explainer-svg" role="img">
      <Axes xLabel={viz.xLabel} yLabel={viz.yLabel} lang={lang} />
      {viz.line && (
        <line x1={px(viz.line[0])} y1={py(viz.line[1])} x2={px(viz.line[2])} y2={py(viz.line[3])}
          stroke="#e84393" strokeWidth="3.5" strokeDasharray="8 5" />
      )}
      {viz.points.map((p, i) => (
        <g key={i}>
          <circle cx={px(p.x)} cy={py(p.y)} r={p.big ? 11 : 7}
            fill={GROUP_COLORS[p.group % GROUP_COLORS.length]}
            stroke="#fff" strokeWidth="2.5" opacity="0.92" />
          {p.label && (
            <text x={px(p.x)} y={py(p.y) - 13} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1c1e33">
              {p.label}
            </text>
          )}
        </g>
      ))}
      {viz.centers?.map((c, i) => (
        <text key={i} x={px(c.x)} y={py(c.y) + 8} textAnchor="middle" fontSize="26" fontWeight="900"
          fill={GROUP_COLORS[c.group % GROUP_COLORS.length]}
          style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 4 }}>✕</text>
      ))}
    </svg>
  );
}

function Matrix({ viz, lang }: { viz: Extract<Viz, { kind: "matrix" }>; lang: Lang }) {
  const hl = new Set((viz.highlight ?? []).map(([r, c]) => `${r},${c}`));
  const nums = viz.cells.flat().filter((v): v is number => typeof v === "number");
  const maxAbs = Math.max(1e-9, ...nums.map(Math.abs));
  return (
    <div style={{ overflowX: "auto", margin: "8px auto" }}>
      <table className="matrix" style={{ margin: "0 auto", background: "#fff" }}>
        <tbody>
          {viz.colLabels && (
            <tr>
              {viz.rowLabels && <th />}
              {viz.colLabels.map((c, i) => <th key={i}>{c[lang]}</th>)}
            </tr>
          )}
          {viz.cells.map((row, r) => (
            <tr key={r}>
              {viz.rowLabels && <th>{viz.rowLabels[r]?.[lang]}</th>}
              {row.map((v, c) => {
                const isHl = hl.has(`${r},${c}`);
                const heatBg = viz.heat && typeof v === "number"
                  ? v >= 0
                    ? `rgba(0,184,148,${0.12 + (v / maxAbs) * 0.65})`
                    : `rgba(232,67,147,${0.12 + (-v / maxAbs) * 0.65})`
                  : undefined;
                return (
                  <td key={c} style={{
                    background: isHl ? "#efeaff" : heatBg,
                    fontWeight: isHl ? 900 : 600,
                    outline: isHl ? "3px solid #6c5ce7" : undefined, outlineOffset: -3,
                    padding: "7px 11px",
                  }}>{v}</td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SceneViz({ viz, lang }: { viz: Viz; lang: Lang }) {
  switch (viz.kind) {
    case "flow": return <Flow items={viz.items} lang={lang} loop={viz.loop} />;
    case "cycle": return <Cycle items={viz.items} lang={lang} active={viz.active} />;
    case "bars": return <Bars viz={viz} lang={lang} />;
    case "curve": return <Curve viz={viz} lang={lang} />;
    case "scatter": return <Scatter viz={viz} lang={lang} />;
    case "matrix": return <Matrix viz={viz} lang={lang} />;
    case "sequence":
      return (
        <div>
          <Flow items={viz.items} lang={lang} />
          {viz.memory && (
            <div style={{ maxWidth: 480, margin: "14px auto 0", textAlign: "left" }}>
              <div className="bar-row">
                <span style={{ fontWeight: 700 }}>{viz.memory.label[lang]}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.max(0, Math.min(1, viz.memory.value)) * 100}%` }} />
                </div>
                <span style={{ fontWeight: 700 }}>{Math.round(viz.memory.value * 100)}%</span>
              </div>
            </div>
          )}
        </div>
      );
    case "compare":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14, maxWidth: 720, margin: "8px auto", textAlign: "left" }}>
          {[viz.left, viz.right].map((panel, i) => {
            const c = TONE[panel.tone ?? "normal"];
            return (
              <div key={i} style={{ background: c.bg, border: `3px solid ${c.border}`, borderRadius: 14, padding: "14px 16px" }}>
                <div style={{ fontWeight: 900, marginBottom: 8 }}>{panel.title[lang]}</div>
                <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
                  {panel.lines.map((line, j) => <li key={j}>{line[lang]}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      );
    case "tree":
      return (
        <div>
          {viz.levels.map((level, li) => (
            <div key={li}>
              {li > 0 && <div aria-hidden style={{ color: "#6c5ce7", fontWeight: 900, fontSize: "1.15rem", lineHeight: 1.1 }}>↙&nbsp;&nbsp;↘</div>}
              <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
                {level.map((item, i) => <FlowCard key={i} item={item} lang={lang} />)}
              </div>
            </div>
          ))}
        </div>
      );
    case "table":
      return (
        <div style={{ overflowX: "auto", margin: "8px auto" }}>
          <table className="matrix" style={{ margin: "0 auto", background: "#fff" }}>
            <tbody>
              <tr>{viz.headers.map((h, i) => <th key={i}>{h[lang]}</th>)}</tr>
              {viz.rows.map((row, r) => (
                <tr key={r} style={r === viz.highlightRow ? { background: "#efeaff", fontWeight: 800 } : undefined}>
                  {row.map((cell, c) => (
                    <td key={c} style={{ padding: "7px 11px" }}>
                      {typeof cell === "string" ? cell : cell[lang]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "grid": {
      const cols = Math.max(...viz.rows.map((r) => [...r].length));
      return (
        <div>
          <div style={{
            display: "grid", gridTemplateColumns: `repeat(${cols}, 34px)`,
            gap: 3, justifyContent: "center", margin: "8px auto",
          }}>
            {viz.rows.flatMap((row, y) => [...row].map((ch, x) => (
              <div key={`${x}-${y}`} style={{
                height: 34, display: "flex", alignItems: "center", justifyContent: "center",
                background: ch === "." || ch === " " ? "#eef0fb" : "#ffffff",
                border: "2px solid #dfe2f5", borderRadius: 8, fontSize: "1.05rem",
              }}>{ch === "." || ch === " " ? "" : ch}</div>
            )))}
          </div>
          {viz.legend && (
            <p style={{ color: "#5b5f7a", fontWeight: 700, margin: "6px 0 0" }}>
              {viz.legend.map((l) => `${l.swatch} ${l.label[lang]}`).join("   ·   ")}
            </p>
          )}
        </div>
      );
    }
    case "formula":
      return (
        <div className="lab-note" style={{
          background: "#f6f2ff", borderLeftColor: "#6c5ce7", textAlign: "left",
          fontFamily: "ui-monospace,Menlo,Consolas,monospace", fontWeight: 700,
          fontVariantNumeric: "tabular-nums", maxWidth: 640, margin: "8px auto",
          whiteSpace: "pre-wrap",
        }}>
          {viz.lines.join("\n")}
        </div>
      );
    case "timeline":
      return (
        <div style={{ maxWidth: 620, margin: "8px auto", textAlign: "left" }}>
          {viz.events.map((ev, i) => {
            const c = TONE[ev.tone ?? "normal"];
            return (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "stretch" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: "50%", background: c.bg,
                    border: `3px solid ${c.border}`, display: "flex", alignItems: "center",
                    justifyContent: "center", fontWeight: 900, flexShrink: 0,
                  }}>{ev.icon ?? i + 1}</div>
                  {i < viz.events.length - 1 && <div style={{ width: 3, flex: 1, background: "#dfe2f5" }} />}
                </div>
                <div style={{ paddingBottom: 16 }}>
                  <div style={{ fontWeight: 800 }}>{ev.label[lang]}</div>
                  {ev.sub && <div style={{ color: "#5b5f7a", fontWeight: 600 }}>{ev.sub[lang]}</div>}
                </div>
              </div>
            );
          })}
        </div>
      );
    case "network": {
      const maxN = Math.max(...viz.layers);
      const W = 640, H = 300;
      const layerX = (l: number) => 90 + (l * (W - 180)) / Math.max(1, viz.layers.length - 1);
      const nodeY = (l: number, i: number) =>
        H / 2 + (i - (viz.layers[l] - 1) / 2) * Math.min(64, 230 / Math.max(1, maxN - 1 || 1));
      return (
        <svg viewBox={`0 0 ${W} ${H + 34}`} className="explainer-svg" role="img">
          {viz.layers.slice(0, -1).map((_, l) =>
            Array.from({ length: viz.layers[l] }).map((_, i) =>
              Array.from({ length: viz.layers[l + 1] }).map((__, j) => (
                <line key={`${l}-${i}-${j}`}
                  x1={layerX(l)} y1={nodeY(l, i)} x2={layerX(l + 1)} y2={nodeY(l + 1, j)}
                  stroke="#6c5ce7" strokeWidth="1.6"
                  opacity={viz.activeLayer === undefined || viz.activeLayer === l || viz.activeLayer === l + 1 ? 0.55 : 0.15} />
              ))))}
          {viz.layers.map((n, l) =>
            Array.from({ length: n }).map((_, i) => (
              <circle key={`${l}-${i}`} cx={layerX(l)} cy={nodeY(l, i)} r="21"
                fill={viz.activeLayer === l ? "#e84393" : "#6c5ce7"}
                stroke="#fff" strokeWidth="3" />
            )))}
          {viz.layerLabels?.map((label, l) => (
            <text key={l} x={layerX(l)} y={H + 24} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#5b5f7a">
              {label[lang]}
            </text>
          ))}
        </svg>
      );
    }
    case "stack":
      return (
        <div style={{ maxWidth: 520, margin: "8px auto", display: "flex", flexDirection: "column", gap: 6 }}>
          {viz.layers.map((layer, i) => {
            const c = TONE[layer.tone ?? "normal"];
            return (
              <div key={i} style={{
                background: c.bg, border: `3px solid ${c.border}`, color: c.fg,
                borderRadius: 12, padding: "10px 16px", textAlign: "center",
                marginInline: `${i * 14}px`,
              }}>
                <strong>{layer.icon ? `${layer.icon} ` : ""}{layer.label[lang]}</strong>
                {layer.sub && <span style={{ color: "#5b5f7a", fontWeight: 600 }}> — {layer.sub[lang]}</span>}
              </div>
            );
          })}
        </div>
      );
    case "gauge":
      return (
        <div style={{ maxWidth: 520, margin: "14px auto" }}>
          <div style={{ fontWeight: 800, marginBottom: 8 }}>{viz.label[lang]}</div>
          <div style={{ position: "relative", height: 30, background: "#eef0fb", borderRadius: 999, overflow: "visible" }}>
            <div style={{
              width: `${Math.max(0, Math.min(1, viz.value)) * 100}%`, height: "100%",
              background: toneColor(viz.tone), borderRadius: 999,
            }} />
            {viz.threshold !== undefined && (
              <div style={{
                position: "absolute", left: `${viz.threshold * 100}%`, top: -6, bottom: -6,
                width: 4, background: "#1c1e33", borderRadius: 2,
              }} />
            )}
          </div>
          <div style={{ fontWeight: 900, fontSize: "1.25rem", marginTop: 8 }}>{viz.display}</div>
        </div>
      );
  }
}
