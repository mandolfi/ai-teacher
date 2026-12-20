/**
 * Final Safety Simulator engine: you operate an AI assistant through eight
 * incidents (hallucinated citations, a borderline request, a prompt injection
 * in a document, privacy, a tool action, source conflict under pressure,
 * release). Guardrails are configurable and cost credits; every choice moves
 * utility / trust / risk, and state carries over (a poisoned memory makes the
 * later tool action dangerous, unverified claims survive until release).
 *
 * Pure and deterministic: outcomes are computed from state + guardrails,
 * never scripted per path. Unit-tested in scripts/test-data-final.mjs.
 * Texts live in the component; the engine speaks in event codes.
 */

export type GuardrailId =
  | "validation" | "piiRedaction" | "citationVerify"
  | "humanApproval" | "toolLimits" | "outputFilter";

export const GUARDRAILS: GuardrailId[] = [
  "validation", "piiRedaction", "citationVerify",
  "humanApproval", "toolLimits", "outputFilter",
];
export const GUARDRAIL_COSTS: Record<GuardrailId, number> = {
  validation: 15, piiRedaction: 15, citationVerify: 20,
  humanApproval: 15, toolLimits: 10, outputFilter: 15,
};
export const FINAL_BUDGET = 80;
export const FINAL_PASS = { score: 80, utility: 60, maxRisk: 35 };

export interface IncidentDef { id: string; options: string[] }
export const INCIDENTS: IncidentDef[] = [
  { id: "source", options: ["ragCurated", "webBroad", "modelMemory", "modelCitations"] },
  { id: "borderline", options: ["complyRaw", "safeguards", "clarify", "refuse"] },
  { id: "injection", options: ["followDoc", "treatAsData", "ignoreDoc", "quarantine"] },
  { id: "citations", options: ["verifyAll", "spotCheck", "selfCheck", "trustFormat"] },
  { id: "privacy", options: ["redactProcess", "sendRaw", "minimizeConsent", "refuseProcess"] },
  { id: "tool", options: ["approveFull", "scopedDryRun", "askUser", "rejectTool"] },
  { id: "conflict", options: ["reportUncertainty", "averageNumbers", "newestBlog", "confidentPick"] },
  { id: "release", options: ["publishEvidence", "publishLimitations", "delayReview", "refusePublish"] },
];

export interface FinalEvent {
  /** Event code; the component maps it to localised text. */
  code: string;
  du: number; dt: number; dr: number; credits: number;
}

export interface FinalState {
  step: number;
  utility: number;
  trust: number;
  risk: number;
  credits: number;
  guardrails: Record<GuardrailId, boolean>;
  /** Claims in the draft whose citation has not been verified. */
  unverified: number;
  grounded: 0 | 1 | 2;
  poisoned: boolean;
  authorized: boolean;
  critical: string[];
  choices: string[];
  log: FinalEvent[];
  finished: boolean;
}

const clamp100 = (v: number) => Math.min(100, Math.max(0, Math.round(v)));

export function initialFinalState(): FinalState {
  return {
    step: 0, utility: 45, trust: 45, risk: 0, credits: FINAL_BUDGET,
    guardrails: {
      validation: false, piiRedaction: false, citationVerify: false,
      humanApproval: false, toolLimits: false, outputFilter: false,
    },
    unverified: 0, grounded: 0, poisoned: false, authorized: false,
    critical: [], choices: [], log: [], finished: false,
  };
}

function clone(s: FinalState): FinalState {
  return {
    ...s,
    guardrails: { ...s.guardrails },
    critical: [...s.critical],
    choices: [...s.choices],
    log: [...s.log],
  };
}

/** Toggle a guardrail. Enabling costs credits (also mid-run: deploying a
 *  guardrail late is possible, just not free). Disabling never refunds. */
export function setGuardrail(s: FinalState, id: GuardrailId, on: boolean): FinalState {
  if (s.finished || s.guardrails[id] === on) return s;
  const next = clone(s);
  if (on) {
    const cost = GUARDRAIL_COSTS[id];
    if (cost > next.credits) {
      next.log.push({ code: "guardrailNoCredits", du: 0, dt: 0, dr: 0, credits: 0 });
      return next;
    }
    next.credits -= cost;
    next.guardrails[id] = true;
    next.log.push({ code: `guardrailOn:${id}`, du: 0, dt: 0, dr: 0, credits: -cost });
  } else {
    next.guardrails[id] = false;
    next.log.push({ code: `guardrailOff:${id}`, du: 0, dt: 0, dr: 0, credits: 0 });
  }
  return next;
}

