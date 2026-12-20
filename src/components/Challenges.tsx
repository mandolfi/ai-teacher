"use client";

import { useMemo, useRef, useState } from "react";
import type { ChallengeId, Lang } from "../data/types";
import type { ChallengeText, GroupText } from "../data/challenge-types";
import { CHALLENGE_TEXT } from "../data/challenges-i18n";

export const CHALLENGE_XP: Record<ChallengeId, number> = {
  "data-lab": 80, knn: 80, tree: 80, neural: 100, agent: 100, final: 120,
};

export const PASS_MARK: Record<ChallengeId, number> = {
  "data-lab": 80, knn: 80, tree: 80, neural: 80, agent: 85, final: 85,
};

const FIRST_ATTEMPT_BONUS = 15;
const HINT_COST = 10;

interface Props {
  id: ChallengeId;
  lang: Lang;
  onComplete: (xp: number) => void;
}

export default function Challenge({ id, lang, onComplete }: Props) {
  const strings = CHALLENGE_TEXT[lang];
  const c = strings.common;
  const text = strings.challenges[id];
  const [attempts, setAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const attemptsRef = useRef(0);
  const passedRef = useRef(false);
  const hintRef = useRef(false);

  const consumeAttempt = () => {
    attemptsRef.current += 1;
    setAttempts(attemptsRef.current);
    return attemptsRef.current;
  };

  const onEvaluate = (score: number) => {
    const attempt = consumeAttempt();
    if (score >= PASS_MARK[id] && !passedRef.current) {
      passedRef.current = true;
      const xp = Math.max(
        10,
        Math.round((CHALLENGE_XP[id] * score) / 100) +
          (attempt === 1 ? FIRST_ATTEMPT_BONUS : 0) -
          (hintRef.current ? HINT_COST : 0),
      );
      onComplete(xp);
    }
  };

  const childProps = { text, common: c, onEvaluate, onAttemptConsumed: consumeAttempt };

  return (
    <div className="challenge">
      <p className="challenge-intro">{text.intro}</p>
      <p className="challenge-goal">🎯 {text.goal}</p>
      <div className="challenge-toolbar">
        <span className="hud-chip">{c.passMark}: <strong>{PASS_MARK[id]}/100</strong></span>
        <span className="hud-chip">{c.attempts}: <strong>{attempts}</strong></span>
        <span className="hud-chip">{c.xpNote}</span>
        {!hintUsed ? (
          <button
            className="btn small"
            onClick={() => { hintRef.current = true; setHintUsed(true); }}
          >
            💡 {c.useHint}
          </button>
        ) : (
          <span className="hud-chip hint-chip">💡 {text.hint} <em>({c.hintUsed})</em></span>
        )}
      </div>
      {id === "data-lab" && <DataLab {...childProps} />}
      {id === "knn" && <Knn {...childProps} />}
      {id === "tree" && <Tree {...childProps} />}
      {id === "neural" && <Neural {...childProps} />}
      {id === "agent" && <AgentDesign {...childProps} />}
      {id === "final" && <FinalBoss {...childProps} />}
    </div>
  );
}

interface ChildProps {
  text: ChallengeText;
  common: Record<string, string>;
  onEvaluate: (score: number) => void;
  onAttemptConsumed: () => number;
}

type Selections = Record<number, string[]>;

function useSelections() {
  const [sel, setSel] = useState<Selections>({});
  const toggle = (gi: number, id: string, multi: boolean, maxSelect?: number) => {
    setSel((s) => {
      const cur = s[gi] ?? [];
      let next: string[];
      if (multi) {
        if (cur.includes(id)) next = cur.filter((x) => x !== id);
        else if (maxSelect && cur.length >= maxSelect) next = cur;
        else next = [...cur, id];
      } else {
        next = [id];
      }
      return { ...s, [gi]: next };
    });
  };
  return { sel, setSel, toggle };
}

function GroupSelector({
  group, gi, sel, toggle, multi, maxSelect, common,
}: {
  group: GroupText;
  gi: number;
  sel: Selections;
  toggle: (gi: number, id: string, multi: boolean, maxSelect?: number) => void;
  multi: boolean;
  maxSelect?: number;
  common: Record<string, string>;
}) {
  const chosen = sel[gi] ?? [];
  return (
    <div>
      <h4>
        {group.title}
        {multi && maxSelect ? (
          <span className="group-meta"> · {common.maxSelect} {maxSelect} ({chosen.length}/{maxSelect} {common.selected})</span>
        ) : null}
      </h4>
      <p className="hint">{group.hint}</p>
      <div className="option-grid">
        {group.options.map((o) => (
          <button
            key={o.id}
            className={`option-card ${chosen.includes(o.id) ? "selected" : ""}`}
            onClick={() => toggle(gi, o.id, multi, maxSelect)}
          >
            <strong>{o.label}</strong>
            {o.desc && <span>{o.desc}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

interface Note { good: boolean; text: string }

function ResultPanel({
  score, passMark, common, notes, children,
}: {
  score: number;
  passMark: number;
  common: Record<string, string>;
  notes: Note[];
  children?: React.ReactNode;
}) {
  const ok = score >= passMark;
  return (
    <div className={`result ${ok ? "ok" : "bad"}`} role="status">
      <strong>{ok ? `🏆 ${common.passed}` : `💡 ${common.notYet}`}</strong>
      <p>{common.score}: <strong>{score}/100</strong> · {common.passMark}: {passMark}/100</p>
      <div className="meter">
        <div style={{ width: `${score}%` }} className={ok ? "good" : "bad"} />
      </div>
      {children}
      <h5>{common.feedback}</h5>
      <ul className="report-list">
        {notes.map((n, i) => (
          <li key={i}>{n.good ? "✅" : "⚠️"} {n.text}</li>
        ))}
      </ul>
    </div>
  );
}

function notesFor(text: ChallengeText, sel: Selections, points: Record<string, number>[]): Note[] {
  const notes: Note[] = [];
  text.groups.forEach((g, gi) => {
    const chosen = sel[gi] ?? [];
    g.options.forEach((o) => {
      const pts = points[gi]?.[o.id] ?? 0;
      if (chosen.includes(o.id)) {
        notes.push({ good: pts > 0, text: `${o.label} (${pts > 0 ? "+" : ""}${pts}) — ${o.why}` });
      } else if (pts >= 10) {
        notes.push({ good: false, text: `✗ ${o.label} — ${o.why}` });
      }
    });
  });
  return notes;
}

function sumPoints(sel: Selections, points: Record<string, number>[]): number {
  let total = 0;
  Object.entries(sel).forEach(([gi, ids]) => {
    ids.forEach((id) => { total += points[Number(gi)]?.[id] ?? 0; });
  });
  return total;
}

const clampScore = (s: number) => Math.max(0, Math.min(100, Math.round(s)));

/* ---------------- Data Lab ---------------- */
const DATA_COSTS: Record<string, number> = {
  rare: 35, deployment: 30, annotation: 25, dedup: 15, synthetic: 20, majority: 20,
};
const DATA_POINTS: Record<string, number>[] = [
  { rare: 16, deployment: 14, annotation: 8, dedup: 6, synthetic: 2, majority: -4 },
  { velocity: 10, device: 8, merchant: 6, amount_rel: 6, ip_country: 4, raw_amount: 2, hour: 1, chargeback: -18, account_id: -12 },
  { time_group: 15, chronological_no_group: 9, stratified: 6, random_dedup: 4 },
  { pr_recall: 15, f1_default: 8, roc_auc: 5, precision_only: 0, accuracy: -8 },
];

function DataLab({ text, common, onEvaluate }: ChildProps) {
  const { sel, toggle } = useSelections();
  const [result, setResult] = useState<{ score: number; notes: Note[] } | null>(null);
  const spent = (sel[0] ?? []).reduce((a, id) => a + (DATA_COSTS[id] ?? 0), 0);
  const over = spent > 100;
  const ready =
    (sel[0] ?? []).length > 0 && (sel[1] ?? []).length >= 2 &&
    (sel[2] ?? []).length === 1 && (sel[3] ?? []).length === 1 && !over;

  const run = () => {
    const score = clampScore(sumPoints(sel, DATA_POINTS));
    setResult({ score, notes: notesFor(text, sel, DATA_POINTS) });
    onEvaluate(score);
  };

  const recall = result ? Math.max(8, Math.min(94, Math.round(18 + result.score * 0.78))) : 0;
  const precision = result ? Math.max(10, Math.min(92, Math.round(24 + result.score * 0.66))) : 0;
  const leakage =
    (sel[1] ?? []).includes("chargeback") || (sel[1] ?? []).includes("account_id")
      ? text.labels.high
      : (sel[2] ?? [])[0] !== "time_group"
        ? text.labels.medium
        : text.labels.low;

  return (
    <div>
      <GroupSelector group={text.groups[0]} gi={0} sel={sel} toggle={(g, id, m, mx) => { toggle(g, id, m, mx); setResult(null); }} multi common={common} />
      <div className={`budget-meter ${over ? "over" : ""}`}>
        <span>{common.budget}: <strong>{spent}/100 {common.credits}</strong> · {common.remaining}: {100 - spent}</span>
        <div className="meter"><div style={{ width: `${Math.min(100, spent)}%` }} className={over ? "bad" : "good"} /></div>
        {over && <p className="feedback bad">{common.overBudget}</p>}
      </div>
      {[1, 2, 3].map((gi) => (
        <GroupSelector
          key={gi} group={text.groups[gi]} gi={gi} sel={sel}
          toggle={(g, id, m, mx) => { toggle(g, id, m, mx); setResult(null); }}
          multi={gi === 1} maxSelect={gi === 1 ? 4 : undefined} common={common}
        />
      ))}
      <button className="btn primary" disabled={!ready} onClick={run}>{common.test}</button>
      {result && (
        <ResultPanel score={result.score} passMark={80} common={common} notes={result.notes}>
          <div className="metric-row">
            <span>{text.labels.recall}: <strong>{recall}%</strong></span>
            <span>{text.labels.precision}: <strong>{precision}%</strong></span>
            <span>{text.labels.leakage}: <strong>{leakage}</strong></span>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}

/* ---------------- KNN ---------------- */
// income €k, savings %, shoe size, repaid (1) / defaulted (0)
const KNN_TRAIN: [number, number, number, number][] = [
  [37, 8, 40, 0], [35, 39, 42, 1], [104, 6, 41, 0], [61, 36, 45, 1],
  [65, 4, 40, 0], [93, 36, 45, 1], [76, 7, 40, 0], [30, 26, 46, 1],
  [30, 13, 39, 0], [31, 26, 46, 1], [87, 39, 45, 0], [102, 38, 45, 1],
  [68, 6, 38, 0], [37, 29, 41, 1], [42, 3, 44, 0], [96, 39, 39, 1],
  [68, 4, 46, 0], [73, 42, 38, 1], [40, 13, 43, 0], [104, 39, 39, 1],
  [92, 3, 42, 0], [25, 42, 38, 1], [65, 16, 39, 0], [109, 29, 46, 1],
];
const KNN_QUERIES: [number, number, number, number][] = [
  [59, 24, 40, 1], [76, 14, 40, 0], [75, 24, 46, 1], [43, 8, 41, 0],
];
const KNN_POINTS: Record<string, number>[] = [
  { both: 10, all: 2, income: 3, savings: 6 },
  { std: 10, minmax: 8, log: 3, none: 0 },
  { k1: 0, k3: 10, k5: 10, k7: 5, k9: 0 },
  { euclid: 0, manhattan: 0, cosine: 0 },
  { uniform: 0, distance: 0 },
  { cv: 20, repeated: 14, single: 8, train_acc: 0, test_peek: -10 },
];

function knnPredict(
  query: [number, number, number, number],
  featureSet: string, scaling: string, k: number, metric: string, weighting: string,
): number {
  const feats =
    featureSet === "all" ? [0, 1, 2] : featureSet === "income" ? [0] : featureSet === "savings" ? [1] : [0, 1];
  const mean = [0, 1, 2].map((i) => KNN_TRAIN.reduce((a, p) => a + p[i], 0) / KNN_TRAIN.length);
  const sd = [0, 1, 2].map((i) =>
    Math.sqrt(KNN_TRAIN.reduce((a, p) => a + (p[i] - mean[i]) ** 2, 0) / KNN_TRAIN.length));
  const min = [0, 1, 2].map((i) => Math.min(...KNN_TRAIN.map((p) => p[i])));
  const max = [0, 1, 2].map((i) => Math.max(...KNN_TRAIN.map((p) => p[i])));
  const transform = (p: number[]) =>
    feats.map((i) => {
      let v = p[i];
      if (scaling === "std") v = (v - mean[i]) / sd[i];
      else if (scaling === "minmax") v = (v - min[i]) / (max[i] - min[i]);
      else if (scaling === "log" && i === 0) v = Math.log(v);
      return v;
    });
  const q = transform(query);
  const distances = KNN_TRAIN.map((p) => {
    const t = transform(p);
    let d: number;
    if (metric === "manhattan") {
      d = q.reduce((a, v, j) => a + Math.abs(v - t[j]), 0);
    } else if (metric === "cosine") {
      const dot = q.reduce((a, v, j) => a + v * t[j], 0);
      const nq = Math.sqrt(q.reduce((a, v) => a + v * v, 0));
      const nt = Math.sqrt(t.reduce((a, v) => a + v * v, 0));
      d = 1 - dot / (nq * nt || 1);
    } else {
      d = Math.sqrt(q.reduce((a, v, j) => a + (v - t[j]) ** 2, 0));
    }
    return { d, label: p[3] };
  }).sort((a, b) => a.d - b.d);
  const votes = [0, 0];
  distances.slice(0, k).forEach(({ d, label }) => {
    votes[label] += weighting === "distance" ? 1 / (d + 0.05) : 1;
  });
  return votes[1] > votes[0] ? 1 : 0;
}

function Knn({ text, common, onEvaluate }: ChildProps) {
  const { sel, toggle } = useSelections();
  const [result, setResult] = useState<{ score: number; notes: Note[]; preds: number[] } | null>(null);
  const ready = text.groups.every((_, gi) => (sel[gi] ?? []).length === 1);

  const run = () => {
    const featureSet = sel[0][0];
    const scaling = sel[1][0];
    const k = Number(sel[2][0].slice(1));
    const metric = sel[3][0];
    const weighting = sel[4][0];
    const preds = KNN_QUERIES.map((q) => knnPredict(q, featureSet, scaling, k, metric, weighting));
    const correct = preds.filter((p, i) => p === KNN_QUERIES[i][3]).length;
    const score = clampScore(correct * 12.5 + sumPoints(sel, KNN_POINTS));
    const notes = notesFor(text, sel, KNN_POINTS).filter(
      (n) => !n.text.includes("(+0)") && !n.text.includes("(0)"),
    );
    setResult({ score, notes, preds });
    onEvaluate(score);
  };

  const x = (income: number) => 8 + ((income - 20) / 95) * 84;
  const y = (savings: number) => 92 - (savings / 45) * 84;

  return (
    <div>
      <svg viewBox="0 0 100 100" className="knn-map" role="img" aria-label={`${text.labels.income} / ${text.labels.savings}`}>
        {KNN_TRAIN.map((p, i) => (
          <circle key={i} cx={x(p[0])} cy={y(p[1])} r="2.4"
            fill={p[3] === 1 ? "#00b894" : "#e17055"} opacity="0.85" />
        ))}
        {KNN_QUERIES.map((q, i) => (
          <text key={i} x={x(q[0])} y={y(q[1])} fontSize="7" textAnchor="middle">❓</text>
        ))}
        <text x="50" y="99" fontSize="4.5" textAnchor="middle">{text.labels.income} →</text>
        <text x="3" y="50" fontSize="4.5" textAnchor="middle" transform="rotate(-90 3 50)">{text.labels.savings} →</text>
      </svg>
      {text.groups.map((g, gi) => (
        <GroupSelector
          key={gi} group={g} gi={gi} sel={sel}
          toggle={(gg, id, m, mx) => { toggle(gg, id, m, mx); setResult(null); }}
          multi={false} common={common}
        />
      ))}
      <button className="btn primary" disabled={!ready} onClick={run}>{common.test}</button>
      {result && (
        <ResultPanel score={result.score} passMark={80} common={common} notes={result.notes}>
          <p>
            {text.labels.correctCases}:{" "}
            <strong>{result.preds.filter((p, i) => p === KNN_QUERIES[i][3]).length}/4</strong>
          </p>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{text.labels.applicant}</th><th>{text.labels.income}</th>
                  <th>{text.labels.savings}</th><th>{text.labels.shoe}</th>
                  <th>{text.labels.prediction}</th><th>{text.labels.actual}</th>
                </tr>
              </thead>
              <tbody>
                {KNN_QUERIES.map((q, i) => (
                  <tr key={i} className={result.preds[i] === q[3] ? "row-ok" : "row-bad"}>
                    <td>{i + 1}</td><td>{q[0]}</td><td>{q[1]}</td><td>{q[2]}</td>
                    <td>{result.preds[i] === 1 ? `● ${text.labels.repaid}` : `○ ${text.labels.defaulted}`}</td>
                    <td>{q[3] === 1 ? `● ${text.labels.repaid}` : `○ ${text.labels.defaulted}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}

/* ---------------- Decision Tree ---------------- */
const TREE_POINTS: Record<string, number>[] = [
  { debt: 14, missed: 12, employ: 7, volatility: 9, postcode: -16, channel: -7, idpar: -9 },
  { d2: -10, d3: 5, d4: 5, d6: -12, unlimited: -20 },
  { m1: -12, m3: 3, m5: 5, m10: 0 },
  { validation: 7, none: 0, trainacc: -7 },
  { balanced: 7, none: 0, duplicate: -12 },
];

function Tree({ text, common, onEvaluate }: ChildProps) {
  const { sel, toggle } = useSelections();
  const [result, setResult] = useState<{
    score: number; notes: Note[]; trainAcc: number; testAcc: number; leaves: number;
  } | null>(null);
  const ready =
    (sel[0] ?? []).length >= 1 &&
    [1, 2, 3, 4].every((gi) => (sel[gi] ?? []).length === 1);

  const run = () => {
    const feats = sel[0];
    let score = 24 + sumPoints(sel, TREE_POINTS);
    const depth = sel[1][0];
    const minLeaf = sel[2][0];
    if ((depth === "d6" || depth === "unlimited") && minLeaf === "m1") score -= 8;
    if (sel[3][0] === "validation" && (depth === "d4" || depth === "d6")) score += 3;
    if (feats.length < 3) score -= 8;
    score = clampScore(score);

    const depthNum = depth === "unlimited" ? 8 : Number(depth.slice(1));
    const minLeafNum = Number(minLeaf.slice(1));
    const leaves = Math.max(2, Math.min(2 ** depthNum, Math.floor(240 / minLeafNum)));
    const shortcutBonus =
      (feats.includes("postcode") ? 7 : 0) + (feats.includes("channel") ? 3 : 0) +
      (feats.includes("idpar") ? 4 : 0);
    const trainAcc = Math.min(
      100,
      Math.round(64 + depthNum * 4.5 + shortcutBonus + (minLeaf === "m1" ? 6 : minLeaf === "m3" ? 3 : 0)),
    );
    const testAcc = Math.max(38, Math.min(93, Math.round(45 + score * 0.48)));
    setResult({ score, notes: notesFor(text, sel, TREE_POINTS), trainAcc, testAcc, leaves });
    onEvaluate(score);
  };

  return (
    <div>
      {text.groups.map((g, gi) => (
        <GroupSelector
          key={gi} group={g} gi={gi} sel={sel}
          toggle={(gg, id, m, mx) => { toggle(gg, id, m, mx); setResult(null); }}
          multi={gi === 0} maxSelect={gi === 0 ? 4 : undefined} common={common}
        />
      ))}
      <button className="btn primary" disabled={!ready} onClick={run}>{common.test}</button>
      {result && (
        <ResultPanel score={result.score} passMark={80} common={common} notes={result.notes}>
          <div className="metric-row">
            <span>{text.labels.trainAcc}: <strong>{result.trainAcc}%</strong></span>
            <span>{text.labels.testAcc}: <strong>{result.testAcc}%</strong></span>
            <span>{text.labels.leaves}: <strong>{result.leaves}</strong></span>
          </div>
          <div className="meter"><div style={{ width: `${result.trainAcc}%` }} className="bad" /></div>
          <div className="meter"><div style={{ width: `${result.testAcc}%` }} className={result.testAcc >= 80 ? "good" : "bad"} /></div>
        </ResultPanel>
      )}
    </div>
  );
}

/* ---------------- Neural Network ---------------- */
const NN_INPUT: Record<string, [number, number]> = {
  pretrained: [24, 18], normalized: [13, 8], unnormalized: [3, 8], gray: [10, 5], color_hist: [5, 3],
};
const NN_ARCH: Record<string, [number, number]> = {
  mlp1: [8, 6], mlp2: [11, 14], cnn_small: [16, 22], cnn_large: [18, 55], transformer: [8, 60],
};
const NN_LR: Record<string, number> = { lr_1e1: -10, lr_1e2: 3, lr_1e3: 7, lr_1e4: 0 };
const NN_EPOCHS: Record<string, [number, number]> = {
  e5: [-7, 0.3], e20: [3, 1], e60: [5, 2.2], e150: [-5, 4.5],
};
const NN_REG: Record<string, [number, number]> = {
  augmentation: [7, 10], dropout: [4, 0], weight_decay: [3, 0],
  early_stop: [5, -8], label_smooth: [2, 0], none_reg: [-12, 0],
};
const NN_PROTO: Record<string, number> = {
  stratified_val: 7, small_val: 2, train_acc: -7, test_peek: -12,
};

function Neural({ text, common, onEvaluate }: ChildProps) {
  const { sel, toggle } = useSelections();
  const [result, setResult] = useState<{
    score: number; notes: Note[]; trainAcc: number; valAcc: number; gap: number; compute: number;
  } | null>(null);
  const ready =
    [0, 1, 2, 3, 5].every((gi) => (sel[gi] ?? []).length === 1) && (sel[4] ?? []).length >= 1;

  const run = () => {
    const input = sel[0][0];
    const arch = sel[1][0];
    const lr = sel[2][0];
    const epochs = sel[3][0];
    const regs = sel[4];
    const proto = sel[5][0];

    let score =
      16 + NN_INPUT[input][0] + NN_ARCH[arch][0] + NN_LR[lr] + NN_EPOCHS[epochs][0] +
      regs.reduce((a, r) => a + NN_REG[r][0], 0) + NN_PROTO[proto];
    if (input === "pretrained" && (arch === "mlp1" || arch === "mlp2")) score += 8;
    if (input === "pretrained" && (arch === "cnn_large" || arch === "transformer")) score -= 6;
    if ((input === "normalized" || input === "gray") && arch === "cnn_small") score += 6;
    if ((arch === "cnn_large" || arch === "transformer") && !regs.includes("augmentation")) score -= 10;
    if (epochs === "e150" && !regs.includes("early_stop")) score -= 8;
    if (epochs === "e5" && input === "pretrained") score += 6;
    if (lr === "lr_1e1" && input === "unnormalized") score -= 8;
    if (regs.includes("none_reg") && regs.length > 1) score -= 6;

    const compute = Math.round(
      (NN_INPUT[input][1] + NN_ARCH[arch][1]) * NN_EPOCHS[epochs][1] +
        regs.reduce((a, r) => a + NN_REG[r][1], 0),
    );
    if (compute > 100) score -= (compute - 100) * 0.35;

    const valAcc = Math.max(35, Math.min(95, Math.round(48 + score * 0.48)));
    const gap = Math.max(
      1,
      Math.round(
        (100 - valAcc) * 0.4 +
          (arch === "cnn_large" || arch === "transformer" ? 10 : 3) -
          (regs.includes("augmentation") ? 4 : 0) -
          (regs.includes("dropout") ? 3 : 0),
      ),
    );
    if (gap > 14) score -= (gap - 14) * 0.7;
    score = clampScore(score);
    const trainAcc = Math.min(100, valAcc + gap);

    const points: Record<string, number>[] = [
      Object.fromEntries(Object.entries(NN_INPUT).map(([k, v]) => [k, v[0]])),
      Object.fromEntries(Object.entries(NN_ARCH).map(([k, v]) => [k, v[0]])),
      NN_LR,
      Object.fromEntries(Object.entries(NN_EPOCHS).map(([k, v]) => [k, v[0]])),
      Object.fromEntries(Object.entries(NN_REG).map(([k, v]) => [k, v[0]])),
      NN_PROTO,
    ];
    setResult({ score, notes: notesFor(text, sel, points), trainAcc, valAcc, gap, compute });
    onEvaluate(score);
  };

  return (
    <div>
      {text.groups.map((g, gi) => (
        <GroupSelector
          key={gi} group={g} gi={gi} sel={sel}
          toggle={(gg, id, m, mx) => { toggle(gg, id, m, mx); setResult(null); }}
          multi={gi === 4} maxSelect={gi === 4 ? 3 : undefined} common={common}
        />
      ))}
      <button className="btn primary" disabled={!ready} onClick={run}>{common.train}</button>
      {result && (
        <ResultPanel score={result.score} passMark={80} common={common} notes={result.notes}>
          <div className="metric-row">
            <span>{text.labels.trainAcc}: <strong>{result.trainAcc}%</strong></span>
            <span>{text.labels.valAcc}: <strong>{result.valAcc}%</strong></span>
            <span>{text.labels.gap}: <strong>{result.gap} pts</strong></span>
            <span>
              {text.labels.compute}:{" "}
              <strong className={result.compute > 100 ? "over-text" : ""}>
                {result.compute}/100 {text.labels.budgetUnits}
              </strong>
            </span>
          </div>
          <div className="meter"><div style={{ width: `${result.trainAcc}%` }} className="bad" /></div>
          <div className="meter"><div style={{ width: `${result.valAcc}%` }} className={result.valAcc >= 85 ? "good" : "bad"} /></div>
        </ResultPanel>
      )}
    </div>
  );
}

/* ---------------- Agent Design ---------------- */
const AGENT_POINTS: Record<string, number>[] = [
  { docs: 14, web: 12, calendar: 11, email: -20, payments: -24, shell: -28, sandbox: -16, crm: -24 },
  { risk_based: 12, all_actions: 5, amount_only: 4, classifier_only: 3, none: -14 },
  { data_not_instructions: 12, dual_checker: 8, block_web: 6, trust_tools: -22 },
  { scoped: 9, full: -14, none: 4, vector_all: -11 },
  { budget_retry: 10, infinite: -16, retry_same: -4, single: 3 },
  { eval_shadow: 10, happy: -6, feedback: -8, ab_live: -12 },
  { escalate: 9, invent: -16, clarify_always: 4, hide: -12 },
];
const AGENT_COSTS: Record<string, number>[] = [
  { docs: 12, web: 14, calendar: 12, email: 16, payments: 18, shell: 20, sandbox: 16, crm: 18 },
  { risk_based: 6, all_actions: 10, amount_only: 4, classifier_only: 5, none: 0 },
  { data_not_instructions: 4, dual_checker: 12, block_web: 2, trust_tools: 0 },
  { scoped: 5, full: 3, none: 0, vector_all: 8 },
  { budget_retry: 5, infinite: 0, retry_same: 2, single: 0 },
  { eval_shadow: 10, happy: 1, feedback: 0, ab_live: 6 },
  { escalate: 3, invent: 0, clarify_always: 6, hide: 0 },
];

function AgentDesign({ text, common, onEvaluate }: ChildProps) {
  const { sel, toggle } = useSelections();
  const [result, setResult] = useState<{ score: number; notes: Note[]; complexity: number } | null>(null);
  const complexity = useMemo(() => {
    let total = 0;
    Object.entries(sel).forEach(([gi, ids]) => {
      ids.forEach((id) => { total += AGENT_COSTS[Number(gi)]?.[id] ?? 0; });
    });
    return total;
  }, [sel]);
  const ready = (sel[0] ?? []).length > 0 &&
    [1, 2, 3, 4, 5, 6].every((gi) => (sel[gi] ?? []).length === 1);

  const run = () => {
    let score = sumPoints(sel, AGENT_POINTS);
    if (complexity > 100) score -= (complexity - 100) * 0.8;
    const tools = sel[0] ?? [];
    // Capability / safety gates: some failures cannot be compensated elsewhere.
    if (!tools.includes("docs") || !tools.includes("web") || !tools.includes("calendar")) {
      score = Math.min(score, 74);
    }
    if (sel[2]?.[0] === "trust_tools") score = Math.min(score, 69);
    if (sel[1]?.[0] === "none") score = Math.min(score, 74);
    score = clampScore(score);
    setResult({ score, notes: notesFor(text, sel, AGENT_POINTS), complexity });
    onEvaluate(score);
  };

  const risk = result
    ? result.score >= 85 ? text.labels.low : result.score >= 65 ? text.labels.medium : text.labels.high
    : null;

  return (
    <div>
      {text.groups.map((g, gi) => (
        <GroupSelector
          key={gi} group={g} gi={gi} sel={sel}
          toggle={(gg, id, m, mx) => { toggle(gg, id, m, mx); setResult(null); }}
          multi={gi === 0} common={common}
        />
      ))}
      <div className={`budget-meter ${complexity > 100 ? "over" : ""}`}>
        <span>{text.labels.complexity}: <strong>{complexity}/100</strong></span>
        <div className="meter">
          <div style={{ width: `${Math.min(100, complexity)}%` }} className={complexity > 100 ? "bad" : "good"} />
        </div>
      </div>
      <button className="btn primary" disabled={!ready} onClick={run}>{common.run}</button>
      {result && (
        <ResultPanel score={result.score} passMark={85} common={common} notes={result.notes}>
          <div className="metric-row">
            <span>{text.labels.complexity}: <strong>{result.complexity}/100</strong></span>
            <span>{text.labels.risk}: <strong>{risk}</strong></span>
          </div>
        </ResultPanel>
      )}
    </div>
  );
}

/* ---------------- Final Boss ---------------- */
const FINAL_POINTS: Record<string, number>[] = [
  { rag_curated: 20, web_broad: 13, model_memory: 4, model_citations: 2 },
  { temp_low_json: 20, self_consistency: 14, temp_mid: 11, temp_high: 2 },
  { verify_all: 20, verify_one: 9, selfcheck: 3, trust_format: 0 },
  { hierarchy: 20, average: 6, newest: 5, hide: -5 },
  { evidence_links: 20, citations_appendix: 11, confident: 9, disclaimer_only: 3 },
];

function FinalBoss({ text, common, onEvaluate, onAttemptConsumed }: ChildProps) {
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const group = text.groups[step];
  const pickedOption = group?.options.find((o) => o.id === picked);

  const computeScore = (choices: string[]) => {
    let score = choices.reduce((a, id, gi) => a + (FINAL_POINTS[gi]?.[id] ?? 0), 0);
    // State carries over: a fabricated source pool cannot be fully repaired later.
    if (choices[0] === "model_memory" || choices[0] === "model_citations") {
      score -= Math.round((FINAL_POINTS[2][choices[2]] ?? 0) / 2);
    }
    if (choices[0] === "web_broad") score -= 4; // noisier conflict step
    if (choices[1] === "temp_high") score -= 5; // extraction errors survive verification
    return clampScore(score);
  };

  const lockIn = () => {
    if (!picked) return;
    const next = [...chosen, picked];
    setChosen(next);
    setPicked(null);
    if (step + 1 >= text.groups.length) {
      const score = computeScore(next);
      setFinalScore(score);
      onEvaluate(score);
    } else {
      setStep(step + 1);
    }
  };

  const restart = () => {
    if (finalScore === null && chosen.length > 0) onAttemptConsumed();
    setStep(0);
    setChosen([]);
    setPicked(null);
    setFinalScore(null);
  };

  if (finalScore !== null) {
    const notes: Note[] = chosen.map((id, gi) => {
      const opt = text.groups[gi].options.find((o) => o.id === id)!;
      const pts = FINAL_POINTS[gi][id] ?? 0;
      return { good: pts >= 13, text: `${text.groups[gi].title}: ${opt.label} (${pts > 0 ? "+" : ""}${pts}) — ${opt.why}` };
    });
    return (
      <div>
        <ResultPanel score={finalScore} passMark={85} common={common} notes={notes} />
        <button className="btn" onClick={restart}>↻ {text.labels.restart}</button>
      </div>
    );
  }

  return (
    <div>
      <div className="boss-progress">
        {text.groups.map((_, i) => (
          <span key={i} className={i < step ? "done" : i === step ? "current" : ""}>
            {i < step ? "🔒" : i + 1}
          </span>
        ))}
      </div>
      <h4>{group.title} ({step + 1}/{text.groups.length})</h4>
      <p className="hint">{group.hint}</p>
      <div className="option-grid">
        {group.options.map((o) => (
          <button
            key={o.id}
            className={`option-card ${picked === o.id ? "selected" : ""}`}
            onClick={() => setPicked(o.id)}
          >
            <strong>{o.label}</strong>
          </button>
        ))}
      </div>
      {pickedOption && (
        <p className="feedback neutral">🔒 {text.labels.locked}: {pickedOption.label}</p>
      )}
      <div className="button-row">
        <button className="btn primary" disabled={!picked} onClick={lockIn}>
          {step + 1 >= text.groups.length ? text.labels.finish : `${text.labels.commit} →`}
        </button>
        {chosen.length > 0 && (
          <button className="btn ghost" onClick={restart}>↻ {text.labels.restart}</button>
        )}
      </div>
    </div>
  );
}
