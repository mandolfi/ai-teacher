"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../../data/types";
import {
  HANDOFF, MODELS, ROLE_MATCH, ROLE_MISMATCH, SCENARIO_AGENTS, SCENARIO_TASKS,
  SUPERVISOR, evaluate, evaluateSolo, monteCarlo,
  type ModelTier, type MonteCarloResult, type OrchestrationConfig,
} from "../../lib/labs/multiagent";
import { LabIntro, Seg, Stats, Toggle, pct, type LabProps } from "./shared";

/**
 * Multi-agent orchestration lab. The learner assigns subtasks of a
 * dependency DAG to specialised agents, picks a model tier per agent,
 * sets parallelism, retry and supervisor, and watches expected latency
 * (list schedule), cost (token sum) and success probability (product
 * over subtasks and handoffs) from the declared model in
 * src/lib/labs/multiagent.ts. A seeded Monte Carlo run shows concrete
 * failure / retry / supervisor-catch events.
 */

const BUDGET_EUR = 6;
const DEADLINE_S = 70;
const MIN_SUCCESS = 0.85;
const MC_RUNS = 200;

const INITIAL_ASSIGNMENT: Record<string, string> = {
  research: "writer", data: "scout", plan: "builder", build: "architect",
  test: "critic", write: "analyst", review: "builder",
};

/** DAG layout: column = dependency depth, row within the column. */
const NODE_POS: Record<string, { col: number; row: number }> = {
  research: { col: 0, row: 0 }, data: { col: 0, row: 1 },
  plan: { col: 1, row: 0 }, build: { col: 2, row: 0 },
  test: { col: 3, row: 0 }, write: { col: 3, row: 1 },
  review: { col: 4, row: 0 },
};

interface Texts {
  intro: string; goal: string;
  latency: string; cost: string; success: string; tokens: string; handoffs: string;
  tasks: Record<string, string>; agents: Record<string, string>; roles: Record<string, string>;
  selectTask: string; assignTo: string; matched: string; mismatched: string;
  modelOf: string; fast: string; capable: string;
  parallel: string; sequential: string; retry: string; retryDesc: string;
  supervisor: string; supervisorDesc: string;
  schedule: string; criticalPath: string;
  tableTask: string; tableAgent: string; tableModel: string; tableFail: string;
  tableSeconds: string; tableCost: string;
  soloTitle: string; soloBody: (lat: string, cost: string, succ: string) => string;
  runMc: string; mcResult: (runs: number, rate: string, cost: string, lat: string) => string;
  mcSampleOk: string; mcSampleFail: string; mcClean: string;
  evFail: (task: string) => string; evRetry: (task: string) => string;
  evCaught: (task: string) => string; evHandoff: (task: string) => string;
  failing: string; failLatency: string; failCost: string; failSuccess: string;
  win: string; reset: string; assumptions: string; lesson: string;
}

