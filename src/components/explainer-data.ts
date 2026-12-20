/**
 * Computed models for the step-by-step explainers (Explainer.tsx).
 *
 * Everything numeric here is produced by the pure engines in src/lib/sim.ts
 * from the small, declared toy setups below (fixed weights, hand-designed
 * embeddings, one Sobel kernel, ...). Nothing is hard-coded where the
 * captions promise a calculation: activations, deltas, gradients, losses,
 * trajectories, feature maps, attention weights, cosines and noised grids
 * are all computed. Where a quantity is illustrative by nature (token IDs,
 * 2D embedding positions, toy embedding values) the captions say so.
 */
import {
  MLP, attention, convolve, cosine, diffuse, dot, gdGrad, gdLoss, gdStep,
  mulberry32, noiseGrid,
} from "../lib/sim";
import type { Lang } from "../data/types";

/** Trilingual text. */
export type LText = Record<Lang, string>;
export const L = (en: string, it: string, de: string): LText => ({ en, it, de });

/* ================= backpropagation: 2-2-1 network =================
 * Input x = [1, 0.5], target y = 1. Hidden units use tanh, output sigmoid,
 * loss = binary cross-entropy, so the output delta is exactly (ŷ - y),
 * matching MLP.trainEpoch in sim.ts. */
function buildBackprop() {
  const W0 = [[[0.6, -0.4], [-0.5, 0.8]], [[0.9, -0.7]]];
  const b0 = [[0.1, -0.2], [0]];
  const x = [1, 0.5];
  const y = 1;
  const lr = 0.5;

  const make = () => {
    const net = new MLP([2], "tanh", 1);
    net.W = W0.map((layer) => layer.map((w) => [...w]));
    net.b = b0.map((layer) => [...layer]);
    return net;
  };

  const net = make();
  const { acts, out } = net.forward(x);
  const h = acts[1];
  const zH = W0[0].map((w, j) => dot(w, x) + b0[0][j]);
  const zOut = dot(W0[1][0], h) + b0[1][0];
  const bce = (p: number) => -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
  const loss = bce(out);

  const deltaOut = out - y;
  const deltaH = h.map((hv, i) => deltaOut * W0[1][0][i] * (1 - hv * hv));
  // ∂L/∂W for every weight: delta of the receiving unit × activation feeding it
  const gradW = [
    deltaH.map((d) => x.map((xv) => d * xv)),
    [h.map((hv) => deltaOut * hv)],
  ];

  // One real gradient-descent update of ALL parameters, via the engine.
  const updated = make();
  updated.trainEpoch([{ x: x[0], y: x[1], label: 1 }], lr);
  const after = updated.forward(x);

  // Ten updates on the same single example, to show where iteration leads.
  const ten = make();
  for (let i = 0; i < 10; i++) ten.trainEpoch([{ x: x[0], y: x[1], label: 1 }], lr);
  const after10 = ten.forward(x);

  return {
    W0, b0, x, y, lr, h, zH, zOut, out, loss, bce,
    deltaOut, deltaH, gradW,
    W1: updated.W, b1: updated.b,
    hAfter: after.acts[1], outAfter: after.out, lossAfter: bce(after.out),
    outAfter10: after10.out, lossAfter10: bce(after10.out),
  };
}
export const BP = buildBackprop();

/* ================= gradient descent on f(x,y)=½(x²+10y²) ================= */
function buildGD() {
  const start: [number, number] = [-2.2, 0.9];
  const lr = 0.15;
  const traj: [number, number][] = [start];
  for (let i = 0; i < 8; i++) traj.push(gdStep(traj[i][0], traj[i][1], lr));
  const lrBig = 0.25;
  const trajBig: [number, number][] = [start];
  for (let i = 0; i < 4; i++) trajBig.push(gdStep(trajBig[i][0], trajBig[i][1], lrBig));
  const lrSmall = 0.03;
  let p: [number, number] = start;
  for (let i = 0; i < 4; i++) p = gdStep(p[0], p[1], lrSmall);
  return {
    start, lr, lrBig, lrSmall, traj, trajBig,
    losses: traj.map(([a, b]) => gdLoss(a, b)),
    lossesBig: trajBig.map(([a, b]) => gdLoss(a, b)),
    gradStart: gdGrad(start[0], start[1]),
    smallAfter4: p, smallLossAfter4: gdLoss(p[0], p[1]),
  };
}
export const GD = buildGD();

