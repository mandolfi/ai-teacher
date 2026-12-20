"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mulberry32 } from "../../lib/sim";
import {
  CANDIDATES, CORRECT_INDEX, MARKOV_VOCAB, PROMPT, entropyBits,
  nextMarkovToken, sampleIndex, samplingDistribution, sequenceStats,
  type SamplingParams,
} from "../../lib/labs/sampling";
import type { Lang } from "../../data/types";
import { LabIntro, Slider, Stats, fmt, pct, type LabProps } from "./shared";

/* ------------------------------------------------------------------ */
/* Decoding a language model: logits -> temperature -> top-k/top-p    */
/* truncation -> renormalise -> sample. The candidate logits for      */
/* "The cat sat on the ___" are declared in src/lib/labs/sampling.ts. */
/* The generator below is a separate declared Markov chain that       */
/* shares the same decoding settings; its greedy path loops           */
/* "the cat sat on the cat sat on ...".                               */
/*                                                                     */
/* Objective (tuned numerically): entropy 1.7-2.2 bits,              */
/* P(mat) 0.35-0.50, junk (banana+quantum) <= 2%, truncation active   */
/* (top-k < 8 or top-p < 1), then verified on >= 1000 samples drawn   */
/* with those exact settings (empirical P(mat) within 0.06 of the     */
/* theoretical value, empirical junk <= 3.5%). Changing any setting   */
/* resets the sample counts. Solutions include T=1.0/top-p=0.95 and   */
/* T=1.3/top-k=5.                                                     */
/* ------------------------------------------------------------------ */

const C_THEO = "#6c5ce7";
const C_EMP = "#1c1e33";
const C_JUNK = "#d81b60";
const C_GOOD = "#00916e";

interface Strings {
  intro: string;
  goal: string;
  promptLabel: string;
  logit: string;
  cut: string;
  emp: string;
  barCaption: string;
  temperature: string;
  topK: string;
  topKOff: string;
  topP: string;
  topPOff: string;
  sample1: string;
  sample100: string;
  sample1000: string;
  resetCounts: string;
  countsResetNote: string;
  statEntropy: string;
  statPMat: string;
  statJunk: string;
  statSamples: string;
  statEmpMat: string;
  lastSamples: string;
  checklistTitle: string;
  partA: string;
  partB: string;
  genTitle: string;
  genIntro: string;
  gen1: string;
  gen20: string;
  genReset: string;
  statLength: string;
  statDistinct: string;
  statMaxRepeat: string;
  noteDefault: string;
  noteCold: string;
  noteHot: string;
  noteTruncated: string;
  noteReadyToVerify: string;
  win: string;
}

