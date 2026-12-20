import type { ChallengeId, Lang } from "./types";
import type { ChallengeStrings } from "./challenge-types";
import { EN } from "./challenges/en";
import { IT } from "./challenges/it";
import { DE } from "./challenges/de";

export type { ChallengeStrings } from "./challenge-types";
export type { ChallengeText, GroupText, OptionText } from "./challenge-types";

export const CHALLENGE_TEXT: Record<Lang, ChallengeStrings> = {
  en: EN,
  it: IT,
  de: DE,
};

export interface ChallengeMeta {
  title: string;
  intro: string;
  goal: string;
}

function metaFor(id: ChallengeId): Record<Lang, ChallengeMeta> {
  return {
    en: CHALLENGE_TEXT.en.challenges[id],
    it: CHALLENGE_TEXT.it.challenges[id],
    de: CHALLENGE_TEXT.de.challenges[id],
  };
}

export const CHALLENGE_META: Partial<Record<ChallengeId, Record<Lang, ChallengeMeta>>> = {
  "data-lab": metaFor("data-lab"),
  knn: metaFor("knn"),
  tree: metaFor("tree"),
  neural: metaFor("neural"),
  final: metaFor("final"),
};

export const AGENT_META: Record<Lang, ChallengeMeta> = metaFor("agent");
