"use client";

import { useEffect, useRef, useState } from "react";
import { mulberry32 } from "../../lib/sim";
import {
  DEFAULT_GRID, DEFAULT_REWARDS, chooseAction, createQ, envStep,
  evaluatePolicy, greedyAction, qUpdate, runEpisode,
  type Action, type Rewards,
} from "../../lib/labs/rl";
import type { Lang } from "../../data/types";
import {
  LabIntro, Seg, Slider, Stats, Toggle, fmt, useInterval, type LabProps,
} from "./shared";

/* ------------------------------------------------------------------ */
/* Scenario: an agent must reach the goal on a 6×6 grid with walls    */
/* and traps. It knows nothing at first: Q-learning with epsilon-      */
/* greedy exploration fills the Q-table from reward alone. The arrows  */
/* are the current greedy policy, the shading shows visit counts, and  */
/* the curve is the real episode reward.                               */
/* ------------------------------------------------------------------ */

const SPEC = DEFAULT_GRID;
const SEED = 42;
const MAX_EPISODE_STEPS = 100;
const SLACK = 2;
const ARROWS = ["↑", "→", "↓", "←"];

type Speed = "watch" | "normal" | "fast" | "turbo";
const SPEEDS: Record<Speed, { ms: number; episodes: number }> = {
  watch: { ms: 320, episodes: 0 }, // 0 = one single move per tick
  normal: { ms: 260, episodes: 1 },
  fast: { ms: 200, episodes: 10 },
  turbo: { ms: 200, episodes: 50 },
};

interface Learner {
  q: number[][];
  visits: number[];
  rewards: number[];
  episodes: number;
  goals: number;
  trapsHit: number;
  exploredTotal: number;
  agent: number;
  episodeActive: boolean;
  epReward: number;
  epSteps: number;
  lastExplored: boolean;
  lastOutcome: "goal" | "trap" | "timeout" | null;
  rng: () => number;
}

function freshLearner(): Learner {
  return {
    q: createQ(SPEC),
    visits: new Array(SPEC.rows * SPEC.cols).fill(0),
    rewards: [],
    episodes: 0,
    goals: 0,
    trapsHit: 0,
    exploredTotal: 0,
    agent: SPEC.starts[0],
    episodeActive: false,
    epReward: 0,
    epSteps: 0,
    lastExplored: false,
    lastOutcome: null,
    rng: mulberry32(SEED),
  };
}

