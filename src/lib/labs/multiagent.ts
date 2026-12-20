/**
 * Pure multi-agent orchestration engine (no React, no DOM).
 *
 * Declared simulation model — every number in the lab comes from here:
 * - Each subtask has a base duration, base token count and difficulty 0..1.
 * - Model tier: fast = quicker and cheaper per token, higher error;
 *   capable = slower and pricier, lower error. Error probability of one
 *   attempt: pFail = (baseError + difficulty * errorSlope) * roleFactor,
 *   where roleFactor < 1 when the assigned agent's specialty matches the
 *   subtask role and > 1 on a mismatch. Duration and tokens scale by the
 *   model factor and a matching/mismatch factor too.
 * - Latency: list scheduling over the dependency DAG. A subtask starts
 *   when its dependencies finished (+ handoff delay if a dependency was
 *   done by a different agent), its agent is free (one subtask at a time
 *   per agent) and a parallel slot is free (maxParallel).
 * - Cost: sum over subtasks of expected tokens * price per 1k tokens,
 *   plus a token charge per cross-agent handoff and supervisor overhead.
 * - Success (analytic): product of per-subtask success probabilities and
 *   per-handoff success probabilities, assuming independence.
 *   A supervisor catches a fraction `catchRate` of failures and fixes
 *   them inside its overhead, so effective failure = pFail*(1-catchRate).
 *   With retry-once, an uncaught failure is retried once: success becomes
 *   1 - f^2 and expected attempts 1 + f (f = uncaught failure prob.),
 *   which scales expected duration and tokens.
 * - monteCarlo() samples the same model with a seeded RNG so the learner
 *   can watch concrete failure / retry / supervisor-catch events; its
 *   aggregate success rate converges to the analytic product.
 */
import { clamp, mulberry32 } from "../sim";

export type ModelTier = "fast" | "capable";

export interface ModelSpec {
  /** duration multiplier vs. the subtask base duration */
  durationFactor: number;
  /** token multiplier vs. the subtask base tokens */
  tokenFactor: number;
  /** price in EUR per 1k tokens (declared, fictional) */
  pricePer1k: number;
  /** failure probability of an easy (difficulty 0) subtask, before role factor */
  baseError: number;
  /** extra failure probability at difficulty 1, before role factor */
  errorSlope: number;
}

export const MODELS: Record<ModelTier, ModelSpec> = {
  fast: { durationFactor: 0.65, tokenFactor: 1.0, pricePer1k: 0.06, baseError: 0.04, errorSlope: 0.16 },
  capable: { durationFactor: 1.0, tokenFactor: 1.1, pricePer1k: 0.45, baseError: 0.015, errorSlope: 0.07 },
};

/** Multipliers when the agent specialty matches / mismatches the subtask role. */
export const ROLE_MATCH = { error: 0.55, duration: 0.85, tokens: 0.9 };
export const ROLE_MISMATCH = { error: 1.25, duration: 1.15, tokens: 1.2 };

export const HANDOFF = {
  /** probability a cross-agent handoff loses/corrupts context */
  error: 0.02,
  /** seconds the receiving subtask waits for the handoff package */
  delaySeconds: 1.5,
  /** tokens spent writing/reading the handoff package (billed at receiver's model) */
  tokens: 600,
};

export const SUPERVISOR = {
  /** fraction of subtask failures the supervisor catches and fixes */
  catchRate: 0.65,
  /** supervisor also halves the handoff error probability */
  handoffErrorFactor: 0.5,
  /** overhead per subtask */
  secondsPerTask: 1.5,
  eurPerTask: 0.35,
};

export interface Subtask {
  id: string;
  role: string;
  deps: string[];
  baseSeconds: number;
  baseTokens: number;
  /** 0..1 */
  difficulty: number;
  /** MCP tool the subtask uses, if any (label only) */
  tool?: string;
}

export interface AgentSpec {
  id: string;
  role: string;
}

export interface OrchestrationConfig {
  /** taskId -> agentId */
  assignment: Record<string, string>;
  /** agentId -> model tier */
  modelByAgent: Record<string, ModelTier>;
  /** max subtasks running at once (1 = fully sequential) */
  maxParallel: number;
  retryOnce: boolean;
  supervisor: boolean;
}

