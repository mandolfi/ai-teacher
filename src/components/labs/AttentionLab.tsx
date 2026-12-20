"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../../data/types";
import { attention } from "../../lib/sim";
import { LabIntro, Slider, Stats, Toggle, fmt, pct, type LabProps } from "./shared";

/**
 * Real scaled dot-product attention on a hand-designed 4D toy embedding.
 * Embeddings and Wq/Wk/Wv are fixed and interpretable; every number shown
 * (q, k, scores, softmax weights, output) is computed by sim.attention().
 * Verified numerically: pronoun -> animal ≈ 30% (street ≈ 6%),
 * with the causal mask pronoun -> animal ≈ 38%.
 */

type Role = "det" | "animal" | "aux" | "cross" | "street" | "because" | "pronoun" | "tired";

/** Embedding dimensions: [animate, place, action, grammar/function]. */
const EMBEDDINGS: Record<Role, number[]> = {
  det: [0, 0, 0, 1],
  animal: [1, 0, 0.1, 0.1],
  aux: [0, 0, 0.2, 1],
  cross: [0.2, 0.2, 1, 0],
  street: [0, 1, 0, 0.1],
  because: [0, 0, 0, 1],
  pronoun: [0.5, 0.5, 0, 1], // ambiguous: half animate, half place (slider moves this)
  tired: [0.75, 0, 0.1, 0],
};

/**
 * Wq rows = what a token looks for: [animate bearer, place, action, grammar].
 * A grammar-heavy token (pronoun, determiner) asks "who is the animate one?";
 * an action token asks for its place/object. Wk mostly advertises each
 * token's own features; Wv passes the features themselves as content.
 */
const WQ = [
  [2.4, -1.2, 0, 1.5],
  [-1.2, 2.4, 0.6, 0],
  [0.2, 0, 0.5, 0.6],
  [0, 0, 0.2, 0.5],
];
const WK = [
  [2, 0, 0, 0],
  [0, 2, 0, 0],
  [0, 0, 1.8, 0],
  [0, 0, 0, 0.5],
];
const WV = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 0.5],
];

const TOKENS: Record<Lang, { text: string; role: Role }[]> = {
  en: [
    { text: "The", role: "det" }, { text: "animal", role: "animal" },
    { text: "didn't", role: "aux" }, { text: "cross", role: "cross" },
    { text: "the", role: "det" }, { text: "street", role: "street" },
    { text: "because", role: "because" }, { text: "it", role: "pronoun" },
    { text: "was", role: "aux" }, { text: "tired", role: "tired" },
  ],
  it: [
    { text: "L'", role: "det" }, { text: "animale", role: "animal" },
    { text: "non", role: "aux" }, { text: "ha", role: "aux" },
    { text: "attraversato", role: "cross" }, { text: "la", role: "det" },
    { text: "strada", role: "street" }, { text: "perché", role: "because" },
    { text: "lui", role: "pronoun" }, { text: "era", role: "aux" },
    { text: "stanco", role: "tired" },
  ],
  de: [
    { text: "Das", role: "det" }, { text: "Tier", role: "animal" },
    { text: "überquerte", role: "cross" }, { text: "die", role: "det" },
    { text: "Straße", role: "street" }, { text: "nicht", role: "aux" },
    { text: "weil", role: "because" }, { text: "es", role: "pronoun" },
    { text: "müde", role: "tired" }, { text: "war", role: "aux" },
  ],
};

