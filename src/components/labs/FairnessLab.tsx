"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../../data/types";
import {
  DGP, MODEL, effectiveWeights, evaluateFairness, generateApplicants,
  scoreApplicant, scoreHistogram, tradeoffCurve,
  type GroupId, type ScoredItem,
} from "../../lib/labs/fairness";
import { LabIntro, Slider, Stats, Toggle, pct, type LabProps } from "./shared";

/**
 * Fairness & bias lab. A synthetic loan-approval population where both
 * groups have (nearly) the same true repayment rate, but the model's
 * observed features are shifted for group B and it learned a proxy
 * weight plus a group penalty from historically biased approvals.
 * The learner manipulates threshold(s), training-data rebalancing and
 * proxy removal; every metric is computed from the actual confusion
 * counts in src/lib/labs/fairness.ts.
 */

const N = 600;
const SEED = 7;
const MAX_DP_GAP = 0.05;
const MAX_EO_GAP = 0.1;
const MIN_ACCURACY = 0.68;
const COLOR: Record<GroupId, string> = { A: "#6c5ce7", B: "#e17055" };

interface Texts {
  intro: string; goal: string;
  accuracy: string; dpGap: string; eoGap: string; fprGap: string;
  groupA: string; groupB: string;
  histogram: string; curve: string; curveX: string; curveY: string; targetZone: string;
  tableGroup: string; applicants: string; baseRate: string; selection: string;
  tpr: string; fpr: string; precision: string; counts: string;
  threshold: string; perGroup: string; perGroupDesc: string; thresholdB: string;
  rebalance: string; rebalanceDesc: string;
  removeProxy: string; removeProxyDesc: string;
  weights: (penalty: string, proxy: string) => string;
  failing: string; failDp: string; failEo: string; failAcc: string;
  win: string; reset: string; assumptions: string; lesson: string;
}

