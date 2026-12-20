"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../../data/types";
import {
  ALL_FEATURES, DATA_BUDGET, DEFAULT_DATA_CONFIG, PASS, buildDataset,
  configCost, datasetStats, runDataLab,
  type Balance, type DataConfig, type DataRun, type FeatureId,
  type MetricChoice, type SplitStrategy,
} from "../../lib/labs/data";
import { LabIntro, Seg, Slider, Stats, Toggle, pct, type LabProps } from "./shared";

/**
 * Data Lab: build a fraud-detection dataset under a 100-credit budget,
 * train a real logistic regression on it, tune the threshold on validation
 * with the metric you chose, then deploy on next quarter's shifted traffic.
 * All numbers come from src/lib/labs/data.ts — nothing is scripted.
 */

interface Texts {
  intro: string; goal: string;
  budget: string; credits: string; overBudget: string; attempts: string; best: string;
  datasetTitle: string; train: string; val: string; test: string;
  fraud: string; legit: string; prevalence: string;
  labelNoise: string; duplicates: string; leakageRisk: string;
  riskLow: string; riskMedium: string; riskHigh: string;
  leakageReasons: Record<string, string>;
  controlsTitle: string;
  positives: string; positivesDesc: string;
  negatives: string; negativesDesc: string;
  synthetic: string; syntheticDesc: string;
  deployment: string; deploymentDesc: string;
  annotation: string; annotationDesc: string;
  annotationOpts: [string, string, string];
  dedup: string; dedupDesc: string;
  featuresTitle: string; featuresDesc: string;
  featureNames: Record<FeatureId, string>;
  featureDescs: Record<FeatureId, string>;
  balance: string; balanceOpts: Record<Balance, string>; balanceDescs: Record<Balance, string>;
  split: string; splitOpts: Record<SplitStrategy, string>; splitDescs: Record<SplitStrategy, string>;
  trainPct: string; valPct: string; splitNote: (testPct: number) => string;
  metric: string; metricOpts: Record<MetricChoice, string>; metricDescs: Record<MetricChoice, string>;
  trainBtn: string; deployBtn: string; retrainNote: string;
  threshold: string; precision: string; recall: string; accuracy: string;
  valTitle: string; internalTest: string; deployTitle: string;
  confusion: (tp: number, fp: number, fn: number, tn: number) => string;
  score: string; passedTitle: string; failedTitle: string;
  checks: { f1: string; precision: string; recall: string; noLeakage: string; budget: string };
  weightsTitle: string;
  diagnosis: Record<string, string>;
  lesson: string;
  level: (n: number, cost: number) => string;
}