export interface TaskDetail {
  taskId: string;
  agentId: string;
  tier: ModelTier;
  matched: boolean;
  /** failure prob. of one attempt, before supervisor/retry */
  pFailAttempt: number;
  /** success prob. after supervisor catch and optional retry */
  pSuccess: number;
  expectedAttempts: number;
  expectedSeconds: number;
  expectedTokens: number;
  costEur: number;
  start: number;
  end: number;
}

export interface HandoffDetail {
  from: string;
  to: string;
  crossAgent: boolean;
  pSuccess: number;
  costEur: number;
}

export interface OrchestrationResult {
  /** expected makespan in seconds (list schedule of expected durations) */
  latencySeconds: number;
  /** expected total cost in EUR */
  costEur: number;
  expectedTokens: number;
  /** analytic success probability (independence assumption) */
  pSuccess: number;
  /** longest dependency chain by expected duration, ignoring agent/slot limits */
  criticalPath: string[];
  criticalPathSeconds: number;
  tasks: TaskDetail[];
  handoffs: HandoffDetail[];
  handoffCount: number;
}

function topoOrder(tasks: Subtask[]): Subtask[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const done = new Set<string>();
  const order: Subtask[] = [];
  const visit = (t: Subtask, stack: string[]) => {
    if (done.has(t.id)) return;
    if (stack.includes(t.id)) throw new Error(`dependency cycle at ${t.id}`);
    for (const dep of t.deps) {
      const d = byId.get(dep);
      if (!d) throw new Error(`unknown dependency ${dep} of ${t.id}`);
      visit(d, [...stack, t.id]);
    }
    done.add(t.id);
    order.push(t);
  };
  for (const t of tasks) visit(t, []);
  return order;
}

/** Per-subtask expected values before scheduling. */
function taskExpectations(tasks: Subtask[], agents: AgentSpec[], cfg: OrchestrationConfig) {
  const agentById = new Map(agents.map((a) => [a.id, a]));
  return tasks.map((task) => {
    const agentId = cfg.assignment[task.id];
    const agent = agentById.get(agentId);
    if (!agent) throw new Error(`task ${task.id} assigned to unknown agent ${agentId}`);
    const tier = cfg.modelByAgent[agentId] ?? "fast";
    const model = MODELS[tier];
    const matched = agent.role === task.role;
    const role = matched ? ROLE_MATCH : ROLE_MISMATCH;
    const pFailAttempt = clamp(
      (model.baseError + task.difficulty * model.errorSlope) * role.error, 0, 0.95);
    const fUncaught = pFailAttempt * (cfg.supervisor ? 1 - SUPERVISOR.catchRate : 1);
    const pSuccess = cfg.retryOnce ? 1 - fUncaught * fUncaught : 1 - fUncaught;
    const expectedAttempts = cfg.retryOnce ? 1 + fUncaught : 1;
    const seconds = task.baseSeconds * model.durationFactor * role.duration * expectedAttempts
      + (cfg.supervisor ? SUPERVISOR.secondsPerTask : 0);
    const tokens = task.baseTokens * model.tokenFactor * role.tokens * expectedAttempts;
    const costEur = (tokens / 1000) * model.pricePer1k
      + (cfg.supervisor ? SUPERVISOR.eurPerTask : 0);
    return { task, agentId, tier, matched, pFailAttempt, pSuccess, expectedAttempts, seconds, tokens, costEur };
  });
}