const T = {
  en: {
    intro: "One real attention head, computed live. Each token has a hand-designed 4D embedding — [animate, place, action, grammar] — and fixed matrices Wq, Wk, Wv turn it into a query (what am I looking for?), a key (what do I offer?) and a value (what information do I pass on?). Click any token to make it the query and watch where its attention goes. In a real model these vectors are learned, not hand-written, and there are hundreds of dimensions and many heads.",
    goal: "1) Select the pronoun and check that its strongest attention goes to the animal, not the street. 2) Then switch on the causal mask and observe what changes.",
    dims: ["animate", "place", "action", "grammar"],
    query: "Query token", topTarget: "Attends most to",
    pronounAnimal: "Pronoun → animal", pronounStreet: "Pronoun → street",
    causal: "Causal mask (decoder: no looking at the future)",
    scaled: "Divide scores by √d (d = 4)",
    animacy: "Pronoun embedding: animate ↔ place",
    animacyHint: "The pronoun starts ambiguous (0.50 / 0.50). Drag it toward “place” and its attention flips to the street: routing follows the representation, not the word.",
    reset: "Reset lab",
    barsTitle: (q: string) => `Attention from “${q}” to every token`,
    qkvTitle: (q: string) => `Inside the head: “${q}” step by step`,
    embedding: "embedding e", queryVec: "q = Wq·e (what it looks for)",
    colToken: "token", colKey: "k = Wk·e", colScore: "score q·k/√d", colWeight: "softmax weight",
    masked: "masked",
    output: "output = Σ weight · v",
    outputNote: "The output is a weighted average of the value vectors: mostly the animal's content, a little of “tired”, almost none of the street. That vector — not a decision, not an answer — is what the next layer receives.",
    heatTitle: "Full attention matrix (row = query, column = key). Click a row label to select it.",
    checkPronoun: "Pronoun selected, animal wins", checkCausal: "Causal mask switched on",
    win: "Done. The pronoun routed most of its attention to the animal — that is how a Transformer resolves “it” without any rule that says so: the geometry of q and k does it. With the causal mask, no token can use future words, which is exactly the constraint a decoder needs when generating text one token at a time.",
    noteSqrt: "Why divide by √d? Dot products grow with the dimension d; without scaling, scores get large, softmax saturates to almost 0/1 and gradients vanish. Switch the scaling off above: the same scores double and the distribution sharpens dramatically.",
    noteCausal: "Causal mask: scores for future positions are set to −∞ before softmax, so their weight becomes 0 and the rest renormalizes. Notice the first token can only attend to itself (100%). Encoders (BERT-style) read both directions; decoders (GPT-style) must not peek ahead.",
    noteRouting: "Attention is not understanding. It is learned information routing: a soft, differentiable lookup. It also has no sense of word order by itself — identical tokens (the two determiners) get identical rows here. Real models add positional encoding so “the” before “animal” differs from “the” before “street”.",
    selectToken: (t: string) => `Select “${t}” as query token`,
  },
  it: {
    intro: "Una vera testa di attenzione, calcolata dal vivo. Ogni token ha un embedding 4D progettato a mano — [animato, luogo, azione, grammatica] — e matrici fisse Wq, Wk, Wv lo trasformano in query (cosa cerco?), key (cosa offro?) e value (quale informazione passo?). Clicca un token per renderlo la query e guarda dove va la sua attenzione. In un modello vero questi vettori sono appresi, non scritti a mano, e le dimensioni sono centinaia, con molte teste.",
    goal: "1) Seleziona il pronome e verifica che la sua attenzione maggiore vada all'animale, non alla strada. 2) Poi attiva la maschera causale e osserva cosa cambia.",
    dims: ["animato", "luogo", "azione", "grammatica"],
    query: "Token query", topTarget: "Attenzione maggiore su",
    pronounAnimal: "Pronome → animale", pronounStreet: "Pronome → strada",
    causal: "Maschera causale (decoder: niente sguardo al futuro)",
    scaled: "Dividi gli score per √d (d = 4)",
    animacy: "Embedding del pronome: animato ↔ luogo",
    animacyHint: "Il pronome parte ambiguo (0,50 / 0,50). Trascinalo verso «luogo» e la sua attenzione si ribalta sulla strada: l'instradamento segue la rappresentazione, non la parola.",
    reset: "Ricomincia",
    barsTitle: (q: string) => `Attenzione da «${q}» verso ogni token`,
    qkvTitle: (q: string) => `Dentro la testa: «${q}» passo passo`,
    embedding: "embedding e", queryVec: "q = Wq·e (cosa cerca)",
    colToken: "token", colKey: "k = Wk·e", colScore: "score q·k/√d", colWeight: "peso softmax",
    masked: "mascherato",
    output: "output = Σ peso · v",
    outputNote: "L'output è una media pesata dei vettori value: soprattutto il contenuto dell'animale, un po' di «stanco», quasi nulla della strada. È quel vettore — non una decisione, non una risposta — che riceve il layer successivo.",
    heatTitle: "Matrice di attenzione completa (riga = query, colonna = key). Clicca un'etichetta di riga per selezionarla.",
    checkPronoun: "Pronome selezionato, vince l'animale", checkCausal: "Maschera causale attivata",
    win: "Fatto. Il pronome ha instradato la maggior parte della sua attenzione sull'animale: è così che un Transformer risolve «lui» senza nessuna regola esplicita, lo fa la geometria di q e k. Con la maschera causale nessun token può usare le parole future: è esattamente il vincolo che serve a un decoder quando genera testo un token alla volta.",
    noteSqrt: "Perché dividere per √d? I prodotti scalari crescono con la dimensione d; senza scaling gli score diventano grandi, la softmax satura quasi a 0/1 e i gradienti svaniscono. Disattiva lo scaling qui sopra: gli stessi score raddoppiano e la distribuzione si fa molto più appuntita.",
    noteCausal: "Maschera causale: gli score delle posizioni future sono posti a −∞ prima della softmax, così il loro peso diventa 0 e il resto si rinormalizza. Nota che il primo token può guardare solo se stesso (100%). Gli encoder (stile BERT) leggono in entrambe le direzioni; i decoder (stile GPT) non devono sbirciare avanti.",
    noteRouting: "L'attenzione non è comprensione. È instradamento appreso dell'informazione: una ricerca morbida e differenziabile. Da sola non ha neppure il senso dell'ordine delle parole — token identici (i due articoli) qui hanno righe identiche. I modelli veri aggiungono il positional encoding, così la «la» prima di «strada» differisce dalla «L'» prima di «animale».",
    selectToken: (t: string) => `Seleziona «${t}» come token query`,
  },
  de: {
    intro: "Ein echter Attention-Head, live berechnet. Jedes Token hat ein handgebautes 4D-Embedding — [belebt, Ort, Aktion, Grammatik] — und feste Matrizen Wq, Wk, Wv machen daraus eine Query (was suche ich?), einen Key (was biete ich an?) und einen Value (welche Information gebe ich weiter?). Klicke ein Token an, um es zur Query zu machen, und beobachte, wohin seine Aufmerksamkeit geht. In einem echten Modell werden diese Vektoren gelernt, nicht von Hand geschrieben, und es gibt Hunderte Dimensionen und viele Heads.",
    goal: "1) Wähle das Pronomen und prüfe, dass seine stärkste Aufmerksamkeit dem Tier gilt, nicht der Straße. 2) Schalte dann die kausale Maske ein und beobachte, was sich ändert.",
    dims: ["belebt", "Ort", "Aktion", "Grammatik"],
    query: "Query-Token", topTarget: "Stärkste Aufmerksamkeit auf",
    pronounAnimal: "Pronomen → Tier", pronounStreet: "Pronomen → Straße",
    causal: "Kausale Maske (Decoder: kein Blick in die Zukunft)",
    scaled: "Scores durch √d teilen (d = 4)",
    animacy: "Pronomen-Embedding: belebt ↔ Ort",
    animacyHint: "Das Pronomen startet mehrdeutig (0,50 / 0,50). Ziehe es Richtung „Ort“ und seine Aufmerksamkeit kippt zur Straße: Das Routing folgt der Repräsentation, nicht dem Wort.",
    reset: "Labor zurücksetzen",
    barsTitle: (q: string) => `Aufmerksamkeit von „${q}“ auf jedes Token`,
    qkvTitle: (q: string) => `Im Head: „${q}“ Schritt für Schritt`,
    embedding: "Embedding e", queryVec: "q = Wq·e (was es sucht)",
    colToken: "Token", colKey: "k = Wk·e", colScore: "Score q·k/√d", colWeight: "Softmax-Gewicht",
    masked: "maskiert",
    output: "Output = Σ Gewicht · v",
    outputNote: "Der Output ist ein gewichteter Mittelwert der Value-Vektoren: vor allem der Inhalt des Tiers, etwas von „müde“, fast nichts von der Straße. Diesen Vektor — keine Entscheidung, keine Antwort — erhält die nächste Schicht.",
    heatTitle: "Vollständige Attention-Matrix (Zeile = Query, Spalte = Key). Klicke eine Zeilenbeschriftung, um sie zu wählen.",
    checkPronoun: "Pronomen gewählt, Tier gewinnt", checkCausal: "Kausale Maske eingeschaltet",
    win: "Geschafft. Das Pronomen hat den größten Teil seiner Aufmerksamkeit zum Tier geroutet — so löst ein Transformer „es“ auf, ohne explizite Regel: Die Geometrie von q und k erledigt das. Mit der kausalen Maske darf kein Token zukünftige Wörter nutzen — genau die Einschränkung, die ein Decoder braucht, wenn er Text Token für Token erzeugt.",
    noteSqrt: "Warum durch √d teilen? Skalarprodukte wachsen mit der Dimension d; ohne Skalierung werden Scores groß, die Softmax sättigt fast auf 0/1 und Gradienten verschwinden. Schalte die Skalierung oben aus: Dieselben Scores verdoppeln sich und die Verteilung wird deutlich spitzer.",
    noteCausal: "Kausale Maske: Scores zukünftiger Positionen werden vor der Softmax auf −∞ gesetzt, ihr Gewicht wird 0 und der Rest renormalisiert sich. Beachte: Das erste Token kann nur sich selbst beachten (100%). Encoder (BERT-Stil) lesen in beide Richtungen; Decoder (GPT-Stil) dürfen nicht nach vorne schauen.",
    noteRouting: "Attention ist kein Verstehen. Sie ist gelerntes Informations-Routing: eine weiche, differenzierbare Suche. Allein hat sie auch kein Gefühl für Wortreihenfolge — identische Token (die beiden Artikel) bekommen hier identische Zeilen. Echte Modelle addieren Positional Encoding, damit „die“ vor „Straße“ sich von „Das“ vor „Tier“ unterscheidet.",
    selectToken: (t: string) => `„${t}“ als Query-Token wählen`,
  },
} satisfies Record<Lang, unknown>;

