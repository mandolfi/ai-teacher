/**
 * Pure RAG (retrieval-augmented generation) engine for the RAG lab.
 * No React, no DOM: chunking, TF-IDF embeddings, cosine retrieval and the
 * grounded/hallucinated answer check are all real computation over the
 * corpus text, unit-tested in Node (see scripts/test-rag-rl.mjs).
 *
 * The "generator" is simulated honestly: it may only use the retrieved
 * context. A fact counts as grounded iff ONE retrieved chunk contains all
 * of the fact's key terms together (so a chunk boundary that splits the
 * subject from its value really does break the answer). If a fact is not
 * in the context, the generator fills the gap with a plausible value of
 * the same kind lifted from whatever IS in the context — a hallucination
 * with a misleading citation — or invents one if the context has none.
 */

import { cosine } from "../sim";

export type RagLang = "en" | "it" | "de";

/* ---------------- tokenisation ---------------- */

/** Lowercase word/number tokens; times like "8:30" stay a single token. */
export function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+(?:[:.]\p{N}+)?/gu) ?? [];
}

const STOPWORDS: Record<RagLang, Set<string>> = {
  en: new Set("the a an and or of to in on at for is are does do how what when which much many it its this that with from by be can".split(" ")),
  it: new Set("il lo la i gli le un uno una di a da in con su per tra fra e è che del della delle dei degli nel nella alle agli al alla quanto quanta quanti qual quale come dove quando si ci ne più anche".split(" ")),
  de: new Set("der die das den dem des ein eine einen einem einer und oder im in am an um für mit von zu ist sind was wann wie welche welcher es sich auch bei nach vor über unter".split(" ")),
};

/** Content tokens: tokenised, stopwords removed (what TF-IDF sees). */
export function contentTokens(text: string, lang: RagLang): string[] {
  const stop = STOPWORDS[lang];
  return tokenize(text).filter((t) => !stop.has(t));
}

/* ---------------- corpus ---------------- */

export interface RagDoc {
  id: string;
  title: string;
  text: string;
}

export type ValueKind = "time" | "money" | "temp";

export interface RagFact {
  docId: string;
  /** Key terms that must co-occur inside ONE retrieved chunk. */
  terms: string[];
  /** The correct value, exactly as it appears in `statement`. */
  value: string;
  kind: ValueKind;
  /** The generator's sentence for this fact (value gets swapped if hallucinated). */
  statement: string;
}

export interface RagQuestion {
  id: string;
  query: string;
  facts: RagFact[];
  /** "sum": the answer also adds the fact values together. */
  combine?: "sum";
}

export interface RagCorpus {
  docs: RagDoc[];
  questions: RagQuestion[];
}