const T: Record<Lang, Texts> = {
  en: {
    intro: "A bank approves loans with a model score. The 600 synthetic applicants come from two groups, A and B, with (nearly) the same true repayment rate — but group B's documented income and credit history look worse on paper, the postcode feature is a strong proxy for group membership, and the model was trained on historically biased approvals. Every metric below is computed from the real confusion counts of this population. Your job: fix the decision system, not just the headline accuracy.",
    goal: `Get the demographic-parity gap (selection-rate difference) to ≤ ${pct(MAX_DP_GAP)}, the equal-opportunity gap (TPR difference) to ≤ ${pct(MAX_EO_GAP)}, while keeping accuracy ≥ ${pct(MIN_ACCURACY)}. Approving everyone has zero gap — and fails the accuracy bar.`,
    accuracy: "Accuracy", dpGap: "Parity gap", eoGap: "Equal-opp. gap", fprGap: "FPR gap",
    groupA: "Group A", groupB: "Group B",
    histogram: "Score distribution per group (dashed/solid lines = approval thresholds)",
    curve: "Trade-off curve: sweeping one global threshold",
    curveX: "parity gap →", curveY: "accuracy", targetZone: "target zone",
    tableGroup: "Group", applicants: "Applicants", baseRate: "True repayment rate",
    selection: "Selection rate", tpr: "TPR", fpr: "FPR", precision: "Precision",
    counts: "TP / FP / FN / TN",
    threshold: "Approval threshold (global / group A)",
    perGroup: "Use a separate threshold for group B",
    perGroupDesc: "Same score, different bar per group. Powerful — and legally/ethically contested in real lending; here you can measure exactly what it buys.",
    thresholdB: "Approval threshold for group B",
    rebalance: "Rebalance training data for group B",
    rebalanceDesc: "Reweighting group B in training shrinks the learned group penalty and proxy weight towards zero. It cannot fix the shifted observed features.",
    removeProxy: "Remove the postcode (proxy) feature",
    removeProxyDesc: "The model may no longer use the feature that mostly encodes group membership.",
    weights: (penalty, proxy) => `Effective model now: group-B penalty ${penalty}, proxy weight ${proxy} (started at ${MODEL.groupPenalty} / ${MODEL.wProxy}).`,
    failing: "Still missing:",
    failDp: `parity gap ≤ ${pct(MAX_DP_GAP)}`, failEo: `equal-opp. gap ≤ ${pct(MAX_EO_GAP)}`,
    failAcc: `accuracy ≥ ${pct(MIN_ACCURACY)}`,
    win: "🏆 Fair enough and still accurate. Notice which lever did the heavy lifting — and that fixing the data alone could not close a gap created by shifted features plus a single threshold.",
    reset: "Reset to the biased setup",
    assumptions: `Declared synthetic model: true repayment depends on latent ability with the same distribution for both groups (${pct(1 - DGP.shareB)} A / ${pct(DGP.shareB)} B). Observed income/history for group B are shifted by ${DGP.incomeShiftB} / ${DGP.historyShiftB} (measurement bias); postcode proxy means ${DGP.proxyMeanA} (A) vs ${DGP.proxyMeanB} (B). Score = sigmoid(${MODEL.wIncome}·income + ${MODEL.wHistory}·history − proxyWeight·proxy − penalty·[group B]). Approve iff score ≥ threshold. Selection rate, TPR, FPR and precision are computed per group from the actual counts; gaps are absolute differences.`,
    lesson: "The pattern: a model can be 'accurate' overall while approving 62% of one group and 8% of another with the same true repayment rate. Bias enters through shifted measurements, proxy features and biased training labels — removing the proxy and rebalancing help, but a single threshold on shifted scores keeps a gap. Per-group thresholds can zero the selection gap, which is exactly why they are debated: equal selection, equal TPR and equal precision generally cannot all hold at once when base rates differ. Fairness is a choice of which equality you defend, made with the numbers on the table.",
  },
  it: {
    intro: "Una banca approva prestiti con un punteggio di modello. I 600 richiedenti sintetici vengono da due gruppi, A e B, con (quasi) lo stesso tasso vero di rimborso — ma reddito documentato e storia creditizia del gruppo B sembrano peggiori sulla carta, il CAP è un forte proxy dell'appartenenza al gruppo e il modello è stato allenato su approvazioni storicamente distorte. Ogni metrica qui sotto è calcolata dai veri conteggi di confusione di questa popolazione. Il tuo compito: aggiustare il sistema decisionale, non solo l'accuratezza di facciata.",
    goal: `Porta il gap di parità demografica (differenza di selection rate) a ≤ ${pct(MAX_DP_GAP)}, il gap di pari opportunità (differenza di TPR) a ≤ ${pct(MAX_EO_GAP)}, mantenendo l'accuratezza ≥ ${pct(MIN_ACCURACY)}. Approvare tutti ha gap zero — e fallisce l'accuratezza.`,
    accuracy: "Accuratezza", dpGap: "Gap di parità", eoGap: "Gap pari opp.", fprGap: "Gap FPR",
    groupA: "Gruppo A", groupB: "Gruppo B",
    histogram: "Distribuzione dei punteggi per gruppo (linee = soglie di approvazione)",
    curve: "Curva di trade-off: spazzando una soglia globale",
    curveX: "gap di parità →", curveY: "accuratezza", targetZone: "zona obiettivo",
    tableGroup: "Gruppo", applicants: "Richiedenti", baseRate: "Tasso vero di rimborso",
    selection: "Selection rate", tpr: "TPR", fpr: "FPR", precision: "Precision",
    counts: "TP / FP / FN / TN",
    threshold: "Soglia di approvazione (globale / gruppo A)",
    perGroup: "Usa una soglia separata per il gruppo B",
    perGroupDesc: "Stesso punteggio, asticella diversa per gruppo. Potente — e contestata legalmente/eticamente nel credito reale; qui misuri esattamente cosa compra.",
    thresholdB: "Soglia di approvazione per il gruppo B",
    rebalance: "Ribilancia i dati di training per il gruppo B",
    rebalanceDesc: "Ripesare il gruppo B nel training riduce verso zero la penalità di gruppo e il peso del proxy appresi. Non può correggere le feature osservate spostate.",
    removeProxy: "Rimuovi la feature CAP (proxy)",
    removeProxyDesc: "Il modello non può più usare la feature che codifica soprattutto l'appartenenza al gruppo.",
    weights: (penalty, proxy) => `Modello effettivo ora: penalità gruppo B ${penalty}, peso proxy ${proxy} (partiti da ${MODEL.groupPenalty} / ${MODEL.wProxy}).`,
    failing: "Manca ancora:",
    failDp: `gap di parità ≤ ${pct(MAX_DP_GAP)}`, failEo: `gap pari opp. ≤ ${pct(MAX_EO_GAP)}`,
    failAcc: `accuratezza ≥ ${pct(MIN_ACCURACY)}`,
    win: "🏆 Abbastanza equo e ancora accurato. Nota quale leva ha fatto il lavoro pesante — e che aggiustare solo i dati non poteva chiudere un gap creato da feature spostate più una soglia unica.",
    reset: "Torna alla configurazione distorta",
    assumptions: `Modello sintetico dichiarato: il rimborso vero dipende da un'abilità latente con la stessa distribuzione per entrambi i gruppi (${pct(1 - DGP.shareB)} A / ${pct(DGP.shareB)} B). Reddito/storia osservati del gruppo B sono spostati di ${DGP.incomeShiftB} / ${DGP.historyShiftB} (bias di misura); medie del proxy CAP ${DGP.proxyMeanA} (A) vs ${DGP.proxyMeanB} (B). Punteggio = sigmoid(${MODEL.wIncome}·reddito + ${MODEL.wHistory}·storia − pesoProxy·proxy − penalità·[gruppo B]). Approva se punteggio ≥ soglia. Selection rate, TPR, FPR e precision sono calcolati per gruppo dai conteggi reali; i gap sono differenze assolute.`,
    lesson: "Lo schema: un modello può essere «accurato» in generale approvando il 62% di un gruppo e l'8% di un altro con lo stesso tasso vero di rimborso. Il bias entra da misure spostate, feature proxy ed etichette storiche distorte — rimuovere il proxy e ribilanciare aiuta, ma una soglia unica su punteggi spostati mantiene un gap. Le soglie per gruppo possono azzerare il gap di selection, ed è esattamente per questo che sono dibattute: selection uguale, TPR uguale e precision uguale in generale non possono valere tutte insieme quando i tassi base differiscono. L'equità è la scelta di quale uguaglianza difendere, fatta con i numeri sul tavolo.",
  },
  de: {
    intro: "Eine Bank genehmigt Kredite mit einem Modell-Score. Die 600 synthetischen Antragsteller kommen aus zwei Gruppen, A und B, mit (fast) gleicher wahrer Rückzahlungsrate — aber dokumentiertes Einkommen und Kredithistorie von Gruppe B sehen auf dem Papier schlechter aus, die Postleitzahl ist ein starker Proxy für die Gruppenzugehörigkeit, und das Modell wurde auf historisch verzerrten Genehmigungen trainiert. Jede Metrik unten wird aus den echten Konfusionszählungen dieser Population berechnet. Deine Aufgabe: das Entscheidungssystem reparieren, nicht nur die Schlagzeilen-Genauigkeit.",
    goal: `Bringe die demografische Paritätslücke (Differenz der Selection Rates) auf ≤ ${pct(MAX_DP_GAP)}, die Equal-Opportunity-Lücke (TPR-Differenz) auf ≤ ${pct(MAX_EO_GAP)} und halte die Genauigkeit ≥ ${pct(MIN_ACCURACY)}. Alle zu genehmigen hat Lücke null — und scheitert an der Genauigkeit.`,
    accuracy: "Genauigkeit", dpGap: "Paritätslücke", eoGap: "Equal-Opp.-Lücke", fprGap: "FPR-Lücke",
    groupA: "Gruppe A", groupB: "Gruppe B",
    histogram: "Score-Verteilung pro Gruppe (Linien = Genehmigungsschwellen)",
    curve: "Trade-off-Kurve: eine globale Schwelle durchfahren",
    curveX: "Paritätslücke →", curveY: "Genauigkeit", targetZone: "Zielzone",
    tableGroup: "Gruppe", applicants: "Antragsteller", baseRate: "Wahre Rückzahlungsrate",
    selection: "Selection Rate", tpr: "TPR", fpr: "FPR", precision: "Precision",
    counts: "TP / FP / FN / TN",
    threshold: "Genehmigungsschwelle (global / Gruppe A)",
    perGroup: "Separate Schwelle für Gruppe B verwenden",
    perGroupDesc: "Gleicher Score, unterschiedliche Hürde pro Gruppe. Mächtig — und im echten Kreditwesen rechtlich/ethisch umstritten; hier misst du genau, was sie kauft.",
    thresholdB: "Genehmigungsschwelle für Gruppe B",
    rebalance: "Trainingsdaten für Gruppe B rebalancieren",
    rebalanceDesc: "Gruppe B im Training höher zu gewichten schrumpft die gelernte Gruppenstrafe und das Proxy-Gewicht gegen null. Die verschobenen beobachteten Features kann es nicht reparieren.",
    removeProxy: "Postleitzahl-Feature (Proxy) entfernen",
    removeProxyDesc: "Das Modell darf das Feature nicht mehr nutzen, das vor allem die Gruppenzugehörigkeit kodiert.",
    weights: (penalty, proxy) => `Effektives Modell jetzt: Gruppen-B-Strafe ${penalty}, Proxy-Gewicht ${proxy} (gestartet bei ${MODEL.groupPenalty} / ${MODEL.wProxy}).`,
    failing: "Es fehlt noch:",
    failDp: `Paritätslücke ≤ ${pct(MAX_DP_GAP)}`, failEo: `Equal-Opp.-Lücke ≤ ${pct(MAX_EO_GAP)}`,
    failAcc: `Genauigkeit ≥ ${pct(MIN_ACCURACY)}`,
    win: "🏆 Fair genug und immer noch genau. Beachte, welcher Hebel die schwere Arbeit getan hat — und dass nur die Daten zu reparieren eine Lücke aus verschobenen Features plus einer einzigen Schwelle nicht schließen konnte.",
    reset: "Zur verzerrten Konfiguration zurück",
    assumptions: `Deklariertes synthetisches Modell: Wahre Rückzahlung hängt von latenter Fähigkeit mit gleicher Verteilung für beide Gruppen ab (${pct(1 - DGP.shareB)} A / ${pct(DGP.shareB)} B). Beobachtetes Einkommen/Historie von Gruppe B sind um ${DGP.incomeShiftB} / ${DGP.historyShiftB} verschoben (Messbias); Proxy-Mittelwerte ${DGP.proxyMeanA} (A) vs. ${DGP.proxyMeanB} (B). Score = sigmoid(${MODEL.wIncome}·Einkommen + ${MODEL.wHistory}·Historie − ProxyGewicht·Proxy − Strafe·[Gruppe B]). Genehmigt, wenn Score ≥ Schwelle. Selection Rate, TPR, FPR und Precision werden pro Gruppe aus den echten Zählungen berechnet; Lücken sind absolute Differenzen.`,
    lesson: "Das Muster: Ein Modell kann insgesamt „genau“ sein und dabei 62 % der einen Gruppe und 8 % der anderen mit gleicher wahrer Rückzahlungsrate genehmigen. Bias kommt über verschobene Messungen, Proxy-Features und verzerrte historische Labels herein — Proxy entfernen und Rebalancieren helfen, aber eine einzige Schwelle auf verschobenen Scores behält eine Lücke. Schwellen pro Gruppe können die Selection-Lücke auf null bringen, und genau deshalb sind sie umstritten: gleiche Selection, gleiche TPR und gleiche Precision können bei unterschiedlichen Basisraten im Allgemeinen nicht alle gleichzeitig gelten. Fairness ist die Wahl, welche Gleichheit man verteidigt — getroffen mit den Zahlen auf dem Tisch.",
  },
};