const STRINGS: Record<Lang, Strings> = {
  en: {
    intro:
      "A language model does not output a word — it outputs a score (a logit) for every possible next word. Here the prompt is “The cat sat on the ___” and the eight candidate logits are fixed and shown. Temperature reshapes the probabilities, top-k and top-p cut the tail, and then a word is sampled at random. Every bar below is recomputed live; the black tick is what actually happened in your samples.",
    goal:
      "Configure the decoding so that: entropy is between 1.7 and 2.2 bits, P(mat) is between 35% and 50%, junk probability (banana + quantum) is at most 2%, and truncation is active (top-k < 8 or top-p < 1). Then prove it empirically: draw at least 1,000 samples with those exact settings and check the empirical frequencies match.",
    promptLabel: "Prompt",
    logit: "logit",
    cut: "cut",
    emp: "emp.",
    barCaption:
      "Purple bar = theoretical probability after temperature and truncation. Black tick = empirical frequency in your samples. With few samples the tick jumps around; with 1,000 it settles near the bar — that is the law of large numbers.",
    temperature: "Temperature T",
    topK: "Top-k (keep k best)",
    topKOff: "8 (off)",
    topP: "Top-p (keep cumulative p)",
    topPOff: "1.00 (off)",
    sample1: "Sample ×1",
    sample100: "Sample ×100",
    sample1000: "Sample ×1000",
    resetCounts: "Reset counts",
    countsResetNote:
      "Changing temperature, top-k or top-p resets the sample counts: old samples came from a different distribution and would corrupt the empirical frequencies.",
    statEntropy: "Entropy (bits, max 3)",
    statPMat: "P(mat)",
    statJunk: "P(junk)",
    statSamples: "Samples drawn",
    statEmpMat: "Empirical P(mat)",
    lastSamples: "Last samples",
    checklistTitle: "Objective",
    partA:
      "Entropy 1.7–2.2 bits, P(mat) 35–50%, junk ≤ 2%, truncation active",
    partB: "Verified on ≥ 1,000 samples with these settings",
    genTitle: "Free generation (same settings, Markov toy model)",
    genIntro:
      "This generator is a tiny declared Markov chain over 10 words, decoded with your temperature/top-k/top-p. Its most likely path loops “the cat sat on the cat sat on …”. Generate at low temperature and watch it repeat; raise the temperature and it escapes the loop — at the price of nonsense words.",
    gen1: "Next token",
    gen20: "Generate ×20",
    genReset: "Reset text",
    statLength: "Tokens",
    statDistinct: "Distinct words",
    statMaxRepeat: "Most repeated ×",
    noteDefault:
      "Temperature divides the logits before the softmax: T < 1 sharpens the distribution toward the favourite, T > 1 flattens it toward uniform. Top-k and top-p then delete the tail entirely and renormalise what survives — probability mass is never created, only redistributed.",
    noteCold:
      "Very cold: the model is nearly deterministic. Entropy collapses, “mat” wins almost every sample, and the generator below falls into its loop. Real chatbots avoid this because greedy decoding repeats itself — the classic degeneration problem.",
    noteHot:
      "Very hot: the distribution flattens so much that junk like “banana” and “quantum” collects real probability mass. Creativity and incoherence are the same dial — truncation is how you keep the variety without the garbage.",
    noteTruncated:
      "Truncation is doing its job: the tail is cut to exactly zero and its mass is redistributed over the survivors, which is why the kept bars grew. Top-p adapts how many tokens survive; top-k always keeps the same count.",
    noteReadyToVerify:
      "The theoretical distribution is in the target zone. Now draw 1,000 samples without touching the settings: the empirical frequencies should land close to the bars. If they don't, the configuration was luck, not control.",
    win:
      "That is real decoding control: enough entropy to vary, enough truncation to stay sane, and empirical proof over 1,000 draws. Every LLM API exposes exactly these three knobs — temperature, top-k, top-p — for exactly this trade-off.",
  },
  it: {
    intro:
      "Un modello linguistico non produce una parola: produce un punteggio (un logit) per ogni possibile parola successiva. Qui il prompt è «The cat sat on the ___» e gli otto logit candidati sono fissi e mostrati. La temperatura rimodella le probabilità, top-k e top-p tagliano la coda, e poi una parola viene campionata a caso. Ogni barra qui sotto è ricalcolata in tempo reale; il segno nero è ciò che è successo davvero nei tuoi campioni.",
    goal:
      "Configura la decodifica in modo che: l'entropia sia tra 1,7 e 2,2 bit, P(mat) sia tra 35% e 50%, la probabilità spazzatura (banana + quantum) sia al massimo 2%, e la troncatura sia attiva (top-k < 8 o top-p < 1). Poi dimostralo empiricamente: estrai almeno 1.000 campioni con esattamente quelle impostazioni e verifica che le frequenze empiriche corrispondano.",
    promptLabel: "Prompt",
    logit: "logit",
    cut: "tagliato",
    emp: "emp.",
    barCaption:
      "Barra viola = probabilità teorica dopo temperatura e troncatura. Segno nero = frequenza empirica nei tuoi campioni. Con pochi campioni il segno salta qua e là; con 1.000 si stabilizza vicino alla barra: è la legge dei grandi numeri.",
    temperature: "Temperatura T",
    topK: "Top-k (tieni i k migliori)",
    topKOff: "8 (spento)",
    topP: "Top-p (tieni cumulata p)",
    topPOff: "1,00 (spento)",
    sample1: "Campiona ×1",
    sample100: "Campiona ×100",
    sample1000: "Campiona ×1000",
    resetCounts: "Azzera conteggi",
    countsResetNote:
      "Cambiare temperatura, top-k o top-p azzera i conteggi dei campioni: i vecchi campioni provenivano da una distribuzione diversa e corromperebbero le frequenze empiriche.",
    statEntropy: "Entropia (bit, max 3)",
    statPMat: "P(mat)",
    statJunk: "P(spazzatura)",
    statSamples: "Campioni estratti",
    statEmpMat: "P(mat) empirica",
    lastSamples: "Ultimi campioni",
    checklistTitle: "Obiettivo",
    partA:
      "Entropia 1,7–2,2 bit, P(mat) 35–50%, spazzatura ≤ 2%, troncatura attiva",
    partB: "Verificato su ≥ 1.000 campioni con queste impostazioni",
    genTitle: "Generazione libera (stesse impostazioni, modello giocattolo di Markov)",
    genIntro:
      "Questo generatore è una minuscola catena di Markov dichiarata su 10 parole, decodificata con la tua temperatura/top-k/top-p. Il suo percorso più probabile gira in loop: «the cat sat on the cat sat on …». Genera a bassa temperatura e guardalo ripetersi; alza la temperatura e sfugge al loop — al prezzo di parole senza senso.",
    gen1: "Prossimo token",
    gen20: "Genera ×20",
    genReset: "Ripristina testo",
    statLength: "Token",
    statDistinct: "Parole distinte",
    statMaxRepeat: "Più ripetuta ×",
    noteDefault:
      "La temperatura divide i logit prima della softmax: T < 1 affila la distribuzione verso il favorito, T > 1 la appiattisce verso l'uniforme. Top-k e top-p poi eliminano del tutto la coda e rinormalizzano ciò che sopravvive: la massa di probabilità non viene mai creata, solo ridistribuita.",
    noteCold:
      "Molto freddo: il modello è quasi deterministico. L'entropia crolla, «mat» vince quasi ogni campione, e il generatore qui sotto cade nel suo loop. I chatbot reali lo evitano perché la decodifica greedy si ripete: il classico problema della degenerazione.",
    noteHot:
      "Molto caldo: la distribuzione si appiattisce così tanto che spazzatura come «banana» e «quantum» raccoglie massa di probabilità reale. Creatività e incoerenza sono la stessa manopola: la troncatura è il modo per tenere la varietà senza la spazzatura.",
    noteTruncated:
      "La troncatura sta facendo il suo lavoro: la coda è tagliata esattamente a zero e la sua massa è ridistribuita sui sopravvissuti, ecco perché le barre rimaste sono cresciute. Top-p adatta quanti token sopravvivono; top-k ne tiene sempre lo stesso numero.",
    noteReadyToVerify:
      "La distribuzione teorica è nella zona obiettivo. Ora estrai 1.000 campioni senza toccare le impostazioni: le frequenze empiriche dovrebbero atterrare vicino alle barre. Se non succede, la configurazione era fortuna, non controllo.",
    win:
      "Questo è vero controllo della decodifica: abbastanza entropia per variare, abbastanza troncatura per restare sensati, e prova empirica su 1.000 estrazioni. Ogni API LLM espone esattamente queste tre manopole — temperatura, top-k, top-p — per esattamente questo compromesso.",
  },
  de: {
    intro:
      "Ein Sprachmodell gibt kein Wort aus — es gibt einen Score (einen Logit) für jedes mögliche nächste Wort aus. Hier ist der Prompt „The cat sat on the ___“ und die acht Kandidaten-Logits sind fest und werden gezeigt. Die Temperatur formt die Wahrscheinlichkeiten um, Top-k und Top-p schneiden den Schwanz ab, und dann wird ein Wort zufällig gezogen. Jeder Balken unten wird live neu berechnet; der schwarze Strich ist, was in deinen Stichproben tatsächlich passiert ist.",
    goal:
      "Konfiguriere das Decoding so, dass: die Entropie zwischen 1,7 und 2,2 Bit liegt, P(mat) zwischen 35 % und 50 %, die Junk-Wahrscheinlichkeit (banana + quantum) höchstens 2 % beträgt und die Trunkierung aktiv ist (Top-k < 8 oder Top-p < 1). Beweise es dann empirisch: Ziehe mindestens 1.000 Stichproben mit genau diesen Einstellungen und prüfe, ob die empirischen Häufigkeiten übereinstimmen.",
    promptLabel: "Prompt",
    logit: "Logit",
    cut: "abgeschnitten",
    emp: "emp.",
    barCaption:
      "Violetter Balken = theoretische Wahrscheinlichkeit nach Temperatur und Trunkierung. Schwarzer Strich = empirische Häufigkeit in deinen Stichproben. Mit wenigen Stichproben springt der Strich herum; mit 1.000 pendelt er sich nahe am Balken ein — das Gesetz der großen Zahlen.",
    temperature: "Temperatur T",
    topK: "Top-k (k beste behalten)",
    topKOff: "8 (aus)",
    topP: "Top-p (kumulatives p behalten)",
    topPOff: "1,00 (aus)",
    sample1: "Ziehen ×1",
    sample100: "Ziehen ×100",
    sample1000: "Ziehen ×1000",
    resetCounts: "Zähler zurücksetzen",
    countsResetNote:
      "Temperatur, Top-k oder Top-p zu ändern setzt die Stichprobenzähler zurück: Alte Stichproben stammten aus einer anderen Verteilung und würden die empirischen Häufigkeiten verfälschen.",
    statEntropy: "Entropie (Bit, max. 3)",
    statPMat: "P(mat)",
    statJunk: "P(Junk)",
    statSamples: "Gezogene Stichproben",
    statEmpMat: "Empirische P(mat)",
    lastSamples: "Letzte Stichproben",
    checklistTitle: "Ziel",
    partA:
      "Entropie 1,7–2,2 Bit, P(mat) 35–50 %, Junk ≤ 2 %, Trunkierung aktiv",
    partB: "Mit diesen Einstellungen auf ≥ 1.000 Stichproben verifiziert",
    genTitle: "Freie Generierung (gleiche Einstellungen, Markov-Spielzeugmodell)",
    genIntro:
      "Dieser Generator ist eine winzige deklarierte Markov-Kette über 10 Wörter, decodiert mit deiner Temperatur/Top-k/Top-p. Sein wahrscheinlichster Pfad loopt: „the cat sat on the cat sat on …“. Generiere bei niedriger Temperatur und sieh zu, wie er sich wiederholt; erhöhe die Temperatur und er entkommt dem Loop — um den Preis unsinniger Wörter.",
    gen1: "Nächster Token",
    gen20: "Generieren ×20",
    genReset: "Text zurücksetzen",
    statLength: "Tokens",
    statDistinct: "Verschiedene Wörter",
    statMaxRepeat: "Am häufigsten ×",
    noteDefault:
      "Die Temperatur teilt die Logits vor der Softmax: T < 1 schärft die Verteilung zum Favoriten hin, T > 1 flacht sie zur Gleichverteilung ab. Top-k und Top-p löschen dann den Schwanz ganz und renormalisieren die Überlebenden — Wahrscheinlichkeitsmasse wird nie erzeugt, nur umverteilt.",
    noteCold:
      "Sehr kalt: Das Modell ist fast deterministisch. Die Entropie kollabiert, „mat“ gewinnt fast jede Stichprobe, und der Generator unten fällt in seinen Loop. Echte Chatbots vermeiden das, weil Greedy-Decoding sich wiederholt — das klassische Degenerationsproblem.",
    noteHot:
      "Sehr heiß: Die Verteilung flacht so stark ab, dass Junk wie „banana“ und „quantum“ echte Wahrscheinlichkeitsmasse sammelt. Kreativität und Inkohärenz sind derselbe Regler — Trunkierung ist der Weg, die Vielfalt ohne den Müll zu behalten.",
    noteTruncated:
      "Die Trunkierung tut ihre Arbeit: Der Schwanz ist exakt auf null geschnitten und seine Masse auf die Überlebenden umverteilt, deshalb sind die verbliebenen Balken gewachsen. Top-p passt an, wie viele Tokens überleben; Top-k behält immer dieselbe Anzahl.",
    noteReadyToVerify:
      "Die theoretische Verteilung ist in der Zielzone. Ziehe jetzt 1.000 Stichproben, ohne die Einstellungen anzufassen: Die empirischen Häufigkeiten sollten nahe an den Balken landen. Wenn nicht, war die Konfiguration Glück, nicht Kontrolle.",
    win:
      "Das ist echte Decoding-Kontrolle: genug Entropie für Abwechslung, genug Trunkierung, um sinnvoll zu bleiben, und empirischer Beweis über 1.000 Ziehungen. Jede LLM-API bietet genau diese drei Regler — Temperatur, Top-k, Top-p — für genau diesen Kompromiss.",
  },
};