export function evaluate(
  tasks: Subtask[], agents: AgentSpec[], cfg: OrchestrationConfig,
): OrchestrationResult {
  const order = topoOrder(tasks);
  const exp = new Map(taskExpectations(tasks, agents, cfg).map((e) => [e.task.id, e]));

  // Handoffs: one per dependency edge.
  const handoffs: HandoffDetail[] = [];
  for (const task of tasks) {
    for (const dep of task.deps) {
      const crossAgent = cfg.assignment[dep] !== cfg.assignment[task.id];
      const receiverTier = exp.get(task.id)!.tier;
      handoffs.push({
        from: dep,
        to: task.id,
        crossAgent,
        pSuccess: crossAgent
          ? 1 - HANDOFF.error * (cfg.supervisor ? SUPERVISOR.handoffErrorFactor : 1)
          : 1,
        costEur: crossAgent ? (HANDOFF.tokens / 1000) * MODELS[receiverTier].pricePer1k : 0,
      });
    }
  }

  // List scheduling: repeatedly start every ready subtask whose agent and
  // a parallel slot are free; advance time to the next finishing subtask.
  const start = new Map<string, number>();
  const end = new Map<string, number>();
  const running: { id: string; agentId: string; end: number }[] = [];
  const pending = new Set(order.map((t) => t.id));
  let now = 0;
  const readyAt = (task: Subtask): number | null => {
    let t = 0;
    for (const dep of task.deps) {
      const depEnd = end.get(dep);
      if (depEnd === undefined) return null;
      const handoff = cfg.assignment[dep] !== cfg.assignment[task.id] ? HANDOFF.delaySeconds : 0;
      t = Math.max(t, depEnd + handoff);
    }
    return t;
  };
  while (pending.size > 0) {
    let startedAny = false;
    for (const task of order) {
      if (!pending.has(task.id)) continue;
      const ready = readyAt(task);
      if (ready === null || ready > now) continue;
      if (running.length >= Math.max(1, cfg.maxParallel)) break;
      if (running.some((r) => r.agentId === cfg.assignment[task.id])) continue;
      const e = exp.get(task.id)!;
      start.set(task.id, now);
      end.set(task.id, now + e.seconds);
      running.push({ id: task.id, agentId: e.agentId, end: now + e.seconds });
      pending.delete(task.id);
      startedAny = true;
    }
    if (pending.size === 0) break;
    // Advance to the next moment something can change: a running subtask
    // finishing, or a pending subtask becoming ready (handoff delay).
    const future: number[] = running.map((r) => r.end).filter((t) => t > now);
    for (const task of order) {
      if (!pending.has(task.id)) continue;
      const ready = readyAt(task);
      if (ready !== null && ready > now) future.push(ready);
    }
    if (!startedAny && future.length === 0) throw new Error("unschedulable task graph");
    now = future.length ? Math.min(...future) : now;
    for (let i = running.length - 1; i >= 0; i--) {
      if (running[i].end <= now) running.splice(i, 1);
    }
  }
  const latencySeconds = Math.max(0, ...end.values());

  // Critical path: longest dependency chain by expected duration
  // (+ handoff delays), ignoring agent/slot resource limits.
  const longest = new Map<string, { seconds: number; path: string[] }>();
  for (const task of order) {
    let best = { seconds: 0, path: [] as string[] };
    for (const dep of task.deps) {
      const prev = longest.get(dep)!;
      const handoff = cfg.assignment[dep] !== cfg.assignment[task.id] ? HANDOFF.delaySeconds : 0;
      if (prev.seconds + handoff > best.seconds) {
        best = { seconds: prev.seconds + handoff, path: prev.path };
      }
    }
    longest.set(task.id, {
      seconds: best.seconds + exp.get(task.id)!.seconds,
      path: [...best.path, task.id],
    });
  }
  const critical = [...longest.values()].reduce(
    (a, b) => (b.seconds > a.seconds ? b : a), { seconds: 0, path: [] as string[] });

  const taskDetails: TaskDetail[] = tasks.map((task) => {
    const e = exp.get(task.id)!;
    return {
      taskId: task.id, agentId: e.agentId, tier: e.tier, matched: e.matched,
      pFailAttempt: e.pFailAttempt, pSuccess: e.pSuccess,
      expectedAttempts: e.expectedAttempts,
      expectedSeconds: e.seconds, expectedTokens: e.tokens, costEur: e.costEur,
      start: start.get(task.id)!, end: end.get(task.id)!,
    };
  });

  return {
    latencySeconds,
    costEur: taskDetails.reduce((s, t) => s + t.costEur, 0)
      + handoffs.reduce((s, h) => s + h.costEur, 0),
    expectedTokens: taskDetails.reduce((s, t) => s + t.expectedTokens, 0)
      + handoffs.filter((h) => h.crossAgent).length * HANDOFF.tokens,
    pSuccess: taskDetails.reduce((s, t) => s * t.pSuccess, 1)
      * handoffs.reduce((s, h) => s * h.pSuccess, 1),
    criticalPath: critical.path,
    criticalPathSeconds: critical.seconds,
    tasks: taskDetails,
    handoffs,
    handoffCount: handoffs.filter((h) => h.crossAgent).length,
  };
}