const pp = (v: number) => `${(v * 100).toFixed(1)} pp`;

export default function FairnessLab({ lang, onComplete }: LabProps) {
  const t = T[lang];
  const [threshold, setThreshold] = useState(0.5);
  const [perGroup, setPerGroup] = useState(false);
  const [thresholdB, setThresholdB] = useState(0.5);
  const [rebalance, setRebalance] = useState(0);
  const [removeProxy, setRemoveProxy] = useState(false);
  const doneRef = useRef(false);

  const data = useMemo(() => generateApplicants(N, SEED), []);
  const opts = useMemo(() => ({ rebalance, removeProxy }), [rebalance, removeProxy]);
  const items: ScoredItem[] = useMemo(
    () => data.map((a) => ({ group: a.group, label: a.label, score: scoreApplicant(a, opts) })),
    [data, opts]);
  const thresholds: Record<GroupId, number> = {
    A: threshold, B: perGroup ? thresholdB : threshold,
  };
  const result = useMemo(() => evaluateFairness(items, thresholds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, threshold, thresholdB, perGroup]);
  const curve = useMemo(() => tradeoffCurve(items), [items]);
  const hist = useMemo(() => scoreHistogram(items, 10), [items]);
  const weights = effectiveWeights(opts);

  const okDp = result.demographicParityDiff <= MAX_DP_GAP;
  const okEo = result.equalOpportunityGap <= MAX_EO_GAP;
  const okAcc = result.accuracy >= MIN_ACCURACY;
  const won = okDp && okEo && okAcc;

  useEffect(() => {
    if (won && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
  }, [won, onComplete]);

  const reset = () => {
    setThreshold(0.5); setPerGroup(false); setThresholdB(0.5);
    setRebalance(0); setRemoveProxy(false);
  };

  // Histogram geometry
  const maxShare = Math.max(
    ...hist.counts.A.map((c) => c / hist.totals.A),
    ...hist.counts.B.map((c) => c / hist.totals.B), 0.01);
  const hx = (score: number) => 40 + score * 560;
  // Curve geometry: x = parity gap 0..0.6, y = accuracy 0.4..0.8
  const cx = (gap: number) => 46 + Math.min(gap, 0.6) / 0.6 * 540;
  const cy = (acc: number) => 196 - (Math.min(Math.max(acc, 0.4), 0.8) - 0.4) / 0.4 * 160;

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>

      <Stats items={[
        [`${t.accuracy} ${okAcc ? "✅" : "❌"}`, `${pct(result.accuracy)} / ≥${pct(MIN_ACCURACY)}`],
        [`${t.dpGap} ${okDp ? "✅" : "❌"}`, `${pp(result.demographicParityDiff)} / ≤${pp(MAX_DP_GAP)}`],
        [`${t.eoGap} ${okEo ? "✅" : "❌"}`, `${pp(result.equalOpportunityGap)} / ≤${pp(MAX_EO_GAP)}`],
        [t.fprGap, pp(result.fprGap)],
        [`${t.selection} A / B`,
          `${pct(result.perGroup.A.selectionRate)} / ${pct(result.perGroup.B.selectionRate)}`],
      ]} />
      {!won && (
        <p className="hint">{t.failing} {[
          !okDp && t.failDp, !okEo && t.failEo, !okAcc && t.failAcc,
        ].filter(Boolean).join(" · ")}</p>
      )}

      <div className="lab-grid">
        <div className="lab-stage">
          <h4>{t.histogram}</h4>
          <svg className="explainer-svg" viewBox="0 0 640 230" role="img" aria-label={t.histogram}>
            {hist.counts.A.map((c, i) => {
              const h = (c / hist.totals.A) / maxShare * 150;
              return <rect key={`a${i}`} x={hx(i / 10) + 2} y={190 - h} width={24} height={h}
                fill={COLOR.A} opacity={0.85} rx={3} />;
            })}
            {hist.counts.B.map((c, i) => {
              const h = (c / hist.totals.B) / maxShare * 150;
              return <rect key={`b${i}`} x={hx(i / 10) + 29} y={190 - h} width={24} height={h}
                fill={COLOR.B} opacity={0.85} rx={3} />;
            })}
            <line x1={hx(thresholds.A)} y1={24} x2={hx(thresholds.A)} y2={190}
              stroke={COLOR.A} strokeWidth={3} />
            <line x1={hx(thresholds.B)} y1={24} x2={hx(thresholds.B)} y2={190}
              stroke={COLOR.B} strokeWidth={3} strokeDasharray="7 5" />
            {[0, 0.25, 0.5, 0.75, 1].map((s) => (
              <text key={s} x={hx(s)} y={210} textAnchor="middle" fontSize={12}>{s.toFixed(2)}</text>
            ))}
            <rect x={430} y={6} width={14} height={14} fill={COLOR.A} rx={3} />
            <text x={450} y={18} fontSize={13}>{t.groupA} (n={hist.totals.A})</text>
            <rect x={430} y={26} width={14} height={14} fill={COLOR.B} rx={3} />
            <text x={450} y={38} fontSize={13}>{t.groupB} (n={hist.totals.B})</text>
          </svg>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr>
                <th>{t.tableGroup}</th><th>{t.applicants}</th><th>{t.baseRate}</th>
                <th>{t.selection}</th><th>{t.tpr}</th><th>{t.fpr}</th>
                <th>{t.precision}</th><th>{t.counts}</th>
              </tr></thead>
              <tbody>
                {(["A", "B"] as GroupId[]).map((g) => {
                  const m = result.perGroup[g];
                  return (
                    <tr key={g}>
                      <td><strong style={{ color: COLOR[g] }}>{g === "A" ? t.groupA : t.groupB}</strong></td>
                      <td>{m.n}</td><td>{pct(m.baseRate)}</td><td>{pct(m.selectionRate)}</td>
                      <td>{pct(m.tpr)}</td><td>{pct(m.fpr)}</td><td>{pct(m.precision)}</td>
                      <td>{m.tp} / {m.fp} / {m.fn} / {m.tn}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h4>{t.curve}</h4>
          <svg className="explainer-svg" viewBox="0 0 640 230" role="img" aria-label={t.curve}>
            <rect x={cx(0)} y={cy(0.8)} width={cx(MAX_DP_GAP) - cx(0)}
              height={cy(MIN_ACCURACY) - cy(0.8)} fill="#e2fbe9" />
            <text x={cx(0) + 4} y={cy(0.8) + 16} fontSize={11.5} fill="#0a7d5c">{t.targetZone}</text>
            <line x1={cx(0)} y1={cy(0.4)} x2={cx(0.6)} y2={cy(0.4)} stroke="#999" strokeWidth={1.5} />
            <line x1={cx(0)} y1={cy(0.4)} x2={cx(0)} y2={cy(0.8)} stroke="#999" strokeWidth={1.5} />
            {[0.4, 0.5, 0.6, 0.7, 0.8].map((a) => (
              <text key={a} x={cx(0) - 6} y={cy(a) + 4} textAnchor="end" fontSize={11.5}>{pct(a)}</text>
            ))}
            {[0, 0.2, 0.4, 0.6].map((g) => (
              <text key={g} x={cx(g)} y={cy(0.4) + 18} textAnchor="middle" fontSize={11.5}>{pp(g)}</text>
            ))}
            <polyline fill="none" stroke="#6c5ce7" strokeWidth={3}
              points={curve.map((p) => `${cx(p.demographicParityDiff)},${cy(p.accuracy)}`).join(" ")} />
            <circle cx={cx(result.demographicParityDiff)} cy={cy(result.accuracy)} r={7}
              fill="#e17055" stroke="#fff" strokeWidth={2.5} />
            <text x={cx(0.6)} y={cy(0.4) + 34} textAnchor="end" fontSize={12}>{t.curveX}</text>
            <text x={cx(0)} y={cy(0.8) - 8} fontSize={12}>{t.curveY}</text>
          </svg>

          {won && <p className="lab-win">{t.win}</p>}
        </div>

        <div className="lab-controls">
          <Slider label={t.threshold} value={threshold} display={threshold.toFixed(2)}
            min={0.05} max={0.9} step={0.01} onChange={setThreshold} />
          <Toggle label={t.perGroup} checked={perGroup} onChange={setPerGroup} />
          <p style={{ margin: 0 }}>{t.perGroupDesc}</p>
          {perGroup && (
            <Slider label={t.thresholdB} value={thresholdB} display={thresholdB.toFixed(2)}
              min={0.05} max={0.9} step={0.01} onChange={setThresholdB} />
          )}
          <Slider label={t.rebalance} value={rebalance} display={pct(rebalance)}
            min={0} max={1} step={0.05} onChange={setRebalance} />
          <p style={{ margin: 0 }}>{t.rebalanceDesc}</p>
          <Toggle label={t.removeProxy} checked={removeProxy} onChange={setRemoveProxy} />
          <p style={{ margin: 0 }}>{t.removeProxyDesc}</p>
          <p style={{ margin: 0 }}>
            {t.weights(weights.groupPenalty.toFixed(2), weights.wProxy.toFixed(2))}
          </p>
          <div className="button-row">
            <button type="button" className="btn small ghost" onClick={reset}>{t.reset}</button>
          </div>
        </div>
      </div>

      <p className="lab-note">{t.assumptions}</p>
      <p className="lab-note">{t.lesson}</p>
    </div>
  );
}