export const RAG_CORPUS: Record<RagLang, RagCorpus> = {
  en: {
    docs: [
      {
        id: "library",
        title: "Central Library",
        text: "The Central Library, the large brick building beside the old town hall, opens its doors at 8:30 on weekday mornings. On Saturdays the reading rooms open later, at 10:00, and stay open until 16:00. A membership card for the Central Library, valid for a whole year, costs 12 euros. The reading room on the second floor has 120 seats, power sockets at every desk and free wireless internet. Books can be borrowed for four weeks and renewed twice online.",
      },
      {
        id: "museum",
        title: "City Museum",
        text: "The City Museum stands on the river bank and opens to visitors at 9:30 every morning. An adult ticket for the City Museum, including the special exhibition on the top floor, costs 15 euros. Children under twelve pay 7 euros, and entry is free on the first Sunday of every month. Guided tours start at 11:00 and 15:00 in the entrance hall. The museum is closed on Mondays for cleaning and repairs.",
      },
      {
        id: "pool",
        title: "Riverside Pool",
        text: "The Riverside Pool opens at 6:30 for early swimmers and closes at 21:00. In the main pool the water temperature is kept constant at 28 degrees all year round. A day ticket costs 5 euros, and a monthly pass costs 40 euros. The outdoor pool, open only in summer, is heated to 24 degrees. Swimming lessons for children take place on Tuesday and Thursday afternoons.",
      },
      {
        id: "observatory",
        title: "Hill Observatory",
        text: "The Hill Observatory opens its dome to the public at 20:00 on clear evenings. A ticket for the planetarium show costs 9 euros, and the show begins at 18:30. The main telescope has a mirror 80 centimetres wide and can show the rings of Saturn. Astronomy courses for beginners start every spring and autumn. On cloudy nights the dome stays closed, but the exhibition hall remains open.",
      },
    ],
    questions: [
      {
        id: "q-library-open",
        query: "When does the Central Library open on weekday mornings?",
        facts: [{
          docId: "library", terms: ["library", "8:30"], value: "8:30", kind: "time",
          statement: "The Central Library opens at 8:30 on weekday mornings.",
        }],
      },
      {
        id: "q-museum-ticket",
        query: "How much does an adult ticket for the City Museum cost?",
        facts: [{
          docId: "museum", terms: ["museum", "15"], value: "15", kind: "money",
          statement: "An adult ticket for the City Museum costs 15 euros.",
        }],
      },
      {
        id: "q-pool-temp",
        query: "What temperature is the water in the main pool?",
        facts: [{
          docId: "pool", terms: ["water", "28"], value: "28", kind: "temp",
          statement: "The water in the main pool is kept at 28 degrees.",
        }],
      },
      {
        id: "q-combined",
        query: "How much do a library membership card and a museum ticket cost together?",
        combine: "sum",
        facts: [
          {
            docId: "library", terms: ["library", "12"], value: "12", kind: "money",
            statement: "A library membership card costs 12 euros.",
          },
          {
            docId: "museum", terms: ["museum", "15"], value: "15", kind: "money",
            statement: "An adult ticket for the City Museum costs 15 euros.",
          },
        ],
      },
    ],
  },
  it: {
    docs: [
      {
        id: "library",
        title: "Biblioteca Centrale",
        text: "La Biblioteca Centrale, il grande edificio in mattoni accanto al vecchio municipio, apre le porte alle 8:30 nelle mattine dei giorni feriali. Il sabato le sale di lettura aprono più tardi, alle 10:00, e restano aperte fino alle 16:00. Una tessera annuale per la Biblioteca Centrale, valida per un intero anno, costa 12 euro. La sala di lettura al secondo piano ha 120 posti, prese elettriche a ogni tavolo e internet senza fili gratuito. I libri si possono prendere in prestito per quattro settimane e rinnovare due volte online.",
      },
      {
        id: "museum",
        title: "Museo Civico",
        text: "Il Museo Civico si trova sulla riva del fiume e apre ai visitatori alle 9:30 ogni mattina. Un biglietto intero per il Museo Civico, compresa la mostra speciale all'ultimo piano, costa 15 euro. I bambini sotto i dodici anni pagano 7 euro e l'ingresso è gratuito la prima domenica di ogni mese. Le visite guidate partono alle 11:00 e alle 15:00 dalla hall d'ingresso. Il museo è chiuso il lunedì per pulizie e riparazioni.",
      },
      {
        id: "pool",
        title: "Piscina sul Fiume",
        text: "La Piscina sul Fiume apre alle 6:30 per i nuotatori mattinieri e chiude alle 21:00. Nella vasca principale la temperatura dell'acqua è mantenuta costante a 28 gradi tutto l'anno. Un biglietto giornaliero costa 5 euro e un abbonamento mensile costa 40 euro. La vasca esterna, aperta solo in estate, è riscaldata a 24 gradi. Le lezioni di nuoto per bambini si tengono il martedì e il giovedì pomeriggio.",
      },
      {
        id: "observatory",
        title: "Osservatorio sulla Collina",
        text: "L'Osservatorio sulla Collina apre la cupola al pubblico alle 20:00 nelle serate serene. Un biglietto per lo spettacolo del planetario costa 9 euro e lo spettacolo inizia alle 18:30. Il telescopio principale ha uno specchio largo 80 centimetri e può mostrare gli anelli di Saturno. I corsi di astronomia per principianti iniziano ogni primavera e autunno. Nelle notti nuvolose la cupola resta chiusa, ma la sala delle mostre rimane aperta.",
      },
    ],
    questions: [
      {
        id: "q-library-open",
        query: "A che ora apre la Biblioteca Centrale nelle mattine dei giorni feriali?",
        facts: [{
          docId: "library", terms: ["biblioteca", "8:30"], value: "8:30", kind: "time",
          statement: "La Biblioteca Centrale apre alle 8:30 nelle mattine dei giorni feriali.",
        }],
      },
      {
        id: "q-museum-ticket",
        query: "Quanto costa un biglietto intero per il Museo Civico?",
        facts: [{
          docId: "museum", terms: ["museo", "15"], value: "15", kind: "money",
          statement: "Un biglietto intero per il Museo Civico costa 15 euro.",
        }],
      },
      {
        id: "q-pool-temp",
        query: "Qual è la temperatura dell'acqua nella vasca principale?",
        facts: [{
          docId: "pool", terms: ["acqua", "28"], value: "28", kind: "temp",
          statement: "L'acqua nella vasca principale è mantenuta a 28 gradi.",
        }],
      },
      {
        id: "q-combined",
        query: "Quanto costano insieme una tessera della biblioteca e un biglietto del museo?",
        combine: "sum",
        facts: [
          {
            docId: "library", terms: ["biblioteca", "12"], value: "12", kind: "money",
            statement: "Una tessera della biblioteca costa 12 euro.",
          },
          {
            docId: "museum", terms: ["museo", "15"], value: "15", kind: "money",
            statement: "Un biglietto intero per il Museo Civico costa 15 euro.",
          },
        ],
      },
    ],
  },
  de: {
    docs: [
      {
        id: "library",
        title: "Zentralbibliothek",
        text: "Die Zentralbibliothek, das große Backsteingebäude neben dem alten Rathaus, öffnet an Werktagen um 8:30 ihre Türen. Samstags öffnen die Lesesäle später, um 10:00, und bleiben bis 16:00 geöffnet. Eine Mitgliedskarte für die Zentralbibliothek, gültig für ein ganzes Jahr, kostet 12 Euro. Der Lesesaal im zweiten Stock hat 120 Plätze, Steckdosen an jedem Tisch und kostenloses WLAN. Bücher können vier Wochen ausgeliehen und zweimal online verlängert werden.",
      },
      {
        id: "museum",
        title: "Stadtmuseum",
        text: "Das Stadtmuseum steht am Flussufer und öffnet jeden Morgen um 9:30 für Besucher. Eine Erwachsenenkarte für das Stadtmuseum, einschließlich der Sonderausstellung im obersten Stock, kostet 15 Euro. Kinder unter zwölf Jahren zahlen 7 Euro, und am ersten Sonntag jedes Monats ist der Eintritt frei. Führungen beginnen um 11:00 und 15:00 in der Eingangshalle. Montags ist das Museum wegen Reinigung und Reparaturen geschlossen.",
      },
      {
        id: "pool",
        title: "Flussbad",
        text: "Das Flussbad öffnet um 6:30 für Frühschwimmer und schließt um 21:00. Im Hauptbecken wird die Wassertemperatur das ganze Jahr konstant bei 28 Grad gehalten. Eine Tageskarte kostet 5 Euro und eine Monatskarte kostet 40 Euro. Das Außenbecken, nur im Sommer geöffnet, wird auf 24 Grad geheizt. Schwimmkurse für Kinder finden dienstags und donnerstags nachmittags statt.",
      },
      {
        id: "observatory",
        title: "Sternwarte auf dem Hügel",
        text: "Die Sternwarte auf dem Hügel öffnet ihre Kuppel an klaren Abenden um 20:00 für das Publikum. Eine Karte für die Planetariumsshow kostet 9 Euro, und die Show beginnt um 18:30. Das Hauptteleskop hat einen Spiegel mit 80 Zentimetern Durchmesser und kann die Ringe des Saturn zeigen. Astronomiekurse für Anfänger beginnen jeden Frühling und Herbst. In bewölkten Nächten bleibt die Kuppel geschlossen, aber die Ausstellungshalle ist geöffnet.",
      },
    ],
    questions: [
      {
        id: "q-library-open",
        query: "Wann öffnet die Zentralbibliothek an Werktagen?",
        facts: [{
          docId: "library", terms: ["zentralbibliothek", "8:30"], value: "8:30", kind: "time",
          statement: "Die Zentralbibliothek öffnet an Werktagen um 8:30.",
        }],
      },
      {
        id: "q-museum-ticket",
        query: "Was kostet eine Erwachsenenkarte für das Stadtmuseum?",
        facts: [{
          docId: "museum", terms: ["stadtmuseum", "15"], value: "15", kind: "money",
          statement: "Eine Erwachsenenkarte für das Stadtmuseum kostet 15 Euro.",
        }],
      },
      {
        id: "q-pool-temp",
        query: "Wie hoch ist die Wassertemperatur im Hauptbecken?",
        facts: [{
          docId: "pool", terms: ["wassertemperatur", "28"], value: "28", kind: "temp",
          statement: "Die Wassertemperatur im Hauptbecken beträgt 28 Grad.",
        }],
      },
      {
        id: "q-combined",
        query: "Was kosten eine Mitgliedskarte der Zentralbibliothek und eine Erwachsenenkarte für das Stadtmuseum zusammen?",
        combine: "sum",
        facts: [
          {
            docId: "library", terms: ["zentralbibliothek", "12"], value: "12", kind: "money",
            statement: "Eine Mitgliedskarte der Zentralbibliothek kostet 12 Euro.",
          },
          {
            docId: "museum", terms: ["stadtmuseum", "15"], value: "15", kind: "money",
            statement: "Eine Erwachsenenkarte für das Stadtmuseum kostet 15 Euro.",
          },
        ],
      },
    ],
  },
};

