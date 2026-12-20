import type { Concept, PathStep } from "../types";
import { CH01 } from "./ch01";
import { CH02 } from "./ch02";
import { CH03 } from "./ch03";
import { CH04 } from "./ch04";
import { CH05 } from "./ch05";
import { CH06 } from "./ch06";
import { CH07 } from "./ch07";
import { CH08 } from "./ch08";
import { CH09 } from "./ch09";
import { CH10 } from "./ch10";

/**
 * All lesson content lives in the chXX.ts data files, separated from code.
 * 10 chapters × 10 concepts = 100 lessons, each in EN / IT / DE.
 */
export const CONCEPTS: Concept[] = [
  ...CH01, ...CH02, ...CH03, ...CH04, ...CH05,
  ...CH06, ...CH07, ...CH08, ...CH09, ...CH10,
];

export const CONCEPT_BY_ID: Record<string, Concept> = Object.fromEntries(
  CONCEPTS.map((c) => [c.id, c]),
);

/**
 * The journey: 100 lessons + 6 challenge levels.
 * Challenges sit after the chapters they exercise:
 * data lab (ch.1), KNN + decision tree (ch.3), neural network (ch.4),
 * agent design (ch.7), final boss (ch.10).
 */
const CHALLENGE_AFTER: Record<number, PathStep[]> = {
  0: [{ kind: "challenge", challengeId: "data-lab" }],
  2: [
    { kind: "challenge", challengeId: "knn" },
    { kind: "challenge", challengeId: "tree" },
  ],
  3: [{ kind: "challenge", challengeId: "neural" }],
  6: [{ kind: "challenge", challengeId: "agent" }],
  9: [{ kind: "challenge", challengeId: "final" }],
};

export const PATH: PathStep[] = CONCEPTS.flatMap((concept, i) => {
  const steps: PathStep[] = [{ kind: "lesson", conceptId: concept.id }];
  const isLastOfChapter = i === CONCEPTS.length - 1 || CONCEPTS[i + 1].chapter !== concept.chapter;
  if (isLastOfChapter && CHALLENGE_AFTER[concept.chapter]) {
    steps.push(...CHALLENGE_AFTER[concept.chapter]);
  }
  return steps;
});

export function stepKey(step: PathStep): string {
  return step.kind === "lesson" ? `lesson:${step.conceptId}` : `challenge:${step.challengeId}`;
}