interface Strings {
  intro: string;
  goal: string;
  legendAgent: string;
  legendGoal: string;
  legendTrap: string;
  legendWall: string;
  legendStart: string;
  legendArrow: string;
  exploring: string;
  exploiting: string;
  statEpisodes: string;
  statAvgReward: string;
  statGoals: string;
  statTraps: string;
  statExplored: string;
  curveTitle: string;
  curveRaw: string;
  curveAvg: string;
  checklistTitle: string;
  checkLine: (row: number, col: number, steps: string, optimal: number) => string;
  notReached: string;
  playBtn: string;
  pauseBtn: string;
  stepBtn: string;
  plus10Btn: string;
  plus100Btn: string;
  resetBtn: string;
  speedLabel: string;
  speedWatch: string;
  speedNormal: string;
  speedFast: string;
  speedTurbo: string;
  epsilonLabel: string;
  alphaLabel: string;
  gammaLabel: string;
  goalRewardLabel: string;
  trapRewardLabel: string;
  stepRewardLabel: string;
  showQLabel: string;
  showVisitsLabel: string;
  noteDefault: string;
  noteGreedyEarly: string;
  noteTrapFree: string;
  noteMyopic: string;
  noteExplore: string;
  noteAlpha: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "An agent stands on a 6×6 grid with walls, traps and a goal. Nobody tells it the rules or the map: it only receives a reward (+10 at the goal, −10 in a trap, −0.1 per step). With Q-learning it maintains an estimate Q(state, action) of the future reward for every move, updated after each step towards what actually happened. Epsilon-greedy exploration means: mostly follow the best-known move, but with probability ε try a random one. Each episode starts on a random S cell. The arrows are the policy it currently believes in; the shading shows where it has been.",
    goal: `Train a policy whose greedy route (ε = 0, no luck involved) reaches the goal from every S start cell in at most optimal + ${SLACK} steps. Press play, then experiment: what do ε, α, γ and the rewards do to learning?`,
    legendAgent: "agent",
    legendGoal: "goal",
    legendTrap: "trap",
    legendWall: "wall",
    legendStart: "start",
    legendArrow: "greedy policy",
    exploring: "🎲 exploring (random move)",
    exploiting: "exploiting (best-known move)",
    statEpisodes: "Episodes",
    statAvgReward: "Avg reward (last 20)",
    statGoals: "Goals",
    statTraps: "Traps hit",
    statExplored: "Random moves",
    curveTitle: "Reward per episode",
    curveRaw: "episode",
    curveAvg: "average of 10",
    checklistTitle: "Objective — greedy policy from each start",
    checkLine: (r, c, steps, opt) => `Start (row ${r}, col ${c}): ${steps} steps (optimal ${opt}, allowed ${opt + SLACK})`,
    notReached: "does not reach the goal",
    playBtn: "▶ Train",
    pauseBtn: "⏸ Pause",
    stepBtn: "Single move",
    plus10Btn: "+10 episodes",
    plus100Btn: "+100 episodes",
    resetBtn: "Reset Q-table",
    speedLabel: "Speed",
    speedWatch: "Watch",
    speedNormal: "1 ep.",
    speedFast: "10 ep.",
    speedTurbo: "50 ep.",
    epsilonLabel: "Exploration ε (random-move probability)",
    alphaLabel: "Learning rate α",
    gammaLabel: "Discount γ (value of future reward)",
    goalRewardLabel: "Goal reward",
    trapRewardLabel: "Trap penalty",
    stepRewardLabel: "Step reward",
    showQLabel: "Show best Q-value per cell",
    showVisitsLabel: "Shade cells by visit count",
    noteDefault:
      "Every update nudges Q(s,a) towards r + γ·max Q(s′,·): reward now plus the discounted value of the best next move. Value therefore propagates backwards from the goal, one cell per visit — which is why the arrows near the goal become sensible long before the far corners do.",
    noteGreedyEarly:
      "ε = 0 with an untrained Q-table: the agent “exploits” knowledge it does not have, always picking the first action on ties and bumping into walls forever. Without exploration there is nothing to learn from — this is the exploration/exploitation dilemma in its purest form.",
    noteTrapFree:
      "Trap penalty is 0 while every step costs reward: falling into a trap now ends the episode cheaply, which can be worth more than walking to the goal. The agent is not stupid — it is optimising exactly the reward you designed. Reward design is behaviour design.",
    noteMyopic:
      "γ is low, so future reward is heavily discounted: a goal 8 steps away is worth γ⁸ of its face value. The agent becomes myopic and may prefer a small immediate gain (or a cheap trap) over the distant goal. Raise γ to make it far-sighted.",
    noteExplore:
      "ε is high: a large share of moves is random, so episode rewards stay low and noisy even if the underlying policy is already good. The objective judges the greedy policy, not the noisy behaviour — lower ε to see exploitation, keep some ε while learning.",
    noteAlpha:
      "α near 1 overwrites Q(s,a) with the latest experience instead of averaging: estimates jump around and the policy can unlearn good routes after one unlucky random detour. Smaller α learns slower but remembers more stably.",
    win:
      "The greedy policy now reaches the goal from every start, near-optimally — learned purely from reward, with no map and no instructions. Notice it routes around the trap next to the goal: that detour is the discounted value of +10 versus −10, propagated cell by cell.",
  },
  it: {
    intro:
      "Un agente si trova su una griglia 6×6 con muri, trappole e un obiettivo. Nessuno gli spiega le regole o la mappa: riceve solo una ricompensa (+10 all'obiettivo, −10 in una trappola, −0,1 a passo). Con il Q-learning mantiene una stima Q(stato, azione) della ricompensa futura per ogni mossa, aggiornata dopo ogni passo verso ciò che è successo davvero. L'esplorazione epsilon-greedy significa: di solito segui la mossa migliore conosciuta, ma con probabilità ε provane una a caso. Ogni episodio parte da una cella S casuale. Le frecce sono la policy in cui crede al momento; l'ombreggiatura mostra dove è stato.",
    goal: `Allena una policy il cui percorso greedy (ε = 0, niente fortuna) raggiunga l'obiettivo da ogni cella di partenza S in al massimo ottimo + ${SLACK} passi. Premi play, poi sperimenta: cosa fanno ε, α, γ e le ricompense all'apprendimento?`,
    legendAgent: "agente",
    legendGoal: "obiettivo",
    legendTrap: "trappola",
    legendWall: "muro",
    legendStart: "partenza",
    legendArrow: "policy greedy",
    exploring: "🎲 esplorazione (mossa casuale)",
    exploiting: "sfruttamento (mossa migliore conosciuta)",
    statEpisodes: "Episodi",
    statAvgReward: "Ricompensa media (ultimi 20)",
    statGoals: "Obiettivi",
    statTraps: "Trappole prese",
    statExplored: "Mosse casuali",
    curveTitle: "Ricompensa per episodio",
    curveRaw: "episodio",
    curveAvg: "media di 10",
    checklistTitle: "Obiettivo — policy greedy da ogni partenza",
    checkLine: (r, c, steps, opt) => `Partenza (riga ${r}, col. ${c}): ${steps} passi (ottimo ${opt}, consentiti ${opt + SLACK})`,
    notReached: "non raggiunge l'obiettivo",
    playBtn: "▶ Allena",
    pauseBtn: "⏸ Pausa",
    stepBtn: "Singola mossa",
    plus10Btn: "+10 episodi",
    plus100Btn: "+100 episodi",
    resetBtn: "Azzera tabella Q",
    speedLabel: "Velocità",
    speedWatch: "Guarda",
    speedNormal: "1 ep.",
    speedFast: "10 ep.",
    speedTurbo: "50 ep.",
    epsilonLabel: "Esplorazione ε (probabilità mossa casuale)",
    alphaLabel: "Tasso di apprendimento α",
    gammaLabel: "Sconto γ (valore della ricompensa futura)",
    goalRewardLabel: "Ricompensa obiettivo",
    trapRewardLabel: "Penalità trappola",
    stepRewardLabel: "Ricompensa per passo",
    showQLabel: "Mostra il miglior valore Q per cella",
    showVisitsLabel: "Ombreggia le celle per numero di visite",
    noteDefault:
      "Ogni aggiornamento spinge Q(s,a) verso r + γ·max Q(s′,·): ricompensa immediata più il valore scontato della migliore mossa successiva. Il valore si propaga quindi all'indietro dall'obiettivo, una cella per visita — ecco perché le frecce vicino all'obiettivo diventano sensate molto prima degli angoli lontani.",
    noteGreedyEarly:
      "ε = 0 con una tabella Q non allenata: l'agente «sfrutta» una conoscenza che non ha, sceglie sempre la prima azione a parità e sbatte contro i muri all'infinito. Senza esplorazione non c'è nulla da cui imparare: è il dilemma esplorazione/sfruttamento nella sua forma più pura.",
    noteTrapFree:
      "La penalità della trappola è 0 mentre ogni passo costa ricompensa: cadere in una trappola ora chiude l'episodio a buon mercato, e può valere più che camminare fino all'obiettivo. L'agente non è stupido: sta ottimizzando esattamente la ricompensa che hai progettato. Progettare la ricompensa significa progettare il comportamento.",
    noteMyopic:
      "γ è basso, quindi la ricompensa futura è fortemente scontata: un obiettivo a 8 passi vale γ⁸ del suo valore nominale. L'agente diventa miope e può preferire un piccolo guadagno immediato (o una trappola economica) all'obiettivo lontano. Alza γ per renderlo lungimirante.",
    noteExplore:
      "ε è alto: gran parte delle mosse è casuale, quindi le ricompense per episodio restano basse e rumorose anche se la policy sottostante è già buona. L'obiettivo giudica la policy greedy, non il comportamento rumoroso: abbassa ε per vedere lo sfruttamento, mantienine un po' mentre impara.",
    noteAlpha:
      "α vicino a 1 sovrascrive Q(s,a) con l'ultima esperienza invece di fare una media: le stime saltano qua e là e la policy può disimparare buone rotte dopo una deviazione casuale sfortunata. Un α più piccolo impara più lentamente ma ricorda in modo più stabile.",
    win:
      "La policy greedy ora raggiunge l'obiettivo da ogni partenza, quasi in modo ottimale — imparato solo dalla ricompensa, senza mappa e senza istruzioni. Nota come aggira la trappola accanto all'obiettivo: quella deviazione è il valore scontato di +10 contro −10, propagato cella per cella.",
  },
  de: {
    intro:
      "Ein Agent steht auf einem 6×6-Gitter mit Wänden, Fallen und einem Ziel. Niemand erklärt ihm die Regeln oder die Karte: Er erhält nur eine Belohnung (+10 am Ziel, −10 in einer Falle, −0,1 pro Schritt). Mit Q-Learning pflegt er eine Schätzung Q(Zustand, Aktion) der zukünftigen Belohnung für jeden Zug, die nach jedem Schritt in Richtung dessen aktualisiert wird, was tatsächlich passiert ist. Epsilon-Greedy-Exploration bedeutet: Meistens den besten bekannten Zug wählen, aber mit Wahrscheinlichkeit ε einen zufälligen ausprobieren. Jede Episode startet auf einer zufälligen S-Zelle. Die Pfeile sind die Policy, an die er gerade glaubt; die Schattierung zeigt, wo er war.",
    goal: `Trainiere eine Policy, deren Greedy-Route (ε = 0, kein Glück im Spiel) das Ziel von jeder S-Startzelle aus in höchstens optimal + ${SLACK} Schritten erreicht. Drücke auf Trainieren und experimentiere dann: Was machen ε, α, γ und die Belohnungen mit dem Lernen?`,
    legendAgent: "Agent",
    legendGoal: "Ziel",
    legendTrap: "Falle",
    legendWall: "Wand",
    legendStart: "Start",
    legendArrow: "Greedy-Policy",
    exploring: "🎲 Exploration (Zufallszug)",
    exploiting: "Exploitation (bester bekannter Zug)",
    statEpisodes: "Episoden",
    statAvgReward: "Ø Belohnung (letzte 20)",
    statGoals: "Ziele",
    statTraps: "Fallen getroffen",
    statExplored: "Zufallszüge",
    curveTitle: "Belohnung pro Episode",
    curveRaw: "Episode",
    curveAvg: "Mittel aus 10",
    checklistTitle: "Ziel — Greedy-Policy von jedem Start",
    checkLine: (r, c, steps, opt) => `Start (Zeile ${r}, Spalte ${c}): ${steps} Schritte (optimal ${opt}, erlaubt ${opt + SLACK})`,
    notReached: "erreicht das Ziel nicht",
    playBtn: "▶ Trainieren",
    pauseBtn: "⏸ Pause",
    stepBtn: "Einzelzug",
    plus10Btn: "+10 Episoden",
    plus100Btn: "+100 Episoden",
    resetBtn: "Q-Tabelle zurücksetzen",
    speedLabel: "Geschwindigkeit",
    speedWatch: "Zusehen",
    speedNormal: "1 Ep.",
    speedFast: "10 Ep.",
    speedTurbo: "50 Ep.",
    epsilonLabel: "Exploration ε (Wahrscheinlichkeit Zufallszug)",
    alphaLabel: "Lernrate α",
    gammaLabel: "Diskontierung γ (Wert zukünftiger Belohnung)",
    goalRewardLabel: "Zielbelohnung",
    trapRewardLabel: "Fallenstrafe",
    stepRewardLabel: "Schrittbelohnung",
    showQLabel: "Besten Q-Wert pro Zelle zeigen",
    showVisitsLabel: "Zellen nach Besuchszahl schattieren",
    noteDefault:
      "Jedes Update zieht Q(s,a) in Richtung r + γ·max Q(s′,·): Belohnung jetzt plus der diskontierte Wert des besten nächsten Zugs. Der Wert breitet sich daher vom Ziel rückwärts aus, eine Zelle pro Besuch — deshalb werden die Pfeile nahe dem Ziel lange vor den fernen Ecken sinnvoll.",
    noteGreedyEarly:
      "ε = 0 mit untrainierter Q-Tabelle: Der Agent „nutzt“ Wissen, das er nicht hat, wählt bei Gleichstand immer die erste Aktion und läuft ewig gegen Wände. Ohne Exploration gibt es nichts, woraus man lernen könnte — das Explorations-/Exploitations-Dilemma in reinster Form.",
    noteTrapFree:
      "Die Fallenstrafe ist 0, während jeder Schritt Belohnung kostet: In eine Falle zu fallen beendet die Episode jetzt billig, was mehr wert sein kann als der Weg zum Ziel. Der Agent ist nicht dumm — er optimiert genau die Belohnung, die du entworfen hast. Belohnungsdesign ist Verhaltensdesign.",
    noteMyopic:
      "γ ist niedrig, zukünftige Belohnung wird also stark diskontiert: Ein Ziel in 8 Schritten Entfernung ist γ⁸ seines Nennwerts wert. Der Agent wird kurzsichtig und zieht vielleicht einen kleinen sofortigen Gewinn (oder eine billige Falle) dem fernen Ziel vor. Erhöhe γ, um ihn weitsichtig zu machen.",
    noteExplore:
      "ε ist hoch: Ein großer Teil der Züge ist zufällig, also bleiben die Episodenbelohnungen niedrig und verrauscht, selbst wenn die zugrunde liegende Policy schon gut ist. Das Ziel beurteilt die Greedy-Policy, nicht das verrauschte Verhalten — senke ε für Exploitation, behalte etwas ε beim Lernen.",
    noteAlpha:
      "α nahe 1 überschreibt Q(s,a) mit der jüngsten Erfahrung, statt zu mitteln: Schätzungen springen umher, und die Policy kann gute Routen nach einem unglücklichen Zufallsumweg wieder verlernen. Kleineres α lernt langsamer, erinnert sich aber stabiler.",
    win:
      "Die Greedy-Policy erreicht das Ziel jetzt von jedem Start aus, nahezu optimal — gelernt allein aus Belohnung, ohne Karte und ohne Anweisungen. Beachte, wie sie die Falle neben dem Ziel umfährt: Dieser Umweg ist der diskontierte Wert von +10 gegen −10, Zelle für Zelle weitergegeben.",
  },
};