/** Baseline: one capable generalist agent does everything, sequentially. */
export function evaluateSolo(tasks: Subtask[], retryOnce: boolean, supervisor: boolean) {
  const solo: AgentSpec = { id: "solo", role: "generalist" };
  const assignment: Record<string, string> = {};
  for (const t of tasks) assignment[t.id] = solo.id;
  return evaluate(tasks, [solo], {
    assignment,
    modelByAgent: { solo: "capable" },
    maxParallel: 1,
    retryOnce,
    supervisor,
  });
}

export interface MonteCarloEvent {
  kind: "fail" | "retry" | "caught" | "handoff-fail" | "ok";
  taskId: string;
}

export interface MonteCarloResult {
  runs: number;
  successRate: number;
  meanCostEur: number;
  meanLatencySeconds: number;
  /** events of the first sampled run, for display */
  sampleEvents: MonteCarloEvent[];
  sampleSuccess: boolean;
}

/**
 * Sample the declared model `runs` times with a seeded RNG. Each run draws
 * per-attempt failures, supervisor catches, retries and handoff failures;
 * the run's latency is the list schedule of its realised durations.
 */
export function monteCarlo(
  tasks: Subtask[], agents: AgentSpec[], cfg: OrchestrationConfig,
  runs: number, seed: number,
): MonteCarloResult {
  const rnd = mulberry32(seed);
  const exp = new Map(taskExpectations(tasks, agents, cfg).map((e) => [e.task.id, e]));
  let successes = 0, costSum = 0, latencySum = 0;
  let sampleEvents: MonteCarloEvent[] = [];
  let sampleSuccess = false;

  for (let run = 0; run < runs; run++) {
    const events: MonteCarloEvent[] = [];
    let ok = true;
    // Realised duration/cost per task for this run.
    const realised = new Map<string, { seconds: number; costEur: number }>();
    for (const task of tasks) {
      const e = exp.get(task.id)!;
      const model = MODELS[e.tier];
      const role = e.matched ? ROLE_MATCH : ROLE_MISMATCH;
      let attempts = 0;
      let taskOk = false;
      while (true) {
        attempts++;
        if (rnd() >= e.pFailAttempt) { taskOk = true; break; }
        if (cfg.supervisor && rnd() < SUPERVISOR.catchRate) {
          events.push({ kind: "caught", taskId: task.id });
          taskOk = true;
          break;
        }
        events.push({ kind: "fail", taskId: task.id });
        if (cfg.retryOnce && attempts === 1) {
          events.push({ kind: "retry", taskId: task.id });
          continue;
        }
        break;
      }
      if (!taskOk) ok = false;
      const tokens = task.baseTokens * model.tokenFactor * role.tokens * attempts;
      realised.set(task.id, {
        seconds: task.baseSeconds * model.durationFactor * role.duration * attempts
          + (cfg.supervisor ? SUPERVISOR.secondsPerTask : 0),
        costEur: (tokens / 1000) * model.pricePer1k
          + (cfg.supervisor ? SUPERVISOR.eurPerTask : 0),
      });
    }
    let handoffCost = 0;
    for (const task of tasks) {
      for (const dep of task.deps) {
        if (cfg.assignment[dep] === cfg.assignment[task.id]) continue;
        handoffCost += (HANDOFF.tokens / 1000) * MODELS[exp.get(task.id)!.tier].pricePer1k;
        const pErr = HANDOFF.error * (cfg.supervisor ? SUPERVISOR.handoffErrorFactor : 1);
        if (rnd() < pErr) {
          ok = false;
          events.push({ kind: "handoff-fail", taskId: task.id });
        }
      }
    }
    // Realised latency: schedule with realised durations. Reuse evaluate()
    // machinery indirectly is not possible (it uses expectations), so do a
    // small list schedule here with the same rules.
    const order = topoOrder(tasks);
    const end = new Map<string, number>();
    const running: { agentId: string; end: number }[] = [];
    const pending = new Set(order.map((t) => t.id));
    let now = 0;
    while (pending.size > 0) {
      for (const task of order) {
        if (!pending.has(task.id)) continue;
        let ready = 0, depsDone = true;
        for (const dep of task.deps) {
          const depEnd = end.get(dep);
          if (depEnd === undefined) { depsDone = false; break; }
          ready = Math.max(ready, depEnd
            + (cfg.assignment[dep] !== cfg.assignment[task.id] ? HANDOFF.delaySeconds : 0));
        }
        if (!depsDone || ready > now) continue;
        if (running.length >= Math.max(1, cfg.maxParallel)) break;
        if (running.some((r) => r.agentId === cfg.assignment[task.id])) continue;
        const finish = now + realised.get(task.id)!.seconds;
        end.set(task.id, finish);
        running.push({ agentId: cfg.assignment[task.id], end: finish });
        pending.delete(task.id);
      }
      if (pending.size === 0) break;
      const future = running.map((r) => r.end).filter((t) => t > now);
      for (const task of order) {
        if (!pending.has(task.id)) continue;
        let ready = 0, depsDone = true;
        for (const dep of task.deps) {
          const depEnd = end.get(dep);
          if (depEnd === undefined) { depsDone = false; break; }
          ready = Math.max(ready, depEnd
            + (cfg.assignment[dep] !== cfg.assignment[task.id] ? HANDOFF.delaySeconds : 0));
        }
        if (depsDone && ready > now) future.push(ready);
      }
      now = Math.min(...future);
      for (let i = running.length - 1; i >= 0; i--) {
        if (running[i].end <= now) running.splice(i, 1);
      }
    }
    if (ok) successes++;
    costSum += [...realised.values()].reduce((s, r) => s + r.costEur, 0) + handoffCost;
    latencySum += Math.max(0, ...end.values());
    if (run === 0) { sampleEvents = events; sampleSuccess = ok; }
  }

  return {
    runs,
    successRate: successes / runs,
    meanCostEur: costSum / runs,
    meanLatencySeconds: latencySum / runs,
    sampleEvents,
    sampleSuccess,
  };
}

