import type { Lang, Quiz } from "../data/types";

/**
 * Extra quiz questions (2 per lesson) loaded one chapter at a time,
 * mirroring load-concept.ts so the app shell stays lean. Together with
 * the lesson's original quiz, every lesson has 3 rotating questions.
 */
type QuizBank = Record<string, Record<Lang, Quiz[]>>;

const CHAPTER_LOADERS: (() => Promise<QuizBank>)[] = [
  () => import("../data/quiz-bank/ch01").then((m) => m.QUIZ_CH01),
  () => import("../data/quiz-bank/ch02").then((m) => m.QUIZ_CH02),
  () => import("../data/quiz-bank/ch03").then((m) => m.QUIZ_CH03),
  () => import("../data/quiz-bank/ch04").then((m) => m.QUIZ_CH04),
  () => import("../data/quiz-bank/ch05").then((m) => m.QUIZ_CH05),
  () => import("../data/quiz-bank/ch06").then((m) => m.QUIZ_CH06),
  () => import("../data/quiz-bank/ch07").then((m) => m.QUIZ_CH07),
  () => import("../data/quiz-bank/ch08").then((m) => m.QUIZ_CH08),
  () => import("../data/quiz-bank/ch09").then((m) => m.QUIZ_CH09),
  () => import("../data/quiz-bank/ch10").then((m) => m.QUIZ_CH10),
];

const cache = new Map<number, Promise<QuizBank>>();

export function loadQuizBank(chapter: number): Promise<QuizBank> {
  let pending = cache.get(chapter);
  if (!pending) {
    pending = CHAPTER_LOADERS[chapter]();
    cache.set(chapter, pending);
  }
  return pending;
}