export default function RlLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const learnerRef = useRef<Learner | null>(null);
  if (learnerRef.current === null) learnerRef.current = freshLearner();
  const L = learnerRef.current;

  const [, setTick] = useState(0);
  const bump = () => setTick((v) => v + 1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>("normal");
  const [epsilon, setEpsilon] = useState(0.25);
  const [alpha, setAlpha] = useState(0.5);
  const [gamma, setGamma] = useState(0.95);
  const [rewards, setRewards] = useState<Rewards>({ ...DEFAULT_REWARDS });
  const [showQ, setShowQ] = useState(true);
  const [showVisits, setShowVisits] = useState(true);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);

  const params = { alpha, gamma, epsilon, rewards, maxSteps: MAX_EPISODE_STEPS };

  const finishEpisode = (outcome: Learner["lastOutcome"]) => {
    L.rewards.push(L.epReward);
    L.episodes++;
    if (outcome === "goal") L.goals++;
    if (outcome === "trap") L.trapsHit++;
    L.lastOutcome = outcome;
    L.episodeActive = false;
  };

  /** One visible move (watch mode / single-step button). */
  const stepMove = () => {
    if (!L.episodeActive) {
      L.agent = SPEC.starts[Math.floor(L.rng() * SPEC.starts.length)];
      L.epReward = 0;
      L.epSteps = 0;
      L.episodeActive = true;
      L.visits[L.agent]++;
    }
    const { action, explored } = chooseAction(L.q, L.agent, epsilon, L.rng);
    L.lastExplored = explored;
    if (explored) L.exploredTotal++;
    const res = envStep(SPEC, L.agent, action, rewards);
    qUpdate(L.q, L.agent, action, res.reward, res.next, res.done, alpha, gamma);
    L.agent = res.next;
    L.visits[L.agent]++;
    L.epReward += res.reward;
    L.epSteps++;
    if (res.done) finishEpisode(res.reachedGoal ? "goal" : "trap");
    else if (L.epSteps >= MAX_EPISODE_STEPS) finishEpisode("timeout");
    bump();
  };

  const runEpisodes = (n: number) => {
    L.episodeActive = false; // discard any half-watched episode
    for (let i = 0; i < n; i++) {
      const r = runEpisode(SPEC, L.q, params, L.rng, L.visits);
      L.rewards.push(r.totalReward);
      L.episodes++;
      if (r.reachedGoal) L.goals++;
      if (r.hitTrap) L.trapsHit++;
      L.exploredTotal += r.exploredActions;
      L.agent = r.path[r.path.length - 1];
      L.lastExplored = false;
      L.lastOutcome = r.reachedGoal ? "goal" : r.hitTrap ? "trap" : "timeout";
    }
    bump();
  };

  useInterval(
    () => {
      const s = SPEEDS[speed];
      if (s.episodes === 0) stepMove();
      else runEpisodes(s.episodes);
    },
    SPEEDS[speed].ms,
    playing,
  );

  const evaluation = evaluatePolicy(SPEC, L.q, SLACK);

  useEffect(() => {
    if (evaluation.pass && L.episodes > 0 && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [evaluation.pass, L.episodes, won, onComplete]);

  const last20 = L.rewards.slice(-20);
  const avgReward = last20.length
    ? last20.reduce((s, v) => s + v, 0) / last20.length
    : 0;
  const maxVisits = Math.max(1, ...L.visits);

  /* reward curve geometry */
  const curve = (() => {
    const data = L.rewards;
    if (data.length < 2) return null;
    const avg = data.map((_, i) => {
      const w = data.slice(Math.max(0, i - 9), i + 1);
      return w.reduce((s, v) => s + v, 0) / w.length;
    });
    const sample = (xs: number[]) => {
      const maxPts = 240;
      if (xs.length <= maxPts) return xs;
      const out: number[] = [];
      for (let i = 0; i < maxPts; i++) {
        out.push(xs[Math.floor((i / (maxPts - 1)) * (xs.length - 1))]);
      }
      return out;
    };
    const lo = Math.min(0, ...data);
    const hi = Math.max(rewards.goal, ...data);
    const W = 560, H = 160, pad = 8;
    const pts = (xs: number[]) =>
      sample(xs)
        .map((v, i, arr) => {
          const x = pad + (i / Math.max(1, arr.length - 1)) * (W - 2 * pad);
          const y = H - pad - ((v - lo) / (hi - lo || 1)) * (H - 2 * pad);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");
    const zeroY = H - pad - ((0 - lo) / (hi - lo || 1)) * (H - 2 * pad);
    return { raw: pts(data), avg: pts(avg), zeroY, lo, hi, W, H };
  })();

  let note: string;
  if (epsilon === 0 && L.episodes < 30 && !evaluation.pass) note = t.noteGreedyEarly;
  else if (rewards.trap === 0 && rewards.step < 0) note = t.noteTrapFree;
  else if (gamma <= 0.6) note = t.noteMyopic;
  else if (alpha >= 0.95) note = t.noteAlpha;
  else if (epsilon >= 0.6) note = t.noteExplore;
  else note = t.noteDefault;

  const cellBackground = (cell: number) => {
    if (SPEC.walls.includes(cell)) return "#2d2f4a";
    if (cell === SPEC.goal) return "#c9f5da";
    if (SPEC.traps.includes(cell)) return "#fde0ea";
    if (showVisits && L.visits[cell] > 0) {
      const a = 0.08 + 0.45 * (L.visits[cell] / maxVisits);
      return `rgba(108,92,231,${a.toFixed(2)})`;
    }
    return "#f7f8ff";
  };

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ margin: "0 0 8px", fontWeight: 600 }}>
            🤖 {t.legendAgent}{"   "}★ {t.legendGoal}{"   "}✕ {t.legendTrap}
            {"   "}⬛ {t.legendWall}{"   "}S {t.legendStart}{"   "}↑ {t.legendArrow}
          </p>
          <div
            role="img"
            aria-label={t.checklistTitle}
            style={{
              display: "grid", gap: 4, maxWidth: 520,
              gridTemplateColumns: `repeat(${SPEC.cols}, 1fr)`,
            }}
          >
            {Array.from({ length: SPEC.rows * SPEC.cols }, (_, cell) => {
              const isWall = SPEC.walls.includes(cell);
              const isGoal = cell === SPEC.goal;
              const isTrap = SPEC.traps.includes(cell);
              const isStart = SPEC.starts.includes(cell);
              const known = L.visits[cell] > 0 || L.q[cell].some((v) => v !== 0);
              const action: Action = greedyAction(L.q, cell);
              return (
                <div
                  key={cell}
                  style={{
                    position: "relative", aspectRatio: "1", borderRadius: 10,
                    background: cellBackground(cell),
                    border: "2px solid #dfe2f5",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "1.35rem", fontWeight: 800, minHeight: 44,
                  }}
                >
                  {isGoal ? "★" : isTrap ? <span style={{ color: "#d81b60" }}>✕</span>
                    : isWall ? "" : known ? ARROWS[action] : "·"}
                  {isStart && (
                    <span style={{
                      position: "absolute", top: 2, left: 5,
                      fontSize: ".68rem", color: "#5b5f7a",
                    }}>S</span>
                  )}
                  {showQ && !isWall && !isGoal && !isTrap && known && (
                    <span style={{
                      position: "absolute", bottom: 2, right: 5,
                      fontSize: ".68rem", fontWeight: 700, color: "#5b5f7a",
                    }}>
                      {fmt(Math.max(...L.q[cell]), 1)}
                    </span>
                  )}
                  {L.agent === cell && (
                    <span
                      aria-hidden
                      style={{
                        position: "absolute", inset: "18%", borderRadius: "50%",
                        background: L.lastExplored ? "#fdcb6e" : "#6c5ce7",
                        border: "3px solid #fff", boxShadow: "0 1px 5px rgba(0,0,0,.35)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "1rem",
                      }}
                    >
                      🤖
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <p style={{ margin: "8px 0 0", fontWeight: 600 }}>
            {L.lastExplored ? t.exploring : t.exploiting}
          </p>

          <Stats
            items={[
              [t.statEpisodes, String(L.episodes)],
              [t.statAvgReward, fmt(avgReward, 1)],
              [t.statGoals, String(L.goals)],
              [t.statTraps, String(L.trapsHit)],
              [t.statExplored, String(L.exploredTotal)],
            ]}
          />

          <h3 style={{ margin: "14px 0 4px" }}>{t.curveTitle}</h3>
          {curve ? (
            <>
              <svg
                viewBox={`0 0 ${curve.W} ${curve.H}`}
                style={{ width: "100%", height: "auto", background: "#f7f8ff", border: "2px solid #dfe2f5", borderRadius: 12 }}
                role="img"
                aria-label={t.curveTitle}
              >
                <line x1={0} x2={curve.W} y1={curve.zeroY} y2={curve.zeroY}
                  stroke="rgba(28,30,51,.35)" strokeDasharray="5 4" />
                <polyline points={curve.raw} fill="none"
                  stroke="rgba(108,92,231,.35)" strokeWidth={1.5} />
                <polyline points={curve.avg} fill="none"
                  stroke="#6c5ce7" strokeWidth={3} />
              </svg>
              <p style={{ color: "#5b5f7a", margin: "4px 0 0", fontSize: ".88rem" }}>
                {t.curveRaw} · {t.curveAvg} · {fmt(curve.lo, 0)} … {fmt(curve.hi, 0)}
              </p>
            </>
          ) : (
            <p style={{ color: "#5b5f7a" }}>—</p>
          )}

          <p style={{ fontWeight: 700, margin: "16px 0 4px" }}>{t.checklistTitle}</p>
          {evaluation.perStart.map((p) => {
            const ok = p.greedy.reached && p.greedy.steps <= p.optimal + SLACK;
            const row = Math.floor(p.start / SPEC.cols) + 1;
            const col = (p.start % SPEC.cols) + 1;
            return (
              <p key={p.start} style={{ margin: "2px 0" }}>
                {ok ? "✅" : "⬜"}{" "}
                {t.checkLine(
                  row, col,
                  p.greedy.reached ? String(p.greedy.steps) : t.notReached,
                  p.optimal,
                )}
              </p>
            );
          })}
        </div>

        <div className="lab-controls">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn small primary"
              style={{ minHeight: 44, flex: "1 1 120px" }}
              aria-pressed={playing}
              onClick={() => setPlaying((v) => !v)}
            >
              {playing ? t.pauseBtn : t.playBtn}
            </button>
            <button
              type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => { setPlaying(false); stepMove(); }}
            >
              {t.stepBtn}
            </button>
            <button
              type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => runEpisodes(10)}
            >
              {t.plus10Btn}
            </button>
            <button
              type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => runEpisodes(100)}
            >
              {t.plus100Btn}
            </button>
            <button
              type="button" className="btn small" style={{ minHeight: 44 }}
              onClick={() => {
                setPlaying(false);
                learnerRef.current = freshLearner();
                bump();
              }}
            >
              {t.resetBtn}
            </button>
          </div>
          <Seg
            label={t.speedLabel}
            value={speed}
            options={[
              { value: "watch" as Speed, label: t.speedWatch },
              { value: "normal" as Speed, label: t.speedNormal },
              { value: "fast" as Speed, label: t.speedFast },
              { value: "turbo" as Speed, label: t.speedTurbo },
            ]}
            onChange={setSpeed}
          />
          <Slider
            label={t.epsilonLabel}
            value={epsilon}
            display={fmt(epsilon, 2)}
            min={0} max={0.9} step={0.05}
            onChange={setEpsilon}
          />
          <Slider
            label={t.alphaLabel}
            value={alpha}
            display={fmt(alpha, 2)}
            min={0.05} max={1} step={0.05}
            onChange={setAlpha}
          />
          <Slider
            label={t.gammaLabel}
            value={gamma}
            display={fmt(gamma, 2)}
            min={0.5} max={0.99} step={0.01}
            onChange={setGamma}
          />
          <Slider
            label={t.goalRewardLabel}
            value={rewards.goal}
            display={fmt(rewards.goal, 0)}
            min={2} max={30} step={1}
            onChange={(v) => setRewards((r) => ({ ...r, goal: v }))}
          />
          <Slider
            label={t.trapRewardLabel}
            value={rewards.trap}
            display={fmt(rewards.trap, 0)}
            min={-30} max={0} step={1}
            onChange={(v) => setRewards((r) => ({ ...r, trap: v }))}
          />
          <Slider
            label={t.stepRewardLabel}
            value={rewards.step}
            display={fmt(rewards.step, 1)}
            min={-1} max={0} step={0.1}
            onChange={(v) => setRewards((r) => ({ ...r, step: Math.round(v * 10) / 10 }))}
          />
          <Toggle label={t.showQLabel} checked={showQ} onChange={setShowQ} />
          <Toggle label={t.showVisitsLabel} checked={showVisits} onChange={setShowVisits} />
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