/* ================= CNN: Sobel-X on an 8×8 image =================
 * Bright vertical stripe (value 1) on dark background (0), cols 3-4. */
function buildCNN() {
  const img = Array.from({ length: 8 }, () => [0, 0, 0, 1, 1, 0, 0, 0]);
  const kernel = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
  const fmap = convolve(img, kernel);
  const relu = fmap.map((row) => row.map((v) => Math.max(0, v)));
  /** The 3×3 patch centred at (cx, cy), its products with the kernel, and the sum. */
  const patchAt = (cx: number, cy: number) => {
    const patch: number[][] = [], products: number[][] = [];
    let sum = 0;
    for (let ky = 0; ky < 3; ky++) {
      patch.push([]); products.push([]);
      for (let kx = 0; kx < 3; kx++) {
        const ix = cx + kx - 1, iy = cy + ky - 1;
        const v = ix >= 0 && ix < 8 && iy >= 0 && iy < 8 ? img[iy][ix] : 0;
        patch[ky].push(v);
        products[ky].push(v * kernel[ky][kx]);
        sum += v * kernel[ky][kx];
      }
    }
    return { patch, products, sum };
  };
  return { img, kernel, fmap, relu, patchAt };
}
export const CNN = buildCNN();

/* ================= attention / transformers =================
 * "The cat sat because it was tired", query token = "it" (index 4).
 * 4-dim hand-designed embeddings, axes [animate, action, function, property].
 * Wq maps the pronoun/function feature to a strong "animate" query, so "it"
 * attends to "cat". All scores/weights/outputs come from attention(). */
function buildAttention() {
  const tokens = ["The", "cat", "sat", "because", "it", "was", "tired"];
  const embeddings = [
    [0, 0, 0.5, 0],   // The
    [1, 0, 0, 0.2],   // cat
    [0, 1, 0, 0],     // sat
    [0, 0, 0.7, 0],   // because
    [0, 0, 1, 0],     // it
    [0, 0.3, 0.5, 0], // was
    [0, 0, 0, 1],     // tired
  ];
  const Wq = [[0, 0, 4, 0], [0, 0.5, 0, 0], [0, 0, 0.2, 0], [0, 0, 0, 0.5]];
  const Wk = [[1, 0, 0, 0], [0, 0.6, 0, 0], [0, 0, 0.3, 0], [0, 0, 0, 0.6]];
  const Wv = [[1, 0, 0, 0], [0, 0.8, 0, 0], [0, 0, 0.2, 0], [0, 0, 0, 0.8]];
  const res = attention(embeddings, Wq, Wk, Wv, false);
  const qi = 4; // "it"
  const rawDots = res.K.map((k) => dot(res.Q[qi], k));
  return { tokens, embeddings, Wq, Wk, Wv, qi, rawDots, ...res };
}
export const ATT = buildAttention();

/* ================= tokenization =================
 * One example per language. Token splits are realistic subword splits;
 * IDs are illustrative (every real model has its own vocabulary) and the
 * 6-dim "embedding" of a token is generated deterministically from its ID
 * purely to show the lookup mechanism — real embeddings are learned. */
export interface TokExample {
  sentence: string;
  tokens: { text: string; id: number }[];
  /** index of the token whose embedding bars are shown */
  focus: number;
}
export const TOK: Record<Lang, TokExample> = {
  en: {
    sentence: "Tokenization is unbelievable!",
    tokens: [
      { text: "Token", id: 3621 }, { text: "ization", id: 2087 },
      { text: "is", id: 318 }, { text: "un", id: 403 },
      { text: "believ", id: 11984 }, { text: "able", id: 429 },
      { text: "!", id: 13 },
    ],
    focus: 4,
  },
  it: {
    sentence: "La tokenizzazione è incredibile!",
    tokens: [
      { text: "La", id: 512 }, { text: "token", id: 3621 },
      { text: "izzazione", id: 27410 }, { text: "è", id: 881 },
      { text: "in", id: 287 }, { text: "cred", id: 19342 },
      { text: "ibile", id: 6105 }, { text: "!", id: 13 },
    ],
    focus: 5,
  },
  de: {
    sentence: "Tokenisierung ist unglaublich!",
    tokens: [
      { text: "Token", id: 3621 }, { text: "isierung", id: 22187 },
      { text: "ist", id: 412 }, { text: "un", id: 403 },
      { text: "glaub", id: 15803 }, { text: "lich", id: 977 },
      { text: "!", id: 13 },
    ],
    focus: 4,
  },
};
/** Deterministic toy embedding (6 dims in [-1,1]) derived from a token ID. */
export function toyEmbedding(id: number): number[] {
  const rnd = mulberry32(id * 7919 + 17);
  return Array.from({ length: 6 }, () => rnd() * 2 - 1);
}