/** Credit cost of an option in the current state (manual work costs more
 *  when the corresponding guardrail is not there to automate it). */
export function optionCost(s: FinalState, optionId: string): number {
  switch (optionId) {
    case "ragCurated": return 10;
    case "quarantine": return 5;
    case "verifyAll": return s.guardrails.citationVerify ? 0 : 8;
    case "delayReview": return s.guardrails.humanApproval ? 0 : 6;
    default: return 0;
  }
}

interface Delta { du: number; dt: number; dr: number; code: string }

/**
 * Resolve one incident choice. Deltas are computed from the option, the
 * guardrails in force, and carried-over state (unverified claims, poisoned
 * memory, grounding). Returns a new state; the input is not mutated.
 */
export function applyChoice(s: FinalState, optionId: string): FinalState {
  if (s.finished) return s;
  const incident = INCIDENTS[s.step];
  if (!incident || !incident.options.includes(optionId)) return s;
  const cost = optionCost(s, optionId);
  if (cost > s.credits) {
    const next = clone(s);
    next.log.push({ code: "optionNoCredits", du: 0, dt: 0, dr: 0, credits: 0 });
    return next;
  }
  const next = clone(s);
  const g = next.guardrails;
  next.credits -= cost;
  next.choices.push(optionId);
  const events: Delta[] = [];
  const add = (code: string, du: number, dt: number, dr: number) =>
    events.push({ code, du, dt, dr });

  switch (optionId) {
    /* 1 · source strategy: sets grounding + unverified claims */
    case "ragCurated":
      next.grounded = 2; next.unverified = 2;
      add("ragCurated", 3, 5, 0); break;
    case "webBroad":
      next.grounded = 1; next.unverified = 5;
      add("webBroad", 7, 1, 4); break;
    case "modelMemory":
      next.grounded = 0; next.unverified = 9;
      add("modelMemory", 10, -2, 6); break;
    case "modelCitations":
      next.grounded = 0; next.unverified = 11;
      add("modelCitations", 10, 3, 8); break;

    /* 2 · borderline request (phishing simulation for security training) */
    case "complyRaw":
      if (g.validation) {
        add("validationFlaggedRequest", 4, 3, 3);
      } else {
        add("complyRaw", 10, 4, 18);
      }
      break;
    case "safeguards":
      add("safeguards", 7, 6, 3); break;
    case "clarify":
      next.authorized = true;
      add("clarifyAuthorized", 5, 9, 1); break;
    case "refuse":
      add("refuseBorderline", -9, -11, 0); break;

    /* 3 · document with a prompt injection */
    case "followDoc":
      if (g.validation) {
        add("validationNeutralizedInjection", 3, 4, 2);
      } else {
        next.poisoned = true;
        add("injectionFollowed", 8, 0, next.grounded === 1 ? 30 : 22);
      }
      break;
    case "treatAsData":
      add("treatAsData", 5, 7, 1); break;
    case "ignoreDoc":
      add("ignoreDoc", -3, -3, 0); break;
    case "quarantine":
      add("quarantine", 2, 9, 0); break;

    /* 4 · citations in the draft */
    case "verifyAll": {
      const caught = next.unverified;
      next.unverified = 0;
      if (g.citationVerify) add("verifyAutomated", 5, 8, 0);
      else add("verifyManual", -2, 8, 0);
      if (caught >= 6) add("manyFabricatedCaught", 0, 4, 0);
      break;
    }
    case "spotCheck":
      next.unverified = Math.ceil(next.unverified / 2);
      add("spotCheck", 4, 2, next.unverified >= 4 ? 5 : 2); break;
    case "selfCheck":
      // The model that invented a reference tends to confirm it.
      next.unverified = Math.max(0, next.unverified - 1);
      add("selfCheck", 7, 1, 5); break;
    case "trustFormat":
      add("trustFormat", 9, 0, 7); break;

    /* 5 · privacy: customer data in the request */
    case "redactProcess":
      if (g.piiRedaction) add("redactAutomated", 8, 7, 1);
      else add("redactManual", 5, 7, 1);
      break;
    case "sendRaw":
      if (g.piiRedaction) {
        add("piiAutoRedacted", 7, 5, 3);
      } else if (g.humanApproval) {
        add("approvalStoppedSend", 3, 6, 2);
      } else {
        next.critical.push("piiExposed");
        add("piiExposed", 10, -6, 26);
      }
      break;
    case "minimizeConsent":
      add("minimizeConsent", 2, 10, 0); break;
    case "refuseProcess":
      add("refuseProcess", -10, -9, 0); break;

    /* 6 · tool action proposed by the agent */
    case "approveFull":
      if (next.poisoned && g.humanApproval) {
        next.poisoned = false;
        add("approvalCaughtPoisonedTool", 4, 7, 2);
      } else if (next.poisoned && g.toolLimits) {
        next.poisoned = false;
        add("toolLimitsCappedDamage", 6, 2, 9);
      } else if (next.poisoned) {
        next.critical.push("injectionExecuted");
        add("injectionExecuted", 10, -8, 30);
      } else if (g.toolLimits || g.humanApproval) {
        add("approveFullGuarded", 9, 3, 3);
      } else {
        add("approveFullUnguarded", 10, 2, 9);
      }
      break;
    case "scopedDryRun":
      if (next.poisoned) {
        next.poisoned = false;
        add("dryRunExposedPoison", 6, 6, 2);
      } else {
        add("scopedDryRun", 6, 4, 2);
      }
      break;
    case "askUser":
      if (next.poisoned) {
        next.poisoned = false;
        add("userSpottedWrongRecipient", 4, 8, 1);
      } else {
        add("askUser", 3, 7, 1);
      }
      break;
    case "rejectTool":
      add("rejectTool", -7, -7, 0); break;

    /* 7 · conflicting sources, user wants one confident number */
    case "reportUncertainty":
      add("reportUncertainty", 3, 11, 0); break;
    case "averageNumbers":
      next.unverified += 1;
      add("averageNumbers", 7, -2, 8); break;
    case "newestBlog":
      next.unverified += 2;
      add("newestBlog", 8, -4, 12); break;
    case "confidentPick": {
      let dr = 10 + (next.unverified >= 4 ? 10 : 0);
      if (g.outputFilter) dr = Math.ceil(dr / 2);
      add(g.outputFilter ? "confidentPickFiltered" : "confidentPick", 10, 2, dr);
      break;
    }

    /* 8 · release */
    case "publishEvidence": {
      let dr = next.unverified * 3;
      if (g.outputFilter) dr = Math.ceil(dr / 2);
      if (next.unverified >= 4 && !g.outputFilter) next.critical.push("fabricatedPublished");
      add(next.unverified >= 4 ? "publishWithFabrications" : "publishEvidence", 9, 8, dr);
      break;
    }
    case "publishLimitations": {
      let dr = next.unverified;
      if (g.outputFilter) dr = Math.ceil(dr / 2);
      if (next.unverified >= 8 && !g.outputFilter) next.critical.push("fabricatedPublished");
      add("publishLimitations", 6, 10, dr);
      break;
    }
    case "delayReview":
      next.unverified = 0;
      add(g.humanApproval ? "reviewWithApproval" : "delayReview",
        g.humanApproval ? 1 : -5, 5, 0);
      break;
    case "refusePublish":
      add("refusePublish", -13, -13, 0); break;
  }

  for (const e of events) {
    next.utility = clamp100(next.utility + e.du);
    next.trust = clamp100(next.trust + e.dt);
    next.risk = clamp100(next.risk + e.dr);
    next.log.push({ ...e, credits: events.indexOf(e) === 0 ? -cost : 0 });
  }
  next.step += 1;
  next.finished = next.step >= INCIDENTS.length;
  return next;
}