const T: Record<Lang, Texts> = {
  en: {
    intro: "A payment provider must flag fraudulent transactions before approving them. Fraud is only ~2.5% of traffic, next quarter brings new merchants and new accounts, and you have 100 credits to build the dataset. You choose what data to collect, which features the model may use, how to split and balance, and which metric sets the decision threshold. Then a real logistic regression is trained on your data — and deployed on shifted future traffic you cannot see while building.",
    goal: `Deploy a model with F1 ≥ ${pct(PASS.f1)}, precision ≥ ${pct(PASS.precision)} and recall ≥ ${pct(PASS.recall)} on next quarter's traffic, within budget and without leakage features. Score ≥ ${PASS.score}/100.`,
    budget: "Budget", credits: "credits", overBudget: "Over budget: remove something before deploying.",
    attempts: "Deployments", best: "Best score",
    datasetTitle: "Your dataset (observed labels)",
    train: "Train", val: "Validation", test: "Internal test",
    fraud: "fraud", legit: "legitimate", prevalence: "fraud rate in validation",
    labelNoise: "Label noise (fraud missed / false fraud labels)",
    duplicates: "Near-duplicates kept", leakageRisk: "Leakage / split risk",
    riskLow: "low", riskMedium: "medium", riskHigh: "high",
    leakageReasons: {
      chargeback: "chargeback feature exists only after the transaction",
      accountId: "account ID memorises known accounts",
      duplicatesAcrossSplit: "duplicates can land on both sides of a random split",
      sameAccountsAcrossSplit: "same accounts on both sides of a random split",
    },
    controlsTitle: "Build the dataset",
    positives: "Collect confirmed fraud cases", positivesDesc: "+60 real fraud examples per level, added to training. 14 credits/level.",
    negatives: "Collect ordinary legitimate transactions", negativesDesc: "+800 legitimate examples per level. Cheap — but legitimate data is already abundant. 8 credits/level.",
    synthetic: "Generate synthetic fraud", syntheticDesc: "+30 generated fraud examples per level: copies of patterns already present, with generator noise. 8 credits/level.",
    deployment: "Sample new-merchant / next-quarter conditions (24 credits)",
    deploymentDesc: "Training data drawn from deployment-like conditions: attacks distribution shift directly.",
    annotation: "Label annotation quality", annotationDesc: "Fraud labels are imperfect: some fraud is labelled legitimate, some legitimate is labelled fraud.",
    annotationOpts: ["Single (0)", "Double (12)", "Double + adjudication (24)"],
    dedup: "Deduplicate near-identical transactions (10 credits)",
    dedupDesc: "Removes duplicate copies that overweight a few accounts and leak across random splits.",
    featuresTitle: "Features the model may use",
    featuresDesc: "The score must be produced before the transaction is approved. Ask of each feature: does it exist at decision time, for a brand-new account?",
    featureNames: {
      velocity: "Transaction velocity (last hour)", device: "Device/IP change vs history",
      merchant: "Merchant category & risk tier", amountRel: "Amount vs customer's usual",
      ip: "IP country mismatch", rawAmount: "Raw amount", hour: "Hour of day",
      chargeback: "Chargeback filed afterwards", accountId: "Raw account ID (memorised)",
    },
    featureDescs: {
      velocity: "Burst behaviour: strong, legitimate real-time signal.",
      device: "Sudden device/network change, known before approval.",
      merchant: "Some merchant categories carry systematically higher risk.",
      amountRel: "€500 is routine for one customer, extreme for another.",
      ip: "Useful but noisy: travel and VPNs cause false alarms.",
      rawAmount: "Weak alone, without customer context.",
      hour: "Faint signal: fraudsters and shoppers both stay up late.",
      chargeback: "A chargeback is filed after the fraud — it cannot exist when the model must decide.",
      accountId: "The model memorises known accounts instead of learning fraud patterns; new accounts are unseen.",
    },
    balance: "Class balancing",
    balanceOpts: { none: "None", weights: "Class weights", oversample: "Oversample fraud", undersample: "Undersample legit" },
    balanceDescs: {
      none: "Train on the raw 97.5/2.5 mix: the model is rewarded for mostly saying “legitimate”.",
      weights: "Weight fraud examples up in the loss so misses cost more.",
      oversample: "Duplicate fraud examples in training until classes match.",
      undersample: "Throw away legitimate examples down to a 3:1 ratio: faster, but data is lost.",
    },
    split: "Train / validation / test split",
    splitOpts: { random: "Random", stratified: "Stratified random", time: "Time-based", timeGroup: "Time + grouped by account" },
    splitDescs: {
      random: "Shuffle everything: same accounts and duplicates land on both sides, flattering validation.",
      stratified: "Random, but preserving the fraud rate in each part. Account leakage remains.",
      time: "Train on the past, validate on the future: mimics deployment timing.",
      timeGroup: "Time-based and no account on both sides: honest, but some training data is dropped.",
    },
    trainPct: "Training share", valPct: "Validation share",
    splitNote: (t) => `Internal test gets the remaining ${t}%. Collected/synthetic/deployment samples go to training only, so validation keeps the live ~2.5% fraud rate.`,
    metric: "Metric that sets the decision threshold (on validation)",
    metricOpts: {
      accuracy: "Accuracy", f1default: "F1 @ threshold 0.5", precision: "Precision only",
      pr: "Precision–recall (recall @ 60% precision)", f1tuned: "F1, threshold tuned",
    },
    metricDescs: {
      accuracy: "Predicting “legitimate” for everything already scores ~97.5%. Watch what it does to recall.",
      f1default: "The default 0.5 threshold ignores that misses and false alarms cost differently.",
      precision: "Maximised precision is gamed by flagging almost nothing.",
      pr: "Highest recall while precision stays at a level analysts can staff (60% on validation).",
      f1tuned: "Pick the threshold that maximises F1 on validation.",
    },
    trainBtn: "Train model & validate", deployBtn: "Deploy on next quarter →",
    retrainNote: "Configuration changed: train again to see fresh validation numbers.",
    threshold: "Decision threshold", precision: "Precision", recall: "Recall", accuracy: "Accuracy",
    valTitle: "Validation (historical, observed labels)", internalTest: "Internal test F1",
    deployTitle: "Deployment: next quarter, new merchants & accounts (ground truth)",
    confusion: (tp, fp, fn, tn) => `Caught fraud ${tp} · false alarms ${fp} · missed fraud ${fn} · correctly passed ${tn}`,
    score: "Score", passedTitle: "✅ Objective reached", failedTitle: "❌ Objective not reached — adjust and redeploy",
    checks: {
      f1: `F1 ≥ ${pct(PASS.f1)}`, precision: `Precision ≥ ${pct(PASS.precision)}`,
      recall: `Recall ≥ ${pct(PASS.recall)}`, noLeakage: "No leakage features", budget: "Within budget",
    },
    weightsTitle: "What the model learned (feature weights)",
    diagnosis: {
      leakageChargeback: "Chargeback is target leakage: it inflates validation, then vanishes at decision time in deployment.",
      leakageAccount: "Account ID memorisation does not transfer to new accounts: deployment scores collapse.",
      valDeployGap: "Validation was much rosier than deployment: leakage, duplicates or distribution shift flattered your estimate.",
      accuracyMetric: "The accuracy metric pushed the threshold up until most fraud passed: 98% accuracy, poor recall.",
      precisionMetric: "Precision alone is maximised by flagging almost nothing: recall collapsed.",
      defaultThreshold: "Default 0.5 threshold with no balancing: the rare class is mostly ignored.",
      fewPositives: "Few fraud examples in training: the pattern you must detect is barely represented.",
      labelNoise: "Single annotation left noisy labels: missed fraud taught the model to pass real fraud.",
      duplicatesKept: "Near-duplicates kept: a few accounts are overweighted and can leak across the split.",
      noDeploymentSample: "No deployment-like sample: the model met new-merchant conditions for the first time in production.",
      syntheticOnly: "Synthetic fraud copies existing patterns with generator noise; it is not a substitute for real cases.",
      valTooSmall: "Validation had very few fraud cases: the chosen threshold is mostly luck.",
      overBudget: "Over the 100-credit budget.",
      passed: "Representative positives, honest split, a metric that fits a rare class, no leakage: this is the recipe.",
    },
    lesson: "The pattern to remember: with a rare class, the dataset and the metric decide the outcome before the model does. Collect real positives, keep validation representative and leak-free, tune the threshold for the costs you actually pay — and treat any feature that would not exist at decision time as poison, however good validation looks.",
    level: (n, cost) => `Level ${n} · ${cost} credits`,
  },
  it: {
    intro: "Un provider di pagamenti deve segnalare le transazioni fraudolente prima di approvarle. La frode è solo ~2,5% del traffico, il prossimo trimestre porta nuovi esercenti e nuovi account, e hai 100 crediti per costruire il dataset. Scegli quali dati raccogliere, quali feature il modello può usare, come dividere e bilanciare, e quale metrica fissa la soglia decisionale. Poi una vera regressione logistica viene addestrata sui tuoi dati — e messa in produzione su traffico futuro spostato che non puoi vedere mentre costruisci.",
    goal: `Metti in produzione un modello con F1 ≥ ${pct(PASS.f1)}, precision ≥ ${pct(PASS.precision)} e recall ≥ ${pct(PASS.recall)} sul traffico del prossimo trimestre, entro il budget e senza feature con leakage. Punteggio ≥ ${PASS.score}/100.`,
    budget: "Budget", credits: "crediti", overBudget: "Fuori budget: rimuovi qualcosa prima del deploy.",
    attempts: "Deploy", best: "Miglior punteggio",
    datasetTitle: "Il tuo dataset (etichette osservate)",
    train: "Training", val: "Validation", test: "Test interno",
    fraud: "frodi", legit: "legittime", prevalence: "tasso di frode in validation",
    labelNoise: "Rumore nelle etichette (frode mancata / false frodi)",
    duplicates: "Quasi-duplicati mantenuti", leakageRisk: "Rischio leakage / split",
    riskLow: "basso", riskMedium: "medio", riskHigh: "alto",
    leakageReasons: {
      chargeback: "la feature chargeback esiste solo dopo la transazione",
      accountId: "l'ID account memorizza gli account noti",
      duplicatesAcrossSplit: "i duplicati possono finire da entrambi i lati di uno split casuale",
      sameAccountsAcrossSplit: "stessi account da entrambi i lati di uno split casuale",
    },
    controlsTitle: "Costruisci il dataset",
    positives: "Raccogli casi di frode confermati", positivesDesc: "+60 esempi di frode reale per livello, aggiunti al training. 14 crediti/livello.",
    negatives: "Raccogli transazioni legittime ordinarie", negativesDesc: "+800 esempi legittimi per livello. Economico — ma i dati legittimi sono già abbondanti. 8 crediti/livello.",
    synthetic: "Genera frode sintetica", syntheticDesc: "+30 esempi di frode generati per livello: copie di pattern già presenti, con rumore del generatore. 8 crediti/livello.",
    deployment: "Campiona nuovi esercenti / condizioni del prossimo trimestre (24 crediti)",
    deploymentDesc: "Dati di training da condizioni simili alla produzione: attacca direttamente il distribution shift.",
    annotation: "Qualità dell'annotazione", annotationDesc: "Le etichette di frode sono imperfette: qualche frode è etichettata legittima, qualche legittima è etichettata frode.",
    annotationOpts: ["Singola (0)", "Doppia (12)", "Doppia + adjudication (24)"],
    dedup: "Deduplica le transazioni quasi identiche (10 crediti)",
    dedupDesc: "Rimuove copie duplicate che sovrappesano pochi account e trapelano attraverso split casuali.",
    featuresTitle: "Feature che il modello può usare",
    featuresDesc: "Il punteggio va prodotto prima di approvare la transazione. Per ogni feature chiediti: esiste al momento della decisione, per un account nuovissimo?",
    featureNames: {
      velocity: "Velocità transazioni (ultima ora)", device: "Cambio device/IP vs storico",
      merchant: "Categoria esercente e tier di rischio", amountRel: "Importo vs abitudini del cliente",
      ip: "Mismatch paese IP", rawAmount: "Importo grezzo", hour: "Ora del giorno",
      chargeback: "Chargeback presentato dopo", accountId: "ID account grezzo (memorizzato)",
    },
    featureDescs: {
      velocity: "Comportamento a raffica: segnale forte e legittimo in tempo reale.",
      device: "Cambio improvviso di device/rete, noto prima dell'approvazione.",
      merchant: "Alcune categorie di esercenti hanno rischio sistematicamente più alto.",
      amountRel: "500€ sono routine per un cliente, estremi per un altro.",
      ip: "Utile ma rumoroso: viaggi e VPN causano falsi allarmi.",
      rawAmount: "Debole da solo, senza contesto sul cliente.",
      hour: "Segnale debole: truffatori e clienti fanno entrambi tardi.",
      chargeback: "Un chargeback viene presentato dopo la frode — non può esistere quando il modello deve decidere.",
      accountId: "Il modello memorizza gli account noti invece di imparare pattern di frode; gli account nuovi sono sconosciuti.",
    },
    balance: "Bilanciamento delle classi",
    balanceOpts: { none: "Nessuno", weights: "Pesi di classe", oversample: "Oversample frode", undersample: "Undersample legittime" },
    balanceDescs: {
      none: "Addestra sul mix grezzo 97,5/2,5: il modello è premiato per dire quasi sempre «legittima».",
      weights: "Pesa di più gli esempi di frode nella loss, così gli errori costano di più.",
      oversample: "Duplica gli esempi di frode nel training finché le classi si pareggiano.",
      undersample: "Butta esempi legittimi fino a un rapporto 3:1: più veloce, ma perdi dati.",
    },
    split: "Split train / validation / test",
    splitOpts: { random: "Casuale", stratified: "Casuale stratificato", time: "Temporale", timeGroup: "Temporale + raggruppato per account" },
    splitDescs: {
      random: "Mescola tutto: stessi account e duplicati da entrambi i lati, validation lusinghiera.",
      stratified: "Casuale ma preservando il tasso di frode in ogni parte. Il leakage di account resta.",
      time: "Addestra sul passato, valida sul futuro: imita i tempi della produzione.",
      timeGroup: "Temporale e nessun account da entrambi i lati: onesto, ma parte del training viene scartata.",
    },
    trainPct: "Quota training", valPct: "Quota validation",
    splitNote: (t) => `Il test interno prende il restante ${t}%. Campioni raccolti/sintetici/deployment vanno solo nel training, così la validation mantiene il tasso di frode reale ~2,5%.`,
    metric: "Metrica che fissa la soglia decisionale (su validation)",
    metricOpts: {
      accuracy: "Accuracy", f1default: "F1 @ soglia 0,5", precision: "Solo precision",
      pr: "Precision–recall (recall @ 60% precision)", f1tuned: "F1, soglia ottimizzata",
    },
    metricDescs: {
      accuracy: "Dire «legittima» per tutto fa già ~97,5%. Guarda cosa succede alla recall.",
      f1default: "La soglia di default 0,5 ignora che errori e falsi allarmi costano diversamente.",
      precision: "La precision massimizzata si trucca segnalando quasi nulla.",
      pr: "Recall massima tenendo la precision a un livello gestibile dagli analisti (60% su validation).",
      f1tuned: "Scegli la soglia che massimizza F1 su validation.",
    },
    trainBtn: "Addestra modello e valida", deployBtn: "Deploy sul prossimo trimestre →",
    retrainNote: "Configurazione cambiata: addestra di nuovo per numeri di validation freschi.",
    threshold: "Soglia decisionale", precision: "Precision", recall: "Recall", accuracy: "Accuracy",
    valTitle: "Validation (storico, etichette osservate)", internalTest: "F1 test interno",
    deployTitle: "Produzione: prossimo trimestre, nuovi esercenti e account (verità di base)",
    confusion: (tp, fp, fn, tn) => `Frodi intercettate ${tp} · falsi allarmi ${fp} · frodi mancate ${fn} · passate correttamente ${tn}`,
    score: "Punteggio", passedTitle: "✅ Obiettivo raggiunto", failedTitle: "❌ Obiettivo non raggiunto — aggiusta e ri-deploya",
    checks: {
      f1: `F1 ≥ ${pct(PASS.f1)}`, precision: `Precision ≥ ${pct(PASS.precision)}`,
      recall: `Recall ≥ ${pct(PASS.recall)}`, noLeakage: "Nessuna feature con leakage", budget: "Entro il budget",
    },
    weightsTitle: "Cosa ha imparato il modello (pesi delle feature)",
    diagnosis: {
      leakageChargeback: "Il chargeback è target leakage: gonfia la validation, poi sparisce al momento della decisione in produzione.",
      leakageAccount: "La memorizzazione dell'ID account non si trasferisce ai nuovi account: i punteggi in produzione crollano.",
      valDeployGap: "La validation era molto più rosea della produzione: leakage, duplicati o distribution shift hanno lusingato la tua stima.",
      accuracyMetric: "La metrica accuracy ha alzato la soglia finché quasi tutta la frode passava: 98% di accuracy, recall povera.",
      precisionMetric: "La sola precision si massimizza segnalando quasi nulla: recall crollata.",
      defaultThreshold: "Soglia di default 0,5 senza bilanciamento: la classe rara viene quasi ignorata.",
      fewPositives: "Pochi esempi di frode nel training: il pattern da rilevare è appena rappresentato.",
      labelNoise: "Annotazione singola ha lasciato etichette rumorose: frodi mancate hanno insegnato al modello a lasciar passare frode vera.",
      duplicatesKept: "Quasi-duplicati mantenuti: pochi account sono sovrappesati e possono trapelare attraverso lo split.",
      noDeploymentSample: "Nessun campione simile alla produzione: il modello ha incontrato le condizioni dei nuovi esercenti per la prima volta in produzione.",
      syntheticOnly: "La frode sintetica copia pattern esistenti con rumore del generatore; non sostituisce i casi reali.",
      valTooSmall: "La validation aveva pochissimi casi di frode: la soglia scelta è quasi solo fortuna.",
      overBudget: "Oltre il budget di 100 crediti.",
      passed: "Positivi rappresentativi, split onesto, metrica adatta a una classe rara, niente leakage: è la ricetta.",
    },
    lesson: "Lo schema da ricordare: con una classe rara, dataset e metrica decidono l'esito prima del modello. Raccogli positivi reali, tieni la validation rappresentativa e senza leakage, ottimizza la soglia per i costi che paghi davvero — e tratta ogni feature che non esisterebbe al momento della decisione come veleno, per quanto bella sembri la validation.",
    level: (n, cost) => `Livello ${n} · ${cost} crediti`,
  },
  de: {
    intro: "Ein Zahlungsanbieter muss betrügerische Transaktionen markieren, bevor er sie freigibt. Betrug ist nur ~2,5 % des Traffics, nächstes Quartal bringt neue Händler und neue Konten, und du hast 100 Credits, um den Datensatz zu bauen. Du wählst, welche Daten gesammelt werden, welche Features das Modell nutzen darf, wie gesplittet und balanciert wird und welche Metrik die Entscheidungsschwelle setzt. Dann wird eine echte logistische Regression auf deinen Daten trainiert — und auf verschobenem Zukunfts-Traffic eingesetzt, den du beim Bauen nicht sehen kannst.",
    goal: `Setze ein Modell mit F1 ≥ ${pct(PASS.f1)}, Precision ≥ ${pct(PASS.precision)} und Recall ≥ ${pct(PASS.recall)} auf dem Traffic des nächsten Quartals ein, innerhalb des Budgets und ohne Leakage-Features. Punktzahl ≥ ${PASS.score}/100.`,
    budget: "Budget", credits: "Credits", overBudget: "Über Budget: Entferne etwas vor dem Deployment.",
    attempts: "Deployments", best: "Beste Punktzahl",
    datasetTitle: "Dein Datensatz (beobachtete Labels)",
    train: "Training", val: "Validation", test: "Interner Test",
    fraud: "Betrug", legit: "legitim", prevalence: "Betrugsrate in der Validation",
    labelNoise: "Label-Rauschen (übersehener Betrug / falsche Betrugslabels)",
    duplicates: "Behaltene Fast-Duplikate", leakageRisk: "Leakage-/Split-Risiko",
    riskLow: "niedrig", riskMedium: "mittel", riskHigh: "hoch",
    leakageReasons: {
      chargeback: "Chargeback-Feature existiert erst nach der Transaktion",
      accountId: "Konto-ID memoriert bekannte Konten",
      duplicatesAcrossSplit: "Duplikate können auf beiden Seiten eines Zufalls-Splits landen",
      sameAccountsAcrossSplit: "dieselben Konten auf beiden Seiten eines Zufalls-Splits",
    },
    controlsTitle: "Datensatz bauen",
    positives: "Bestätigte Betrugsfälle sammeln", positivesDesc: "+60 echte Betrugsbeispiele pro Stufe, ins Training. 14 Credits/Stufe.",
    negatives: "Gewöhnliche legitime Transaktionen sammeln", negativesDesc: "+800 legitime Beispiele pro Stufe. Günstig — aber legitime Daten sind schon reichlich da. 8 Credits/Stufe.",
    synthetic: "Synthetischen Betrug generieren", syntheticDesc: "+30 generierte Betrugsbeispiele pro Stufe: Kopien vorhandener Muster mit Generator-Rauschen. 8 Credits/Stufe.",
    deployment: "Neue Händler / Bedingungen des nächsten Quartals sampeln (24 Credits)",
    deploymentDesc: "Trainingsdaten aus deployment-ähnlichen Bedingungen: greift Distribution Shift direkt an.",
    annotation: "Qualität der Label-Annotation", annotationDesc: "Betrugslabels sind unvollkommen: mancher Betrug ist als legitim gelabelt, manches Legitime als Betrug.",
    annotationOpts: ["Einfach (0)", "Doppelt (12)", "Doppelt + Adjudikation (24)"],
    dedup: "Fast identische Transaktionen deduplizieren (10 Credits)",
    dedupDesc: "Entfernt Duplikate, die wenige Konten übergewichten und über Zufalls-Splits leaken.",
    featuresTitle: "Features, die das Modell nutzen darf",
    featuresDesc: "Der Score muss vor der Freigabe der Transaktion entstehen. Frage bei jedem Feature: Existiert es zum Entscheidungszeitpunkt, für ein brandneues Konto?",
    featureNames: {
      velocity: "Transaktionsgeschwindigkeit (letzte Stunde)", device: "Geräte-/IP-Wechsel vs. Historie",
      merchant: "Händlerkategorie & Risikostufe", amountRel: "Betrag vs. übliche Ausgaben",
      ip: "IP-Länder-Mismatch", rawAmount: "Roher Betrag", hour: "Tageszeit",
      chargeback: "Chargeback danach eingereicht", accountId: "Rohe Konto-ID (memoriert)",
    },
    featureDescs: {
      velocity: "Burst-Verhalten: starkes, legitimes Echtzeit-Signal.",
      device: "Plötzlicher Geräte-/Netzwechsel, vor der Freigabe bekannt.",
      merchant: "Manche Händlerkategorien tragen systematisch höheres Risiko.",
      amountRel: "500 € sind für einen Kunden Routine, für einen anderen extrem.",
      ip: "Nützlich, aber verrauscht: Reisen und VPNs lösen Fehlalarme aus.",
      rawAmount: "Allein schwach, ohne Kundenkontext.",
      hour: "Schwaches Signal: Betrüger und Shopper bleiben beide lange wach.",
      chargeback: "Ein Chargeback wird nach dem Betrug eingereicht — es kann nicht existieren, wenn das Modell entscheiden muss.",
      accountId: "Das Modell memoriert bekannte Konten statt Betrugsmuster zu lernen; neue Konten sind unbekannt.",
    },
    balance: "Klassen-Balancierung",
    balanceOpts: { none: "Keine", weights: "Klassengewichte", oversample: "Betrug oversamplen", undersample: "Legitime undersamplen" },
    balanceDescs: {
      none: "Trainiere auf der rohen 97,5/2,5-Mischung: Das Modell wird belohnt, fast immer „legitim“ zu sagen.",
      weights: "Betrugsbeispiele in der Loss höher gewichten, damit Fehler mehr kosten.",
      oversample: "Betrugsbeispiele im Training duplizieren, bis die Klassen gleich sind.",
      undersample: "Legitime Beispiele auf 3:1 wegwerfen: schneller, aber Daten gehen verloren.",
    },
    split: "Train-/Validation-/Test-Split",
    splitOpts: { random: "Zufällig", stratified: "Stratifiziert zufällig", time: "Zeitbasiert", timeGroup: "Zeit + nach Konto gruppiert" },
    splitDescs: {
      random: "Alles mischen: dieselben Konten und Duplikate auf beiden Seiten, schmeichelhafte Validation.",
      stratified: "Zufällig, aber Betrugsrate in jedem Teil erhalten. Konto-Leakage bleibt.",
      time: "Auf Vergangenheit trainieren, auf Zukunft validieren: ahmt Deployment-Zeiten nach.",
      timeGroup: "Zeitbasiert und kein Konto auf beiden Seiten: ehrlich, aber Trainingsdaten werden verworfen.",
    },
    trainPct: "Trainingsanteil", valPct: "Validation-Anteil",
    splitNote: (t) => `Der interne Test bekommt die restlichen ${t} %. Gesammelte/synthetische/Deployment-Samples gehen nur ins Training, damit die Validation die echte ~2,5-%-Betrugsrate behält.`,
    metric: "Metrik, die die Entscheidungsschwelle setzt (auf Validation)",
    metricOpts: {
      accuracy: "Accuracy", f1default: "F1 @ Schwelle 0,5", precision: "Nur Precision",
      pr: "Precision–Recall (Recall @ 60 % Precision)", f1tuned: "F1, Schwelle optimiert",
    },
    metricDescs: {
      accuracy: "Alles als „legitim“ vorherzusagen schafft schon ~97,5 %. Beobachte, was mit dem Recall passiert.",
      f1default: "Die Standard-Schwelle 0,5 ignoriert, dass Fehler und Fehlalarme unterschiedlich kosten.",
      precision: "Maximierte Precision wird durch Fast-nichts-Markieren ausgetrickst.",
      pr: "Höchster Recall, während Precision auf einem für Analysten tragbaren Niveau bleibt (60 % auf Validation).",
      f1tuned: "Schwelle wählen, die F1 auf der Validation maximiert.",
    },
    trainBtn: "Modell trainieren & validieren", deployBtn: "Auf nächstes Quartal deployen →",
    retrainNote: "Konfiguration geändert: erneut trainieren für frische Validation-Zahlen.",
    threshold: "Entscheidungsschwelle", precision: "Precision", recall: "Recall", accuracy: "Accuracy",
    valTitle: "Validation (historisch, beobachtete Labels)", internalTest: "F1 interner Test",
    deployTitle: "Deployment: nächstes Quartal, neue Händler & Konten (Ground Truth)",
    confusion: (tp, fp, fn, tn) => `Betrug gefangen ${tp} · Fehlalarme ${fp} · Betrug übersehen ${fn} · korrekt durchgelassen ${tn}`,
    score: "Punktzahl", passedTitle: "✅ Ziel erreicht", failedTitle: "❌ Ziel nicht erreicht — anpassen und erneut deployen",
    checks: {
      f1: `F1 ≥ ${pct(PASS.f1)}`, precision: `Precision ≥ ${pct(PASS.precision)}`,
      recall: `Recall ≥ ${pct(PASS.recall)}`, noLeakage: "Keine Leakage-Features", budget: "Innerhalb des Budgets",
    },
    weightsTitle: "Was das Modell gelernt hat (Feature-Gewichte)",
    diagnosis: {
      leakageChargeback: "Chargeback ist Target Leakage: Es bläht die Validation auf und verschwindet dann zum Entscheidungszeitpunkt im Deployment.",
      leakageAccount: "Konto-ID-Memorierung überträgt sich nicht auf neue Konten: Deployment-Scores brechen ein.",
      valDeployGap: "Die Validation war viel rosiger als das Deployment: Leakage, Duplikate oder Distribution Shift haben deine Schätzung geschmeichelt.",
      accuracyMetric: "Die Accuracy-Metrik hob die Schwelle, bis fast aller Betrug durchkam: 98 % Accuracy, schwacher Recall.",
      precisionMetric: "Precision allein wird durch Fast-nichts-Markieren maximiert: Recall eingebrochen.",
      defaultThreshold: "Standard-Schwelle 0,5 ohne Balancierung: Die seltene Klasse wird fast ignoriert.",
      fewPositives: "Wenige Betrugsbeispiele im Training: Das Muster, das du erkennen musst, ist kaum vertreten.",
      labelNoise: "Einfache Annotation ließ verrauschte Labels: Übersehener Betrug lehrte das Modell, echten Betrug durchzulassen.",
      duplicatesKept: "Fast-Duplikate behalten: Wenige Konten sind übergewichtet und können über den Split leaken.",
      noDeploymentSample: "Kein deployment-ähnliches Sample: Das Modell traf die Bedingungen neuer Händler erstmals in Produktion.",
      syntheticOnly: "Synthetischer Betrug kopiert vorhandene Muster mit Generator-Rauschen; er ersetzt keine echten Fälle.",
      valTooSmall: "Die Validation hatte sehr wenige Betrugsfälle: Die gewählte Schwelle ist fast nur Glück.",
      overBudget: "Über dem 100-Credit-Budget.",
      passed: "Repräsentative Positive, ehrlicher Split, eine Metrik für seltene Klassen, kein Leakage: Das ist das Rezept.",
    },
    lesson: "Das Muster zum Merken: Bei einer seltenen Klasse entscheiden Datensatz und Metrik das Ergebnis, bevor das Modell es tut. Sammle echte Positive, halte die Validation repräsentativ und leak-frei, optimiere die Schwelle für die Kosten, die du wirklich zahlst — und behandle jedes Feature, das zum Entscheidungszeitpunkt nicht existieren würde, als Gift, so gut die Validation auch aussieht.",
    level: (n, cost) => `Stufe ${n} · ${cost} Credits`,
  },
};