const vec = (v: number[]) => `[${v.map((x) => fmt(x)).join(", ")}]`;

export default function AttentionLab({ lang, onComplete }: LabProps) {
  const t = T[lang];
  const tokens = TOKENS[lang];
  const pronounIdx = tokens.findIndex((x) => x.role === "pronoun");
  const animalIdx = tokens.findIndex((x) => x.role === "animal");
  const streetIdx = tokens.findIndex((x) => x.role === "street");

  const [selected, setSelected] = useState(animalIdx);
  const [causal, setCausal] = useState(false);
  const [scaled, setScaled] = useState(true);
  const [animacy, setAnimacy] = useState(0.5);
  const [sawPronoun, setSawPronoun] = useState(false);
  const [sawCausal, setSawCausal] = useState(false);
  const doneRef = useRef(false);

  // Changing language changes the sentence: reset the selection safely.
  useEffect(() => { setSelected(animalIdx); }, [lang, animalIdx]);

  const result = useMemo(() => {
    const embeddings = tokens.map((tok) =>
      tok.role === "pronoun" ? [animacy, 1 - animacy, 0, 1] : [...EMBEDDINGS[tok.role]]);
    // attention() always divides by sqrt(d)=2; doubling Wq cancels the
    // division, which is exactly the "no scaling" experiment.
    const wq = scaled ? WQ : WQ.map((row) => row.map((v) => v * 2));
    return { embeddings, ...attention(embeddings, wq, WK, WV, causal) };
  }, [tokens, animacy, scaled, causal]);

  const weights = result.weights[selected] ?? result.weights[0];
  const topIdx = weights.indexOf(Math.max(...weights));
  const pronounRow = result.weights[pronounIdx];
  const pronounTopIsAnimal = pronounRow.indexOf(Math.max(...pronounRow)) === animalIdx;
  const objectiveMet = sawPronoun && sawCausal && pronounTopIsAnimal;

  useEffect(() => {
    if (objectiveMet && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
  }, [objectiveMet, onComplete]);

  const select = (i: number) => {
    setSelected(i);
    if (i === pronounIdx && pronounTopIsAnimal) setSawPronoun(true);
  };
  const toggleCausal = (v: boolean) => {
    setCausal(v);
    if (v) setSawCausal(true);
  };
  const reset = () => {
    setSelected(animalIdx); setCausal(false); setScaled(true);
    setAnimacy(0.5); setSawPronoun(false); setSawCausal(false);
  };

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>

      <Stats items={[
        [t.query, tokens[selected].text],
        [t.topTarget, `${tokens[topIdx].text} · ${pct(weights[topIdx])}`],
        [t.pronounAnimal, pct(pronounRow[animalIdx])],
        [t.pronounStreet, pct(pronounRow[streetIdx])],
      ]} />

      <div className="lab-grid">
        <div className="lab-stage">
          <div className="token-row" role="group" aria-label={t.query}>
            {tokens.map((tok, i) => (
              <button key={i} type="button"
                className={i === selected ? "token query" : "token"}
                aria-pressed={i === selected}
                aria-label={t.selectToken(tok.text)}
                onClick={() => select(i)}>
                {tok.text}
                <small>{pct(weights[i])}</small>
              </button>
            ))}
          </div>

          <h4>{t.barsTitle(tokens[selected].text)}</h4>
          {tokens.map((tok, i) => (
            <div className="bar-row" key={i}>
              <span style={i === topIdx ? { fontWeight: 800 } : undefined}>{tok.text}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${weights[i] * 100}%` }} />
              </div>
              <span>{pct(weights[i])}</span>
            </div>
          ))}

          <h4>{t.qkvTitle(tokens[selected].text)}</h4>
          <p>
            {t.embedding} = <code>{vec(result.embeddings[selected])}</code>
            {" "}({t.dims.join(", ")})<br />
            {t.queryVec} = <code>{vec(result.Q[selected])}</code>
          </p>
          <div style={{ overflowX: "auto" }}>
            <table className="matrix">
              <thead>
                <tr><th>{t.colToken}</th><th>{t.colKey}</th><th>{t.colScore}</th><th>{t.colWeight}</th></tr>
              </thead>
              <tbody>
                {tokens.map((tok, j) => {
                  const score = result.scores[selected][j];
                  return (
                    <tr key={j} style={j === topIdx ? { fontWeight: 800 } : undefined}>
                      <td>{tok.text}</td>
                      <td><code>{vec(result.K[j])}</code></td>
                      <td>{score === -Infinity ? `−∞ (${t.masked})` : fmt(score)}</td>
                      <td>{pct(weights[j])}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>{t.output} = <code>{vec(result.outputs[selected])}</code> ({t.dims.join(", ")})</p>
          <p className="lab-note">{t.outputNote}</p>
        </div>

        <div className="lab-controls">
          <Toggle label={t.causal} checked={causal} onChange={toggleCausal} />
          <Toggle label={t.scaled} checked={scaled} onChange={setScaled} />
          <Slider label={t.animacy} value={animacy} display={fmt(animacy)}
            min={0} max={1} step={0.05} onChange={setAnimacy} />
          <p style={{ margin: 0 }}>{t.animacyHint}</p>
          <p style={{ margin: 0 }}>
            {sawPronoun && pronounTopIsAnimal ? "✅" : "⬜"} {t.checkPronoun}<br />
            {sawCausal ? "✅" : "⬜"} {t.checkCausal}
          </p>
          <div className="button-row">
            <button type="button" className="btn small ghost" onClick={reset}>{t.reset}</button>
          </div>
        </div>
      </div>

      <h4>{t.heatTitle}</h4>
      <div style={{ overflowX: "auto" }}>
        <table className="matrix" aria-label={t.heatTitle}>
          <thead>
            <tr><th aria-hidden="true">↓ \ →</th>{tokens.map((tok, j) => <th key={j}>{tok.text}</th>)}</tr>
          </thead>
          <tbody>
            {tokens.map((tok, i) => (
              <tr key={i}>
                <th>
                  <button type="button" className="btn small ghost"
                    aria-pressed={i === selected}
                    aria-label={t.selectToken(tok.text)}
                    onClick={() => select(i)}>{tok.text}</button>
                </th>
                {tokens.map((_, j) => {
                  const w = result.weights[i][j];
                  return (
                    <td key={j} title={`${tok.text} → ${tokens[j].text}: ${pct(w)}`}
                      style={{
                        background: `rgba(108, 92, 231, ${(w * 0.85).toFixed(3)})`,
                        color: w > 0.45 ? "#fff" : undefined,
                        fontWeight: i === selected ? 800 : undefined,
                      }}>
                      {Math.round(w * 100)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {objectiveMet && <p className="lab-win">{t.win}</p>}
      <p className="lab-note">{t.noteSqrt}</p>
      <p className="lab-note">{t.noteCausal}</p>
      <p className="lab-note">{t.noteRouting}</p>
    </div>
  );
}
