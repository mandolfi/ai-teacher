import type { Lang } from "./types";

/**
 * The labs ARE the chapter-end challenges: each chapter closes with its
 * interactive laboratory challenge(s) — real simulations with a measurable
 * objective, XP and unlocking of the next chapter. There is no separate
 * Labs section and no questionnaire challenges.
 */
export interface LabMeta {
  id: string;
  chapter: number; // 0..9, challenge sits at the end of this chapter
  icon: string;
  xp: number;
  title: Record<Lang, string>;
  desc: Record<Lang, string>;
}

const L = (en: string, it: string, de: string) => ({ en, it, de });

export const LABS: LabMeta[] = [
  // Chapter 1 — Foundations & Data
  { id: "data", chapter: 0, icon: "🗂️", xp: 50,
    title: L("Data Lab: Build the Dataset", "Laboratorio dati: costruisci il dataset", "Datenlabor: Baue den Datensatz"),
    desc: L("Balance a rare class, dodge leakage, split and measure — with a real budget.", "Bilancia una classe rara, evita il leakage, dividi e misura — con un budget vero.", "Balanciere eine seltene Klasse, vermeide Leakage, teile und miss — mit echtem Budget.") },
  // Chapter 2 — Learning Paradigms
  { id: "overfitting", chapter: 1, icon: "📈", xp: 50,
    title: L("Overfitting Lab", "Laboratorio overfitting", "Overfitting-Labor"),
    desc: L("Polynomial degree, noise and regularization: watch validation error explode.", "Grado polinomiale, rumore e regolarizzazione: guarda l'errore di validazione esplodere.", "Polynomgrad, Rauschen und Regularisierung: Sieh den Validierungsfehler explodieren.") },
  { id: "rl", chapter: 1, icon: "🎮", xp: 50,
    title: L("RL Gridworld Lab", "Laboratorio RL Gridworld", "RL-Gridworld-Labor"),
    desc: L("Q-learning in a grid: rewards, exploration and a policy that emerges.", "Q-learning in una griglia: ricompense, esplorazione e una policy che emerge.", "Q-Learning in einem Raster: Belohnungen, Exploration und eine entstehende Policy.") },
  // Chapter 3 — Classic ML Algorithms
  { id: "knn", chapter: 2, icon: "📍", xp: 40,
    title: L("KNN Playground", "Playground KNN", "KNN-Playground"),
    desc: L("Drag the query point, change K, toggle scaling, watch the vote.", "Trascina il punto, cambia K, attiva lo scaling, guarda il voto.", "Ziehe den Punkt, ändere K, schalte Skalierung um, sieh die Abstimmung.") },
  { id: "kmeans", chapter: 2, icon: "🎯", xp: 50,
    title: L("K-Means Lab", "Laboratorio K-Means", "K-Means-Labor"),
    desc: L("Move centroids, iterate assign/update, escape local minima.", "Sposta i centroidi, itera assegnazione/aggiornamento, sfuggi ai minimi locali.", "Verschiebe Zentroide, iteriere Zuordnung/Update, entkomme lokalen Minima.") },
  { id: "tree", chapter: 2, icon: "🌳", xp: 50,
    title: L("Decision Tree Explorer", "Esploratore albero decisionale", "Entscheidungsbaum-Explorer"),
    desc: L("Choose splits by information gain, grow and prune the tree.", "Scegli gli split con l'information gain, fai crescere e pota l'albero.", "Wähle Splits nach Information Gain, lasse den Baum wachsen und stutze ihn.") },
  { id: "regression", chapter: 2, icon: "📐", xp: 50,
    title: L("Regression Lab", "Laboratorio regressione", "Regressions-Labor"),
    desc: L("Drag points, fit the line live, fight outliers with ridge.", "Trascina i punti, adatta la retta dal vivo, combatti gli outlier con ridge.", "Ziehe Punkte, fitte die Gerade live, bekämpfe Ausreißer mit Ridge.") },
  { id: "pca", chapter: 2, icon: "🧭", xp: 50,
    title: L("PCA Lab", "Laboratorio PCA", "PCA-Labor"),
    desc: L("Principal components, explained variance and 2D→1D reconstruction error.", "Componenti principali, varianza spiegata ed errore di ricostruzione 2D→1D.", "Hauptkomponenten, erklärte Varianz und Rekonstruktionsfehler 2D→1D.") },
  // Chapter 4 — Neural Network Basics
  { id: "gradient", chapter: 3, icon: "⛰️", xp: 40,
    title: L("Gradient Descent Lab", "Laboratorio discesa del gradiente", "Gradientenabstieg-Labor"),
    desc: L("Roll down a loss valley. Too big a learning rate and you diverge.", "Scendi in una valle di loss. Learning rate troppo grande e divergi.", "Rolle in ein Verlusttal. Zu große Lernrate und du divergierst.") },
  // Chapter 5 — Deep Architectures
  { id: "neural", chapter: 4, icon: "🧠", xp: 60,
    title: L("Neural Network Playground", "Playground rete neurale", "Neuronales-Netz-Playground"),
    desc: L("Train a real network in your browser: XOR, circles, spiral, overfitting live.", "Allena una rete vera nel browser: XOR, cerchi, spirale, overfitting dal vivo.", "Trainiere ein echtes Netz im Browser: XOR, Kreise, Spirale, Overfitting live.") },
  { id: "rnn", chapter: 4, icon: "🔁", xp: 50,
    title: L("RNN & Memory Lab", "Laboratorio RNN e memoria", "RNN- & Gedächtnis-Labor"),
    desc: L("Hidden state step by step: watch memory vanish, then save it with gates.", "Stato nascosto passo-passo: guarda la memoria svanire, poi salvala con i gate.", "Versteckter Zustand Schritt für Schritt: Sieh das Gedächtnis schwinden, rette es mit Gates.") },
  { id: "diffusion", chapter: 4, icon: "🌫️", xp: 50,
    title: L("Diffusion Lab", "Laboratorio diffusion", "Diffusions-Labor"),
    desc: L("Add noise, then denoise step by step. Guidance and steps matter.", "Aggiungi rumore, poi rimuovilo passo-passo. Guidance e passi contano.", "Füge Rauschen hinzu, entferne es Schritt für Schritt. Guidance und Schritte zählen.") },
  // Chapter 6 — Language Models
  { id: "attention", chapter: 5, icon: "👀", xp: 50,
    title: L("Attention Explorer", "Esploratore di attenzione", "Attention-Explorer"),
    desc: L("Click a token: who does it look at, and by how much? Real Q/K/V math.", "Clicca un token: chi guarda, e quanto? Matematica Q/K/V vera.", "Klicke ein Token: wen sieht es an, und wie stark? Echte Q/K/V-Mathematik.") },
  { id: "sampling", chapter: 5, icon: "🎲", xp: 50,
    title: L("Sampling Lab", "Laboratorio sampling", "Sampling-Labor"),
    desc: L("Temperature, top-k and top-p: shape the next-token distribution.", "Temperatura, top-k e top-p: modella la distribuzione del prossimo token.", "Temperatur, Top-k und Top-p: Forme die Verteilung des nächsten Tokens.") },
  { id: "tokenizer", chapter: 5, icon: "✂️", xp: 50,
    title: L("Tokenizer & Embeddings Lab", "Laboratorio tokenizer ed embedding", "Tokenizer- & Embeddings-Labor"),
    desc: L("Tokenize real text, count the cost, explore semantic neighbours.", "Tokenizza testo vero, conta il costo, esplora i vicini semantici.", "Tokenisiere echten Text, zähle die Kosten, erkunde semantische Nachbarn.") },
  // Chapter 7 — Agents & Tools
  { id: "agent", chapter: 6, icon: "🤖", xp: 60,
    title: L("Agent Simulator (MCP + harness)", "Simulatore agente (MCP + harness)", "Agenten-Simulator (MCP + Harness)"),
    desc: L("Run an agent step by step. Survive prompt injection with guardrails.", "Guida un agente passo-passo. Sopravvivi alla prompt injection con i guardrail.", "Steuere einen Agenten Schritt für Schritt. Überlebe Prompt Injection mit Guardrails.") },
  { id: "multiagent", chapter: 6, icon: "🕸️", xp: 60,
    title: L("Multi-Agent Orchestration Lab", "Laboratorio orchestrazione multi-agente", "Multi-Agenten-Orchestrierungs-Labor"),
    desc: L("Split a task across specialised agents: cost, latency and coordination errors.", "Dividi un compito tra agenti specializzati: costi, latenza ed errori di coordinamento.", "Teile eine Aufgabe unter spezialisierten Agenten: Kosten, Latenz und Koordinationsfehler.") },
  // Chapter 8 — Memory, Retrieval & Evaluation
  { id: "rag", chapter: 7, icon: "📚", xp: 60,
    title: L("RAG Lab", "Laboratorio RAG", "RAG-Labor"),
    desc: L("Chunk, retrieve, answer with citations — or hallucinate when retrieval fails.", "Chunking, retrieval, risposte con citazioni — o hallucination quando il retrieval fallisce.", "Chunking, Retrieval, Antworten mit Zitaten — oder Halluzination, wenn Retrieval scheitert.") },
  { id: "confusion", chapter: 7, icon: "⚖️", xp: 50,
    title: L("Confusion Matrix & Thresholds Lab", "Laboratorio matrice di confusione e soglie", "Konfusionsmatrix- & Schwellen-Labor"),
    desc: L("Move the threshold: precision, recall and the cost of each error.", "Sposta la soglia: precision, recall e il costo di ogni errore.", "Verschiebe die Schwelle: Precision, Recall und die Kosten jedes Fehlers.") },
  // Chapter 9 — Perception & Applications
  { id: "cnn", chapter: 8, icon: "🖼️", xp: 50,
    title: L("CNN Convolution Lab", "Laboratorio convoluzione CNN", "CNN-Faltungs-Labor"),
    desc: L("Slide a kernel over an image and see every multiplication.", "Fai scorrere un kernel sull'immagine e guarda ogni moltiplicazione.", "Schiebe einen Kernel über ein Bild und sieh jede Multiplikation.") },
  // Chapter 10 — Safety, Ethics & Deployment
  { id: "fairness", chapter: 9, icon: "🤝", xp: 50,
    title: L("Fairness & Bias Lab", "Laboratorio fairness e bias", "Fairness- & Bias-Labor"),
    desc: L("Group metrics, disparity gaps and the accuracy–fairness trade-off.", "Metriche per gruppo, gap di disparità e trade-off accuratezza-equità.", "Gruppenmetriken, Disparitätslücken und der Genauigkeits-Fairness-Trade-off.") },
  { id: "final", chapter: 9, icon: "🛡️", xp: 80,
    title: L("Final Challenge: Safe AI in the Wild", "Sfida finale: AI sicura nel mondo reale", "Finale Herausforderung: Sichere KI in der Wildnis"),
    desc: L("Guardrails, injection, hallucinated citations: ship it without harming anyone.", "Guardrail, injection, citazioni inventate: rilascia senza fare danni.", "Guardrails, Injection, erfundene Zitate: Veröffentliche, ohne jemandem zu schaden.") },
];