function LevelSeg({ label, desc, value, unitCost, t, onChange }: {
  label: string; desc: string; value: number; unitCost: number;
  t: Texts; onChange: (v: number) => void;
}) {
  return (
    <div>
      <Seg label={label} value={value}
        options={[0, 1, 2, 3].map((n) => ({ value: n, label: t.level(n, n * unitCost) }))}
        onChange={onChange} />
      <p style={{ margin: "4px 0 0" }}>{desc}</p>
    </div>
  );
}

export default function DataLab({ lang, onComplete }: LabProps) {
  const t = T[lang];
  const [config, setConfig] = useState<DataConfig>(DEFAULT_DATA_CONFIG);
  const [run, setRun] = useState<DataRun | null>(null);
  const [runKey, setRunKey] = useState("");
  const [deployed, setDeployed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [best, setBest] = useState(0);
  const doneRef = useRef(false);

  const cost = configCost(config);
  const over = cost > DATA_BUDGET;
  const configKey = JSON.stringify(config);
  const stale = run !== null && runKey !== configKey;

  const stats = useMemo(
    () => datasetStats(config, buildDataset(config)),
    [config],
  );

  useEffect(() => {
    if (deployed && run?.passed && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
  }, [deployed, run, onComplete]);

  const patch = (p: Partial<DataConfig>) => {
    setConfig((c) => ({ ...c, ...p }));
    setDeployed(false);
  };
  const toggleFeature = (f: FeatureId) =>
    patch({
      features: config.features.includes(f)
        ? config.features.filter((x) => x !== f)
        : [...config.features, f],
    });

  const train = () => {
    setRun(runDataLab(config));
    setRunKey(configKey);
    setDeployed(false);
  };
  const deploy = () => {
    if (!run || stale || over) return;
    setDeployed(true);
    setAttempts((a) => a + 1);
    setBest((b) => Math.max(b, run.score));
  };

  const bar = (label: string, pos: number, neg: number) => {
    const total = pos + neg || 1;
    return (
      <div className="bar-row" key={label}>
        <span>{label}</span>
        <span className="bar-track" style={{ display: "flex" }} role="img"
          aria-label={`${label}: ${pos} ${t.fraud}, ${neg} ${t.legit}`}>
          <span style={{ width: `${(neg / total) * 100}%`, background: "#74b9ff" }} />
          <span style={{ width: `${Math.max(1.5, (pos / total) * 100)}%`, background: "#e17055" }} />
        </span>
        <span>{pos}/{total}</span>
      </div>
    );
  };

  const riskLabel = stats.leakageRisk === "high" ? t.riskHigh
    : stats.leakageRisk === "medium" ? t.riskMedium : t.riskLow;
  const testPct = Math.max(0, 100 - config.trainPct - config.valPct);

  return (
    <div className="lab">
      <LabIntro goal={t.goal}>{t.intro}</LabIntro>

      <Stats items={[
        [t.budget, `${cost}/${DATA_BUDGET} ${t.credits}`],
        [t.attempts, String(attempts)],
        [t.best, best ? `${best}/100` : "—"],
        [t.leakageRisk, riskLabel],
      ]} />
      <div className={`budget-meter ${over ? "over" : ""}`}>
        <span>{t.budget}: <strong>{cost}/{DATA_BUDGET} {t.credits}</strong></span>
        <div className="meter">
          <div style={{ width: `${Math.min(100, cost)}%` }} className={over ? "bad" : "good"} />
        </div>
        {over && <p className="feedback bad">{t.overBudget}</p>}
      </div>

      <div className="lab-grid">
        <div className="lab-stage">
          <h4>{t.datasetTitle}</h4>
          {bar(t.train, stats.trainPos, stats.trainNeg)}
          {bar(t.val, stats.valPos, stats.valNeg)}
          {bar(t.test, stats.testPos, stats.testNeg)}
          <p>
            🔴 {t.fraud} · 🔵 {t.legit} · {t.prevalence}:{" "}
            <strong>{pct(stats.valPos / Math.max(1, stats.valPos + stats.valNeg))}</strong>
            {" · "}{t.duplicates}: <strong>{stats.duplicateCount}</strong>
            <br />{t.labelNoise}: <strong>{["22% / 1.2%", "10% / 0.5%", "4% / 0.2%"][config.annotation]}</strong>
          </p>
          {stats.leakageReasons.length > 0 && (
            <p className="lab-note">
              ⚠️ {t.leakageRisk}: <strong>{riskLabel}</strong> —{" "}
              {stats.leakageReasons.map((r) => t.leakageReasons[r]).join("; ")}.
            </p>
          )}

          <div className="button-row">
            <button type="button" className="btn primary" onClick={train}
              disabled={config.features.length === 0}>
              {t.trainBtn}
            </button>
            {run && !stale && !deployed && (
              <button type="button" className="btn primary" onClick={deploy} disabled={over}>
                {t.deployBtn}
              </button>
            )}
          </div>
          {stale && <p className="lab-note">{t.retrainNote}</p>}

          {run && !stale && (
            <>
              <h4>{t.valTitle}</h4>
              <div className="metric-row">
                <span>{t.threshold}: <strong>{run.threshold.toFixed(2)}</strong></span>
                <span>{t.precision}: <strong>{pct(run.val.precision)}</strong></span>
                <span>{t.recall}: <strong>{pct(run.val.recall)}</strong></span>
                <span>F1: <strong>{pct(run.val.f1)}</strong></span>
                <span>{t.accuracy}: <strong>{pct(run.val.accuracy)}</strong></span>
                <span>{t.internalTest}: <strong>{pct(run.test.f1)}</strong></span>
              </div>
              <h4>{t.weightsTitle}</h4>
              {Object.entries(run.weights)
                .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
                .map(([f, w]) => (
                  <div className="bar-row" key={f}>
                    <span>{t.featureNames[f as FeatureId]}</span>
                    <span className="bar-track">
                      <span className="bar-fill" style={{
                        display: "block",
                        width: `${Math.min(100, Math.abs(w) * 28)}%`,
                        background: w < 0 ? "#e17055" : undefined,
                      }} />
                    </span>
                    <span>{w.toFixed(2)}</span>
                  </div>
                ))}
            </>
          )}

          {run && !stale && deployed && (
            <div className={run.passed ? "lab-win" : "lab-note"} aria-live="polite">
              <strong>{run.passed ? t.passedTitle : t.failedTitle}</strong>
              <h4>{t.deployTitle}</h4>
              <div className="metric-row">
                <span>{t.precision}: <strong>{pct(run.deployment.precision)}</strong></span>
                <span>{t.recall}: <strong>{pct(run.deployment.recall)}</strong></span>
                <span>F1: <strong>{pct(run.deployment.f1)}</strong></span>
                <span>{t.accuracy}: <strong>{pct(run.deployment.accuracy)}</strong></span>
              </div>
              <p>{t.confusion(run.deployment.tp, run.deployment.fp, run.deployment.fn, run.deployment.tn)}</p>
              <p><strong>{t.score}: {run.score}/100</strong></p>
              <ul>
                {(Object.keys(t.checks) as (keyof Texts["checks"])[]).map((k) => (
                  <li key={k}>{run.checks[k] ? "✅" : "❌"} {t.checks[k]}</li>
                ))}
              </ul>
              <ul>
                {run.diagnosis.map((code) => (
                  <li key={code}>{t.diagnosis[code]}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lab-controls">
          <strong>{t.controlsTitle}</strong>
          <LevelSeg label={t.positives} desc={t.positivesDesc} value={config.positives}
            unitCost={14} t={t} onChange={(v) => patch({ positives: v })} />
          <LevelSeg label={t.negatives} desc={t.negativesDesc} value={config.negatives}
            unitCost={8} t={t} onChange={(v) => patch({ negatives: v })} />
          <LevelSeg label={t.synthetic} desc={t.syntheticDesc} value={config.synthetic}
            unitCost={8} t={t} onChange={(v) => patch({ synthetic: v })} />
          <div>
            <Toggle label={t.deployment} checked={config.deployment > 0}
              onChange={(v) => patch({ deployment: v ? 1 : 0 })} />
            <p style={{ margin: "4px 0 0" }}>{t.deploymentDesc}</p>
          </div>
          <div>
            <Seg label={t.annotation} value={config.annotation}
              options={([0, 1, 2] as const).map((n) => ({ value: n, label: t.annotationOpts[n] }))}
              onChange={(v) => patch({ annotation: v })} />
            <p style={{ margin: "4px 0 0" }}>{t.annotationDesc}</p>
          </div>
          <div>
            <Toggle label={t.dedup} checked={config.dedup}
              onChange={(v) => patch({ dedup: v })} />
            <p style={{ margin: "4px 0 0" }}>{t.dedupDesc}</p>
          </div>

          <div>
            <strong>{t.featuresTitle}</strong>
            <p style={{ margin: "4px 0" }}>{t.featuresDesc}</p>
            <div className="chip-row">
              {ALL_FEATURES.map((f) => (
                <button key={f} type="button"
                  className={`chip ${config.features.includes(f) ? "selected" : ""}`}
                  aria-pressed={config.features.includes(f)}
                  title={t.featureDescs[f]}
                  onClick={() => toggleFeature(f)}>
                  {t.featureNames[f]}
                </button>
              ))}
            </div>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {config.features.map((f) => (
                <li key={f}><strong>{t.featureNames[f]}:</strong> {t.featureDescs[f]}</li>
              ))}
            </ul>
          </div>

          <div>
            <Seg label={t.balance} value={config.balance}
              options={(Object.keys(t.balanceOpts) as Balance[]).map((b) => ({ value: b, label: t.balanceOpts[b] }))}
              onChange={(v) => patch({ balance: v })} />
            <p style={{ margin: "4px 0 0" }}>{t.balanceDescs[config.balance]}</p>
          </div>
          <div>
            <Seg label={t.split} value={config.split}
              options={(Object.keys(t.splitOpts) as SplitStrategy[]).map((s) => ({ value: s, label: t.splitOpts[s] }))}
              onChange={(v) => patch({ split: v })} />
            <p style={{ margin: "4px 0 0" }}>{t.splitDescs[config.split]}</p>
          </div>
          <Slider label={t.trainPct} value={config.trainPct} display={`${config.trainPct}%`}
            min={40} max={85} step={5}
            onChange={(v) => patch({ trainPct: v, valPct: Math.min(config.valPct, 95 - v) })} />
          <Slider label={t.valPct} value={config.valPct} display={`${config.valPct}%`}
            min={5} max={40} step={5}
            onChange={(v) => patch({ valPct: Math.min(v, 95 - config.trainPct) })} />
          <p style={{ margin: 0 }}>{t.splitNote(testPct)}</p>
          <div>
            <Seg label={t.metric} value={config.metric}
              options={(Object.keys(t.metricOpts) as MetricChoice[]).map((m) => ({ value: m, label: t.metricOpts[m] }))}
              onChange={(v) => patch({ metric: v })} />
            <p style={{ margin: "4px 0 0" }}>{t.metricDescs[config.metric]}</p>
          </div>
        </div>
      </div>

      <p className="lab-note">{t.lesson}</p>
    </div>
  );
}