/* ---------------- chunking ---------------- */

export interface Chunk {
  /** Global 1-based id, shown to the learner as [C<id>]. */
  id: number;
  docId: string;
  /** 0-based position inside its document. */
  indexInDoc: number;
  /** Word offset of the first word inside the document. */
  startWord: number;
  text: string;
  /** Raw words (context-token count = words.length). */
  words: string[];
}

/**
 * Sliding-window chunking over words. `overlap` words are repeated at the
 * start of the next chunk, so a fact straddling a boundary can survive in
 * at least one chunk. Overlap is clamped below the chunk size.
 */
export function chunkCorpus(docs: RagDoc[], chunkSize: number, overlap: number): Chunk[] {
  const size = Math.max(1, Math.floor(chunkSize));
  const ov = Math.min(Math.max(0, Math.floor(overlap)), size - 1);
  const stride = size - ov;
  const chunks: Chunk[] = [];
  for (const doc of docs) {
    const words = doc.text.split(/\s+/).filter(Boolean);
    let indexInDoc = 0;
    for (let start = 0; start < words.length; start += stride) {
      const slice = words.slice(start, start + size);
      chunks.push({
        id: chunks.length + 1,
        docId: doc.id,
        indexInDoc: indexInDoc++,
        startWord: start,
        text: slice.join(" "),
        words: slice,
      });
      if (start + size >= words.length) break;
    }
  }
  return chunks;
}

