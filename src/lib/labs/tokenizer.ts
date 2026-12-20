/**
 * Toy BPE tokenizer + toy embeddings for the Tokenizer & Embeddings Lab.
 *
 * This is a real (tiny) byte-pair-encoding tokenizer: a declared, ordered
 * list of merges is applied by rank to the character stream, exactly the
 * way GPT-style BPE encoding works — only the vocabulary is minuscule
 * (~200 merges instead of ~100k) and heavily English-biased, which the lab
 * UI states explicitly. The bias is the lesson: the same sentence costs
 * more tokens in Italian/German because fewer merges exist for them.
 *
 * Normalisation (declared in the UI): NFC, lower-case, whitespace collapsed
 * to single spaces, trimmed. A space that starts a token is part of that
 * token (GPT-style) and displayed as "␣". Joining the token texts always
 * reproduces the normalised input exactly (round-trip).
 */
import { cosine } from "../sim";
import type { Lang } from "../../data/types";

export { cosine };

export function normalizeText(text: string): string {
  return text.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Ordered BPE merges: [left, right] -> left+right. Rank = position in this
 * list; encoding repeatedly applies the lowest-rank merge present.
 * Groups: frequent English words/pieces first (the toy "training corpus"
 * was mostly English), then generic bigrams, then space-prefixed pieces.
 * A few Italian/German pieces exist (izzazione, isierung, glaub, lich…)
 * so the explainer examples split the same way as in explainer-data.ts.
 */
export const MERGES: [string, string][] = [
  // --- building blocks for frequent English pieces ---
  ["t", "o"], ["to", "k"], ["tok", "e"], ["toke", "n"], // token
  ["i", "z"], ["iz", "a"], ["iza", "t"], ["izat", "i"], ["izati", "o"], ["izatio", "n"], // ization
  ["iz", "z"], ["izz", "a"], ["izza", "z"], ["izzaz", "i"], ["izzazi", "o"],
  ["izzazio", "n"], ["izzazion", "e"], // izzazione (IT)
  ["t", "h"], ["th", "e"], // the
  ["c", "a"], ["ca", "t"], // cat
  ["d", "o"], ["do", "g"], // dog
  ["s", "l"], ["sl", "e"], ["sle", "e"], ["slee", "p"], ["sleep", "s"], // sleeps
  ["o", "n"], // on
  ["m", "a"], ["ma", "t"], // mat
  ["i", "s"], ["is", "t"], // is / ist (DE)
  ["is", "i"], ["isi", "e"], ["isie", "r"], ["isier", "u"], ["isieru", "n"], ["isierun", "g"], // isierung (DE)
  ["r", "u"], ["ru", "n"], ["run", "s"], // runs
  ["u", "n"], ["un", "d"], // un / und (DE)
  ["b", "e"], ["be", "l"], ["bel", "i"], ["beli", "e"], ["belie", "v"], // believ
  ["a", "b"], ["ab", "l"], ["abl", "e"], // able
  ["g", "l"], ["gl", "a"], ["gla", "u"], ["glau", "b"], // glaub (DE)
  ["c", "h"], ["i", "ch"], ["l", "ich"], // lich (DE)
  ["c", "r"], ["cr", "e"], ["cre", "d"], // cred (IT)
  ["i", "b"], ["ib", "i"], ["ibi", "l"], ["ibil", "e"], // ibile (IT)
  ["p", "l"], ["pl", "e"], ["ple", "a"], ["plea", "s"], ["pleas", "e"], // please
  ["s", "e"], ["se", "n"], ["sen", "d"], // send
  ["r", "e"], ["re", "p"], ["rep", "o"], ["repo", "r"], ["repor", "t"], // report
  ["to", "m"], ["tom", "o"], ["tomo", "r"], ["tomor", "r"], ["tomorr", "o"], ["tomorro", "w"], // tomorrow
  ["m", "o"], ["mo", "r"], ["mor", "n"], ["morn", "i"], ["morni", "n"], ["mornin", "g"], // morning
  ["i", "n"], // in (after morning/tomorrow so it cannot eat their "in"/"mor")
  ["c", "o"], ["co", "u"], ["cou", "l"], ["coul", "d"], // could
  ["y", "o"], ["yo", "u"], // you
  ["m", "e"], // me
  ["th", "a"], ["tha", "n"], ["than", "k"], // thank
  ["v", "e"], ["ve", "r"], ["ver", "y"], // very
  ["m", "u"], ["mu", "ch"], // much
  ["i", "t"], // it
  ["g", "a"], ["ga", "r"], ["gar", "d"], ["gard", "e"], ["garde", "n"], // garden
  // --- generic bigrams (what is left for unseen / non-English text) ---
  ["h", "e"], ["e", "r"], ["a", "n"], ["r", "e"], ["e", "n"], ["a", "t"],
  ["o", "r"], ["t", "e"], ["a", "r"], ["s", "t"], ["l", "e"], ["e", "l"],
  ["a", "l"], ["o", "u"], ["e", "a"], ["o", "o"], ["s", "h"], ["w", "h"],
  ["i", "o"], ["i", "e"], ["e", "i"], ["a", "u"], ["d", "e"], ["l", "a"],
  ["i", "l"], ["n", "e"], ["r", "o"], ["s", "a"], ["g", "r"], ["t", "r"],
  ["p", "r"], ["n", "a"], ["s", "o"], ["v", "e"], ["l", "i"], ["t", "i"],
  ["d", "i"], ["n", "g"], ["e", "d"], ["e", "s"], ["l", "y"], ["u", "l"],
  ["f", "t"], ["ä", "u"], ["z", "e"], ["k", "a"], ["h", "u"], ["g", "i"],
  ["n", "o"], ["a", "p"], ["p", "e"], ["s", "ch"],
  ["d", "ie"], ["d", "er"], ["au", "f"], ["s", "ul"], ["n", "el"], ["ch", "e"], // die/der/auf/sul/nel/che
  // doubled letters (common in IT/DE)
  ["t", "t"], ["p", "p"], ["l", "l"], ["s", "s"], ["c", "c"], ["g", "g"],
  ["n", "n"], ["m", "m"],
  // --- space-prefixed pieces (a leading space belongs to the token) ---
  [" ", "the"], [" ", "cat"], [" ", "dog"], [" ", "sleeps"], [" ", "on"],
  [" ", "mat"], [" ", "is"], [" ", "ist"], [" ", "un"], [" ", "in"],
  [" ", "token"], [" ", "please"], [" ", "send"], [" ", "report"],
  [" ", "tomorrow"], [" ", "morning"], [" ", "could"], [" ", "you"],
  [" ", "me"], [" ", "thank"], [" ", "very"], [" ", "much"], [" ", "it"],
  [" ", "runs"], [" ", "garden"], [" ", "è"], [" ", "au"],
  [" ", "der"], [" ", "auf"], [" ", "sul"], [" ", "nel"], [" ", "sch"],
  [" ", "ga"], [" ", "ca"], [" ", "co"], [" ", "gi"], [" ", "do"], [" ", "gar"],
  [" ", "t"], [" ", "a"], [" ", "i"], [" ", "o"], [" ", "s"], [" ", "c"],
  [" ", "d"], [" ", "l"], [" ", "m"], [" ", "p"], [" ", "u"], [" ", "w"],
  [" ", "b"], [" ", "g"], [" ", "k"], [" ", "n"], [" ", "r"], [" ", "v"],
  [" ", "an"], [" ", "f"], [" ", "h"], [" ", "e"], [" ", "z"], [" ", "j"], [" ", "q"],
];

/** Base alphabet: every character that has its own token before merges. */
const BASE_CHARS =
  "abcdefghijklmnopqrstuvwxyzäöüßàèéìòùáíóúçñ0123456789 .,!?;:'\"()-/€$%&*+=<>@#";

const vocab = new Map<string, number>();
[...BASE_CHARS].forEach((c, i) => vocab.set(c, 100 + i));
MERGES.forEach(([a, b], rank) => vocab.set(a + b, 1000 + rank));
/* IDs shared with the explainer examples (explainer-data.ts TOK) so the
 * same pieces carry the same toy ID in both places. */
const ID_OVERRIDES: Record<string, number> = {
  "!": 13, la: 512, token: 3621, ization: 2087, believ: 11984, able: 429,
  izzazione: 27410, cred: 19342, ibile: 6105, isierung: 22187,
  glaub: 15803, lich: 977,
};
for (const [text, id] of Object.entries(ID_OVERRIDES)) vocab.set(text, id);

export const VOCAB_SIZE = vocab.size;

export interface Token {
  /** Exact text (leading space kept); joining all texts = normalised input. */
  text: string;
  /** Display form: leading space shown as ␣. */
  display: string;
  id: number;
}

function tokenId(text: string): number {
  const known = vocab.get(text);
  if (known !== undefined) return known;
  // Unseen character (emoji, other scripts…): byte-fallback style ID.
  return 50000 + (text.codePointAt(0) ?? 0);
}

/** BPE-encode text: apply merges in rank order until none applies. */
export function tokenize(input: string): Token[] {
  let toks = [...normalizeText(input)];
  for (const [a, b] of MERGES) {
    if (toks.length < 2) break;
    const out: string[] = [];
    for (let i = 0; i < toks.length; i++) {
      if (i < toks.length - 1 && toks[i] === a && toks[i + 1] === b) {
        out.push(a + b);
        i++;
      } else {
        out.push(toks[i]);
      }
    }
    toks = out;
  }
  return toks.map((text) => ({
    text,
    display: text.replace(/^ /, "␣"),
    id: tokenId(text),
  }));
}

export const countTokens = (text: string) => tokenize(text).length;

/** Joining token texts reproduces the normalised input. */
export const detokenize = (tokens: Token[]) => tokens.map((t) => t.text).join("");

/** Same meaning in three languages — token cost differs (vocab bias). */
export const SENTENCE_SETS: Record<Lang, string>[] = [
  {
    en: "the cat sleeps on the mat",
    it: "il gatto dorme sul tappeto",
    de: "die katze schläft auf der matte",
  },
  {
    en: "tokenization is unbelievable!",
    it: "la tokenizzazione è incredibile!",
    de: "tokenisierung ist unglaublich!",
  },
  {
    en: "the dog runs in the garden",
    it: "il cane corre nel giardino",
    de: "der hund läuft im garten",
  },
];

/** Budget challenge: keep the required meaning words, stay under budget. */
export const BUDGET = 4;
export const REQUIRED_WORDS = ["report", "tomorrow"];
export const FORMULATIONS = [
  "could you please send me the report tomorrow morning thank you very much",
  "please send the report tomorrow morning",
  "send report",
  "please send it tomorrow",
  "send the report tomorrow",
];

export interface FormulationCheck {
  tokens: number;
  withinBudget: boolean;
  missing: string[];
  ok: boolean;
}

export function checkFormulation(
  text: string,
  budget = BUDGET,
  required = REQUIRED_WORDS,
): FormulationCheck {
  const norm = normalizeText(text);
  const tokens = countTokens(text);
  const missing = required.filter((w) => !norm.includes(w));
  return {
    tokens,
    withinBudget: tokens <= budget,
    missing,
    ok: tokens <= budget && missing.length === 0,
  };
}

/* ---------------- toy embeddings ----------------
 * Same hand-made 5-dim vectors as the explainer (explainer-data.ts
 * EMB_WORDS), axes [royalty, gender(+male), animal, vehicle, domestic],
 * plus prince/princess/puppy/wolf/truck on the same axes. Cosines,
 * neighbours and the analogy ranking are computed, not asserted. */
export interface EmbWord {
  key: string;
  label: Record<Lang, string>;
  vec: number[];
}

export const EMB_WORDS: EmbWord[] = [
  { key: "king", label: { en: "king", it: "re", de: "König" }, vec: [1, 0.45, 0, 0, 0.05] },
  { key: "queen", label: { en: "queen", it: "regina", de: "Königin" }, vec: [1, -0.45, 0, 0, 0.05] },
  { key: "prince", label: { en: "prince", it: "principe", de: "Prinz" }, vec: [0.6, 0.2, 0, 0, 0.05] },
  { key: "princess", label: { en: "princess", it: "principessa", de: "Prinzessin" }, vec: [0.6, -0.2, 0, 0, 0.05] },
  { key: "man", label: { en: "man", it: "uomo", de: "Mann" }, vec: [0.02, 0.9, 0, 0, 0] },
  { key: "woman", label: { en: "woman", it: "donna", de: "Frau" }, vec: [0.02, -0.9, 0, 0, 0] },
  { key: "cat", label: { en: "cat", it: "gatto", de: "Katze" }, vec: [0, 0, 1, 0, 0.6] },
  { key: "dog", label: { en: "dog", it: "cane", de: "Hund" }, vec: [0, 0, 0.9, 0.05, 0.85] },
  { key: "puppy", label: { en: "puppy", it: "cucciolo", de: "Welpe" }, vec: [0, 0, 0.85, 0.02, 0.9] },
  { key: "wolf", label: { en: "wolf", it: "lupo", de: "Wolf" }, vec: [0, 0, 0.95, 0, -0.5] },
  { key: "car", label: { en: "car", it: "auto", de: "Auto" }, vec: [0, 0, 0, 0.95, 0] },
  { key: "truck", label: { en: "truck", it: "camion", de: "Lastwagen" }, vec: [0, 0, 0.02, 0.92, -0.15] },
];

export const embWord = (key: string) => EMB_WORDS.find((w) => w.key === key)!;

/** All other words ranked by cosine similarity to `key`, best first. */
export function neighbours(key: string): { key: string; cos: number }[] {
  const v = embWord(key).vec;
  return EMB_WORDS.filter((w) => w.key !== key)
    .map((w) => ({ key: w.key, cos: cosine(v, w.vec) }))
    .sort((a, b) => b.cos - a.cos);
}

/** a − b + c, ranked against every word except a, b, c (standard analogy). */
export function analogy(a: string, b: string, c: string) {
  const va = embWord(a).vec, vb = embWord(b).vec, vc = embWord(c).vec;
  const result = va.map((v, i) => v - vb[i] + vc[i]);
  const ranking = EMB_WORDS.filter((w) => ![a, b, c].includes(w.key))
    .map((w) => ({ key: w.key, cos: cosine(result, w.vec) }))
    .sort((x, y) => y.cos - x.cos);
  return { result, ranking };
}
