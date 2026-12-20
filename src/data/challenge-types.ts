import type { ChallengeId } from "./types";

export interface OptionText {
  id: string;
  label: string;
  desc?: string;
  why: string;
}

export interface GroupText {
  title: string;
  hint: string;
  options: OptionText[];
}

export interface ChallengeText {
  title: string;
  intro: string;
  goal: string;
  hint: string;
  groups: GroupText[];
  labels: Record<string, string>;
}

export interface ChallengeStrings {
  common: Record<string, string>;
  challenges: Record<ChallengeId, ChallengeText>;
}