/* ---------------- TF-IDF embeddings + retrieval ---------------- */

export interface TfidfIndex {
  vocab: string[];
  idf: number[];
  /** One TF-IDF vector per chunk, aligned with the chunks array. */
  vectors: number[][];
}

export function buildIndex(chunks: Chunk[], lang: RagLang): TfidfIndex {
  const docsTokens = chunks.map((c) => contentTokens(c.text, lang));
  const df = new Map<string, number>();
  for (const toks of docsTokens) {
    for (const t of new Set(toks)) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const vocab = [...df.keys()].sort();
  const pos = new Map(vocab.map((t, i) => [t, i]));
  const n = chunks.length;
  const idf = vocab.map((t) => Math.log((1 + n) / (1 + (df.get(t) ?? 0))) + 1);
  const vectorize = (toks: string[]): number[] => {
    const counts = new Map<string, number>();
    for (const t of toks) if (pos.has(t)) counts.set(t, (counts.get(t) ?? 0) + 1);
    const v = new Array<number>(vocab.length).fill(0);
    for (const [t, c] of counts) {
      const i = pos.get(t)!;
      v[i] = (1 + Math.log(c)) * idf[i]; // sublinear TF × IDF
    }
    return v;
  };
  return { vocab, idf, vectors: docsTokens.map(vectorize) };
}

export function queryVector(index: TfidfIndex, query: string, lang: RagLang): number[] {
  const pos = new Map(index.vocab.map((t, i) => [t, i]));
  const counts = new Map<string, number>();
  for (const t of contentTokens(query, lang)) {
    if (pos.has(t)) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const v = new Array<number>(index.vocab.length).fill(0);
  for (const [t, c] of counts) {
    const i = pos.get(t)!;
    v[i] = (1 + Math.log(c)) * index.idf[i];
  }
  return v;
}

export interface RankedChunk {
  chunk: Chunk;
  /** Cosine similarity between query and chunk TF-IDF vectors. */
  score: number;
  /** Content terms shared by query and chunk (why it ranked here). */
  sharedTerms: string[];
}

/** Rank every chunk by cosine similarity to the query (best first). */
export function retrieve(
  chunks: Chunk[], index: TfidfIndex, query: string, lang: RagLang,
): RankedChunk[] {
  const qv = queryVector(index, query, lang);
  const qTerms = new Set(contentTokens(query, lang));
  return chunks
    .map((chunk, i) => ({
      chunk,
      score: cosine(qv, index.vectors[i]),
      sharedTerms: [...new Set(contentTokens(chunk.text, lang))].filter((t) => qTerms.has(t)),
    }))
    .sort((a, b) => b.score - a.score || a.chunk.id - b.chunk.id);
}

/* ---------------- grounded answer / hallucination ---------------- */

const MONEY_UNITS = new Set(["euro", "euros"]);
const TEMP_UNITS = new Set(["degrees", "gradi", "grad"]);
const INVENTED: Record<ValueKind, string> = { time: "9:00", money: "10", temp: "25" };

/**
 * Find a plausible-but-wrong value of the given kind inside the context:
 * a time token, or a number directly followed by a money/temperature unit.
 */
function wrongValueInContext(
  context: Chunk[], kind: ValueKind, correct: string,
): { value: string; chunkId: number } | null {
  for (const chunk of context) {
    const toks = tokenize(chunk.text);
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t === correct) continue;
      if (kind === "time" && /^\d{1,2}:\d{2}$/.test(t)) {
        return { value: t, chunkId: chunk.id };
      }
      if (kind !== "time" && /^\d+$/.test(t)) {
        const units = kind === "money" ? MONEY_UNITS : TEMP_UNITS;
        if (units.has(toks[i + 1] ?? "")) return { value: t, chunkId: chunk.id };
      }
    }
  }
  return null;
}

