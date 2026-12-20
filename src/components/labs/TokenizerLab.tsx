"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BUDGET, EMB_WORDS, FORMULATIONS, MERGES, SENTENCE_SETS,
  VOCAB_SIZE, analogy, checkFormulation, countTokens, embWord, neighbours,
  normalizeText, tokenize,
} from "../../lib/labs/tokenizer";
import type { Lang } from "../../data/types";
import { LabIntro, Seg, Stats, fmt, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Toy BPE tokenizer (real merge application, tiny English-biased      */
/* vocabulary) + toy embeddings (same vectors as the explainer).       */
/* Objective: ① pick a formulation within the token budget that keeps  */
/* the required meaning, ② complete king − man + woman from the        */
/* computed cosine ranking.                                            */
/* ------------------------------------------------------------------ */

const LANGS: Lang[] = ["en", "it", "de"];
const ANALOGY_OPTIONS = ["queen", "princess", "cat", "car"];
const TOY_PRICE_PER_MILLION = 2; // € per 1M tokens, declared toy price

interface Strings {
  intro: string;
  goal: string;
  inputLabel: string;
  inputHint: string;
  presetLabel: string;
  presetNames: [string, string, string];
  statTokens: string;
  statChars: string;
  statCharsPerToken: string;
  statCost: string;
  toyNote: (merges: number, vocab: number) => string;
  compareTitle: string;
  compareHint: string;
  tokensWord: string;
  vsEn: (ratio: string) => string;
  budgetTitle: string;
  budgetIntro: (budget: number) => string;
  budgetFeedbackOver: (tokens: number, budget: number) => string;
  budgetFeedbackMissing: (missing: string) => string;
  budgetFeedbackOk: (tokens: number, budget: number) => string;
  meaningKept: string;
  meaningLost: string;
  embTitle: string;
  embIntro: string;
  axes: [string, string, string, string, string];
  neighboursTitle: (word: string) => string;
  analogyTitle: string;
  analogyIntro: string;
  analogyFeedbackWrong: (word: string) => string;
  analogyFeedbackRight: string;
  rankingTitle: string;
  checklistTitle: string;
  partA: (budget: number) => string;
  partB: string;
  noteDefault: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "A language model never sees letters or words: it sees tokens — chunks from a fixed vocabulary, each with an ID. This lab runs a real BPE tokenizer (merges applied in rank order, like GPT), but a toy one: the vocabulary is tiny and was “trained” mostly on English. Type anything, load a preset, and watch how the same meaning costs a different number of tokens in English, Italian and German. Then each token/word becomes an embedding vector, and similar meanings end up as similar vectors.",
    goal:
      "Two steps. ① Send the message within budget: choose the formulation that costs at most 4 tokens while still saying WHAT (the report) and WHEN (tomorrow). ② Complete the analogy king − man + woman using the cosine numbers — pick the word the arithmetic actually points to.",
    inputLabel: "Your text",
    inputHint: "Normalised first: lower-case, single spaces. ␣ = a space that belongs to the token.",
    presetLabel: "Preset sentences",
    presetNames: ["The cat", "Tokenization", "The dog"],
    statTokens: "Tokens",
    statChars: "Characters",
    statCharsPerToken: "Chars / token",
    statCost: "Cost ×1000 msgs (toy €2/1M tok)",
    toyNote: (merges, vocab) =>
      `Toy tokenizer: ${merges} declared merges, vocabulary of ${vocab} tokens (real models: 50k–200k). IDs are toy IDs. Because the toy corpus was mostly English, Italian/German fragment more — the direction is real, the size of the gap is exaggerated.`,
    compareTitle: "Same meaning, three languages",
    compareHint: "Tap a sentence to load it above. The bar is its token cost.",
    tokensWord: "tokens",
    vsEn: (ratio) => `${ratio}× the English cost`,
    budgetTitle: "① The token budget",
    budgetIntro: (budget) =>
      `You must ask for the report tomorrow, but the channel allows at most ${budget} tokens. Politeness and pronouns cost tokens too — and “it” does not say what you want. Choose one formulation:`,
    budgetFeedbackOver: (tokens, budget) =>
      `${tokens} tokens — over the ${budget}-token budget. Every polite extra (“please”, “morning”, “thank you”) is a token the model must process and you must pay for. Cut words, not meaning.`,
    budgetFeedbackMissing: (missing) =>
      `Within budget, but the meaning is broken: “${missing}” is missing. A cheap message that loses WHAT or WHEN is not a saving — the receiver cannot act on it.`,
    budgetFeedbackOk: (tokens, budget) =>
      `${tokens} tokens, within the ${budget}-token budget, and both WHAT (report) and WHEN (tomorrow) survive. That is prompt compression in miniature: same instruction, fewer tokens.`,
    meaningKept: "meaning kept",
    meaningLost: "meaning lost",
    embTitle: "Embeddings: meaning as a vector",
    embIntro:
      "Each word below has a hand-made 5-dimensional embedding (the same toy vectors as in the lesson; real ones have thousands of dimensions and are learned). Axes: royalty, gender, animal, vehicle, domestic. Pick a word: its nearest neighbours by cosine similarity are computed live — nobody typed that ranking.",
    axes: ["royalty", "gender ♂", "animal", "vehicle", "domestic"],
    neighboursTitle: (word) => `Nearest neighbours of “${word}” (cosine)`,
    analogyTitle: "② The analogy: king − man + woman = ?",
    analogyIntro:
      "Vector arithmetic: take king, subtract the “male” direction (man), add the “female” direction (woman). Which word does the resulting vector point to? Use the neighbour numbers above if you want — then commit to an answer.",
    analogyFeedbackWrong: (word) =>
      `Not “${word}”. Look at the computed ranking below: the result vector's cosine is highest for a different word. Princess is close — she shares royalty and gender — but the royalty component of king is full-strength, and only one word matches it.`,
    analogyFeedbackRight:
      "Exactly: the ranking below is computed from the vectors, and queen wins. Directions in embedding space carry meaning — that is why analogies work at all.",
    rankingTitle: "Computed ranking for king − man + woman (cosine)",
    checklistTitle: "Objective",
    partA: (budget) => `Formulation within ${budget} tokens, meaning kept`,
    partB: "Analogy king − man + woman solved",
    noteDefault:
      "Why do languages cost differently? BPE merges are learned from a corpus: frequent chunks become single tokens. English dominates most training corpora, so English words merge into few tokens while Italian/German words split into fragments. More tokens = more compute, more cost, and less room in the context window for the same content.",
    win:
      "Both steps done. You compressed a message under a token budget without losing its meaning, and you read an analogy off computed cosines. Tokens are the currency of language models — and embeddings are where their meaning lives.",
  },
  it: {
    intro:
      "Un modello linguistico non vede mai lettere o parole: vede token, cioè pezzi di un vocabolario fisso, ognuno con un ID. Questo laboratorio esegue un vero tokenizer BPE (merge applicate in ordine di rango, come GPT), ma in versione toy: il vocabolario è minuscolo ed è stato «addestrato» soprattutto sull'inglese. Scrivi qualcosa, carica un preset e osserva come lo stesso significato costi un numero diverso di token in inglese, italiano e tedesco. Poi ogni parola diventa un vettore di embedding, e significati simili finiscono in vettori simili.",
    goal:
      "Due passi. ① Invia il messaggio entro il budget: scegli la formulazione che costa al massimo 4 token dicendo ancora COSA (the report) e QUANDO (tomorrow). ② Completa l'analogia king − man + woman usando i numeri del coseno: scegli la parola a cui punta davvero l'aritmetica.",
    inputLabel: "Il tuo testo",
    inputHint: "Prima normalizzato: minuscolo, spazi singoli. ␣ = uno spazio che appartiene al token.",
    presetLabel: "Frasi preset",
    presetNames: ["Il gatto", "Tokenizzazione", "Il cane"],
    statTokens: "Token",
    statChars: "Caratteri",
    statCharsPerToken: "Caratteri / token",
    statCost: "Costo ×1000 msg (toy 2 €/1M tok)",
    toyNote: (merges, vocab) =>
      `Tokenizer toy: ${merges} merge dichiarate, vocabolario di ${vocab} token (modelli veri: 50k–200k). Gli ID sono ID toy. Siccome il corpus toy era soprattutto inglese, italiano e tedesco si frammentano di più: la direzione è reale, la dimensione del divario è esagerata.`,
    compareTitle: "Stesso significato, tre lingue",
    compareHint: "Tocca una frase per caricarla sopra. La barra è il suo costo in token.",
    tokensWord: "token",
    vsEn: (ratio) => `${ratio}× il costo inglese`,
    budgetTitle: "① Il budget di token",
    budgetIntro: (budget) =>
      `Devi chiedere il report per domani, ma il canale consente al massimo ${budget} token. Anche cortesia e pronomi costano token — e «it» non dice cosa vuoi. Scegli una formulazione:`,
    budgetFeedbackOver: (tokens, budget) =>
      `${tokens} token: oltre il budget di ${budget}. Ogni extra di cortesia («please», «morning», «thank you») è un token che il modello deve elaborare e che tu paghi. Taglia le parole, non il significato.`,
    budgetFeedbackMissing: (missing) =>
      `Entro il budget, ma il significato è rotto: manca «${missing}». Un messaggio economico che perde il COSA o il QUANDO non è un risparmio: chi lo riceve non può agire.`,
    budgetFeedbackOk: (tokens, budget) =>
      `${tokens} token, entro il budget di ${budget}, e sopravvivono sia il COSA (report) sia il QUANDO (tomorrow). È la compressione dei prompt in miniatura: stessa istruzione, meno token.`,
    meaningKept: "significato mantenuto",
    meaningLost: "significato perso",
    embTitle: "Embedding: il significato come vettore",
    embIntro:
      "Ogni parola qui sotto ha un embedding fatto a mano di 5 dimensioni (gli stessi vettori toy della lezione; quelli veri hanno migliaia di dimensioni e sono appresi). Assi: regalità, genere, animale, veicolo, domestico. Scegli una parola: i suoi vicini più prossimi per similarità coseno sono calcolati in tempo reale — nessuno ha scritto quella classifica.",
    axes: ["regalità", "genere ♂", "animale", "veicolo", "domestico"],
    neighboursTitle: (word) => `Vicini più prossimi di «${word}» (coseno)`,
    analogyTitle: "② L'analogia: king − man + woman = ?",
    analogyIntro:
      "Aritmetica vettoriale: prendi king, sottrai la direzione «maschile» (man), aggiungi la direzione «femminile» (woman). A quale parola punta il vettore risultante? Usa i numeri dei vicini qui sopra se vuoi, poi impegnati in una risposta.",
    analogyFeedbackWrong: (word) =>
      `Non «${word}». Guarda la classifica calcolata qui sotto: il coseno del vettore risultante è più alto per un'altra parola. Princess è vicina — condivide regalità e genere — ma la componente di regalità di king è a piena intensità, e una sola parola la eguaglia.`,
    analogyFeedbackRight:
      "Esatto: la classifica qui sotto è calcolata dai vettori, e vince queen. Le direzioni nello spazio degli embedding portano significato: ecco perché le analogie funzionano.",
    rankingTitle: "Classifica calcolata per king − man + woman (coseno)",
    checklistTitle: "Obiettivo",
    partA: (budget) => `Formulazione entro ${budget} token, significato mantenuto`,
    partB: "Analogia king − man + woman risolta",
    noteDefault:
      "Perché le lingue costano diversamente? Le merge BPE si imparano da un corpus: i pezzi frequenti diventano token singoli. L'inglese domina la maggior parte dei corpus di addestramento, quindi le parole inglesi si fondono in pochi token mentre quelle italiane/tedesche si spezzano in frammenti. Più token = più calcolo, più costo e meno spazio nella finestra di contesto per lo stesso contenuto.",
    win:
      "Entrambi i passi fatti. Hai compresso un messaggio sotto un budget di token senza perderne il significato, e hai letto un'analogia dai coseni calcolati. I token sono la valuta dei modelli linguistici — e gli embedding sono dove vive il loro significato.",
  },
  de: {
    intro:
      "Ein Sprachmodell sieht nie Buchstaben oder Wörter: Es sieht Tokens — Stücke aus einem festen Vokabular, jedes mit einer ID. Dieses Labor führt einen echten BPE-Tokenizer aus (Merges in Rangfolge angewendet, wie bei GPT), aber als Toy-Version: Das Vokabular ist winzig und wurde vor allem auf Englisch „trainiert“. Tippe etwas, lade ein Preset und beobachte, wie dieselbe Bedeutung auf Englisch, Italienisch und Deutsch unterschiedlich viele Tokens kostet. Danach wird jedes Wort ein Embedding-Vektor, und ähnliche Bedeutungen landen in ähnlichen Vektoren.",
    goal:
      "Zwei Schritte. ① Sende die Nachricht innerhalb des Budgets: Wähle die Formulierung, die höchstens 4 Tokens kostet und trotzdem WAS (the report) und WANN (tomorrow) sagt. ② Vervollständige die Analogie king − man + woman mit den Kosinus-Zahlen — wähle das Wort, auf das die Arithmetik wirklich zeigt.",
    inputLabel: "Dein Text",
    inputHint: "Zuerst normalisiert: Kleinschreibung, einfache Leerzeichen. ␣ = ein Leerzeichen, das zum Token gehört.",
    presetLabel: "Preset-Sätze",
    presetNames: ["Die Katze", "Tokenisierung", "Der Hund"],
    statTokens: "Tokens",
    statChars: "Zeichen",
    statCharsPerToken: "Zeichen / Token",
    statCost: "Kosten ×1000 Nachr. (Toy 2 €/1M Tok)",
    toyNote: (merges, vocab) =>
      `Toy-Tokenizer: ${merges} deklarierte Merges, Vokabular von ${vocab} Tokens (echte Modelle: 50k–200k). Die IDs sind Toy-IDs. Weil das Toy-Korpus vor allem englisch war, fragmentieren Italienisch/Deutsch stärker — die Richtung ist echt, die Größe der Lücke übertrieben.`,
    compareTitle: "Gleiche Bedeutung, drei Sprachen",
    compareHint: "Tippe auf einen Satz, um ihn oben zu laden. Der Balken ist seine Token-Kosten.",
    tokensWord: "Tokens",
    vsEn: (ratio) => `${ratio}× die englischen Kosten`,
    budgetTitle: "① Das Token-Budget",
    budgetIntro: (budget) =>
      `Du musst den Report für morgen anfordern, aber der Kanal erlaubt höchstens ${budget} Tokens. Auch Höflichkeit und Pronomen kosten Tokens — und „it“ sagt nicht, was du willst. Wähle eine Formulierung:`,
    budgetFeedbackOver: (tokens, budget) =>
      `${tokens} Tokens — über dem Budget von ${budget}. Jedes Höflichkeits-Extra („please“, „morning“, „thank you“) ist ein Token, das das Modell verarbeiten muss und du bezahlst. Streiche Wörter, nicht Bedeutung.`,
    budgetFeedbackMissing: (missing) =>
      `Innerhalb des Budgets, aber die Bedeutung ist kaputt: „${missing}“ fehlt. Eine billige Nachricht, die WAS oder WANN verliert, ist keine Ersparnis — der Empfänger kann nicht handeln.`,
    budgetFeedbackOk: (tokens, budget) =>
      `${tokens} Tokens, innerhalb des Budgets von ${budget}, und sowohl WAS (report) als auch WANN (tomorrow) überleben. Das ist Prompt-Kompression im Kleinen: gleiche Anweisung, weniger Tokens.`,
    meaningKept: "Bedeutung erhalten",
    meaningLost: "Bedeutung verloren",
    embTitle: "Embeddings: Bedeutung als Vektor",
    embIntro:
      "Jedes Wort unten hat ein handgemachtes 5-dimensionales Embedding (dieselben Toy-Vektoren wie in der Lektion; echte haben tausende Dimensionen und werden gelernt). Achsen: Königlichkeit, Geschlecht, Tier, Fahrzeug, häuslich. Wähle ein Wort: Seine nächsten Nachbarn nach Kosinus-Ähnlichkeit werden live berechnet — niemand hat diese Rangliste getippt.",
    axes: ["Königlichkeit", "Geschlecht ♂", "Tier", "Fahrzeug", "häuslich"],
    neighboursTitle: (word) => `Nächste Nachbarn von „${word}“ (Kosinus)`,
    analogyTitle: "② Die Analogie: king − man + woman = ?",
    analogyIntro:
      "Vektorarithmetik: Nimm king, ziehe die „männliche“ Richtung ab (man), addiere die „weibliche“ Richtung (woman). Auf welches Wort zeigt der Ergebnisvektor? Nutze die Nachbarzahlen oben, wenn du willst — dann lege dich fest.",
    analogyFeedbackWrong: (word) =>
      `Nicht „${word}“. Schau dir die berechnete Rangliste unten an: Der Kosinus des Ergebnisvektors ist für ein anderes Wort am höchsten. Princess ist nah — sie teilt Königlichkeit und Geschlecht — aber die Königlichkeits-Komponente von king ist volle Stärke, und nur ein Wort erreicht sie.`,
    analogyFeedbackRight:
      "Genau: Die Rangliste unten ist aus den Vektoren berechnet, und queen gewinnt. Richtungen im Embedding-Raum tragen Bedeutung — deshalb funktionieren Analogien überhaupt.",
    rankingTitle: "Berechnete Rangliste für king − man + woman (Kosinus)",
    checklistTitle: "Ziel",
    partA: (budget) => `Formulierung innerhalb von ${budget} Tokens, Bedeutung erhalten`,
    partB: "Analogie king − man + woman gelöst",
    noteDefault:
      "Warum kosten Sprachen unterschiedlich viel? BPE-Merges werden aus einem Korpus gelernt: Häufige Stücke werden einzelne Tokens. Englisch dominiert die meisten Trainingskorpora, also verschmelzen englische Wörter zu wenigen Tokens, während italienische/deutsche Wörter in Fragmente zerfallen. Mehr Tokens = mehr Rechenaufwand, mehr Kosten und weniger Platz im Kontextfenster für denselben Inhalt.",
    win:
      "Beide Schritte geschafft. Du hast eine Nachricht unter ein Token-Budget komprimiert, ohne ihre Bedeutung zu verlieren, und eine Analogie aus berechneten Kosinuswerten gelesen. Tokens sind die Währung der Sprachmodelle — und Embeddings sind der Ort, an dem ihre Bedeutung lebt.",
  },
};

export default function TokenizerLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [text, setText] = useState(SENTENCE_SETS[0][lang]);
  const [preset, setPreset] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [word, setWord] = useState("cat");
  const [analogyChoice, setAnalogyChoice] = useState<string | null>(null);
  const [partA, setPartA] = useState(false);
  const [partB, setPartB] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);

  const tokens = useMemo(() => tokenize(text), [text]);
  const normalized = useMemo(() => normalizeText(text), [text]);
  const set = SENTENCE_SETS[preset];
  const counts = useMemo(
    () => LANGS.map((l) => ({ lang: l, sentence: set[l], n: countTokens(set[l]) })),
    [set],
  );
  const maxCount = Math.max(...counts.map((c) => c.n), 1);
  const enCount = counts[0].n;

  const checks = useMemo(() => FORMULATIONS.map((f) => checkFormulation(f)), []);
  const chosenCheck = choice === null ? null : checks[choice];

  const wordVec = embWord(word).vec;
  const near = useMemo(() => neighbours(word).slice(0, 5), [word]);
  const analogyRes = useMemo(() => analogy("king", "man", "woman"), []);
  const analogyAnswer = analogyRes.ranking[0].key;

  useEffect(() => {
    if (chosenCheck?.ok) setPartA(true);
  }, [chosenCheck]);

  useEffect(() => {
    if (analogyChoice === analogyAnswer) setPartB(true);
  }, [analogyChoice, analogyAnswer]);

  useEffect(() => {
    if (partA && partB && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [partA, partB, won, onComplete]);

  const loadPreset = (idx: number, l: Lang) => {
    setPreset(idx);
    setText(SENTENCE_SETS[idx][l]);
  };

  let budgetFeedback: string | null = null;
  if (chosenCheck) {
    if (!chosenCheck.withinBudget) {
      budgetFeedback = t.budgetFeedbackOver(chosenCheck.tokens, BUDGET);
    } else if (chosenCheck.missing.length > 0) {
      budgetFeedback = t.budgetFeedbackMissing(chosenCheck.missing.join(", "));
    } else {
      budgetFeedback = t.budgetFeedbackOk(chosenCheck.tokens, BUDGET);
    }
  }

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <label className="control">
            <span className="control-label">{t.inputLabel}</span>
            <textarea
              value={text}
              maxLength={280}
              rows={2}
              aria-label={t.inputLabel}
              onChange={(e) => setText(e.target.value)}
              style={{
                width: "100%", boxSizing: "border-box", padding: "12px 14px",
                borderRadius: 12, border: "2px solid #dfe2f5", font: "inherit",
                fontSize: "1.05rem", resize: "vertical", minHeight: 56,
              }}
            />
          </label>
          <p className="hint" style={{ marginTop: 4 }}>{t.inputHint}</p>
          <div className="token-row" aria-live="polite">
            {tokens.map((tok, i) => (
              <span key={i} className="token">
                {tok.display}
                <small>#{tok.id}</small>
              </span>
            ))}
          </div>
          <Stats
            items={[
              [t.statTokens, String(tokens.length)],
              [t.statChars, String(normalized.length)],
              [t.statCharsPerToken, tokens.length ? fmt(normalized.length / tokens.length, 1) : "—"],
              [t.statCost, `€${fmt((tokens.length * 1000 * TOY_PRICE_PER_MILLION) / 1_000_000, 3)}`],
            ]}
          />

          <h3 style={{ margin: "20px 0 4px" }}>{t.compareTitle}</h3>
          <p className="hint">{t.compareHint}</p>
          {counts.map((c) => (
            <div key={c.lang} className="bar-row" style={{ gridTemplateColumns: "minmax(120px,220px) 1fr 110px" }}>
              <button
                type="button"
                className="seg-btn"
                style={{ textAlign: "left", minHeight: 44 }}
                onClick={() => setText(c.sentence)}
                aria-label={`${c.lang.toUpperCase()}: ${c.sentence}`}
              >
                {c.lang.toUpperCase()} · {c.sentence}
              </button>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(c.n / maxCount) * 100}%` }} />
              </div>
              <strong>
                {c.n} {t.tokensWord}
                {c.lang !== "en" && (
                  <span style={{ display: "block", fontWeight: 600, fontSize: ".82rem", color: "#5b5f7a" }}>
                    {t.vsEn(fmt(c.n / enCount, 1))}
                  </span>
                )}
              </strong>
            </div>
          ))}
        </div>

        <div className="lab-controls">
          <Seg
            label={t.presetLabel}
            value={preset}
            options={t.presetNames.map((label, i) => ({ value: i, label }))}
            onChange={(i) => loadPreset(i, lang)}
          />
          <div className="chip-row" style={{ margin: 0 }}>
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                className={text === set[l] ? "chip selected" : "chip"}
                style={{ minHeight: 44 }}
                onClick={() => setText(set[l])}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <p style={{ margin: 0, color: "#5b5f7a" }}>
            {t.toyNote(MERGES.length, VOCAB_SIZE)}
          </p>
        </div>
      </div>

      <h3 style={{ margin: "24px 0 4px" }}>{t.budgetTitle}</h3>
      <p style={{ margin: "0 0 6px" }}>{t.budgetIntro(BUDGET)}</p>
      <div className="option-grid">
        {FORMULATIONS.map((f, i) => {
          const chk = checks[i];
          const selected = choice === i;
          const cls = selected
            ? chk.ok ? "option-card selected correct" : "option-card selected wrong"
            : "option-card";
          return (
            <button
              key={f}
              type="button"
              className={cls}
              style={{ minHeight: 64 }}
              aria-pressed={selected}
              onClick={() => setChoice(i)}
            >
              <strong>“{f}”</strong>
              <span>
                {chk.tokens} {t.tokensWord} / {BUDGET}
                {selected && (
                  <> · {chk.missing.length === 0 ? `✅ ${t.meaningKept}` : `❌ ${t.meaningLost}: ${chk.missing.join(", ")}`}</>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {budgetFeedback && (
        <p className={chosenCheck?.ok ? "lab-win" : "lab-note"}>{budgetFeedback}</p>
      )}

      <h3 style={{ margin: "24px 0 4px" }}>{t.embTitle}</h3>
      <p style={{ margin: "0 0 6px" }}>{t.embIntro}</p>
      <div className="chip-row">
        {EMB_WORDS.map((w) => (
          <button
            key={w.key}
            type="button"
            className={word === w.key ? "chip selected" : "chip"}
            style={{ minHeight: 44 }}
            aria-pressed={word === w.key}
            onClick={() => setWord(w.key)}
          >
            {w.label[lang]}
          </button>
        ))}
      </div>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ fontWeight: 700, margin: "0 0 6px" }}>
            {embWord(word).label[lang]} = [{wordVec.map((v) => fmt(v)).join(", ")}]
          </p>
          {wordVec.map((v, i) => (
            <div key={i} className="bar-row">
              <span>{t.axes[i]}</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${Math.min(100, Math.abs(v) * 100)}%`,
                    background: v < 0 ? "#e84393" : undefined,
                  }}
                />
              </div>
              <strong>{fmt(v)}</strong>
            </div>
          ))}
        </div>
        <div className="lab-stage">
          <p style={{ fontWeight: 700, margin: "0 0 6px" }}>
            {t.neighboursTitle(embWord(word).label[lang])}
          </p>
          {near.map((n) => (
            <div key={n.key} className="bar-row">
              <span>{embWord(n.key).label[lang]}</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${Math.max(0, Math.min(1, n.cos)) * 100}%`, background: "#00b894" }}
                />
              </div>
              <strong>{fmt(n.cos, 3)}</strong>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ margin: "24px 0 4px" }}>{t.analogyTitle}</h3>
      <p style={{ margin: "0 0 6px" }}>{t.analogyIntro}</p>
      <p style={{ fontWeight: 700, margin: "0 0 8px" }}>
        {embWord("king").label[lang]} − {embWord("man").label[lang]} + {embWord("woman").label[lang]}
        {" = ["}{analogyRes.result.map((v) => fmt(v)).join(", ")}{"] → ?"}
      </p>
      <div className="chip-row">
        {ANALOGY_OPTIONS.map((key) => {
          const selected = analogyChoice === key;
          return (
            <button
              key={key}
              type="button"
              className={selected ? "chip selected" : "chip"}
              style={{
                minHeight: 48,
                borderColor: selected ? (key === analogyAnswer ? "#00b894" : "#e74c3c") : undefined,
              }}
              aria-pressed={selected}
              onClick={() => setAnalogyChoice(key)}
            >
              {embWord(key).label[lang]}
            </button>
          );
        })}
      </div>
      {analogyChoice !== null && (
        <>
          <p className={analogyChoice === analogyAnswer ? "lab-win" : "lab-note"}>
            {analogyChoice === analogyAnswer
              ? t.analogyFeedbackRight
              : t.analogyFeedbackWrong(embWord(analogyChoice).label[lang])}
          </p>
          <p style={{ fontWeight: 700, margin: "14px 0 6px" }}>{t.rankingTitle}</p>
          {analogyRes.ranking.slice(0, 4).map((n) => (
            <div key={n.key} className="bar-row">
              <span>{embWord(n.key).label[lang]}</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${Math.max(0, Math.min(1, n.cos)) * 100}%`, background: "#00b894" }}
                />
              </div>
              <strong>{fmt(n.cos, 3)}</strong>
            </div>
          ))}
        </>
      )}

      <p style={{ fontWeight: 700, margin: "20px 0 4px" }}>{t.checklistTitle}</p>
      <p style={{ margin: "2px 0" }}>{partA ? "✅" : "⬜"} {t.partA(BUDGET)}</p>
      <p style={{ margin: "2px 0" }}>{partB ? "✅" : "⬜"} {t.partB}</p>

      <p className="lab-note">{t.noteDefault}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
