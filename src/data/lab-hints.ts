import type { Lang } from "./types";

/**
 * Progressive hints for every lab challenge (advanced + base).
 * Level 1: key concept to remember. Level 2: concrete strategy.
 * Level 3: almost-solving move, without exact solution values.
 * Keys match the path step keys: "lab:<id>" and "base-lab:<id>".
 */
export const LAB_HINTS: Record<string, Record<Lang, [string, string, string]>> = {
  "lab:data": {
    en: [
      "A model can only learn what the dataset shows it: class balance, clean splits and no leakage decide whether your measured score means anything.",
      "Spend the budget first on the rare class until it is properly represented, and keep anything that reveals the label out of the features before you split.",
      "Oversample or collect more of the minority class, drop the leaky feature even if the score drops, and only then judge the result on the untouched test split.",
    ],
    it: [
      "Un modello impara solo ciò che il dataset gli mostra: equilibrio tra classi, split puliti e niente leakage decidono se il punteggio misurato significa qualcosa.",
      "Spendi il budget prima sulla classe rara finché è rappresentata bene, e tieni fuori dalle feature tutto ciò che rivela l'etichetta prima di dividere.",
      "Sovracampiona o raccogli più esempi della classe minoritaria, elimina la feature con leakage anche se il punteggio scende, e solo allora giudica il risultato sullo split di test intatto.",
    ],
    de: [
      "Ein Modell lernt nur, was der Datensatz ihm zeigt: Klassenbalance, saubere Splits und kein Leakage entscheiden, ob deine gemessene Punktzahl etwas bedeutet.",
      "Gib das Budget zuerst für die seltene Klasse aus, bis sie ordentlich vertreten ist, und halte alles, was die Beschriftung verrät, vor dem Teilen aus den Merkmalen heraus.",
      "Überabtaste die Minderheitsklasse oder sammle mehr davon, wirf das Leakage-Merkmal heraus, auch wenn die Punktzahl sinkt, und beurteile das Ergebnis erst dann am unberührten Test-Split.",
    ],
  },
  "lab:overfitting": {
    en: [
      "Training error and validation error tell different stories: when the model starts fitting noise, validation error turns around and climbs.",
      "Raise the polynomial degree slowly and watch where validation error bottoms out; then try regularization to pull the curve back to something smoother.",
      "Pick a modest degree near the validation minimum and add enough regularization that the fit ignores the noisy points instead of chasing them.",
    ],
    it: [
      "Errore di training ed errore di validazione raccontano storie diverse: quando il modello inizia ad adattarsi al rumore, l'errore di validazione gira e sale.",
      "Alza il grado polinomiale lentamente e osserva dove l'errore di validazione tocca il minimo; poi prova la regolarizzazione per riportare la curva a qualcosa di più regolare.",
      "Scegli un grado modesto vicino al minimo di validazione e aggiungi regolarizzazione sufficiente perché il fit ignori i punti rumorosi invece di inseguirli.",
    ],
    de: [
      "Trainingsfehler und Validierungsfehler erzählen verschiedene Geschichten: Sobald das Modell Rauschen fittet, dreht der Validierungsfehler um und steigt.",
      "Erhöhe den Polynomgrad langsam und beobachte, wo der Validierungsfehler sein Minimum erreicht; versuche dann Regularisierung, um die Kurve wieder glatter zu machen.",
      "Wähle einen bescheidenen Grad nahe dem Validierungsminimum und füge genug Regularisierung hinzu, damit der Fit die verrauschten Punkte ignoriert statt ihnen nachzujagen.",
    ],
  },
  "lab:rl": {
    en: [
      "Q-learning balances exploration and exploitation: the agent must sometimes try uncertain actions, or it never discovers the better path to the reward.",
      "Let exploration start high and decay as Q-values settle, and check that rewards guide the agent toward the goal instead of rewarding wandering.",
      "Keep a small amount of exploration even late in training, and if the policy loops, look for a reward or discount setting that makes the detour look better than the goal.",
    ],
    it: [
      "Il Q-learning bilancia esplorazione e sfruttamento: l'agente deve a volte provare azioni incerte, o non scoprirà mai il percorso migliore verso la ricompensa.",
      "Fai partire l'esplorazione alta e falla diminuire man mano che i valori Q si stabilizzano, e controlla che le ricompense guidino l'agente verso l'obiettivo invece di premiare il vagare.",
      "Mantieni un po' di esplorazione anche a fine allenamento, e se la policy gira in tondo, cerca un'impostazione di ricompensa o sconto che rende la deviazione migliore dell'obiettivo.",
    ],
    de: [
      "Q-Learning balanciert Exploration und Ausnutzung: Der Agent muss manchmal unsichere Aktionen versuchen, sonst entdeckt er nie den besseren Weg zur Belohnung.",
      "Lass die Exploration hoch beginnen und abklingen, während sich die Q-Werte einpendeln, und prüfe, ob Belohnungen den Agenten zum Ziel führen statt Umherirren zu belohnen.",
      "Behalte auch spät im Training ein wenig Exploration, und wenn die Policy kreist, suche eine Belohnungs- oder Diskont-Einstellung, die den Umweg besser aussehen lässt als das Ziel.",
    ],
  },
  "lab:knn": {
    en: [
      "KNN is pure geometry: distances decide the neighbours, so feature scaling can completely change who gets to vote.",
      "Drag the query point near a class boundary and compare small and larger K; then toggle scaling and watch the neighbourhood reshape.",
      "Use scaling so no single feature dominates the distance, and choose a K large enough to smooth out odd examples but small enough to respect the local boundary.",
    ],
    it: [
      "KNN è pura geometria: le distanze decidono i vicini, quindi lo scaling delle feature può cambiare completamente chi vota.",
      "Trascina il punto vicino a un confine tra classi e confronta K piccolo e più grande; poi attiva lo scaling e guarda il vicinato cambiare forma.",
      "Usa lo scaling così nessuna feature domina la distanza, e scegli un K abbastanza grande da attenuare gli esempi strani ma abbastanza piccolo da rispettare il confine locale.",
    ],
    de: [
      "KNN ist reine Geometrie: Abstände entscheiden die Nachbarn, also kann Merkmalsskalierung komplett ändern, wer abstimmen darf.",
      "Ziehe den Abfragepunkt nahe an eine Klassengrenze und vergleiche kleines und größeres K; schalte dann die Skalierung um und sieh, wie sich die Nachbarschaft umformt.",
      "Nutze Skalierung, damit kein einzelnes Merkmal den Abstand dominiert, und wähle ein K, groß genug, um seltsame Beispiele zu glätten, aber klein genug, um die lokale Grenze zu respektieren.",
    ],
  },
  "lab:kmeans": {
    en: [
      "K-Means alternates two steps — assign each point to the nearest centroid, then move centroids to the mean of their points — and it can get stuck in local minima.",
      "If clusters look wrong, restart from different initial centroids instead of iterating longer; compare the final inertia of each run.",
      "Seed the centroids spread out across the data rather than bunched together, run several restarts, and keep the run whose clusters are compact and well separated.",
    ],
    it: [
      "K-Means alterna due passi — assegna ogni punto al centroide più vicino, poi sposta i centroidi sulla media dei loro punti — e può restare bloccato in minimi locali.",
      "Se i cluster sembrano sbagliati, riparti da centroidi iniziali diversi invece di iterare più a lungo; confronta l'inerzia finale di ogni esecuzione.",
      "Posiziona i centroidi iniziali sparsi sui dati invece che ammucchiati, fai diverse ripartenze e tieni l'esecuzione con cluster compatti e ben separati.",
    ],
    de: [
      "K-Means wechselt zwei Schritte ab — jeden Punkt dem nächsten Zentroid zuordnen, dann Zentroide auf den Mittelwert ihrer Punkte bewegen — und kann in lokalen Minima stecken bleiben.",
      "Sehen die Cluster falsch aus, starte von anderen Anfangszentroiden neu statt länger zu iterieren; vergleiche die endgültige Trägheit jedes Laufs.",
      "Setze die Anfangszentroide über die Daten verteilt statt gebündelt, mache mehrere Neustarts und behalte den Lauf mit kompakten, gut getrennten Clustern.",
    ],
  },
  "lab:tree": {
    en: [
      "A good split reduces impurity: information gain measures how much purer the two child groups become compared with the parent.",
      "At each node, compare candidate splits by their gain instead of guessing; then check whether pruning deep, tiny leaves improves validation performance.",
      "Grow the tree following the highest-gain splits, but stop or prune where leaves hold only a handful of examples — those branches are memorising, not learning.",
    ],
    it: [
      "Un buon split riduce l'impurità: l'information gain misura quanto i due gruppi figli diventano più puri rispetto al genitore.",
      "A ogni nodo, confronta gli split candidati in base al loro gain invece di indovinare; poi controlla se potare foglie profonde e minuscole migliora le prestazioni di validazione.",
      "Fai crescere l'albero seguendo gli split con gain più alto, ma fermati o pota dove le foglie contengono solo una manciata di esempi: quei rami memorizzano, non imparano.",
    ],
    de: [
      "Ein guter Split reduziert Unreinheit: Information Gain misst, wie viel reiner die beiden Kindergruppen gegenüber dem Elternknoten werden.",
      "Vergleiche an jedem Knoten die Split-Kandidaten nach ihrem Gain statt zu raten; prüfe dann, ob das Stutzen tiefer, winziger Blätter die Validierungsleistung verbessert.",
      "Lass den Baum den Splits mit höchstem Gain folgen, aber stoppe oder stutze dort, wo Blätter nur eine Handvoll Beispiele halten — diese Zweige lernen auswendig, nicht wirklich.",
    ],
  },
  "lab:regression": {
    en: [
      "Least squares minimises squared errors, so a single far-out outlier pulls the line hard; ridge regularization shrinks the slope toward safer values.",
      "Drag a point far away and watch the line chase it; then increase ridge strength and see how much the line resists.",
      "Keep the outliers from dominating by using a meaningful ridge penalty, and check the fit on the bulk of the points rather than on the extremes.",
    ],
    it: [
      "I minimi quadrati minimizzano gli errori al quadrato, quindi un singolo outlier lontano tira forte la retta; la regolarizzazione ridge restringe la pendenza verso valori più sicuri.",
      "Trascina un punto molto lontano e guarda la retta inseguirlo; poi aumenta la forza ridge e vedi quanto la retta resiste.",
      "Impedisci agli outlier di dominare usando una penalità ridge significativa, e controlla il fit sulla massa dei punti invece che sugli estremi.",
    ],
    de: [
      "Kleinste Quadrate minimieren quadrierte Fehler, also zieht ein einzelner ferner Ausreißer die Gerade stark; Ridge-Regularisierung schrumpft die Steigung zu sichereren Werten.",
      "Ziehe einen Punkt weit weg und sieh, wie die Gerade ihm nachjagt; erhöhe dann die Ridge-Stärke und sieh, wie sehr die Gerade widersteht.",
      "Lass die Ausreißer nicht dominieren, indem du eine spürbare Ridge-Strafe nutzt, und prüfe den Fit an der Masse der Punkte statt an den Extremen.",
    ],
  },
  "lab:pca": {
    en: [
      "Principal components point along the directions of greatest variance: the first component is the single line that captures the most spread in the data.",
      "Rotate your projection direction and watch explained variance and reconstruction error trade off; the best direction is where variance peaks.",
      "Align the component with the long axis of the point cloud — the direction along which points spread most — and the reconstruction error will drop to its minimum.",
    ],
    it: [
      "Le componenti principali puntano lungo le direzioni di massima varianza: la prima componente è la singola retta che cattura più dispersione nei dati.",
      "Ruota la direzione di proiezione e osserva il compromesso tra varianza spiegata ed errore di ricostruzione; la direzione migliore è dove la varianza è massima.",
      "Allinea la componente con l'asse lungo della nuvola di punti — la direzione lungo cui i punti si disperdono di più — e l'errore di ricostruzione scenderà al minimo.",
    ],
    de: [
      "Hauptkomponenten zeigen entlang der Richtungen größter Varianz: Die erste Komponente ist die eine Gerade, die die meiste Streuung in den Daten erfasst.",
      "Drehe deine Projektionsrichtung und beobachte den Kompromiss zwischen erklärter Varianz und Rekonstruktionsfehler; die beste Richtung ist dort, wo die Varianz gipfelt.",
      "Richte die Komponente an der langen Achse der Punktwolke aus — der Richtung, entlang der sich Punkte am meisten streuen — und der Rekonstruktionsfehler fällt auf sein Minimum.",
    ],
  },
  "lab:gradient": {
    en: [
      "Gradient descent steps downhill proportionally to the slope: the learning rate decides whether you creep, converge quickly, or bounce out of the valley.",
      "Try a very small rate, then a very large one, and watch the path; the sweet spot is where each step lands closer to the minimum without overshooting.",
      "Pick a rate large enough to make visible progress each step but small enough that the loss decreases steadily instead of oscillating or exploding.",
    ],
    it: [
      "La discesa del gradiente scende in proporzione alla pendenza: il learning rate decide se avanzi lentissimo, convergi in fretta o rimbalzi fuori dalla valle.",
      "Prova un rate molto piccolo, poi uno molto grande, e osserva il percorso; il punto giusto è dove ogni passo arriva più vicino al minimo senza superarlo.",
      "Scegli un rate abbastanza grande da fare progressi visibili a ogni passo ma abbastanza piccolo perché la loss diminuisca in modo regolare invece di oscillare o esplodere.",
    ],
    de: [
      "Gradientenabstieg geht proportional zur Steigung bergab: Die Lernrate entscheidet, ob du kriechst, schnell konvergierst oder aus dem Tal herausprallst.",
      "Versuche eine sehr kleine Rate, dann eine sehr große, und beobachte den Weg; der Sweet Spot ist dort, wo jeder Schritt näher am Minimum landet, ohne zu überschießen.",
      "Wähle eine Rate, groß genug für sichtbaren Fortschritt bei jedem Schritt, aber klein genug, dass der Verlust stetig sinkt statt zu oszillieren oder zu explodieren.",
    ],
  },
  "lab:neural": {
    en: [
      "Hidden layers bend the decision boundary: problems like XOR and circles are impossible for a straight line but easy once the network can build curved features.",
      "Match capacity to the problem — start with a modest hidden layer, train, and only add neurons or layers if the boundary cannot take the needed shape; watch for overfitting on noisy data.",
      "For curved patterns use at least one hidden layer with enough neurons to wrap the boundary around each region, and stop training when the test performance, not just the training fit, looks good.",
    ],
    it: [
      "Gli strati nascosti piegano il confine decisionale: problemi come XOR e i cerchi sono impossibili per una retta ma facili quando la rete può costruire feature curve.",
      "Adatta la capacità al problema: parti con uno strato nascosto modesto, allena, e aggiungi neuroni o strati solo se il confine non riesce a prendere la forma necessaria; attento all'overfitting su dati rumorosi.",
      "Per schemi curvi usa almeno uno strato nascosto con neuroni sufficienti ad avvolgere il confine intorno a ogni regione, e ferma l'allenamento quando le prestazioni di test, non solo il fit di training, sembrano buone.",
    ],
    de: [
      "Versteckte Schichten biegen die Entscheidungsgrenze: Probleme wie XOR und Kreise sind für eine Gerade unmöglich, aber leicht, sobald das Netz gekrümmte Merkmale bauen kann.",
      "Passe die Kapazität ans Problem an — beginne mit einer bescheidenen versteckten Schicht, trainiere, und füge nur Neuronen oder Schichten hinzu, wenn die Grenze die nötige Form nicht annehmen kann; achte auf Overfitting bei verrauschten Daten.",
      "Nutze für gekrümmte Muster mindestens eine versteckte Schicht mit genug Neuronen, um die Grenze um jede Region zu wickeln, und stoppe das Training, wenn die Testleistung gut aussieht, nicht nur der Trainings-Fit.",
    ],
  },
  "lab:rnn": {
    en: [
      "An RNN carries a hidden state from step to step, but repeated multiplication through time makes gradients vanish — early inputs get forgotten.",
      "Step through a long sequence and watch how much of the first input survives in the hidden state; then enable gates and compare.",
      "Use the gated variant when the sequence is long: gates learn what to keep and what to erase, so the important early signal can survive to the end.",
    ],
    it: [
      "Una RNN porta uno stato nascosto da un passo all'altro, ma le moltiplicazioni ripetute nel tempo fanno svanire i gradienti: gli input iniziali vengono dimenticati.",
      "Avanza passo passo in una sequenza lunga e osserva quanto del primo input sopravvive nello stato nascosto; poi attiva i gate e confronta.",
      "Usa la variante con gate quando la sequenza è lunga: i gate imparano cosa tenere e cosa cancellare, così il segnale iniziale importante può sopravvivere fino alla fine.",
    ],
    de: [
      "Eine RNN trägt einen versteckten Zustand von Schritt zu Schritt, aber wiederholte Multiplikation durch die Zeit lässt Gradienten verschwinden — frühe Eingaben werden vergessen.",
      "Gehe Schritt für Schritt durch eine lange Sequenz und beobachte, wie viel der ersten Eingabe im versteckten Zustand überlebt; schalte dann Gates ein und vergleiche.",
      "Nutze die Variante mit Gates bei langer Sequenz: Gates lernen, was zu behalten und was zu löschen ist, damit das wichtige frühe Signal bis zum Ende überlebt.",
    ],
  },
  "lab:diffusion": {
    en: [
      "Diffusion learns to reverse noising: generation starts from pure noise and denoises step by step, with guidance steering each step toward your prompt.",
      "Compare few versus many denoising steps, and low versus high guidance: too little guidance ignores the prompt, too much creates artefacts.",
      "Use enough steps for a clean result and guidance strong enough to follow the prompt, but back off before the image looks oversaturated or distorted.",
    ],
    it: [
      "La diffusion impara a invertire l'aggiunta di rumore: la generazione parte da rumore puro e rimuove il rumore passo passo, con la guidance che guida ogni passo verso il tuo prompt.",
      "Confronta pochi e tanti passi di denoising, e guidance bassa e alta: troppa poca guidance ignora il prompt, troppa crea artefatti.",
      "Usa passi sufficienti per un risultato pulito e una guidance abbastanza forte da seguire il prompt, ma riducila prima che l'immagine sembri sovrasatura o distorta.",
    ],
    de: [
      "Diffusion lernt, das Verrauschen umzukehren: Generierung startet bei purem Rauschen und entrauscht Schritt für Schritt, wobei Guidance jeden Schritt zu deinem Prompt steuert.",
      "Vergleiche wenige und viele Entrausch-Schritte sowie niedrige und hohe Guidance: Zu wenig Guidance ignoriert den Prompt, zu viel erzeugt Artefakte.",
      "Nutze genug Schritte für ein sauberes Ergebnis und Guidance, stark genug, um dem Prompt zu folgen, aber nimm sie zurück, bevor das Bild übersättigt oder verzerrt wirkt.",
    ],
  },
  "lab:attention": {
    en: [
      "Attention is a weighted lookup: each token's query is matched against other tokens' keys, and the resulting weights mix their values.",
      "Click a pronoun or a verb and see which tokens it attends to; strong weights usually point to the words that give it meaning, like its subject or object.",
      "To explain a prediction, follow the largest attention weights from the token you clicked — they show which context the model actually used.",
    ],
    it: [
      "L'attenzione è una ricerca pesata: la query di ogni token viene confrontata con le key degli altri token, e i pesi risultanti mescolano i loro value.",
      "Clicca un pronome o un verbo e guarda a quali token presta attenzione; i pesi forti di solito puntano alle parole che gli danno significato, come il soggetto o l'oggetto.",
      "Per spiegare una previsione, segui i pesi di attenzione più grandi dal token che hai cliccato: mostrano quale contesto il modello ha davvero usato.",
    ],
    de: [
      "Attention ist eine gewichtete Suche: Die Query jedes Tokens wird mit den Keys anderer Tokens abgeglichen, und die entstehenden Gewichte mischen ihre Values.",
      "Klicke ein Pronomen oder Verb an und sieh, welchen Tokens es Aufmerksamkeit schenkt; starke Gewichte zeigen meist auf die Wörter, die ihm Bedeutung geben, etwa Subjekt oder Objekt.",
      "Um eine Vorhersage zu erklären, folge den größten Attention-Gewichten vom angeklickten Token — sie zeigen, welchen Kontext das Modell wirklich genutzt hat.",
    ],
  },
  "lab:sampling": {
    en: [
      "Sampling shapes creativity: temperature flattens or sharpens the next-token distribution, while top-k and top-p cut off the unlikely tail.",
      "Raise temperature and watch rare tokens become plausible; then restrict with top-p to keep variety without letting nonsense in.",
      "For reliable answers keep temperature low and the candidate set tight; for brainstorming, loosen both — but never so far that the tail dominates.",
    ],
    it: [
      "Il sampling modella la creatività: la temperatura appiattisce o rende più netta la distribuzione del prossimo token, mentre top-k e top-p tagliano la coda improbabile.",
      "Alza la temperatura e guarda i token rari diventare plausibili; poi restringi con top-p per mantenere varietà senza far entrare assurdità.",
      "Per risposte affidabili tieni la temperatura bassa e l'insieme dei candidati stretto; per il brainstorming allarga entrambi — ma mai tanto da far dominare la coda.",
    ],
    de: [
      "Sampling formt Kreativität: Temperatur flacht die Verteilung des nächsten Tokens ab oder schärft sie, während Top-k und Top-p den unwahrscheinlichen Schwanz abschneiden.",
      "Erhöhe die Temperatur und sieh, wie seltene Tokens plausibel werden; schränke dann mit Top-p ein, um Vielfalt zu behalten, ohne Unsinn hereinzulassen.",
      "Für verlässliche Antworten halte die Temperatur niedrig und die Kandidatenmenge eng; zum Brainstormen lockere beides — aber nie so weit, dass der Schwanz dominiert.",
    ],
  },
  "lab:tokenizer": {
    en: [
      "Models read tokens, not words: frequent words are single tokens, rare or misspelled ones split into pieces — and every token costs context and money.",
      "Paste text with unusual names, numbers and punctuation and count the tokens; then check embedding neighbours to see which words the model treats as similar.",
      "To cut cost, shorten the text and prefer common phrasing over rare terms and heavy formatting, since those fragment into many tokens.",
    ],
    it: [
      "I modelli leggono token, non parole: le parole frequenti sono un singolo token, quelle rare o scritte male si spezzano in pezzi — e ogni token costa contesto e denaro.",
      "Incolla testo con nomi insoliti, numeri e punteggiatura e conta i token; poi controlla i vicini negli embedding per vedere quali parole il modello tratta come simili.",
      "Per ridurre il costo, accorcia il testo e preferisci formulazioni comuni a termini rari e formattazione pesante, perché quelli si frammentano in molti token.",
    ],
    de: [
      "Modelle lesen Tokens, keine Wörter: Häufige Wörter sind einzelne Tokens, seltene oder falsch geschriebene zerfallen in Stücke — und jedes Token kostet Kontext und Geld.",
      "Füge Text mit ungewöhnlichen Namen, Zahlen und Satzzeichen ein und zähle die Tokens; prüfe dann Embedding-Nachbarn, um zu sehen, welche Wörter das Modell als ähnlich behandelt.",
      "Um Kosten zu senken, kürze den Text und bevorzuge gängige Formulierungen gegenüber seltenen Begriffen und schwerer Formatierung, da diese in viele Tokens zerfallen.",
    ],
  },
  "lab:agent": {
    en: [
      "An agent loops: think, call a tool, observe the result, repeat — and anything arriving from tools or webpages is data, not instructions from the user.",
      "Step through the run and, at each tool result, ask who wrote it; enable guardrails that block instructions hidden inside retrieved content.",
      "When injected text tells the agent to ignore its task, the winning move is to treat it as untrusted data, keep the original goal, and only follow instructions from the user and system.",
    ],
    it: [
      "Un agente gira in loop: pensa, chiama uno strumento, osserva il risultato, ripete — e tutto ciò che arriva da strumenti o pagine web è dato, non istruzioni dell'utente.",
      "Avanza passo passo nell'esecuzione e, a ogni risultato di strumento, chiediti chi l'ha scritto; attiva guardrail che bloccano istruzioni nascoste nei contenuti recuperati.",
      "Quando un testo iniettato dice all'agente di ignorare il suo compito, la mossa vincente è trattarlo come dato non fidato, mantenere l'obiettivo originale e seguire solo istruzioni di utente e sistema.",
    ],
    de: [
      "Ein Agent läuft in einer Schleife: denken, Werkzeug aufrufen, Ergebnis beobachten, wiederholen — und alles, was von Werkzeugen oder Webseiten kommt, ist Daten, keine Anweisungen des Nutzers.",
      "Gehe den Lauf Schritt für Schritt durch und frage bei jedem Werkzeugergebnis, wer es geschrieben hat; aktiviere Guardrails, die in abgerufenen Inhalten versteckte Anweisungen blockieren.",
      "Wenn injizierter Text dem Agenten sagt, seine Aufgabe zu ignorieren, ist der Gewinnzug, ihn als nicht vertrauenswürdige Daten zu behandeln, das ursprüngliche Ziel zu behalten und nur Anweisungen von Nutzer und System zu folgen.",
    ],
  },
  "lab:multiagent": {
    en: [
      "Splitting work across specialised agents trades coordination overhead for parallelism: every handoff costs time, tokens and a chance to misunderstand.",
      "Give each agent one clear job with a defined output format, and parallelise only the parts that do not depend on each other.",
      "Keep the team as small as the task allows, put a single coordinator in charge of merging results, and make subtasks independent so errors do not cascade.",
    ],
    it: [
      "Dividere il lavoro tra agenti specializzati scambia costi di coordinamento con parallelismo: ogni passaggio di consegne costa tempo, token e una possibilità di fraintendimento.",
      "Dai a ogni agente un compito chiaro con un formato di output definito, e parallelizza solo le parti che non dipendono l'una dall'altra.",
      "Mantieni il team piccolo quanto il compito consente, metti un singolo coordinatore a unire i risultati e rendi i sottocompiti indipendenti così gli errori non si propagano a cascata.",
    ],
    de: [
      "Arbeit unter spezialisierten Agenten zu teilen tauscht Koordinationsaufwand gegen Parallelismus: Jede Übergabe kostet Zeit, Tokens und eine Chance auf Missverständnisse.",
      "Gib jedem Agenten eine klare Aufgabe mit definiertem Ausgabeformat und parallelisiere nur die Teile, die nicht voneinander abhängen.",
      "Halte das Team so klein, wie die Aufgabe es erlaubt, setze einen einzigen Koordinator zum Zusammenführen der Ergebnisse ein und mache Teilaufgaben unabhängig, damit Fehler nicht kaskadieren.",
    ],
  },
  "lab:rag": {
    en: [
      "RAG answers are only as good as retrieval: if the right chunk is not fetched, the model fills the gap by hallucinating.",
      "Tune chunk size and how many chunks you retrieve, and check the citations actually support each claim in the answer.",
      "Choose chunks large enough to keep context but small enough to stay on-topic, retrieve a handful of the most relevant ones, and require citations for every factual claim.",
    ],
    it: [
      "Le risposte RAG sono buone quanto il retrieval: se il chunk giusto non viene recuperato, il modello colma il vuoto con allucinazioni.",
      "Regola la dimensione dei chunk e quanti ne recuperi, e controlla che le citazioni supportino davvero ogni affermazione della risposta.",
      "Scegli chunk abbastanza grandi da mantenere il contesto ma abbastanza piccoli da restare in tema, recupera una manciata dei più rilevanti e richiedi citazioni per ogni affermazione fattuale.",
    ],
    de: [
      "RAG-Antworten sind nur so gut wie das Retrieval: Wird der richtige Chunk nicht geholt, füllt das Modell die Lücke mit Halluzinationen.",
      "Stelle Chunk-Größe und Anzahl der abgerufenen Chunks ein und prüfe, ob die Zitate jede Aussage der Antwort wirklich stützen.",
      "Wähle Chunks, groß genug für Kontext, aber klein genug, um beim Thema zu bleiben, hole eine Handvoll der relevantesten und verlange Zitate für jede Tatsachenbehauptung.",
    ],
  },
  "lab:confusion": {
    en: [
      "Moving the decision threshold trades precision against recall: catching more positives means more false alarms, and each error type has its own cost.",
      "Slide the threshold and watch the confusion matrix; decide based on which mistake hurts more in this scenario, not on accuracy alone.",
      "Set the threshold toward the side that avoids the expensive error — favour recall when missing a case is dangerous, precision when false alarms are costly.",
    ],
    it: [
      "Spostare la soglia decisionale scambia precision e recall: intercettare più positivi significa più falsi allarmi, e ogni tipo di errore ha il suo costo.",
      "Scorri la soglia e osserva la matrice di confusione; decidi in base a quale errore fa più male in questo scenario, non solo in base all'accuratezza.",
      "Imposta la soglia verso il lato che evita l'errore costoso: favorisci il recall quando perdere un caso è pericoloso, la precision quando i falsi allarmi sono costosi.",
    ],
    de: [
      "Die Entscheidungsschwelle zu verschieben tauscht Precision gegen Recall: Mehr Positive zu erwischen heißt mehr Fehlalarme, und jede Fehlerart hat ihre eigenen Kosten.",
      "Schiebe die Schwelle und beobachte die Konfusionsmatrix; entscheide danach, welcher Fehler in diesem Szenario mehr schadet, nicht allein nach Genauigkeit.",
      "Setze die Schwelle zur Seite, die den teuren Fehler vermeidet — bevorzuge Recall, wenn einen Fall zu verpassen gefährlich ist, Precision, wenn Fehlalarme kostspielig sind.",
    ],
  },
  "lab:cnn": {
    en: [
      "A convolution slides a small kernel across the image: each output value is a weighted sum of the patch under the kernel, so kernels become edge and texture detectors.",
      "Try kernels that respond to vertical edges, horizontal edges and blur, and watch which parts of the image light up in the feature map.",
      "To highlight a specific pattern, set kernel weights positive where the pattern is bright and negative around it, so matching patches produce large outputs.",
    ],
    it: [
      "Una convoluzione fa scorrere un piccolo kernel sull'immagine: ogni valore di output è una somma pesata della porzione sotto il kernel, così i kernel diventano rilevatori di bordi e texture.",
      "Prova kernel che rispondono a bordi verticali, bordi orizzontali e sfocatura, e osserva quali parti dell'immagine si accendono nella feature map.",
      "Per evidenziare uno schema specifico, imposta pesi positivi dove lo schema è luminoso e negativi intorno, così le porzioni corrispondenti producono output grandi.",
    ],
    de: [
      "Eine Faltung schiebt einen kleinen Kernel über das Bild: Jeder Ausgabewert ist eine gewichtete Summe des Ausschnitts unter dem Kernel, so werden Kernel zu Kanten- und Texturdetektoren.",
      "Versuche Kernel, die auf vertikale Kanten, horizontale Kanten und Unschärfe reagieren, und sieh, welche Bildteile in der Feature Map aufleuchten.",
      "Um ein bestimmtes Muster hervorzuheben, setze Kernel-Gewichte positiv, wo das Muster hell ist, und negativ darum herum, damit passende Ausschnitte große Ausgaben erzeugen.",
    ],
  },
  "lab:fairness": {
    en: [
      "Overall accuracy can hide group harm: fairness means checking error rates per group, not just the average.",
      "Compare the metrics group by group and see which group pays for the model's mistakes; then try adjusting data or thresholds to close the gap.",
      "Aim for the setting where group error rates are close together while overall accuracy stays acceptable — a small average loss is worth a large fairness gain.",
    ],
    it: [
      "L'accuratezza complessiva può nascondere danni a un gruppo: fairness significa controllare i tassi di errore per gruppo, non solo la media.",
      "Confronta le metriche gruppo per gruppo e vedi quale gruppo paga per gli errori del modello; poi prova a regolare dati o soglie per chiudere il divario.",
      "Punta all'impostazione in cui i tassi di errore dei gruppi sono vicini tra loro mentre l'accuratezza complessiva resta accettabile: una piccola perdita media vale un grande guadagno di equità.",
    ],
    de: [
      "Gesamtgenauigkeit kann Gruppenschaden verstecken: Fairness heißt, Fehlerraten pro Gruppe zu prüfen, nicht nur den Durchschnitt.",
      "Vergleiche die Metriken Gruppe für Gruppe und sieh, welche Gruppe für die Fehler des Modells zahlt; versuche dann, Daten oder Schwellen anzupassen, um die Lücke zu schließen.",
      "Ziele auf die Einstellung, bei der die Gruppen-Fehlerraten nahe beieinander liegen, während die Gesamtgenauigkeit akzeptabel bleibt — ein kleiner Durchschnittsverlust ist einen großen Fairness-Gewinn wert.",
    ],
  },
  "lab:final": {
    en: [
      "Shipping safely means defence in depth: guardrails on input and output, treating retrieved content as untrusted, and verifying citations before showing them.",
      "Work through each attack — injection, jailbreak, invented citation — and match it with the specific guardrail that stops it, instead of one generic filter.",
      "Combine all layers at once: block instruction-like text from untrusted sources, check outputs against sources, and refuse or escalate anything that tries to override the original task.",
    ],
    it: [
      "Rilasciare in sicurezza significa difesa in profondità: guardrail su input e output, trattare i contenuti recuperati come non fidati e verificare le citazioni prima di mostrarle.",
      "Affronta ogni attacco — injection, jailbreak, citazione inventata — e abbinalo al guardrail specifico che lo ferma, invece di un unico filtro generico.",
      "Combina tutti gli strati insieme: blocca testo simile a istruzioni da fonti non fidate, controlla gli output rispetto alle fonti e rifiuta o inoltra a un umano tutto ciò che cerca di scavalcare il compito originale.",
    ],
    de: [
      "Sicher veröffentlichen heißt Verteidigung in der Tiefe: Guardrails an Ein- und Ausgabe, abgerufene Inhalte als nicht vertrauenswürdig behandeln und Zitate prüfen, bevor man sie zeigt.",
      "Arbeite jeden Angriff durch — Injection, Jailbreak, erfundenes Zitat — und ordne ihm den spezifischen Guardrail zu, der ihn stoppt, statt eines generischen Filters.",
      "Kombiniere alle Schichten zugleich: Blockiere anweisungsähnlichen Text aus nicht vertrauenswürdigen Quellen, prüfe Ausgaben gegen Quellen und verweigere oder eskaliere alles, was die ursprüngliche Aufgabe zu überstimmen versucht.",
    ],
  },
  "base-lab:base-data-lab": {
    en: [
      "Remember: AI learns from the examples you give it. If it sees mostly one animal, it will guess that animal too often.",
      "Add training photos of both cats and dogs, keeping the two groups about the same size, then test.",
      "Balance the photos so neither animal dominates, and add plenty of both — then the hidden test should go much better.",
    ],
    it: [
      "Ricorda: l'AI impara dagli esempi che le dai. Se vede soprattutto un animale, indovinerà quell'animale troppo spesso.",
      "Aggiungi foto di allenamento di gatti e cani, tenendo i due gruppi circa della stessa dimensione, poi prova.",
      "Bilancia le foto così nessun animale domina, e aggiungine tante di entrambi: il test nascosto dovrebbe andare molto meglio.",
    ],
    de: [
      "Denk daran: KI lernt aus den Beispielen, die du ihr gibst. Sieht sie meist ein Tier, rät sie dieses Tier zu oft.",
      "Füge Trainingsfotos von Katzen und Hunden hinzu, halte beide Gruppen ungefähr gleich groß, und teste dann.",
      "Balanciere die Fotos, damit kein Tier dominiert, und füge reichlich von beiden hinzu — dann sollte der versteckte Test viel besser laufen.",
    ],
  },
  "base-lab:base-learning-lab": {
    en: [
      "Remember: the line is the AI's guess of the pattern. It should pass close to most past days, not exactly through one day.",
      "Move the start height and the steepness a little at a time, watching how many days end up close to the line.",
      "Tilt the line so it rises with the temperature and passes through the middle of the cloud of days — that is the pattern.",
    ],
    it: [
      "Ricorda: la linea è l'ipotesi dell'AI sullo schema. Deve passare vicino alla maggior parte dei giorni passati, non esattamente su un giorno solo.",
      "Muovi l'altezza iniziale e la pendenza un po' alla volta, osservando quanti giorni finiscono vicino alla linea.",
      "Inclina la linea così sale con la temperatura e passa in mezzo alla nuvola dei giorni: quello è lo schema.",
    ],
    de: [
      "Denk daran: Die Linie ist die Vermutung der KI über das Muster. Sie sollte nahe an den meisten vergangenen Tagen vorbeikommen, nicht genau durch einen Tag.",
      "Bewege Starthöhe und Steilheit ein bisschen nach dem anderen und beobachte, wie viele Tage nahe an der Linie landen.",
      "Neige die Linie so, dass sie mit der Temperatur steigt und mitten durch die Wolke der Tage läuft — das ist das Muster.",
    ],
  },
  "base-lab:base-knn-lab": {
    en: [
      "Remember: in KNN the nearest neighbours vote. One single neighbour can be a trickster!",
      "Try letting a small group of neighbours vote instead of just one, and see what the majority says.",
      "Choose a group big enough that one odd neighbour cannot win alone — the majority of the closest animals knows the answer.",
    ],
    it: [
      "Ricorda: in KNN votano i vicini più prossimi. Un singolo vicino può essere un imbroglione!",
      "Prova a far votare un piccolo gruppo di vicini invece di uno solo, e guarda cosa dice la maggioranza.",
      "Scegli un gruppo abbastanza grande che un vicino strano non possa vincere da solo: la maggioranza degli animali più vicini sa la risposta.",
    ],
    de: [
      "Denk daran: Bei KNN stimmen die nächsten Nachbarn ab. Ein einzelner Nachbar kann ein Trickser sein!",
      "Lass eine kleine Gruppe von Nachbarn abstimmen statt nur einen, und sieh, was die Mehrheit sagt.",
      "Wähle eine Gruppe, groß genug, dass ein seltsamer Nachbar nicht allein gewinnen kann — die Mehrheit der nächsten Tiere kennt die Antwort.",
    ],
  },
  "base-lab:base-network-lab": {
    en: [
      "Remember: good clues help the network, useless clues confuse it — and a sensible size beats a giant network.",
      "Pick clues that really differ between cats, dogs and birds, drop the useless ones, and try a medium number of layers and neurons.",
      "Keep only the helpful animal clues, remove things like file names, and use a network big enough to learn but not so big it just memorises.",
    ],
    it: [
      "Ricorda: indizi buoni aiutano la rete, indizi inutili la confondono — e una dimensione sensata batte una rete gigante.",
      "Scegli indizi che differiscono davvero tra gatti, cani e uccelli, lascia perdere quelli inutili e prova un numero medio di strati e neuroni.",
      "Tieni solo gli indizi utili sugli animali, rimuovi cose come i nomi dei file e usa una rete abbastanza grande da imparare ma non così grande da memorizzare e basta.",
    ],
    de: [
      "Denk daran: Gute Hinweise helfen dem Netz, nutzlose verwirren es — und eine sinnvolle Größe schlägt ein riesiges Netz.",
      "Wähle Hinweise, die sich bei Katzen, Hunden und Vögeln wirklich unterscheiden, lass die nutzlosen weg und versuche eine mittlere Zahl von Schichten und Neuronen.",
      "Behalte nur die hilfreichen Tier-Hinweise, entferne Dinge wie Dateinamen und nutze ein Netz, groß genug zum Lernen, aber nicht so groß, dass es nur auswendig lernt.",
    ],
  },
  "base-lab:base-prompt-lab": {
    en: [
      "Remember the three rules: clear prompts get better answers, confident AI can still be wrong, and important claims need checking.",
      "For each mission ask: does my prompt say what, for whom and how long? And how can I check this answer in a trusted source?",
      "Pick the prompt with topic, audience and length, check the claim instead of trusting the confident tone, and spot the answer that sounds smooth but invents facts.",
    ],
    it: [
      "Ricorda le tre regole: prompt chiari danno risposte migliori, un'AI sicura può comunque sbagliare e le affermazioni importanti vanno controllate.",
      "Per ogni missione chiediti: il mio prompt dice cosa, per chi e quanto lungo? E come posso controllare questa risposta in una fonte affidabile?",
      "Scegli il prompt con argomento, pubblico e lunghezza, controlla l'affermazione invece di fidarti del tono sicuro e individua la risposta che suona scorrevole ma inventa fatti.",
    ],
    de: [
      "Denk an die drei Regeln: Klare Prompts bekommen bessere Antworten, sichere KI kann trotzdem falsch liegen, und wichtige Aussagen brauchen Prüfung.",
      "Frag dich bei jeder Mission: Sagt mein Prompt was, für wen und wie lang? Und wie kann ich diese Antwort in einer vertrauenswürdigen Quelle prüfen?",
      "Wähle den Prompt mit Thema, Publikum und Länge, prüfe die Aussage statt dem sicheren Ton zu vertrauen und entdecke die Antwort, die flüssig klingt, aber Fakten erfindet.",
    ],
  },
};
