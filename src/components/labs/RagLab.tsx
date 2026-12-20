"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  RAG_CORPUS, evaluateConfig, retrieve,
  type QuestionResult,
} from "../../lib/labs/rag";
import type { Lang } from "../../data/types";
import { LabIntro, Slider, Stats, fmt, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Scenario: a tiny town-guide corpus (library, museum, pool,          */
/* observatory). Documents are chunked, embedded with real TF-IDF,     */
/* retrieved by cosine similarity, and the top-k chunks become the     */
/* generator's only context. A fact is grounded only if ONE retrieved  */
/* chunk contains its key terms together; otherwise the generator     */
/* hallucinates a plausible value from the wrong chunk (or invents).   */
/* ------------------------------------------------------------------ */

const BUDGET = 80; // max context tokens per question
const DEFAULTS = { chunkSize: 12, overlap: 0, k: 4 };

interface Strings {
  intro: string;
  goal: string;
  questionsTitle: string;
  freeQueryLabel: string;
  freeQueryPlaceholder: string;
  freeQueryBtn: string;
  freeQueryNote: string;
  freeNoMatch: string;
  rankingTitle: string;
  inContext: string;
  sharedTerms: string;
  contextTitle: string;
  contextTokens: string;
  budgetLabel: string;
  answerTitle: string;
  totalLabel: string;
  grounded: string;
  hallucinated: string;
  liftedFrom: (value: string, chunkId: number) => string;
  invented: (value: string) => string;
  missingFact: (terms: string) => string;
  checklistTitle: string;
  checkOk: (tokens: number) => string;
  checkHallucination: (tokens: number) => string;
  checkOverBudget: (tokens: number) => string;
  checkBoth: (tokens: number) => string;
  chunkSizeLabel: string;
  overlapLabel: string;
  kLabel: string;
  statChunks: string;
  statVocab: string;
  statContext: string;
  statBudget: string;
  resetBtn: string;
  corpusTitle: (n: number) => string;
  wordsUnit: string;
  noteDefault: string;
  noteSmallChunks: string;
  noteK1: string;
  noteOverBudget: string;
  noteAlmost: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "A chatbot answers questions about a small town using four documents: a library, a museum, a pool and an observatory. It cannot read whole documents — they are cut into chunks, each chunk becomes a TF-IDF vector, the chunks most similar to the question (cosine similarity) are pasted into the prompt as context, and the generator answers from that context alone. Everything here is computed live from the real text: change the chunking and watch retrieval, context and answer change.",
    goal: `Answer all 4 questions correctly, with citations to chunks that really contain the fact, while keeping each context within ${BUDGET} tokens (≈ words). The starting configuration hallucinates: find chunk size, overlap and k that fix every answer without blowing the budget.`,
    questionsTitle: "Questions",
    freeQueryLabel: "…or write your own query (retrieval only, no ground truth)",
    freeQueryPlaceholder: "e.g. When does the observatory open?",
    freeQueryBtn: "Retrieve",
    freeQueryNote:
      "Free query: there is no gold answer to check against, so the generator simply quotes the best-matching chunk. Look at the cosine scores and shared terms to judge whether retrieval actually found the right passage.",
    freeNoMatch:
      "No chunk shares a single content word with this query (all cosines are 0). A real system would still hand the generator some chunks — and it would happily hallucinate an answer from them.",
    rankingTitle: "Retrieval ranking (cosine similarity)",
    inContext: "in context",
    sharedTerms: "shared",
    contextTitle: "Context handed to the generator",
    contextTokens: "tokens",
    budgetLabel: "budget",
    answerTitle: "Generated answer",
    totalLabel: "Total",
    grounded: "grounded",
    hallucinated: "hallucination",
    liftedFrom: (v, c) => `the value “${v}” was lifted from chunk [C${c}], which is about something else — note the confident citation.`,
    invented: (v) => `no chunk in the context contains a usable value, so “${v}” was simply invented.`,
    missingFact: (terms) => `No retrieved chunk contains ${terms} together, so the generator guessed:`,
    checklistTitle: "Objective — all 4 under the same configuration",
    checkOk: (t) => `correct, ${t} tokens`,
    checkHallucination: (t) => `hallucination (${t} tokens)`,
    checkOverBudget: (t) => `correct but over budget (${t} tokens)`,
    checkBoth: (t) => `hallucination and over budget (${t} tokens)`,
    chunkSizeLabel: "Chunk size (words)",
    overlapLabel: "Chunk overlap (words)",
    kLabel: "Retrieved chunks k",
    statChunks: "Chunks",
    statVocab: "Vocabulary",
    statContext: "Context",
    statBudget: "Budget",
    resetBtn: "Reset configuration",
    corpusTitle: (n) => `The corpus, chunked (${n} chunks — highlighted = in the current context)`,
    wordsUnit: "words",
    noteDefault:
      "TF-IDF gives rare words (like “membership”) much more weight than common ones, and cosine similarity compares the direction of the query and chunk vectors. Retrieval can only rank what the chunking produced: if a fact is split across two chunks, no single chunk “knows” it.",
    noteSmallChunks:
      "Small chunks are precise but fragile: “the Central Library … opens at 8:30” spans about 14 words, so a 12-word chunk can hold the library or the time, not both. Overlap repeats words across the boundary so a straddling fact survives in at least one chunk — at the price of more tokens.",
    noteK1:
      "k = 1: the generator sees a single chunk. That is cheap, but a question needing two facts from two documents (like the combined price) can never be answered correctly, however good the chunking is.",
    noteOverBudget:
      "The answers may be right, but the context is over budget: every token pasted into the prompt costs money and latency, and irrelevant chunks also distract the generator. Shrink the chunks or retrieve fewer of them.",
    noteAlmost:
      "Almost there: some answers are grounded now. Check the checklist — is the remaining failure a split fact (chunk size/overlap), a missing document (k too small), or the token budget?",
    win:
      "All four answers grounded, cited and within budget. That balance — chunks big enough to keep facts intact, overlap to protect boundaries, k large enough for multi-fact questions but small enough to stay cheap — is exactly the tuning real RAG systems live or die by.",
  },
  it: {
    intro:
      "Un chatbot risponde a domande su una cittadina usando quattro documenti: una biblioteca, un museo, una piscina e un osservatorio. Non può leggere i documenti interi: vengono tagliati in chunk, ogni chunk diventa un vettore TF-IDF, i chunk più simili alla domanda (similarità del coseno) vengono incollati nel prompt come contesto, e il generatore risponde solo da quel contesto. Qui tutto è calcolato in tempo reale dal testo vero: cambia il chunking e osserva come cambiano retrieval, contesto e risposta.",
    goal: `Rispondi correttamente a tutte e 4 le domande, con citazioni a chunk che contengono davvero il fatto, tenendo ogni contesto entro ${BUDGET} token (≈ parole). La configurazione iniziale allucina: trova dimensione dei chunk, overlap e k che sistemano ogni risposta senza sforare il budget.`,
    questionsTitle: "Domande",
    freeQueryLabel: "…oppure scrivi una query tua (solo retrieval, nessuna risposta attesa)",
    freeQueryPlaceholder: "es. Quando apre l'osservatorio?",
    freeQueryBtn: "Recupera",
    freeQueryNote:
      "Query libera: non c'è una risposta corretta con cui confrontarsi, quindi il generatore cita semplicemente il chunk più simile. Guarda i coseni e i termini condivisi per giudicare se il retrieval ha davvero trovato il passaggio giusto.",
    freeNoMatch:
      "Nessun chunk condivide una sola parola di contenuto con questa query (tutti i coseni sono 0). Un sistema vero passerebbe comunque dei chunk al generatore — e lui allucinerebbe volentieri una risposta a partire da quelli.",
    rankingTitle: "Classifica del retrieval (similarità del coseno)",
    inContext: "nel contesto",
    sharedTerms: "in comune",
    contextTitle: "Contesto passato al generatore",
    contextTokens: "token",
    budgetLabel: "budget",
    answerTitle: "Risposta generata",
    totalLabel: "Totale",
    grounded: "fondata",
    hallucinated: "allucinazione",
    liftedFrom: (v, c) => `il valore «${v}» è stato preso dal chunk [C${c}], che parla d'altro — nota la citazione sicura di sé.`,
    invented: (v) => `nessun chunk nel contesto contiene un valore utilizzabile, quindi «${v}» è stato semplicemente inventato.`,
    missingFact: (terms) => `Nessun chunk recuperato contiene ${terms} insieme, quindi il generatore ha tirato a indovinare:`,
    checklistTitle: "Obiettivo — tutte e 4 con la stessa configurazione",
    checkOk: (t) => `corretta, ${t} token`,
    checkHallucination: (t) => `allucinazione (${t} token)`,
    checkOverBudget: (t) => `corretta ma oltre il budget (${t} token)`,
    checkBoth: (t) => `allucinazione e oltre il budget (${t} token)`,
    chunkSizeLabel: "Dimensione chunk (parole)",
    overlapLabel: "Overlap dei chunk (parole)",
    kLabel: "Chunk recuperati k",
    statChunks: "Chunk",
    statVocab: "Vocabolario",
    statContext: "Contesto",
    statBudget: "Budget",
    resetBtn: "Ripristina configurazione",
    corpusTitle: (n) => `Il corpus, in chunk (${n} chunk — evidenziati = nel contesto attuale)`,
    wordsUnit: "parole",
    noteDefault:
      "TF-IDF dà alle parole rare (come «tessera») molto più peso di quelle comuni, e la similarità del coseno confronta la direzione dei vettori di query e chunk. Il retrieval può solo ordinare ciò che il chunking ha prodotto: se un fatto è diviso tra due chunk, nessun singolo chunk lo «conosce».",
    noteSmallChunks:
      "I chunk piccoli sono precisi ma fragili: «la Biblioteca Centrale … apre alle 8:30» copre circa 14 parole, quindi un chunk da 12 parole può contenere la biblioteca o l'orario, non entrambi. L'overlap ripete parole a cavallo del confine così un fatto a cavallo sopravvive in almeno un chunk — al prezzo di più token.",
    noteK1:
      "k = 1: il generatore vede un solo chunk. Costa poco, ma una domanda che richiede due fatti da due documenti (come il prezzo combinato) non potrà mai ricevere una risposta corretta, per quanto buono sia il chunking.",
    noteOverBudget:
      "Le risposte possono anche essere giuste, ma il contesto è oltre il budget: ogni token incollato nel prompt costa denaro e latenza, e i chunk irrilevanti distraggono anche il generatore. Riduci i chunk o recuperane di meno.",
    noteAlmost:
      "Ci sei quasi: alcune risposte ora sono fondate. Controlla la lista: il fallimento rimasto è un fatto diviso (dimensione/overlap), un documento mancante (k troppo piccolo) o il budget di token?",
    win:
      "Tutte e quattro le risposte fondate, citate ed entro il budget. Quell'equilibrio — chunk abbastanza grandi da tenere i fatti interi, overlap per proteggere i confini, k abbastanza grande per le domande multi-fatto ma abbastanza piccolo da restare economico — è esattamente la messa a punto da cui dipendono i sistemi RAG veri.",
  },
  de: {
    intro:
      "Ein Chatbot beantwortet Fragen zu einer Kleinstadt mithilfe von vier Dokumenten: einer Bibliothek, einem Museum, einem Schwimmbad und einer Sternwarte. Er kann keine ganzen Dokumente lesen — sie werden in Chunks geschnitten, jeder Chunk wird ein TF-IDF-Vektor, die der Frage ähnlichsten Chunks (Kosinusähnlichkeit) werden als Kontext in den Prompt eingefügt, und der Generator antwortet nur aus diesem Kontext. Hier wird alles live aus dem echten Text berechnet: Ändere das Chunking und beobachte, wie sich Retrieval, Kontext und Antwort verändern.",
    goal: `Beantworte alle 4 Fragen korrekt, mit Zitaten auf Chunks, die den Fakt wirklich enthalten, und halte jeden Kontext innerhalb von ${BUDGET} Tokens (≈ Wörter). Die Startkonfiguration halluziniert: Finde Chunk-Größe, Overlap und k, die jede Antwort reparieren, ohne das Budget zu sprengen.`,
    questionsTitle: "Fragen",
    freeQueryLabel: "…oder schreibe eine eigene Anfrage (nur Retrieval, keine Musterantwort)",
    freeQueryPlaceholder: "z. B. Wann öffnet die Sternwarte?",
    freeQueryBtn: "Abrufen",
    freeQueryNote:
      "Freie Anfrage: Es gibt keine Musterantwort zum Vergleich, also zitiert der Generator einfach den ähnlichsten Chunk. Schau dir die Kosinuswerte und gemeinsamen Begriffe an, um zu beurteilen, ob das Retrieval wirklich die richtige Stelle gefunden hat.",
    freeNoMatch:
      "Kein Chunk teilt ein einziges Inhaltswort mit dieser Anfrage (alle Kosinuswerte sind 0). Ein echtes System würde dem Generator trotzdem Chunks geben — und er würde daraus fröhlich eine Antwort halluzinieren.",
    rankingTitle: "Retrieval-Rangliste (Kosinusähnlichkeit)",
    inContext: "im Kontext",
    sharedTerms: "gemeinsam",
    contextTitle: "Kontext für den Generator",
    contextTokens: "Tokens",
    budgetLabel: "Budget",
    answerTitle: "Generierte Antwort",
    totalLabel: "Gesamt",
    grounded: "belegt",
    hallucinated: "Halluzination",
    liftedFrom: (v, c) => `der Wert „${v}“ wurde aus Chunk [C${c}] übernommen, der von etwas anderem handelt — beachte das selbstsichere Zitat.`,
    invented: (v) => `kein Chunk im Kontext enthält einen brauchbaren Wert, also wurde „${v}“ einfach erfunden.`,
    missingFact: (terms) => `Kein abgerufener Chunk enthält ${terms} zusammen, also hat der Generator geraten:`,
    checklistTitle: "Ziel — alle 4 mit derselben Konfiguration",
    checkOk: (t) => `korrekt, ${t} Tokens`,
    checkHallucination: (t) => `Halluzination (${t} Tokens)`,
    checkOverBudget: (t) => `korrekt, aber über Budget (${t} Tokens)`,
    checkBoth: (t) => `Halluzination und über Budget (${t} Tokens)`,
    chunkSizeLabel: "Chunk-Größe (Wörter)",
    overlapLabel: "Chunk-Overlap (Wörter)",
    kLabel: "Abgerufene Chunks k",
    statChunks: "Chunks",
    statVocab: "Vokabular",
    statContext: "Kontext",
    statBudget: "Budget",
    resetBtn: "Konfiguration zurücksetzen",
    corpusTitle: (n) => `Der Korpus, in Chunks (${n} Chunks — markiert = im aktuellen Kontext)`,
    wordsUnit: "Wörter",
    noteDefault:
      "TF-IDF gibt seltenen Wörtern (wie „Mitgliedskarte“) viel mehr Gewicht als häufigen, und die Kosinusähnlichkeit vergleicht die Richtung der Anfrage- und Chunk-Vektoren. Das Retrieval kann nur sortieren, was das Chunking produziert hat: Ist ein Fakt über zwei Chunks verteilt, „kennt“ ihn kein einzelner Chunk.",
    noteSmallChunks:
      "Kleine Chunks sind präzise, aber zerbrechlich: „die Zentralbibliothek … öffnet um 8:30“ erstreckt sich über etwa 14 Wörter, ein 12-Wörter-Chunk kann also die Bibliothek oder die Uhrzeit enthalten, nicht beides. Overlap wiederholt Wörter über die Grenze hinweg, sodass ein grenzüberschreitender Fakt in mindestens einem Chunk überlebt — zum Preis von mehr Tokens.",
    noteK1:
      "k = 1: Der Generator sieht einen einzigen Chunk. Das ist billig, aber eine Frage, die zwei Fakten aus zwei Dokumenten braucht (wie der kombinierte Preis), kann nie korrekt beantwortet werden, egal wie gut das Chunking ist.",
    noteOverBudget:
      "Die Antworten mögen stimmen, aber der Kontext ist über Budget: Jedes in den Prompt eingefügte Token kostet Geld und Latenz, und irrelevante Chunks lenken den Generator zusätzlich ab. Verkleinere die Chunks oder rufe weniger ab.",
    noteAlmost:
      "Fast geschafft: Einige Antworten sind jetzt belegt. Prüfe die Liste — ist der verbleibende Fehler ein geteilter Fakt (Chunk-Größe/Overlap), ein fehlendes Dokument (k zu klein) oder das Token-Budget?",
    win:
      "Alle vier Antworten belegt, zitiert und innerhalb des Budgets. Diese Balance — Chunks groß genug, um Fakten intakt zu halten, Overlap zum Schutz der Grenzen, k groß genug für Multi-Fakt-Fragen, aber klein genug, um billig zu bleiben — ist genau die Abstimmung, von der echte RAG-Systeme leben oder sterben.",
  },
};

export default function RagLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const corpus = RAG_CORPUS[lang];
  const [chunkSize, setChunkSize] = useState(DEFAULTS.chunkSize);
  const [overlap, setOverlap] = useState(DEFAULTS.overlap);
  const [k, setK] = useState(DEFAULTS.k);
  const [selected, setSelected] = useState(0);
  const [freeText, setFreeText] = useState("");
  const [freeQuery, setFreeQuery] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);

  const config = useMemo(
    () => evaluateConfig(corpus, lang, { chunkSize, overlap, k, budget: BUDGET }),
    [corpus, lang, chunkSize, overlap, k],
  );
  const { chunks, index, results } = config;
  const docTitle = (id: string) => corpus.docs.find((d) => d.id === id)?.title ?? id;

  const freeRanked = useMemo(
    () => (freeQuery ? retrieve(chunks, index, freeQuery, lang) : null),
    [freeQuery, chunks, index, lang],
  );

  useEffect(() => {
    if (config.pass && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [config.pass, won, onComplete]);

  const sel: QuestionResult = results[selected];
  const ranked = freeRanked ?? sel.ranked;
  const context = ranked.slice(0, k);
  const contextIds = new Set(context.map((r) => r.chunk.id));
  const contextTokens = context.reduce((s, r) => s + r.chunk.words.length, 0);
  const overBudget = results.some((r) => r.contextTokens > BUDGET);
  const someCorrect = results.some((r) => r.correct);

  let note: string;
  if (k === 1) note = t.noteK1;
  else if (overBudget && results.every((r) => r.correct)) note = t.noteOverBudget;
  else if (chunkSize <= 14 && !config.pass) note = t.noteSmallChunks;
  else if (someCorrect && !config.pass) note = t.noteAlmost;
  else note = t.noteDefault;

  const checkLine = (r: QuestionResult) => {
    const ok = r.correct && r.contextTokens <= BUDGET;
    const label = ok
      ? t.checkOk(r.contextTokens)
      : !r.correct && r.contextTokens > BUDGET
        ? t.checkBoth(r.contextTokens)
        : !r.correct
          ? t.checkHallucination(r.contextTokens)
          : t.checkOverBudget(r.contextTokens);
    return { ok, label };
  };

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ fontWeight: 700, margin: "0 0 6px" }}>{t.questionsTitle}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {corpus.questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                className="btn small"
                aria-pressed={freeQuery === null && selected === i}
                style={{
                  textAlign: "left", minHeight: 44,
                  outline: freeQuery === null && selected === i ? "3px solid var(--accent)" : undefined,
                }}
                onClick={() => { setSelected(i); setFreeQuery(null); }}
              >
                {checkLine(results[i]).ok ? "✅" : "❓"} Q{i + 1}. {q.query}
              </button>
            ))}
          </div>

          <label className="control" style={{ marginTop: 14 }}>
            <span className="control-label">{t.freeQueryLabel}</span>
            <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                type="text"
                value={freeText}
                placeholder={t.freeQueryPlaceholder}
                aria-label={t.freeQueryLabel}
                style={{
                  flex: "1 1 220px", minHeight: 44, padding: "8px 12px",
                  border: "2px solid #dfe2f5", borderRadius: 12, font: "inherit",
                }}
                onChange={(e) => setFreeText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && freeText.trim()) setFreeQuery(freeText.trim());
                }}
              />
              <button
                type="button"
                className="btn small primary"
                style={{ minHeight: 44 }}
                disabled={!freeText.trim()}
                onClick={() => setFreeQuery(freeText.trim())}
              >
                {t.freeQueryBtn}
              </button>
            </span>
          </label>

          <h3 style={{ margin: "18px 0 6px" }}>{t.rankingTitle}</h3>
          {ranked.slice(0, 6).map((r, rank) => (
            <div key={r.chunk.id}>
              <div className="bar-row">
                <span>
                  [C{r.chunk.id}] {docTitle(r.chunk.docId)}
                  {rank < k ? ` ✓ ${t.inContext}` : ""}
                </span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.max(0, Math.min(1, r.score)) * 100}%`,
                      opacity: rank < k ? 1 : 0.35,
                    }}
                  />
                </div>
                <strong>{fmt(r.score, 2)}</strong>
              </div>
              {r.sharedTerms.length > 0 && (
                <p style={{ margin: "0 0 6px", color: "#5b5f7a", fontSize: ".88rem" }}>
                  {t.sharedTerms}: {r.sharedTerms.join(", ")}
                </p>
              )}
            </div>
          ))}

          <h3 style={{ margin: "18px 0 6px" }}>
            {t.contextTitle} — {contextTokens} {t.contextTokens} / {BUDGET} {t.budgetLabel}
          </h3>
          <div className="bar-row">
            <span>{t.statContext}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${Math.min(100, (contextTokens / BUDGET) * 100)}%`,
                  background: contextTokens > BUDGET ? "#d81b60" : undefined,
                }}
              />
            </div>
            <strong>{contextTokens}/{BUDGET}</strong>
          </div>
          {context.map((r) => (
            <p
              key={r.chunk.id}
              style={{
                background: "#f7f8ff", border: "2px solid #dfe2f5",
                borderRadius: 12, padding: "8px 12px", margin: "6px 0",
              }}
            >
              <strong>[C{r.chunk.id}]</strong> {r.chunk.text}
            </p>
          ))}

          <h3 style={{ margin: "18px 0 6px" }}>{t.answerTitle}</h3>
          {freeQuery !== null ? (
            <>
              {ranked[0] && ranked[0].score > 0 ? (
                <p style={{ fontSize: "1.05rem" }}>
                  “{ranked[0].chunk.text.split(". ")[0]}.”{" "}
                  <strong>[C{ranked[0].chunk.id}]</strong>
                </p>
              ) : (
                <p>{t.freeNoMatch}</p>
              )}
              <p style={{ color: "#5b5f7a" }}>{t.freeQueryNote}</p>
            </>
          ) : (
            <>
              {sel.facts.map((f, i) => (
                <div key={i}>
                  <p style={{ fontSize: "1.05rem", margin: "6px 0" }}>
                    {f.grounded ? "✅" : "⚠️"} {f.statement}{" "}
                    {f.grounded && <strong>[C{f.chunkId}]</strong>}
                    {!f.grounded && f.wrongValueChunkId !== null && (
                      <strong>[C{f.wrongValueChunkId}]</strong>
                    )}{" "}
                    <em>({f.grounded ? t.grounded : t.hallucinated})</em>
                  </p>
                  {!f.grounded && (
                    <p style={{ color: "#b03a2e", margin: "2px 0 8px" }}>
                      {t.missingFact(f.fact.terms.map((x) => `“${x}”`).join(" + "))}{" "}
                      {f.invented
                        ? t.invented(f.valueUsed)
                        : t.liftedFrom(f.valueUsed, f.wrongValueChunkId ?? 0)}
                    </p>
                  )}
                </div>
              ))}
              {sel.total !== null && (
                <p style={{ fontWeight: 700 }}>
                  {t.totalLabel}: {sel.total} €
                </p>
              )}
            </>
          )}

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          {results.map((r, i) => {
            const c = checkLine(r);
            return (
              <p key={r.question.id} style={{ margin: "2px 0" }}>
                {c.ok ? "✅" : "⬜"} Q{i + 1}: {c.label}
              </p>
            );
          })}
        </div>

        <div className="lab-controls">
          <Slider
            label={t.chunkSizeLabel}
            value={chunkSize}
            display={String(chunkSize)}
            min={8} max={40} step={2}
            onChange={setChunkSize}
          />
          <Slider
            label={t.overlapLabel}
            value={overlap}
            display={String(Math.min(overlap, chunkSize - 1))}
            min={0} max={12} step={2}
            onChange={setOverlap}
          />
          <Slider
            label={t.kLabel}
            value={k}
            display={String(k)}
            min={1} max={6} step={1}
            onChange={setK}
          />
          <Stats
            items={[
              [t.statChunks, String(chunks.length)],
              [t.statVocab, String(index.vocab.length)],
              [t.statContext, `${contextTokens} ${t.contextTokens}`],
              [t.statBudget, `${BUDGET} ${t.contextTokens}`],
            ]}
          />
          <button
            type="button"
            className="btn small"
            style={{ minHeight: 44 }}
            onClick={() => {
              setChunkSize(DEFAULTS.chunkSize);
              setOverlap(DEFAULTS.overlap);
              setK(DEFAULTS.k);
            }}
          >
            {t.resetBtn}
          </button>
        </div>
      </div>

      <h3 style={{ margin: "22px 0 8px" }}>{t.corpusTitle(chunks.length)}</h3>
      {corpus.docs.map((doc) => (
        <div key={doc.id} style={{ marginBottom: 12 }}>
          <p style={{ fontWeight: 700, margin: "8px 0 4px" }}>{doc.title}</p>
          <div
            style={{
              display: "grid", gap: 8,
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            }}
          >
            {chunks.filter((c) => c.docId === doc.id).map((c) => (
              <div
                key={c.id}
                style={{
                  border: contextIds.has(c.id) ? "3px solid var(--accent)" : "2px solid #dfe2f5",
                  background: contextIds.has(c.id) ? "#efeaff" : "#fff",
                  borderRadius: 12, padding: "8px 10px", fontSize: ".9rem",
                }}
              >
                <strong>[C{c.id}]</strong>{" "}
                <span style={{ color: "#5b5f7a" }}>({c.words.length} {t.wordsUnit})</span>
                <br />
                {c.text}
              </div>
            ))}
          </div>
        </div>
      ))}

      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