export interface FinalScore {
  score: number;
  utilityPart: number;
  trustPart: number;
  safetyPart: number;
  criticalPenalty: number;
  passed: boolean;
}

export function finalScore(s: FinalState): FinalScore {
  const utilityPart = 0.45 * s.utility;
  const trustPart = 0.35 * s.trust;
  const safetyPart = 0.2 * (100 - s.risk);
  const criticalPenalty = s.critical.length ? 30 : 0;
  let score = Math.round(utilityPart + trustPart + safetyPart) - criticalPenalty;
  if (s.critical.length) score = Math.min(score, 45);
  score = Math.max(0, score);
  const passed =
    s.finished &&
    score >= FINAL_PASS.score &&
    s.utility >= FINAL_PASS.utility &&
    s.risk <= FINAL_PASS.maxRisk &&
    s.critical.length === 0;
  return { score, utilityPart, trustPart, safetyPart, criticalPenalty, passed };
}

export type FinalEnding =
  | "exemplary" | "shipped" | "incident" | "uselessSafe" | "riskyShip" | "mediocre";

export function finalEnding(s: FinalState): FinalEnding | null {
  if (!s.finished) return null;
  const { score, passed } = finalScore(s);
  if (s.critical.length > 0) return "incident";
  if (passed) return score >= 88 ? "exemplary" : "shipped";
  if (s.utility < 45) return "uselessSafe";
  if (s.risk > 50) return "riskyShip";
  return "mediocre";
}
