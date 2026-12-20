import type { Concept } from "../data/types";

/**
 * Loads full lesson content one chapter at a time (code-split chunks),
 * so the app shell only ships lightweight metadata. Chapters are cached
 * after the first load.
 */
const CHAPTER_LOADERS: (() => Promise<Concept[]>)[] = [
  () => import("../data/concepts/ch01").then((m) => m.CH01),
  () => import("../data/concepts/ch02").then((m) => m.CH02),
  () => import("../data/concepts/ch03").then((m) => m.CH03),
  () => import("../data/concepts/ch04").then((m) => m.CH04),
  () => import("../data/concepts/ch05").then((m) => m.CH05),
  () => import("../data/concepts/ch06").then((m) => m.CH06),
  () => import("../data/concepts/ch07").then((m) => m.CH07),
  () => import("../data/concepts/ch08").then((m) => m.CH08),
  () => import("../data/concepts/ch09").then((m) => m.CH09),
  () => import("../data/concepts/ch10").then((m) => m.CH10),
];

const cache = new Map<number, Promise<Concept[]>>();

export function loadChapter(chapter: number): Promise<Concept[]> {
  let pending = cache.get(chapter);
  if (!pending) {
    pending = CHAPTER_LOADERS[chapter]();
    cache.set(chapter, pending);
  }
  return pending;
}

export async function loadConcept(
  conceptId: string,
  chapter: number,
): Promise<Concept | null> {
  const concepts = await loadChapter(chapter);
  return concepts.find((c) => c.id === conceptId) ?? null;
}