const T: Record<Lang, Texts> = {
  en: {
    intro: "One complex job — ship a small product feature — decomposed into 7 subtasks with dependencies. You are the orchestrator: assign each subtask to a specialised agent (some use MCP tools: web-search, database, code-exec), choose a fast or capable model per agent, and decide on parallelism, retries and a supervisor. Latency, cost and success probability are computed live from the declared model below — nothing is scripted.",
    goal: `Ship it within €${BUDGET_EUR} expected cost and ${DEADLINE_S}s expected latency, with at least ${pct(MIN_SUCCESS)} probability that everything succeeds.`,
    latency: "Latency (exp.)", cost: "Cost (exp.)", success: "P(success)", tokens: "Tokens (exp.)", handoffs: "Handoffs",
    tasks: { research: "Research", data: "Data analysis", plan: "Plan", build: "Build", test: "Test", write: "Write docs", review: "Review" },
    agents: { scout: "Scout", analyst: "Analyst", architect: "Architect", builder: "Builder", writer: "Writer", critic: "Critic" },
    roles: { research: "research", data: "data", planning: "planning", coding: "coding", writing: "writing", review: "review" },
    selectTask: "1 · Pick a subtask (tap a node or a row)", assignTo: "2 · Assign it to an agent",
    matched: "specialist match", mismatched: "role mismatch",
    modelOf: "3 · Model per agent", fast: "fast", capable: "capable",
    parallel: "4 · Max subtasks in parallel", sequential: "1 (sequential)",
    retry: "Retry a failed subtask once",
    retryDesc: "Success per subtask becomes 1 − f², but expected time and tokens grow by the retry probability.",
    supervisor: "Supervisor agent validates every output",
    supervisorDesc: `Catches ${pct(SUPERVISOR.catchRate)} of failures and fixes them, halves handoff errors — for €${SUPERVISOR.eurPerTask.toFixed(2)} and ${SUPERVISOR.secondsPerTask}s overhead per subtask.`,
    schedule: "Expected schedule (one agent = one subtask at a time)",
    criticalPath: "Critical path",
    tableTask: "Subtask", tableAgent: "Agent", tableModel: "Model", tableFail: "P(fail)/attempt",
    tableSeconds: "Seconds (exp.)", tableCost: "Cost (exp.)",
    soloTitle: "Baseline: one capable generalist agent, everything sequential",
    soloBody: (lat, cost, succ) => `Latency ${lat}, cost ${cost}, P(success) ${succ}, zero handoffs. A team can beat it on speed and price — but every cross-agent handoff is a new way to fail.`,
    runMc: `▶ Run Monte Carlo (${MC_RUNS} simulated executions)`,
    mcResult: (runs, rate, cost, lat) => `${runs} runs: ${rate} succeeded, mean cost ${cost}, mean latency ${lat}. Compare with the analytic values above — they should be close.`,
    mcSampleOk: "First sampled run: succeeded. Events:",
    mcSampleFail: "First sampled run: FAILED. Events:",
    mcClean: "no failures, no retries — a clean run.",
    evFail: (t) => `✗ ${t} failed`,
    evRetry: (t) => `↻ retrying ${t}`,
    evCaught: (t) => `🛡 supervisor caught a failure in ${t} and fixed it`,
    evHandoff: (t) => `✗ handoff into ${t} lost context`,
    failing: "Still missing:",
    failLatency: `latency ≤ ${DEADLINE_S}s`, failCost: `cost ≤ €${BUDGET_EUR}`,
    failSuccess: `P(success) ≥ ${pct(MIN_SUCCESS)}`,
    win: "🏆 Orchestration works: inside budget and deadline, reliable enough. Notice what it took — specialists, parallelism, and failure handling, not just a bigger model everywhere.",
    reset: "Reset to the naive setup",
    assumptions: `Declared model: fast model = ${MODELS.fast.durationFactor}× duration, €${MODELS.fast.pricePer1k}/1k tokens, error ${pct(MODELS.fast.baseError)} + difficulty×${MODELS.fast.errorSlope}; capable = ${MODELS.capable.durationFactor}× duration, €${MODELS.capable.pricePer1k}/1k tokens, error ${pct(MODELS.capable.baseError)} + difficulty×${MODELS.capable.errorSlope}. Specialist match multiplies error by ${ROLE_MATCH.error}, duration by ${ROLE_MATCH.duration}; mismatch by ${ROLE_MISMATCH.error} / ${ROLE_MISMATCH.duration}. Each cross-agent handoff: ${pct(HANDOFF.error)} failure chance, +${HANDOFF.delaySeconds}s, ${HANDOFF.tokens} tokens. Latency = list schedule over the DAG (agent and parallel-slot limits); cost = token sum; P(success) = product over subtasks and handoffs (independence assumed).`,
    lesson: "The pattern: parallelism only helps off the critical path, specialists are cheaper AND more reliable, and reliability is multiplicative — seven subtasks at 95% each plus seven handoffs is already a coin flip you would not ship. Retries and a supervisor buy reliability with expected cost and latency; a capable model everywhere buys it at a much higher price. Real orchestrators (and agent frameworks) make exactly these trade-offs, with messier numbers.",
  },
  it: {
    intro: "Un lavoro complesso — rilasciare una piccola funzionalità — scomposto in 7 sottotask con dipendenze. Sei tu l'orchestratore: assegna ogni sottotask a un agente specializzato (alcuni usano tool MCP: web-search, database, code-exec), scegli un modello veloce o capace per agente e decidi parallelismo, retry e supervisore. Latenza, costo e probabilità di successo sono calcolati dal vivo dal modello dichiarato qui sotto — niente è scriptato.",
    goal: `Completa entro ${BUDGET_EUR}€ di costo atteso e ${DEADLINE_S}s di latenza attesa, con almeno il ${pct(MIN_SUCCESS)} di probabilità che tutto riesca.`,
    latency: "Latenza (att.)", cost: "Costo (att.)", success: "P(successo)", tokens: "Token (att.)", handoffs: "Handoff",
    tasks: { research: "Ricerca", data: "Analisi dati", plan: "Piano", build: "Sviluppo", test: "Test", write: "Documentazione", review: "Revisione" },
    agents: { scout: "Scout", analyst: "Analyst", architect: "Architect", builder: "Builder", writer: "Writer", critic: "Critic" },
    roles: { research: "ricerca", data: "dati", planning: "pianificazione", coding: "codice", writing: "scrittura", review: "revisione" },
    selectTask: "1 · Scegli un sottotask (tocca un nodo o una riga)", assignTo: "2 · Assegnalo a un agente",
    matched: "specialista giusto", mismatched: "ruolo sbagliato",
    modelOf: "3 · Modello per agente", fast: "veloce", capable: "capace",
    parallel: "4 · Max sottotask in parallelo", sequential: "1 (sequenziale)",
    retry: "Riprova una volta un sottotask fallito",
    retryDesc: "Il successo per sottotask diventa 1 − f², ma tempo e token attesi crescono della probabilità di retry.",
    supervisor: "Un agente supervisore valida ogni output",
    supervisorDesc: `Intercetta il ${pct(SUPERVISOR.catchRate)} dei fallimenti e li corregge, dimezza gli errori di handoff — per ${SUPERVISOR.eurPerTask.toFixed(2)}€ e ${SUPERVISOR.secondsPerTask}s di overhead per sottotask.`,
    schedule: "Schedule atteso (un agente = un sottotask alla volta)",
    criticalPath: "Cammino critico",
    tableTask: "Sottotask", tableAgent: "Agente", tableModel: "Modello", tableFail: "P(fallimento)/tentativo",
    tableSeconds: "Secondi (att.)", tableCost: "Costo (att.)",
    soloTitle: "Baseline: un solo agente generalista capace, tutto sequenziale",
    soloBody: (lat, cost, succ) => `Latenza ${lat}, costo ${cost}, P(successo) ${succ}, zero handoff. Un team può batterlo in velocità e prezzo — ma ogni handoff tra agenti è un nuovo modo di fallire.`,
    runMc: `▶ Esegui Monte Carlo (${MC_RUNS} esecuzioni simulate)`,
    mcResult: (runs, rate, cost, lat) => `${runs} esecuzioni: ${rate} riuscite, costo medio ${cost}, latenza media ${lat}. Confronta con i valori analitici sopra — devono essere vicini.`,
    mcSampleOk: "Prima esecuzione campionata: riuscita. Eventi:",
    mcSampleFail: "Prima esecuzione campionata: FALLITA. Eventi:",
    mcClean: "nessun fallimento, nessun retry — esecuzione pulita.",
    evFail: (t) => `✗ ${t} fallito`,
    evRetry: (t) => `↻ retry di ${t}`,
    evCaught: (t) => `🛡 il supervisore ha intercettato un fallimento in ${t} e l'ha corretto`,
    evHandoff: (t) => `✗ handoff verso ${t}: contesto perso`,
    failing: "Manca ancora:",
    failLatency: `latenza ≤ ${DEADLINE_S}s`, failCost: `costo ≤ ${BUDGET_EUR}€`,
    failSuccess: `P(successo) ≥ ${pct(MIN_SUCCESS)}`,
    win: "🏆 L'orchestrazione funziona: dentro budget e scadenza, abbastanza affidabile. Nota cosa è servito — specialisti, parallelismo e gestione dei fallimenti, non solo un modello più grande ovunque.",
    reset: "Torna alla configurazione ingenua",
    assumptions: `Modello dichiarato: modello veloce = durata ×${MODELS.fast.durationFactor}, ${MODELS.fast.pricePer1k}€/1k token, errore ${pct(MODELS.fast.baseError)} + difficoltà×${MODELS.fast.errorSlope}; capace = durata ×${MODELS.capable.durationFactor}, ${MODELS.capable.pricePer1k}€/1k token, errore ${pct(MODELS.capable.baseError)} + difficoltà×${MODELS.capable.errorSlope}. Lo specialista giusto moltiplica l'errore per ${ROLE_MATCH.error} e la durata per ${ROLE_MATCH.duration}; il ruolo sbagliato per ${ROLE_MISMATCH.error} / ${ROLE_MISMATCH.duration}. Ogni handoff tra agenti: ${pct(HANDOFF.error)} di probabilità di fallimento, +${HANDOFF.delaySeconds}s, ${HANDOFF.tokens} token. Latenza = schedule a lista sul DAG (limiti di agente e slot paralleli); costo = somma dei token; P(successo) = prodotto su sottotask e handoff (indipendenza assunta).`,
    lesson: "Lo schema: il parallelismo aiuta solo fuori dal cammino critico, gli specialisti sono più economici E più affidabili, e l'affidabilità è moltiplicativa — sette sottotask al 95% più sette handoff sono già un lancio di moneta che non rilasceresti. Retry e supervisore comprano affidabilità con costo e latenza attesi; un modello capace ovunque la compra a prezzo molto più alto. Gli orchestratori veri (e i framework per agenti) fanno esattamente questi compromessi, con numeri più sporchi.",
  },
  de: {
    intro: "Eine komplexe Aufgabe — ein kleines Produkt-Feature ausliefern — zerlegt in 7 Teilaufgaben mit Abhängigkeiten. Du bist der Orchestrator: Weise jede Teilaufgabe einem spezialisierten Agenten zu (einige nutzen MCP-Tools: web-search, database, code-exec), wähle pro Agent ein schnelles oder fähiges Modell und entscheide über Parallelität, Retries und einen Supervisor. Latenz, Kosten und Erfolgswahrscheinlichkeit werden live aus dem unten deklarierten Modell berechnet — nichts ist geskriptet.",
    goal: `Liefere innerhalb von ${BUDGET_EUR} € erwarteten Kosten und ${DEADLINE_S} s erwarteter Latenz, mit mindestens ${pct(MIN_SUCCESS)} Wahrscheinlichkeit, dass alles gelingt.`,
    latency: "Latenz (erw.)", cost: "Kosten (erw.)", success: "P(Erfolg)", tokens: "Tokens (erw.)", handoffs: "Handoffs",
    tasks: { research: "Recherche", data: "Datenanalyse", plan: "Plan", build: "Entwicklung", test: "Test", write: "Doku schreiben", review: "Review" },
    agents: { scout: "Scout", analyst: "Analyst", architect: "Architect", builder: "Builder", writer: "Writer", critic: "Critic" },
    roles: { research: "Recherche", data: "Daten", planning: "Planung", coding: "Code", writing: "Schreiben", review: "Review" },
    selectTask: "1 · Teilaufgabe wählen (Knoten oder Zeile antippen)", assignTo: "2 · Einem Agenten zuweisen",
    matched: "Spezialist passt", mismatched: "falsche Rolle",
    modelOf: "3 · Modell pro Agent", fast: "schnell", capable: "fähig",
    parallel: "4 · Max. Teilaufgaben parallel", sequential: "1 (sequenziell)",
    retry: "Fehlgeschlagene Teilaufgabe einmal wiederholen",
    retryDesc: "Erfolg pro Teilaufgabe wird 1 − f², aber erwartete Zeit und Tokens wachsen um die Retry-Wahrscheinlichkeit.",
    supervisor: "Supervisor-Agent validiert jede Ausgabe",
    supervisorDesc: `Fängt ${pct(SUPERVISOR.catchRate)} der Fehler ab und behebt sie, halbiert Handoff-Fehler — für ${SUPERVISOR.eurPerTask.toFixed(2)} € und ${SUPERVISOR.secondsPerTask} s Overhead pro Teilaufgabe.`,
    schedule: "Erwarteter Ablauf (ein Agent = eine Teilaufgabe zur Zeit)",
    criticalPath: "Kritischer Pfad",
    tableTask: "Teilaufgabe", tableAgent: "Agent", tableModel: "Modell", tableFail: "P(Fehler)/Versuch",
    tableSeconds: "Sekunden (erw.)", tableCost: "Kosten (erw.)",
    soloTitle: "Baseline: ein fähiger Generalist-Agent, alles sequenziell",
    soloBody: (lat, cost, succ) => `Latenz ${lat}, Kosten ${cost}, P(Erfolg) ${succ}, null Handoffs. Ein Team kann ihn bei Tempo und Preis schlagen — aber jeder Handoff zwischen Agenten ist eine neue Fehlerquelle.`,
    runMc: `▶ Monte Carlo ausführen (${MC_RUNS} simulierte Läufe)`,
    mcResult: (runs, rate, cost, lat) => `${runs} Läufe: ${rate} erfolgreich, mittlere Kosten ${cost}, mittlere Latenz ${lat}. Vergleiche mit den analytischen Werten oben — sie sollten nahe beieinander liegen.`,
    mcSampleOk: "Erster Stichprobenlauf: erfolgreich. Ereignisse:",
    mcSampleFail: "Erster Stichprobenlauf: FEHLGESCHLAGEN. Ereignisse:",
    mcClean: "keine Fehler, keine Retries — ein sauberer Lauf.",
    evFail: (t) => `✗ ${t} fehlgeschlagen`,
    evRetry: (t) => `↻ ${t} wird wiederholt`,
    evCaught: (t) => `🛡 Supervisor hat einen Fehler in ${t} abgefangen und behoben`,
    evHandoff: (t) => `✗ Handoff an ${t} hat Kontext verloren`,
    failing: "Es fehlt noch:",
    failLatency: `Latenz ≤ ${DEADLINE_S} s`, failCost: `Kosten ≤ ${BUDGET_EUR} €`,
    failSuccess: `P(Erfolg) ≥ ${pct(MIN_SUCCESS)}`,
    win: "🏆 Die Orchestrierung funktioniert: im Budget und in der Frist, zuverlässig genug. Beachte, was nötig war — Spezialisten, Parallelität und Fehlerbehandlung, nicht nur überall ein größeres Modell.",
    reset: "Zur naiven Konfiguration zurück",
    assumptions: `Deklariertes Modell: schnelles Modell = Dauer ×${MODELS.fast.durationFactor}, ${MODELS.fast.pricePer1k} €/1k Tokens, Fehler ${pct(MODELS.fast.baseError)} + Schwierigkeit×${MODELS.fast.errorSlope}; fähig = Dauer ×${MODELS.capable.durationFactor}, ${MODELS.capable.pricePer1k} €/1k Tokens, Fehler ${pct(MODELS.capable.baseError)} + Schwierigkeit×${MODELS.capable.errorSlope}. Passender Spezialist multipliziert Fehler mit ${ROLE_MATCH.error}, Dauer mit ${ROLE_MATCH.duration}; falsche Rolle mit ${ROLE_MISMATCH.error} / ${ROLE_MISMATCH.duration}. Jeder Handoff zwischen Agenten: ${pct(HANDOFF.error)} Fehlerchance, +${HANDOFF.delaySeconds} s, ${HANDOFF.tokens} Tokens. Latenz = Listen-Scheduling über den DAG (Agenten- und Parallel-Slot-Limits); Kosten = Token-Summe; P(Erfolg) = Produkt über Teilaufgaben und Handoffs (Unabhängigkeit angenommen).`,
    lesson: "Das Muster: Parallelität hilft nur abseits des kritischen Pfads, Spezialisten sind günstiger UND zuverlässiger, und Zuverlässigkeit ist multiplikativ — sieben Teilaufgaben zu je 95 % plus sieben Handoffs sind schon ein Münzwurf, den du nicht ausliefern würdest. Retries und ein Supervisor kaufen Zuverlässigkeit mit erwarteten Kosten und Latenz; ein fähiges Modell überall kauft sie zu einem viel höheren Preis. Echte Orchestratoren (und Agenten-Frameworks) treffen genau diese Abwägungen, mit unordentlicheren Zahlen.",
  },
};

