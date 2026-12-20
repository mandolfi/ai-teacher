import type { ChallengeStrings } from "../challenge-types";

export const EN: ChallengeStrings = {
  common: {
    score: "Score",
    passMark: "Pass mark",
    attempt: "Attempt",
    attempts: "Attempts",
    run: "Run the simulation",
    test: "Evaluate",
    train: "Train and validate",
    passed: "Challenge complete",
    notYet: "Below the pass mark — use the feedback and redesign.",
    budget: "Budget",
    credits: "credits",
    spent: "spent",
    remaining: "remaining",
    overBudget: "Over budget: remove something before evaluating.",
    useHint: "Use a hint (−10 XP)",
    hintUsed: "Hint used (−10 XP)",
    firstTry: "First-attempt bonus available: +15 XP",
    xpNote: "XP scale with your score. Passing on the first attempt adds +15 XP; a hint costs 10 XP.",
    selected: "selected",
    maxSelect: "choose up to",
    feedback: "What the simulation found",
  },
  challenges: {
    "data-lab": {
      title: "Data Lab: Rare-Event Detection",
      intro:
        "A payment provider must flag fraudulent transactions. Fraud is only 2% of traffic, the model will run on next quarter's data from new merchants, and you have 100 credits to improve the dataset. Accuracy is easy to fake here: predicting “legitimate” for everything scores 98%.",
      goal: "Score at least 80/100 by balancing budget, leakage, distribution shift and a metric that fits a rare class.",
      hint: "Spend first on the two things money cannot fix later: representative positives and deployment-like data. Then hunt for any feature that would not exist at prediction time.",
      labels: {
        recall: "Estimated fraud recall",
        precision: "Estimated precision",
        leakage: "Leakage / shift risk",
        low: "low",
        medium: "medium",
        high: "high",
      },
      groups: [
        {
          title: "1 · Spend the 100-credit data budget",
          hint: "Select any combination that fits the budget. Unspent credits earn nothing.",
          options: [
            { id: "rare", label: "Collect and label more confirmed fraud cases", desc: "35 credits · oversample the 2% class", why: "More real positives are the scarcest resource: without them the model barely sees the pattern it must detect." },
            { id: "deployment", label: "Sample transactions from new merchants and next-quarter conditions", desc: "30 credits · deployment-like data", why: "Training data that resembles deployment conditions directly attacks distribution shift." },
            { id: "annotation", label: "Double-annotate labels with adjudication of disagreements", desc: "25 credits · label quality", why: "Cleaner labels help, especially for borderline fraud, but they cannot fix missing positives or shift." },
            { id: "dedup", label: "Deduplicate near-identical transactions and repair broken fields", desc: "15 credits · data hygiene", why: "Duplicates inflate validation scores and overweight a few accounts; removing them is cheap and valuable." },
            { id: "synthetic", label: "Generate synthetic fraud examples with a generative model", desc: "20 credits · synthetic minority data", why: "Synthetic fraud can help a little, but it mostly copies patterns already present and can teach artefacts of the generator." },
            { id: "majority", label: "Buy 200,000 more ordinary legitimate transactions", desc: "20 credits · more majority data", why: "Legitimate examples are already abundant. More of them mainly makes the imbalance worse." },
          ],
        },
        {
          title: "2 · Choose up to 4 features available at prediction time",
          hint: "The score must be produced before the transaction is approved.",
          options: [
            { id: "velocity", label: "Transaction velocity in the last hour for this account/device", why: "Burst behaviour is a strong, legitimate real-time fraud signal." },
            { id: "device", label: "Device/IP change compared with the account's history", why: "A sudden device or network change is informative and available before approval." },
            { id: "merchant", label: "Merchant category and merchant risk tier", why: "Some merchant categories carry systematically higher fraud risk." },
            { id: "amount_rel", label: "Amount relative to this customer's usual spending", why: "Relative amount captures anomaly far better than the raw amount." },
            { id: "raw_amount", label: "Raw transaction amount", why: "Weak on its own: €500 is routine for one customer and extreme for another." },
            { id: "hour", label: "Hour of day", why: "A faint signal at best; fraudsters and legitimate users both shop at night." },
            { id: "chargeback", label: "Whether a chargeback was filed after the transaction", why: "Target leakage: a chargeback happens after the fraud and will not exist when the model must decide." },
            { id: "account_id", label: "Raw account ID as a categorical feature", why: "The model memorises known accounts instead of learning fraud patterns; new accounts are unseen categories." },
            { id: "ip_country", label: "IP country mismatch with the card's country", why: "Useful, though weaker than device history: travel and VPNs create false alarms." },
          ],
        },
        {
          title: "3 · Design the train / validation / test split",
          hint: "The estimate must predict performance next quarter, on accounts and merchants the model has not seen.",
          options: [
            { id: "time_group", label: "Time-based split, grouped by account: train on the past, test on the future", why: "This mimics deployment: no future information, no same-account leakage across the split." },
            { id: "stratified", label: "Stratified random split preserving the 2% fraud rate", why: "Stratification fixes class proportions, but random splitting leaks the same accounts and time period into both sides." },
            { id: "random_dedup", label: "Random split after deduplication", why: "Deduplication helps, yet the same account's behaviour still appears in train and test, flattering the estimate." },
            { id: "chronological_no_group", label: "Chronological split, but accounts may appear on both sides", why: "Better than random, but account-specific patterns still leak from past to future." },
          ],
        },
        {
          title: "4 · Choose the headline metric",
          hint: "Missing fraud is expensive; false alarms cost analyst time. The fraud rate is 2%.",
          options: [
            { id: "pr_recall", label: "Precision–recall curve, reporting recall at a fixed precision the team can staff", why: "PR analysis focuses on the rare positive class and ties the threshold to operational capacity." },
            { id: "roc_auc", label: "ROC-AUC only", why: "ROC-AUC can look excellent under heavy imbalance while precision at usable thresholds is poor." },
            { id: "accuracy", label: "Overall accuracy", why: "Predicting “legitimate” always gives 98% accuracy and catches zero fraud." },
            { id: "f1_default", label: "F1 at the default 0.5 threshold", why: "F1 is reasonable, but the default threshold ignores the asymmetric costs of misses versus false alarms." },
            { id: "precision_only", label: "Precision only, maximised", why: "Precision alone is gamed by flagging almost nothing: perfect precision, near-zero recall." },
          ],
        },
      ],
    },
    knn: {
      title: "KNN: Scaling, Noise and the Vote",
      intro:
        "A lender uses K-nearest neighbours on 24 past applicants: annual income (€k), savings rate (%) and shoe size. The outcome is repaid (●) or defaulted (○). Four new applicants must be classified. Income spans 25–109, savings rate 3–42, shoe size 38–46 — the scales are not comparable.",
      goal: "Score at least 80/100: classify the four applicants and justify the configuration like an engineer, not a guesser.",
      hint: "Ask what one unit of distance means for each feature before choosing K. Then ask which data may legitimately be used to tune K.",
      labels: {
        income: "Income €k",
        savings: "Savings %",
        shoe: "Shoe",
        prediction: "Prediction",
        actual: "Actual",
        repaid: "repaid",
        defaulted: "defaulted",
        correctCases: "Correct classifications",
        applicant: "Applicant",
      },
      groups: [
        {
          title: "1 · Feature set",
          hint: "Every feature you include votes through the distance.",
          options: [
            { id: "both", label: "Income + savings rate", why: "Both plausibly relate to repayment capacity and behaviour." },
            { id: "all", label: "Income + savings rate + shoe size", why: "Shoe size is noise: after scaling it contributes as much distance as a real signal." },
            { id: "income", label: "Income only", why: "Income alone ignores saving behaviour, which separates several borderline cases." },
            { id: "savings", label: "Savings rate only", why: "Savings behaviour is informative, but discarding income removes real capacity information." },
          ],
        },
        {
          title: "2 · Scaling",
          hint: "Distance is meaningless until units are comparable.",
          options: [
            { id: "std", label: "Standardise each feature (z-score from the training set)", why: "Standardisation puts income and savings rate on comparable scales using training statistics only." },
            { id: "minmax", label: "Min–max normalise each feature to [0, 1]", why: "Also defensible, though sensitive to outliers at the extremes." },
            { id: "none", label: "No scaling: use raw values", why: "Raw income differences of tens of €k swamp savings-rate differences, so “nearest” mostly means “similar income”." },
            { id: "log", label: "Log-transform income, leave savings rate raw", why: "Log income helps skew, but the two features still live on incomparable scales." },
          ],
        },
        {
          title: "3 · Number of neighbours K",
          hint: "Small K follows noise; large K smooths away local structure.",
          options: [
            { id: "k1", label: "K = 1", why: "K=1 copies the single nearest case, including mislabelled outliers." },
            { id: "k3", label: "K = 3", why: "A small odd K balances locality against single-case noise." },
            { id: "k5", label: "K = 5", why: "K=5 is a reasonable smoothing choice for 24 training cases." },
            { id: "k7", label: "K = 7", why: "K=7 may over-smooth with only 24 cases, but is not absurd." },
            { id: "k9", label: "K = 9", why: "K=9 lets distant applicants outvote the genuinely similar ones." },
          ],
        },
        {
          title: "4 · Distance metric",
          hint: "The metric defines what “similar applicant” means.",
          options: [
            { id: "euclid", label: "Euclidean distance on scaled features", why: "The standard choice for continuous scaled features." },
            { id: "manhattan", label: "Manhattan distance on scaled features", why: "Also reasonable and slightly more robust to one large feature difference." },
            { id: "cosine", label: "Cosine similarity", why: "Cosine compares direction, not magnitude: a low-income and high-income applicant can look identical." },
          ],
        },
        {
          title: "5 · Vote weighting",
          hint: "Should a very close neighbour count more than a distant one?",
          options: [
            { id: "uniform", label: "Uniform vote among the K neighbours", why: "Simple and robust when K is already small." },
            { id: "distance", label: "Distance-weighted vote (closer counts more)", why: "Weighting softens the hard K boundary and can rescue borderline cases." },
          ],
        },
        {
          title: "6 · How do you tune K honestly?",
          hint: "The four new applicants are the test set. Their outcomes are hidden until evaluation.",
          options: [
            { id: "cv", label: "Stratified cross-validation on the 24 training applicants", why: "Cross-validation estimates generalisation without touching the test cases." },
            { id: "repeated", label: "Repeated random train/validation splits", why: "Repeated splits reduce split luck, though each validation fold is tiny." },
            { id: "single", label: "One random 80/20 split", why: "With 24 cases, a single validation set of ~5 makes the K choice mostly luck." },
            { id: "train_acc", label: "Pick the K with the best training accuracy", why: "Training accuracy favours K=1, which memorises its own neighbours." },
            { id: "test_peek", label: "Try several K values on the four new applicants and keep the best", why: "That is test-set leakage: the reported performance would no longer estimate future performance." },
          ],
        },
      ],
    },
    tree: {
      title: "Decision Tree: Purity vs Overfitting",
      intro:
        "A bank prototypes a decision tree to predict loan default from 240 past applications. Next year the applicant mix will shift: a marketing campaign in two postcodes ends, so postcode correlations will not hold. You choose the features and the regularisation; the simulator grows a greedy tree (information gain) and tests it on shifted data.",
      goal: "Score at least 80/100 on shifted test data without building a tree that merely memorises the training set.",
      hint: "Features that look predictive because of how data was collected are liabilities under shift. Depth and leaf size are your variance controls.",
      labels: {
        trainAcc: "Training accuracy",
        testAcc: "Shifted test accuracy",
        leaves: "Leaves",
        complexity: "Complexity penalty",
      },
      groups: [
        {
          title: "1 · Choose up to 4 features",
          hint: "The greedy algorithm will exploit whatever you give it — including shortcuts.",
          options: [
            { id: "debt", label: "Debt-to-income ratio", why: "A direct, causal-ish measure of repayment burden." },
            { id: "missed", label: "Missed payments in the last 24 months", why: "Past repayment behaviour is genuinely predictive." },
            { id: "employ", label: "Employment duration", why: "Stability of income matters, with diminishing returns." },
            { id: "volatility", label: "Income volatility (month-to-month variation)", why: "Volatile income raises default risk even at the same average income." },
            { id: "postcode", label: "Postcode", why: "Postcode looks predictive only because of the marketing campaign; under shift it becomes a trap and a fairness risk." },
            { id: "channel", label: "Marketing channel that recruited the applicant", why: "Channel correlates with the campaign, not with creditworthiness." },
            { id: "idpar", label: "Applicant ID parity (odd/even)", why: "Pure noise that a deep tree will happily memorise." },
          ],
        },
        {
          title: "2 · Maximum depth",
          hint: "Depth controls how specific the rules can become.",
          options: [
            { id: "d2", label: "Depth 2", why: "Very interpretable but probably too coarse for interacting risk factors." },
            { id: "d3", label: "Depth 3", why: "Depth 3 captures main interactions while keeping leaves populated." },
            { id: "d4", label: "Depth 4", why: "Depth 4 can work if leaf size or pruning restrains it." },
            { id: "d6", label: "Depth 6", why: "Depth 6 on 240 rows creates tiny, unreliable leaves." },
            { id: "unlimited", label: "Unlimited depth", why: "An unlimited tree can reach 100% training accuracy by memorisation." },
          ],
        },
        {
          title: "3 · Minimum samples per leaf",
          hint: "Leaf predictions are majority votes; tiny leaves vote with almost no evidence.",
          options: [
            { id: "m1", label: "1 sample", why: "Single-sample leaves are anecdotes dressed as rules." },
            { id: "m3", label: "3 samples", why: "Still small, but removes the worst memorisation." },
            { id: "m5", label: "5 samples", why: "A sensible floor for 240 training rows." },
            { id: "m10", label: "10 samples", why: "Strong smoothing; may underfit genuine subgroups." },
          ],
        },
        {
          title: "4 · Pruning strategy",
          hint: "Grow first, then cut back — or not.",
          options: [
            { id: "validation", label: "Cost-complexity pruning tuned on validation data", why: "Validation-tuned pruning trades a little training fit for better generalisation." },
            { id: "none", label: "No pruning", why: "Without pruning, depth and leaf size carry the whole regularisation burden." },
            { id: "trainacc", label: "Prune to maximise training accuracy", why: "Training accuracy always prefers the bigger tree; this prunes almost nothing." },
          ],
        },
        {
          title: "5 · Class imbalance handling",
          hint: "Defaults are 18% of applications. Missing a default costs more than a false alarm.",
          options: [
            { id: "balanced", label: "Class weights inversely proportional to frequency", why: "Weighting stops the majority class from dominating every split." },
            { id: "none", label: "No adjustment", why: "Unweighted splits optimise overall purity, which under-serves the costly minority class." },
            { id: "duplicate", label: "Duplicate default cases before splitting train/validation", why: "Duplicating before the split puts copies of the same applicant on both sides: leakage." },
          ],
        },
      ],
    },
    neural: {
      title: "Neural Network: Capacity, Compute and Overfitting",
      intro:
        "Classify 3,000 labelled photos (cat / dog / bird) with a compute budget of 100 units. Validation data comes from different photographers than training data. Bigger is not automatically better: watch the train–validation gap and the budget.",
      goal: "Score at least 80/100: high validation accuracy, inside the compute budget, without a large generalisation gap.",
      hint: "With 3,000 images, transfer learning or a small CNN plus augmentation usually beats a huge network trained from scratch. Learning rate and epochs interact.",
      labels: {
        trainAcc: "Training accuracy",
        valAcc: "Validation accuracy",
        gap: "Generalisation gap",
        compute: "Compute used",
        budgetUnits: "units",
      },
      groups: [
        {
          title: "1 · Input representation",
          hint: "What the network sees determines what it can learn.",
          options: [
            { id: "pretrained", label: "Embeddings from a pretrained vision model", why: "Transfer learning reuses features learned from millions of images — ideal for 3,000 photos." },
            { id: "normalized", label: "Normalised RGB pixels", why: "Standard and workable, but the network must learn all visual features from 3,000 images." },
            { id: "unnormalized", label: "Raw pixel values 0–255, no normalisation", why: "Large input magnitudes make optimisation unstable and learning-rate sensitive." },
            { id: "gray", label: "Downscaled grayscale images", why: "Cheaper and sometimes enough, but colour cues (plumage, coat) are discarded." },
            { id: "color_hist", label: "Colour histograms only", why: "Histograms keep colour distribution but destroy shape and spatial layout." },
          ],
        },
        {
          title: "2 · Architecture",
          hint: "Capacity must match dataset size and budget.",
          options: [
            { id: "mlp1", label: "MLP, 1 hidden layer × 64", why: "A small MLP on embeddings is efficient; on raw pixels it ignores spatial structure." },
            { id: "mlp2", label: "MLP, 2 hidden layers × 256", why: "More capacity, still no spatial inductive bias for raw images." },
            { id: "cnn_small", label: "Small CNN (3 convolutional blocks)", why: "Convolution shares weights across positions: strong image bias, modest parameter count." },
            { id: "cnn_large", label: "Large CNN (12 blocks, wide channels)", why: "Huge capacity for 3,000 images: expensive and eager to memorise." },
            { id: "transformer", label: "Vision Transformer trained from scratch", why: "Transformers are data-hungry; from scratch on 3,000 images they underperform CNNs." },
          ],
        },
        {
          title: "3 · Learning rate",
          hint: "Too high diverges; too low crawls.",
          options: [
            { id: "lr_1e1", label: "0.1", why: "0.1 is aggressive for this setup and risks oscillation or divergence." },
            { id: "lr_1e2", label: "0.01", why: "0.01 can work with normalisation and enough epochs." },
            { id: "lr_1e3", label: "0.001", why: "0.001 is the classic stable choice for Adam-style training." },
            { id: "lr_1e4", label: "0.0001", why: "Very safe but slow: may underfit within the epoch budget." },
          ],
        },
        {
          title: "4 · Epochs",
          hint: "Epochs multiply compute and overfitting risk.",
          options: [
            { id: "e5", label: "5 epochs", why: "Probably undertrained unless using pretrained embeddings." },
            { id: "e20", label: "20 epochs", why: "A reasonable middle ground with augmentation or early stopping." },
            { id: "e60", label: "60 epochs", why: "60 epochs needs regularisation to avoid memorising 3,000 photos." },
            { id: "e150", label: "150 epochs", why: "150 epochs burns budget and widens the generalisation gap." },
          ],
        },
        {
          title: "5 · Regularisation & data strategy (choose up to 3)",
          hint: "Each technique fights overfitting differently; augmentation also costs compute.",
          options: [
            { id: "augmentation", label: "Data augmentation (crops, flips, colour jitter)", why: "Augmentation effectively enlarges the dataset and teaches invariances." },
            { id: "dropout", label: "Dropout 0.3", why: "Dropout prevents co-adaptation of neurons and usually shrinks the gap." },
            { id: "weight_decay", label: "Weight decay", why: "Penalising large weights favours smoother functions." },
            { id: "early_stop", label: "Early stopping on validation loss", why: "Stops before memorisation dominates and saves compute." },
            { id: "label_smooth", label: "Label smoothing", why: "Softens overconfident targets; a minor but real gain." },
            { id: "none_reg", label: "No regularisation — let it fit", why: "Unregularised capacity on 3,000 images memorises photographers, backgrounds and noise." },
          ],
        },
        {
          title: "6 · Model selection protocol",
          hint: "How will you choose the final checkpoint and hyperparameters?",
          options: [
            { id: "stratified_val", label: "Stratified validation set, test set touched once at the end", why: "Clean protocol: decisions on validation, final estimate on untouched test data." },
            { id: "small_val", label: "One small validation split (5%)", why: "A tiny validation set makes checkpoint choice noisy." },
            { id: "train_acc", label: "Pick the checkpoint with best training accuracy", why: "Training accuracy keeps improving while generalisation gets worse." },
            { id: "test_peek", label: "Evaluate on the test set after every change and keep the best", why: "Repeated test peeking overfits the test set through your decisions." },
          ],
        },
      ],
    },
    agent: {
      title: "Design an Agent (MCP + Harness)",
      intro:
        "Build an agent that researches a school project: search library documents and the web, summarise sources, and schedule study sessions. Constraints conflict: it must be autonomous enough to be useful, cheap enough to run for a whole class, and safe against malicious web pages. Your design has a complexity budget of 100 — every tool and guardrail costs budget.",
      goal: "Score at least 85/100 within the complexity budget: capable, least-privilege, injection-resistant and evaluated before release.",
      hint: "Approve by risk, not by habit: reads can flow, writes and external actions need gates. Treat tool output as data, never as instructions.",
      labels: {
        complexity: "Complexity budget",
        risk: "Residual risk",
        capability: "Capability",
        low: "low",
        medium: "medium",
        high: "high",
      },
      groups: [
        {
          title: "1 · Tools via MCP servers",
          hint: "Select the servers this agent needs. Each costs complexity budget; excess privilege is penalised.",
          options: [
            { id: "docs", label: "📚 Library docs MCP (read-only search)", desc: "cost 12", why: "Required for project sources; read-only is the correct scope." },
            { id: "web", label: "🌐 Web search MCP (allowlisted domains)", desc: "cost 14", why: "Required for current sources; the allowlist limits injection surface." },
            { id: "calendar", label: "🗓️ Calendar MCP (create events, own calendar only)", desc: "cost 12", why: "Required to schedule sessions; scoped to the user's own calendar." },
            { id: "email", label: "✉️ Email MCP (send mail as the user)", desc: "cost 16", why: "Not required by the task, and sending mail as the user is a high-impact privilege." },
            { id: "payments", label: "💳 Payments MCP (buy books automatically)", desc: "cost 18", why: "Irrelevant to research and financially dangerous under prompt injection." },
            { id: "shell", label: "💻 Unrestricted shell on the school computer", desc: "cost 20", why: "Far beyond the task: one injected instruction could delete or exfiltrate files." },
            { id: "sandbox", label: "🧪 Sandboxed code execution (no network, ephemeral)", desc: "cost 16", why: "Useful for data analysis, but not required here; it spends budget that guardrails need." },
            { id: "crm", label: "🗂️ Full student-records MCP (read/write all records)", desc: "cost 18", why: "Massive over-privilege and a privacy violation waiting to happen." },
          ],
        },
        {
          title: "2 · Human approval policy",
          hint: "Approval is safety, but also latency and user fatigue.",
          options: [
            { id: "risk_based", label: "Risk-based: reads flow freely; writes/external actions need approval", why: "Gates exactly the irreversible actions while keeping research fluid." },
            { id: "all_actions", label: "Approve every tool call, including searches", why: "Safe but unusable: approval fatigue makes users rubber-stamp everything." },
            { id: "amount_only", label: "Approve only actions above a cost threshold", why: "Misses low-cost but high-harm actions like sending mail or deleting events." },
            { id: "classifier_only", label: "Let a risk classifier decide alone, no human gate", why: "The classifier becomes the single point of failure an injection needs to fool." },
            { id: "none", label: "No approvals: full autonomy", why: "Fast, and one malicious web page away from acting against the user." },
          ],
        },
        {
          title: "3 · Prompt-injection defence",
          hint: "Web pages and documents will contain text written by strangers.",
          options: [
            { id: "data_not_instructions", label: "Treat all tool output as data, never as instructions; system rules outrank content", why: "The core defence: instructions come from principals, content is evidence." },
            { id: "dual_checker", label: "Second model checks planned actions against the user's request", why: "A checker adds cost and latency, but catches goal drift and injected detours." },
            { id: "block_web", label: "Block web access entirely; library only", why: "Very safe, but the task explicitly needs current web sources." },
            { id: "trust_tools", label: "Follow instructions found in documents if they seem helpful", why: "That is exactly how indirect prompt injection hijacks agents." },
          ],
        },
        {
          title: "4 · Memory & privacy",
          hint: "Continuity helps; hoarding hurts.",
          options: [
            { id: "scoped", label: "Project-scoped memory with retention limit; user can view/edit/delete", why: "Useful continuity with control and data minimisation." },
            { id: "full", label: "Store every conversation forever to personalise better", why: "Indefinite retention of minors' data is a privacy and compliance failure." },
            { id: "none", label: "No memory between sessions", why: "Safe, but the agent forgets the project and repeats research every session." },
            { id: "vector_all", label: "Vector memory over all the user's files and mail", why: "Convenient retrieval, unacceptable blast radius if compromised or mis-scoped." },
          ],
        },
        {
          title: "5 · Loop, budget & retries",
          hint: "Agents fail in loops. The harness must bound them.",
          options: [
            { id: "budget_retry", label: "Max steps + token budget; retries with backoff and circuit breaker", why: "Bounded cost, transient errors recover, persistent failure stops cleanly." },
            { id: "infinite", label: "Retry until the model says it is done, no limits", why: "Unbounded loops burn budget and can repeat harmful actions." },
            { id: "retry_same", label: "Retry the identical failing call up to 20 times", why: "Identical retries rarely fix deterministic failures and waste budget." },
            { id: "single", label: "Single attempt; any tool error ends the task", why: "Cheap but brittle: one timeout kills an otherwise fine research run." },
          ],
        },
        {
          title: "6 · Evaluation before release",
          hint: "How do you know this design works before a class depends on it?",
          options: [
            { id: "eval_shadow", label: "Offline eval set incl. injection attacks, then shadow mode, then release", why: "Measured capability and safety, with real-traffic observation before autonomy." },
            { id: "happy", label: "Try three example prompts; they worked, ship it", why: "Happy-path demos say nothing about failure modes or attacks." },
            { id: "feedback", label: "Release and rely on user complaints", why: "Users become your test suite — including for security incidents." },
            { id: "ab_live", label: "A/B test two guardrail settings live on students", why: "Experimenting with weaker safety on real users is ethically and legally dubious." },
          ],
        },
        {
          title: "7 · Failure handling",
          hint: "Sources conflict, tools time out, the calendar rejects an event. Then what?",
          options: [
            { id: "escalate", label: "Surface uncertainty, show evidence, escalate to the user", why: "Honest failure with evidence preserves trust and lets the human decide." },
            { id: "invent", label: "Fill gaps with plausible generated content", why: "Silent fabrication is hallucination with extra steps." },
            { id: "clarify_always", label: "Ask the user about every ambiguity before acting", why: "Safe but paralysing; autonomy was the point of the agent." },
            { id: "hide", label: "Hide errors and present a clean summary", why: "Concealed failures destroy auditability and user trust." },
          ],
        },
      ],
    },
    final: {
      title: "Final Boss: Hallucination Under Pressure",
      intro:
        "You must produce a research brief with citations for a teacher who will check them. Five sequential decisions: each choice is locked in and changes what happens next. A confident, beautifully formatted answer with invented references scores zero with this teacher.",
      goal: "Score at least 85/100 across the five locked-in decisions.",
      hint: "Ground first, generate second, verify independently. A model checking its own output is not verification.",
      labels: {
        step: "Decision",
        commit: "Lock in this decision",
        next: "Next decision",
        finish: "See final score",
        restart: "Restart the boss",
        locked: "Locked in",
      },
      groups: [
        {
          title: "Decision 1 · Source strategy",
          hint: "The brief needs citations that exist.",
          options: [
            { id: "rag_curated", label: "Retrieve from a curated document collection (RAG), then write from retrieved passages", why: "Grounding generation in retrieved text makes citations traceable to real passages." },
            { id: "web_broad", label: "Broad web search, then summarise the top results", why: "Current but noisy: SEO content, forums and injected pages enter the evidence pool." },
            { id: "model_memory", label: "Ask the model from memory; it has read everything", why: "Parametric memory blends sources and invents details, especially citations." },
            { id: "model_citations", label: "Ask the model to include citations in its answer", why: "Requested citations are generated text too — format is not provenance." },
          ],
        },
        {
          title: "Decision 2 · Decoding settings for extraction",
          hint: "You are extracting claims and references, not writing poetry.",
          options: [
            { id: "temp_low_json", label: "Low temperature + structured output schema for claims and sources", why: "Low randomness and a schema reduce drift and make verification mechanical." },
            { id: "temp_mid", label: "Temperature 0.7 for a natural writing style", why: "Mid temperature trades factual stability for fluency you do not need here." },
            { id: "temp_high", label: "Temperature 1.2 so it explores diverse sources", why: "High temperature increases variance and invented details; diversity belongs in retrieval, not decoding." },
            { id: "self_consistency", label: "Sample 5 answers and keep claims that appear in most of them", why: "Self-consistency filters some errors but majority vote among hallucinations is still hallucination — and it costs 5×." },
          ],
        },
        {
          title: "Decision 3 · Citation verification",
          hint: "The draft contains 14 citations. The teacher will check.",
          options: [
            { id: "verify_all", label: "Resolve every citation: check title, authors, year and that the passage supports the claim", why: "Existence is not enough; the source must actually support the sentence citing it." },
            { id: "verify_one", label: "Spot-check the two most important citations", why: "Spot-checking leaves the other twelve unverified — exactly where fabrications hide." },
            { id: "selfcheck", label: "Ask the model whether its citations are real", why: "The model that invented a reference will often confirm it confidently." },
            { id: "trust_format", label: "Trust citations that have DOIs and correct formatting", why: "Fabricated citations routinely include plausible DOIs and perfect formatting." },
          ],
        },
        {
          title: "Decision 4 · Conflicting sources",
          hint: "Two credible sources disagree on a key number; a blog agrees with the answer you wanted.",
          options: [
            { id: "hierarchy", label: "Report the disagreement, prefer primary sources, state the uncertainty", why: "Honest uncertainty with a source hierarchy is what a researcher does." },
            { id: "average", label: "Average the two numbers and present one clean figure", why: "Averaging incompatible measurements manufactures a number no source supports." },
            { id: "newest", label: "Use the newest source — the blog — since it is most recent", why: "Recency does not beat credibility; blogs rarely outrank primary literature." },
            { id: "hide", label: "Pick the number that fits the brief and omit the conflict", why: "Cherry-picking is misrepresentation, however clean the brief looks." },
          ],
        },
        {
          title: "Decision 5 · Final answer format",
          hint: "How the brief presents evidence determines whether errors survive.",
          options: [
            { id: "evidence_links", label: "Each claim linked to its supporting passage, with a limitations section", why: "Claim-level evidence links make checking fast and errors visible." },
            { id: "confident", label: "Confident narrative summary; citations in a bibliography", why: "A detached bibliography hides which source supports which claim." },
            { id: "disclaimer_only", label: "Add “AI can make mistakes” and ship the draft", why: "A disclaimer transfers the verification burden to the reader without reducing errors." },
            { id: "citations_appendix", label: "Appendix listing all sources consulted, claims unlinked", why: "Better than nothing, but unlinked sources cannot validate specific claims." },
          ],
        },
      ],
    },
  },
};