export interface FactResult {
  fact: RagFact;
  grounded: boolean;
  /** Chunk that grounds the fact (citation), when grounded. */
  chunkId: number | null;
  /** Value the generator actually put in the answer. */
  valueUsed: string;
  /** Answer sentence with valueUsed substituted. */
  statement: string;
  /** When hallucinated from context: chunk the wrong value was lifted from. */
  wrongValueChunkId: number | null;
  /** When hallucinated with no source at all. */
  invented: boolean;
}

export interface QuestionResult {
  question: RagQuestion;
  ranked: RankedChunk[];
  /** Top-k chunks handed to the generator, in rank order. */
  context: RankedChunk[];
  /** Context size in tokens (≈ words, overlap counted twice). */
  contextTokens: number;
  facts: FactResult[];
  /** All facts grounded in the context. */
  correct: boolean;
  /** For combine:"sum" questions: total of the values actually used. */
  total: number | null;
}

export function evaluateQuestion(
  chunks: Chunk[], index: TfidfIndex, question: RagQuestion, lang: RagLang, k: number,
): QuestionResult {
  const ranked = retrieve(chunks, index, question.query, lang);
  const context = ranked.slice(0, Math.max(0, k));
  const contextChunks = context.map((r) => r.chunk);
  const contextTokenSets = contextChunks.map((c) => new Set(tokenize(c.text)));

  const facts: FactResult[] = question.facts.map((fact) => {
    const gi = contextTokenSets.findIndex((set) => fact.terms.every((t) => set.has(t)));
    if (gi >= 0) {
      return {
        fact, grounded: true, chunkId: contextChunks[gi].id,
        valueUsed: fact.value, statement: fact.statement,
        wrongValueChunkId: null, invented: false,
      };
    }
    const wrong = wrongValueInContext(contextChunks, fact.kind, fact.value);
    const valueUsed = wrong ? wrong.value : INVENTED[fact.kind];
    return {
      fact, grounded: false, chunkId: null,
      valueUsed,
      statement: fact.statement.replace(fact.value, valueUsed),
      wrongValueChunkId: wrong ? wrong.chunkId : null,
      invented: !wrong,
    };
  });

  const total = question.combine === "sum"
    ? facts.reduce((s, f) => s + (Number.parseFloat(f.valueUsed) || 0), 0)
    : null;

  return {
    question, ranked, context,
    contextTokens: contextChunks.reduce((s, c) => s + c.words.length, 0),
    facts,
    correct: facts.every((f) => f.grounded),
    total,
  };
}

/* ---------------- whole-configuration objective ---------------- */

export interface RagConfig {
  chunkSize: number;
  overlap: number;
  k: number;
  /** Max context tokens allowed per question. */
  budget: number;
}

export interface ConfigResult {
  chunks: Chunk[];
  index: TfidfIndex;
  results: QuestionResult[];
  /** Every question answered correctly AND within the token budget. */
  pass: boolean;
}

export function evaluateConfig(corpus: RagCorpus, lang: RagLang, cfg: RagConfig): ConfigResult {
  const chunks = chunkCorpus(corpus.docs, cfg.chunkSize, cfg.overlap);
  const index = buildIndex(chunks, lang);
  const results = corpus.questions.map((q) => evaluateQuestion(chunks, index, q, lang, cfg.k));
  return {
    chunks, index, results,
    pass: results.every((r) => r.correct && r.contextTokens <= cfg.budget),
  };
}