export const LAB_BY_ID: Record<string, LabMeta> = Object.fromEntries(
  LABS.map((l) => [l.id, l]),
);

export const LABS_BY_CHAPTER: Record<number, LabMeta[]> = {};
for (const lab of LABS) {
  (LABS_BY_CHAPTER[lab.chapter] ??= []).push(lab);
}

/** Lesson -> its chapter-end lab challenge (most relevant one). */
export const CONCEPT_LAB: Record<string, string> = {
  "data-and-datasets": "data", "features": "data", "labels": "data",
  "generalization": "overfitting", "overfitting-underfitting": "overfitting",
  "bias-variance-tradeoff": "overfitting", "reinforcement-learning": "rl",
  "linear-regression": "regression", "logistic-regression": "regression",
  "knn": "knn", "decision-trees": "tree", "random-forests": "tree",
  "gradient-boosting": "tree", "k-means-clustering": "kmeans",
  "pca-dimensionality-reduction": "pca", "unsupervised-learning": "kmeans",
  "gradient-descent": "gradient", "learning-rate": "gradient",
  "backpropagation": "neural", "perceptrons-neurons": "neural",
  "weights-biases": "neural", "activation-functions": "neural",
  "loss-functions": "neural", "multilayer-perceptrons": "neural",
  "deep-learning": "neural", "rnn": "rnn", "lstm-gru": "rnn",
  "diffusion-models": "diffusion", "cnn": "cnn", "computer-vision": "cnn",
  "attention-mechanism": "attention", "transformers": "attention",
  "sampling-temperature-top-p": "sampling", "tokenization": "tokenizer",
  "embeddings": "tokenizer", "hallucination": "rag",
  "ai-agents": "agent", "agentic-loop": "agent", "tool-use": "agent",
  "function-calling": "agent", "model-context-protocol": "agent",
  "mcp-servers": "agent", "mcp-clients-hosts": "agent", "agent-harness": "agent",
  "multi-agent-systems": "multiagent", "reasoning-planning-react": "agent",
  "rag": "rag", "vector-databases": "rag", "semantic-search": "rag",
  "chunking-indexing": "rag", "agent-memory": "rag",
  "evaluation-metrics": "confusion", "benchmarks": "confusion",
  "bias-fairness": "fairness", "guardrails": "final",
  "prompt-injection": "final", "alignment": "final",
  "jailbreaks-red-teaming": "final", "privacy-data-protection": "final",
};