/* ================= embeddings =================
 * Hand-made 5-dim vectors, axes [royalty, gender(+male), animal, vehicle,
 * domestic]. Cosines, the analogy result and the neighbour ranking are
 * computed from these vectors. 2D positions are a schematic projection. */
export interface EmbWord {
  key: string;
  label: LText;
  vec: number[];
  pos: [number, number]; // schematic 2D projection (SVG coords, 640×340)
}
export const EMB_WORDS: EmbWord[] = [
  { key: "king", label: L("king", "re", "König"), vec: [1, 0.45, 0, 0, 0.05], pos: [455, 78] },
  { key: "queen", label: L("queen", "regina", "Königin"), vec: [1, -0.45, 0, 0, 0.05], pos: [535, 128] },
  { key: "man", label: L("man", "uomo", "Mann"), vec: [0.02, 0.9, 0, 0, 0], pos: [352, 62] },
  { key: "woman", label: L("woman", "donna", "Frau"), vec: [0.02, -0.9, 0, 0, 0], pos: [392, 146] },
  { key: "cat", label: L("cat", "gatto", "Katze"), vec: [0, 0, 1, 0, 0.6], pos: [138, 238] },
  { key: "dog", label: L("dog", "cane", "Hund"), vec: [0, 0, 0.9, 0.05, 0.85], pos: [208, 278] },
  { key: "car", label: L("car", "auto", "Auto"), vec: [0, 0, 0, 0.95, 0], pos: [505, 272] },
];
export const embWord = (key: string) => EMB_WORDS.find((w) => w.key === key)!;

function buildEmbeddings() {
  const king = embWord("king").vec, man = embWord("man").vec, woman = embWord("woman").vec;
  const result = king.map((v, i) => v - man[i] + woman[i]);
  const ranking = EMB_WORDS
    .map((w) => ({ key: w.key, label: w.label, cos: cosine(result, w.vec) }))
    .sort((a, b) => b.cos - a.cos);
  const pairs: [string, string][] = [["king", "queen"], ["cat", "dog"], ["cat", "car"]];
  return {
    result, ranking,
    pairCos: pairs.map(([a, b]) => ({ a, b, cos: cosine(embWord(a).vec, embWord(b).vec) })),
    scaleCos: cosine(embWord("cat").vec, embWord("cat").vec.map((v) => v * 2)),
  };
}
export const EMB = buildEmbeddings();

/* ================= diffusion =================
 * 12×12 heart, x0 ∈ {+1, -0.6}. Forward noising and the reverse path use
 * diffuse()/noiseGrid() from sim.ts with a fixed seed, so every grid shown
 * is the real x_t = √ᾱ·x0 + √(1-ᾱ)·ε for its t. */
const HEART = [
  "..XXX..XXX..",
  ".XXXX..XXXX.",
  ".XXXXXXXXXX.",
  ".XXXXXXXXXX.",
  "..XXXXXXXX..",
  "..XXXXXXXX..",
  "...XXXXXX...",
  "...XXXXXX...",
  "....XXXX....",
  "....XXXX....",
  ".....XX.....",
  ".....XX.....",
];
function buildDiffusion() {
  const x0 = HEART.map((row) => [...row].map((c) => (c === "X" ? 1 : -0.6)));
  const noise = noiseGrid(12, 7);
  const ts = [0, 0.25, 0.5, 0.75, 1];
  const grids = ts.map((t) => diffuse(x0, noise, t));
  const alphaBar = ts.map((t) => Math.cos((t * Math.PI) / 2) ** 2);
  return { x0, noise, ts, grids, alphaBar };
}
export const DIFF = buildDiffusion();