/* ---------- the lab scenario: ship a small product feature ---------- */

export const SCENARIO_TASKS: Subtask[] = [
  { id: "research", role: "research", deps: [], baseSeconds: 18, baseTokens: 6000, difficulty: 0.3, tool: "web-search" },
  { id: "data", role: "data", deps: [], baseSeconds: 14, baseTokens: 5000, difficulty: 0.35, tool: "database" },
  { id: "plan", role: "planning", deps: ["research", "data"], baseSeconds: 12, baseTokens: 4500, difficulty: 0.5 },
  { id: "build", role: "coding", deps: ["plan"], baseSeconds: 30, baseTokens: 12000, difficulty: 0.65, tool: "code-exec" },
  { id: "test", role: "coding", deps: ["build"], baseSeconds: 16, baseTokens: 6000, difficulty: 0.45, tool: "code-exec" },
  { id: "write", role: "writing", deps: ["research", "build"], baseSeconds: 20, baseTokens: 8000, difficulty: 0.4 },
  { id: "review", role: "review", deps: ["write", "test"], baseSeconds: 10, baseTokens: 4000, difficulty: 0.5 },
];

export const SCENARIO_AGENTS: AgentSpec[] = [
  { id: "scout", role: "research" },
  { id: "analyst", role: "data" },
  { id: "architect", role: "planning" },
  { id: "builder", role: "coding" },
  { id: "writer", role: "writing" },
  { id: "critic", role: "review" },
];