const eur = (v: number) => `€${v.toFixed(2)}`;
const sec = (v: number) => `${v.toFixed(1)}s`;

export default function MultiAgentLab({ lang, onComplete }: LabProps) {
  const t = T[lang];
  const [assignment, setAssignment] = useState(INITIAL_ASSIGNMENT);
  const [modelByAgent, setModelByAgent] = useState<Record<string, ModelTier>>(
    () => Object.fromEntries(SCENARIO_AGENTS.map((a) => [a.id, "fast" as ModelTier])));
  const [maxParallel, setMaxParallel] = useState(1);
  const [retryOnce, setRetryOnce] = useState(false);
  const [supervisor, setSupervisor] = useState(false);
  const [selected, setSelected] = useState("build");
  const [mc, setMc] = useState<MonteCarloResult | null>(null);
  const [seed, setSeed] = useState(1);
  const doneRef = useRef(false);

  const cfg: OrchestrationConfig = useMemo(
    () => ({ assignment, modelByAgent, maxParallel, retryOnce, supervisor }),
    [assignment, modelByAgent, maxParallel, retryOnce, supervisor]);
  const result = useMemo(() => evaluate(SCENARIO_TASKS, SCENARIO_AGENTS, cfg), [cfg]);
  const solo = useMemo(() => evaluateSolo(SCENARIO_TASKS, retryOnce, supervisor), [retryOnce, supervisor]);

  const okLatency = result.latencySeconds <= DEADLINE_S;
  const okCost = result.costEur <= BUDGET_EUR;
  const okSuccess = result.pSuccess >= MIN_SUCCESS;
  const won = okLatency && okCost && okSuccess;

  useEffect(() => {
    if (won && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
  }, [won, onComplete]);

  const detailByTask = new Map(result.tasks.map((d) => [d.taskId, d]));
  const nodeX = (col: number) => 70 + col * 128;
  const nodeY = (row: number) => 62 + row * 104;

  const runMc = () => {
    setMc(monteCarlo(SCENARIO_TASKS, SCENARIO_AGENTS, cfg, MC_RUNS, seed * 7919));
    setSeed((s) => s + 1);
  };
  const reset = () => {
    setAssignment(INITIAL_ASSIGNMENT);
    setModelByAgent(Object.fromEntries(SCENARIO_AGENTS.map((a) => [a.id, "fast" as ModelTier])));
    setMaxParallel(1); setRetryOnce(false); setSupervisor(false); setMc(null);
  };

  const evText = (kind: string, taskId: string) =>
    kind === "fail" ? t.evFail(t.tasks[taskId])
    : kind === "retry" ? t.evRetry(t.tasks[taskId])
    : kind === "caught" ? t.evCaught(t.tasks[taskId])
    : t.evHandoff(t.tasks[taskId]);

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>

      <Stats items={[
        [`${t.latency} ${okLatency ? "✅" : "❌"}`, `${sec(result.latencySeconds)} / ${DEADLINE_S}s`],
        [`${t.cost} ${okCost ? "✅" : "❌"}`, `${eur(result.costEur)} / €${BUDGET_EUR}`],
        [`${t.success} ${okSuccess ? "✅" : "❌"}`, `${pct(result.pSuccess)} / ≥${pct(MIN_SUCCESS)}`],
        [t.tokens, `${Math.round(result.expectedTokens).toLocaleString()}`],
        [t.handoffs, `${result.handoffCount}`],
      ]} />
      {!won && (
        <p className="hint">{t.failing} {[
          !okLatency && t.failLatency, !okCost && t.failCost, !okSuccess && t.failSuccess,
        ].filter(Boolean).join(" · ")}</p>
      )}

      <div className="lab-grid">
        <div className="lab-stage">
          <svg className="explainer-svg" viewBox="0 0 640 250" role="img"
            aria-label={SCENARIO_TASKS.map((x) => t.tasks[x.id]).join(", ")}>
            {SCENARIO_TASKS.flatMap((task) => task.deps.map((dep) => {
              const a = NODE_POS[dep], b = NODE_POS[task.id];
              const cross = assignment[dep] !== assignment[task.id];
              return (
                <line key={`${dep}-${task.id}`}
                  x1={nodeX(a.col) + 52} y1={nodeY(a.row)} x2={nodeX(b.col) - 52} y2={nodeY(b.row)}
                  stroke={cross ? "#e17055" : "#00b894"} strokeWidth={2.5}
                  strokeDasharray={cross ? "5 4" : undefined} />
              );
            }))}
            {SCENARIO_TASKS.map((task) => {
              const p = NODE_POS[task.id];
              const d = detailByTask.get(task.id)!;
              return (
                <g key={task.id} onClick={() => setSelected(task.id)}
                  style={{ cursor: "pointer" }}>
                  <rect x={nodeX(p.col) - 52} y={nodeY(p.row) - 34} width={104} height={68} rx={12}
                    fill={selected === task.id ? "#efeaff" : "#fff"}
                    stroke={d.matched ? "#00b894" : "#e17055"}
                    strokeWidth={selected === task.id ? 4 : 2.5} />
                  <text x={nodeX(p.col)} y={nodeY(p.row) - 12} textAnchor="middle"
                    fontWeight={800} fontSize={13.5}>{t.tasks[task.id]}</text>
                  <text x={nodeX(p.col)} y={nodeY(p.row) + 6} textAnchor="middle" fontSize={11.5}>
                    {t.agents[d.agentId]} · {d.tier === "fast" ? t.fast : t.capable}
                  </text>
                  <text x={nodeX(p.col)} y={nodeY(p.row) + 23} textAnchor="middle" fontSize={11}>
                    {task.tool ? `🔌 ${task.tool}` : t.roles[task.role]}
                  </text>
                </g>
              );
            })}
          </svg>

          <h4>{t.schedule}</h4>
          {result.tasks.map((d) => (
            <div className="bar-row" key={d.taskId}>
              <span>{t.tasks[d.taskId]}</span>
              <div className="bar-track" style={{ position: "relative" }}>
                <div className="bar-fill" style={{
                  marginLeft: `${(d.start / result.latencySeconds) * 100}%`,
                  width: `${Math.max(2, ((d.end - d.start) / result.latencySeconds) * 100)}%`,
                  background: result.criticalPath.includes(d.taskId)
                    ? "linear-gradient(90deg,#e17055,#fdcb6e)" : undefined,
                }} />
              </div>
              <span>{sec(d.end - d.start)}</span>
            </div>
          ))}
          <p className="hint">{t.criticalPath}: {result.criticalPath.map((id) => t.tasks[id]).join(" → ")}
            {" "}({sec(result.criticalPathSeconds)})</p>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr>
                <th>{t.tableTask}</th><th>{t.tableAgent}</th><th>{t.tableModel}</th>
                <th>{t.tableFail}</th><th>{t.tableSeconds}</th><th>{t.tableCost}</th>
              </tr></thead>
              <tbody>
                {result.tasks.map((d) => (
                  <tr key={d.taskId} className={d.matched ? "row-ok" : "row-bad"}
                    onClick={() => setSelected(d.taskId)} style={{ cursor: "pointer" }}>
                    <td><strong>{t.tasks[d.taskId]}</strong></td>
                    <td>{t.agents[d.agentId]} ({d.matched ? t.matched : t.mismatched})</td>
                    <td>{d.tier === "fast" ? t.fast : t.capable}</td>
                    <td>{pct(d.pFailAttempt)}</td>
                    <td>{sec(d.expectedSeconds)}</td>
                    <td>{eur(d.costEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lab-note">
            <strong>{t.soloTitle}</strong>
            <p style={{ margin: "4px 0 0" }}>
              {t.soloBody(sec(solo.latencySeconds), eur(solo.costEur), pct(solo.pSuccess))}
            </p>
          </div>

          <div className="button-row">
            <button type="button" className="btn primary" onClick={runMc}>{t.runMc}</button>
            <button type="button" className="btn small ghost" onClick={reset}>{t.reset}</button>
          </div>
          {mc && (
            <div className="lab-note" aria-live="polite">
              <p style={{ margin: 0 }}>
                {t.mcResult(mc.runs, pct(mc.successRate), eur(mc.meanCostEur), sec(mc.meanLatencySeconds))}
              </p>
              <p style={{ margin: "6px 0 0" }}>
                <strong>{mc.sampleSuccess ? t.mcSampleOk : t.mcSampleFail}</strong>{" "}
                {mc.sampleEvents.length === 0
                  ? t.mcClean
                  : mc.sampleEvents.map((e) => evText(e.kind, e.taskId)).join(" · ")}
              </p>
            </div>
          )}
          {won && <p className="lab-win">{t.win}</p>}
        </div>

        <div className="lab-controls">
          <strong>{t.selectTask}</strong>
          <div className="chip-row" style={{ margin: 0 }}>
            {SCENARIO_TASKS.map((task) => (
              <button key={task.id} type="button"
                className={selected === task.id ? "chip selected" : "chip"}
                aria-pressed={selected === task.id}
                onClick={() => setSelected(task.id)}>
                {t.tasks[task.id]}
              </button>
            ))}
          </div>

          <strong>{t.assignTo}: {t.tasks[selected]}</strong>
          <div className="option-grid" style={{ margin: 0 }}>
            {SCENARIO_AGENTS.map((agent) => {
              const task = SCENARIO_TASKS.find((x) => x.id === selected)!;
              const match = agent.role === task.role;
              return (
                <button key={agent.id} type="button"
                  className={assignment[selected] === agent.id ? "option-card selected" : "option-card"}
                  aria-pressed={assignment[selected] === agent.id}
                  onClick={() => setAssignment((a) => ({ ...a, [selected]: agent.id }))}>
                  <strong>{t.agents[agent.id]}</strong>
                  <br /><span>{t.roles[agent.role]} · {match ? `✅ ${t.matched}` : `⚠️ ${t.mismatched}`}</span>
                </button>
              );
            })}
          </div>

          <strong>{t.modelOf}</strong>
          {SCENARIO_AGENTS.map((agent) => (
            <div key={agent.id} className="control">
              <span className="control-label">{t.agents[agent.id]} ({t.roles[agent.role]})</span>
              <div className="seg" role="group" aria-label={`${t.modelOf}: ${t.agents[agent.id]}`}>
                {(["fast", "capable"] as ModelTier[]).map((tier) => (
                  <button key={tier} type="button"
                    className={modelByAgent[agent.id] === tier ? "seg-btn active" : "seg-btn"}
                    aria-pressed={modelByAgent[agent.id] === tier}
                    style={{ minHeight: 40, padding: "9px 16px" }}
                    onClick={() => setModelByAgent((m) => ({ ...m, [agent.id]: tier }))}>
                    {tier === "fast" ? t.fast : t.capable}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <Seg label={t.parallel} value={maxParallel}
            options={[
              { value: 1, label: t.sequential },
              { value: 2, label: "2" },
              { value: 4, label: "4" },
            ]}
            onChange={setMaxParallel} />
          <Toggle label={t.retry} checked={retryOnce} onChange={setRetryOnce} />
          <p style={{ margin: 0 }}>{t.retryDesc}</p>
          <Toggle label={t.supervisor} checked={supervisor} onChange={setSupervisor} />
          <p style={{ margin: 0 }}>{t.supervisorDesc}</p>
        </div>
      </div>

      <p className="lab-note">{t.assumptions}</p>
      <p className="lab-note">{t.lesson}</p>
    </div>
  );
}
