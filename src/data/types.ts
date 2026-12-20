export type Lang = "en" | "it" | "de";

export interface Quiz {
  q: string;
  options: string[];
  /** index of the correct option */
  correct: number;
  explain: string;
}

export interface ConceptText {
  title: string;
  /** The key idea, 2-3 precise sentences */
  idea: string;
  /** A concrete real-world example */
  example: string;
  /** How it works, exactly 3 steps */
  steps: [string, string, string];
  /** A common misconception */
  mistake: string;
  /** Exactly 3 things to take away */
  takeaways: [string, string, string];
  /** Caption shown under the animated SVG */
  caption: string;
  quiz: Quiz;
}

/** Reusable, parameterised SVG animation families. */
export type AnimKind =
  | "network" | "layers" | "data" | "chart" | "tree" | "neighbors"
  | "sequence" | "attention" | "loop" | "shield" | "search" | "image"
  | "text" | "split" | "target" | "cluster" | "agent" | "database"
  | "balance" | "generative";

export interface Concept {
  id: string;
  chapter: number; // 0..9
  icon: string;
  color: string;
  anim: AnimKind;
  text: Record<Lang, ConceptText>;
}

export type ChallengeId = "data-lab" | "knn" | "tree" | "neural" | "agent" | "final";

export type PathStep =
  | { kind: "lesson"; conceptId: string }
  | { kind: "challenge"; challengeId: ChallengeId };
