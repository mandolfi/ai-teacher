import type { Concept, PathStep } from "../types";
import { LABS_BY_CHAPTER } from "../labs";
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
 * The journey: 100 lessons + the interactive lab challenges that close
 * each chapter (the labs ARE the chapter-end challenges; there is no
 * separate Labs section and no questionnaire challenges).
 */
export const PATH: PathStep[] = CONCEPTS.flatMap((concept, i) => {
  const steps: PathStep[] = [{ kind: "lesson", conceptId: concept.id }];
  const isLastOfChapter = i === CONCEPTS.length - 1 || CONCEPTS[i + 1].chapter !== concept.chapter;
  if (isLastOfChapter) {
    for (const lab of LABS_BY_CHAPTER[concept.chapter] ?? []) {
      steps.push({ kind: "lab", labId: lab.id });
    }
  }
  return steps;
});

export function stepKey(step: PathStep): string {
  return step.kind === "lesson" ? `lesson:${step.conceptId}` : `lab:${step.labId}`;
}