export default function SamplingLab({ lang, onComplete }: LabProps) {
  const t = STRINGS[lang];
  const [temperature, setTemperature] = useState(0.3);
  const [topK, setTopK] = useState(CANDIDATES.length); // 8 = off
  const [topP, setTopP] = useState(1); // 1 = off
  const [counts, setCounts] = useState<number[]>(() =>
    new Array(CANDIDATES.length).fill(0),
  );
  const [recent, setRecent] = useState<number[]>([]);
  const [seq, setSeq] = useState<number[]>([0]); // starts at "the"
  const [partA, setPartA] = useState(false);
  const [partB, setPartB] = useState(false);
  const [won, setWon] = useState(false);
  const doneRef = useRef(false);
  const sampleRng = useRef(mulberry32(4242));
  const genRng = useRef(mulberry32(777));

  const params: SamplingParams = useMemo(
    () => ({ temperature, topK, topP }),
    [temperature, topK, topP],
  );
  const dist = useMemo(
    () => samplingDistribution(CANDIDATES.map((c) => c.logit), params),
    [params],
  );
  const entropy = entropyBits(dist.probs);
  const pMat = dist.probs[CORRECT_INDEX];
  const pJunk = CANDIDATES.reduce(
    (s, c, i) => s + (c.junk ? dist.probs[i] : 0), 0,
  );
  const total = counts.reduce((a, b) => a + b, 0);
  const empMat = total ? counts[CORRECT_INDEX] / total : 0;
  const empJunk = total
    ? CANDIDATES.reduce((s, c, i) => s + (c.junk ? counts[i] : 0), 0) / total
    : 0;
  const truncationActive = topK < CANDIDATES.length || topP < 1;
  const inTarget =
    entropy >= 1.7 && entropy <= 2.2 &&
    pMat >= 0.35 && pMat <= 0.5 &&
    pJunk <= 0.02 && truncationActive;
  const verified =
    inTarget && total >= 1000 &&
    Math.abs(empMat - pMat) <= 0.06 && empJunk <= 0.035;

  /* objective tracking */
  useEffect(() => {
    if (!partA && inTarget) setPartA(true);
  }, [partA, inTarget]);
  useEffect(() => {
    if (!partB && verified) setPartB(true);
  }, [partB, verified]);
  useEffect(() => {
    if (partA && partB && !won) {
      setWon(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    }
  }, [partA, partB, won, onComplete]);

  /* changing decoding settings invalidates previous samples */
  const resetCounts = () => {
    setCounts(new Array(CANDIDATES.length).fill(0));
    setRecent([]);
  };
  const changeTemperature = (v: number) => { setTemperature(v); resetCounts(); };
  const changeTopK = (v: number) => { setTopK(v); resetCounts(); };
  const changeTopP = (v: number) => { setTopP(v); resetCounts(); };

  const draw = (n: number) => {
    const next = [...counts];
    const drawn: number[] = [];
    for (let i = 0; i < n; i++) {
      const idx = sampleIndex(dist.probs, sampleRng.current);
      next[idx]++;
      if (drawn.length < 24) drawn.push(idx);
    }
    setCounts(next);
    setRecent((prev) => [...drawn, ...prev].slice(0, 24));
  };

  const generate = (n: number) => {
    setSeq((prev) => {
      const out = [...prev];
      for (let i = 0; i < n; i++)
        out.push(nextMarkovToken(out[out.length - 1], params, genRng.current));
      return out.slice(-120);
    });
  };
  const resetText = () => {
    genRng.current = mulberry32(777);
    setSeq([0]);
  };
  const seqStats = sequenceStats(seq);
  const seqText = seq
    .map((i) => MARKOV_VOCAB[i])
    .join(" ")
    .replace(/ \./g, ".");

  let note: string;
  if (inTarget && total < 1000) note = t.noteReadyToVerify;
  else if (temperature <= 0.35) note = t.noteCold;
  else if (temperature >= 1.6 && pJunk > 0.02) note = t.noteHot;
  else if (truncationActive && dist.kept.some((k) => !k)) note = t.noteTruncated;
  else note = t.noteDefault;

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>
      <div className="lab-grid">
        <div className="lab-stage">
          <p style={{ margin: "0 0 10px", fontSize: "1.15rem", fontWeight: 700 }}>
            {t.promptLabel}: “{PROMPT}{" "}
            <span style={{ color: C_THEO }}>
              {recent.length ? CANDIDATES[recent[0]].token : "___"}
            </span>
            ”
          </p>
          {CANDIDATES.map((c, i) => {
            const empFreq = total ? counts[i] / total : null;
            return (
              <div
                key={c.token}
                className="bar-row"
                style={{
                  gridTemplateColumns: "minmax(92px,128px) 1fr minmax(104px,150px)",
                  opacity: dist.kept[i] ? 1 : 0.45,
                }}
              >
                <span>
                  <strong>{c.token}</strong>{" "}
                  <small style={{ color: "#5b5f7a" }}>
                    {t.logit} {fmt(c.logit, 1)}
                    {dist.kept[i] ? "" : ` · ✂ ${t.cut}`}
                  </small>
                </span>
                <div className="bar-track" style={{ position: "relative" }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: pct(dist.probs[i]),
                      background: c.junk ? C_JUNK : i === CORRECT_INDEX ? C_GOOD : C_THEO,
                    }}
                  />
                  {empFreq !== null && (
                    <div
                      aria-hidden
                      style={{
                        position: "absolute", top: -2, bottom: -2,
                        left: `calc(${pct(empFreq)} - 1px)`, width: 3,
                        background: C_EMP, borderRadius: 2,
                      }}
                    />
                  )}
                </div>
                <strong>
                  {pct(dist.probs[i])}
                  {empFreq !== null && (
                    <small style={{ color: "#5b5f7a", fontWeight: 600 }}>
                      {" "}· {t.emp} {pct(empFreq)}
                    </small>
                  )}
                </strong>
              </div>
            );
          })}
          <p style={{ color: "#5b5f7a", margin: "6px 0 0" }}>{t.barCaption}</p>

          <Stats
            items={[
              [t.statEntropy, fmt(entropy, 2)],
              [t.statPMat, pct(pMat)],
              [t.statJunk, pct(pJunk)],
              [t.statSamples, String(total)],
              [t.statEmpMat, total ? pct(empMat) : "—"],
            ]}
          />
          {recent.length > 0 && (
            <p style={{ margin: "4px 0 0" }}>
              <strong>{t.lastSamples}:</strong>{" "}
              {recent.map((i) => CANDIDATES[i].token).join(", ")}
            </p>
          )}

          <p style={{ fontWeight: 700, margin: "18px 0 4px" }}>{t.checklistTitle}</p>
          <p style={{ margin: "2px 0" }}>{partA ? "✅" : "⬜"} {t.partA}</p>
          <p style={{ margin: "2px 0" }}>{partB ? "✅" : "⬜"} {t.partB}</p>

          <h3 style={{ margin: "22px 0 6px" }}>{t.genTitle}</h3>
          <p style={{ margin: "0 0 8px", lineHeight: 1.6 }}>{t.genIntro}</p>
          <p
            style={{
              background: "#f7f8ff", border: "2px solid #dfe2f5",
              borderRadius: 16, padding: "12px 16px", margin: 0,
              lineHeight: 1.7, fontSize: "1.05rem", minHeight: 56,
              overflowWrap: "break-word",
            }}
          >
            {seqText}
            <span aria-hidden style={{ color: C_THEO }}> ▍</span>
          </p>
          <Stats
            items={[
              [t.statLength, String(seqStats.length)],
              [t.statDistinct, `${seqStats.distinct} (${pct(seqStats.distinctRatio)})`],
              [t.statMaxRepeat, String(seqStats.maxRepeat)],
            ]}
          />
          <div className="button-row">
            <button type="button" className="btn small primary"
              onClick={() => generate(1)}>{t.gen1}</button>
            <button type="button" className="btn small"
              onClick={() => generate(20)}>{t.gen20}</button>
            <button type="button" className="btn small"
              onClick={resetText}>{t.genReset}</button>
          </div>
        </div>

        <div className="lab-controls">
          <Slider label={t.temperature} value={temperature}
            display={fmt(temperature, 2)}
            min={0.1} max={2} step={0.05} onChange={changeTemperature} />
          <Slider label={t.topK} value={topK}
            display={topK >= CANDIDATES.length ? t.topKOff : String(topK)}
            min={1} max={CANDIDATES.length} step={1} onChange={changeTopK} />
          <Slider label={t.topP} value={topP}
            display={topP >= 1 ? t.topPOff : fmt(topP, 2)}
            min={0.5} max={1} step={0.01} onChange={changeTopP} />
          <div className="button-row">
            <button type="button" className="btn small primary"
              onClick={() => draw(1)}>{t.sample1}</button>
            <button type="button" className="btn small"
              onClick={() => draw(100)}>{t.sample100}</button>
            <button type="button" className="btn small"
              onClick={() => draw(1000)}>{t.sample1000}</button>
            <button type="button" className="btn small"
              onClick={resetCounts}>{t.resetCounts}</button>
          </div>
          <p style={{ color: "#5b5f7a", margin: 0, lineHeight: 1.55 }}>
            {t.countsResetNote}
          </p>
        </div>
      </div>
      <p className="lab-note">{note}</p>
      {won && <p className="lab-win">🏆 {t.win}</p>}
    </div>
  );
}
