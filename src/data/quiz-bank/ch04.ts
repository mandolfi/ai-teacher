import type { Lang, Quiz } from "../types";

const q = (question: string, options: [string, string, string], correct: number, explain: string): Quiz => ({ q: question, options, correct, explain });

export const QUIZ_CH04: Record<string, Record<Lang, Quiz[]>> = {
  "perceptrons-neurons": {
    en: [
      q("You stack ten layers of neurons but remove every activation function. What have you built?", ["Effectively a single linear model, since linear layers collapse into one", "A network that can now learn XOR", "A network whose weights no longer need training"], 0, "Without nonlinear activations, any stack of layers collapses into a single linear model."),
      q("Which statement about artificial neurons is correct?", ["They simulate the spiking and chemistry of biological neurons", "They are a loose mathematical abstraction: a weighted sum plus bias through an activation", "Each one corresponds to exactly one biological neuron in the brain"], 1, "Real neurons spike in time and use complex chemistry that standard networks ignore entirely."),
    ],
    it: [
      q("Impili dieci strati di neuroni ma rimuovi ogni funzione di attivazione. Che cosa hai costruito?", ["Di fatto un singolo modello lineare, perché gli strati lineari collassano in uno solo", "Una rete che ora può imparare lo XOR", "Una rete i cui pesi non hanno più bisogno di addestramento"], 0, "Senza attivazioni non lineari, qualsiasi pila di strati collassa in un unico modello lineare."),
      q("Quale affermazione sui neuroni artificiali è corretta?", ["Simulano gli spike e la chimica dei neuroni biologici", "Sono un'astrazione matematica approssimativa: una somma pesata più bias attraverso un'attivazione", "Ognuno corrisponde esattamente a un neurone biologico nel cervello"], 1, "I neuroni reali emettono spike nel tempo e usano una chimica complessa che le reti standard ignorano del tutto."),
    ],
    de: [
      q("Du stapelst zehn Neuronenschichten, entfernst aber jede Aktivierungsfunktion. Was hast du gebaut?", ["Effektiv ein einziges lineares Modell, weil lineare Schichten zu einer kollabieren", "Ein Netz, das nun XOR lernen kann", "Ein Netz, dessen Gewichte kein Training mehr brauchen"], 0, "Ohne nichtlineare Aktivierungen kollabiert jeder Schichtenstapel zu einem einzigen linearen Modell."),
      q("Welche Aussage über künstliche Neuronen stimmt?", ["Sie simulieren Feuern und Chemie biologischer Neuronen", "Sie sind eine grobe mathematische Abstraktion: gewichtete Summe plus Bias durch eine Aktivierung", "Jedes entspricht genau einem biologischen Neuron im Gehirn"], 1, "Echte Neuronen feuern zeitlich und nutzen komplexe Chemie, die Standardnetze vollständig ignorieren."),
    ],
  },
  "weights-biases": {
    en: [
      q("A layer takes 10 inputs and has 5 neurons. How many learnable parameters does it have?", ["15", "50", "55"], 2, "n inputs and m neurons give n·m weights plus m biases: 10·5 + 5 = 55."),
      q("All weights in a hidden layer are initialised to exactly zero. Why will its neurons never differentiate during training?", ["Identical neurons receive identical gradients and remain clones; symmetry must be broken by random initialisation", "Zero weights make the loss exactly zero, so training stops", "The biases absorb all gradients and freeze the weights"], 0, "Symmetry is fatal: identical neurons get identical updates forever unless random initialisation breaks it."),
    ],
    it: [
      q("Uno strato riceve 10 input e ha 5 neuroni. Quanti parametri apprendibili ha?", ["15", "50", "55"], 2, "n input e m neuroni danno n·m pesi più m bias: 10·5 + 5 = 55."),
      q("Tutti i pesi di uno strato nascosto sono inizializzati esattamente a zero. Perché i suoi neuroni non si differenzieranno mai durante l'addestramento?", ["Neuroni identici ricevono gradienti identici e restano cloni; la simmetria va rotta con un'inizializzazione casuale", "Pesi zero rendono la loss esattamente zero, quindi l'addestramento si ferma", "I bias assorbono tutti i gradienti e congelano i pesi"], 0, "La simmetria è fatale: neuroni identici ricevono aggiornamenti identici per sempre, a meno che l'inizializzazione casuale la rompa."),
    ],
    de: [
      q("Eine Schicht nimmt 10 Eingaben und hat 5 Neuronen. Wie viele lernbare Parameter hat sie?", ["15", "50", "55"], 2, "n Eingaben und m Neuronen ergeben n·m Gewichte plus m Biases: 10·5 + 5 = 55."),
      q("Alle Gewichte einer versteckten Schicht werden exakt mit null initialisiert. Warum werden sich ihre Neuronen beim Training nie differenzieren?", ["Identische Neuronen erhalten identische Gradienten und bleiben Klone; die Symmetrie muss durch Zufallsinitialisierung gebrochen werden", "Null-Gewichte machen die Loss exakt null, also stoppt das Training", "Die Biases absorbieren alle Gradienten und frieren die Gewichte ein"], 0, "Symmetrie ist fatal: Identische Neuronen erhalten für immer identische Updates, außer Zufallsinitialisierung bricht sie."),
    ],
  },
  "activation-functions": {
    en: [
      q("A ReLU neuron's input is negative for every training example. What happens to it?", ["It slowly recovers because its gradient is small but nonzero", "It is dead: its gradient is always 0, so its weights never update", "It turns into a sigmoid neuron"], 1, "Dead ReLU neurons never recover; Leaky ReLU and careful initialisation mitigate this."),
      q("A classifier must output probabilities over 10 classes that sum to 1. Which output activation fits?", ["ReLU, because it zeroes negative scores", "A step function, because classes are discrete", "Softmax, which turns scores into a probability distribution"], 2, "Softmax is the multi-class output activation, turning scores into a probability distribution."),
    ],
    it: [
      q("L'input di un neurone ReLU è negativo per ogni esempio di addestramento. Che cosa gli succede?", ["Si riprende lentamente perché il suo gradiente è piccolo ma non zero", "È morto: il suo gradiente è sempre 0, quindi i suoi pesi non si aggiornano mai", "Si trasforma in un neurone sigmoide"], 1, "I neuroni ReLU morti non si riprendono mai; Leaky ReLU e un'inizializzazione attenta mitigano il problema."),
      q("Un classificatore deve produrre probabilità su 10 classi che sommano a 1. Quale attivazione di uscita è adatta?", ["ReLU, perché azzera i punteggi negativi", "Una funzione a gradino, perché le classi sono discrete", "Softmax, che trasforma i punteggi in una distribuzione di probabilità"], 2, "Softmax è l'attivazione di uscita multiclasse, che trasforma i punteggi in una distribuzione di probabilità."),
    ],
    de: [
      q("Die Eingabe eines ReLU-Neurons ist für jedes Trainingsbeispiel negativ. Was geschieht mit ihm?", ["Es erholt sich langsam, weil sein Gradient klein, aber ungleich null ist", "Es ist tot: Sein Gradient ist immer 0, also aktualisieren sich seine Gewichte nie", "Es verwandelt sich in ein Sigmoid-Neuron"], 1, "Tote ReLU-Neuronen erholen sich nie; Leaky ReLU und sorgfältige Initialisierung mildern das."),
      q("Ein Klassifikator muss Wahrscheinlichkeiten über 10 Klassen ausgeben, die sich zu 1 summieren. Welche Ausgabeaktivierung passt?", ["ReLU, weil sie negative Scores nullt", "Eine Stufenfunktion, weil Klassen diskret sind", "Softmax, die Scores in eine Wahrscheinlichkeitsverteilung verwandelt"], 2, "Softmax ist die Mehrklassen-Ausgabeaktivierung und verwandelt Scores in eine Wahrscheinlichkeitsverteilung."),
    ],
  },
  "loss-functions": {
    en: [
      q("With cross-entropy, roughly what loss does predicting p = 0.01 for the true class incur, versus p = 0.9?", ["About 4.6 versus about 0.1", "About 0.99 versus about 0.1", "About 1.0 versus about 0.9"], 0, "Cross-entropy is −log p(true class): −log 0.01 ≈ 4.6, while −log 0.9 ≈ 0.1."),
      q("Your regression targets contain a few huge outliers that should not dominate training. Which loss choice fits the lesson's advice?", ["Mean squared error, because squaring tames outliers", "MAE or Huber loss, which are more robust to outliers than MSE", "Cross-entropy, because it ignores large values"], 1, "Loss choice encodes priorities: robustness to outliers suggests MAE or Huber over MSE."),
    ],
    it: [
      q("Con la cross-entropy, all'incirca quale loss comporta prevedere p = 0,01 per la classe vera, rispetto a p = 0,9?", ["Circa 4,6 contro circa 0,1", "Circa 0,99 contro circa 0,1", "Circa 1,0 contro circa 0,9"], 0, "La cross-entropy è −log p(classe vera): −log 0,01 ≈ 4,6, mentre −log 0,9 ≈ 0,1."),
      q("I tuoi target di regressione contengono alcuni outlier enormi che non devono dominare l'addestramento. Quale scelta di loss segue il consiglio della lezione?", ["Errore quadratico medio, perché il quadrato doma gli outlier", "MAE o loss di Huber, più robuste agli outlier rispetto a MSE", "Cross-entropy, perché ignora i valori grandi"], 1, "La scelta della loss codifica le priorità: la robustezza agli outlier suggerisce MAE o Huber invece di MSE."),
    ],
    de: [
      q("Welche Loss verursacht bei Kreuzentropie ungefähr die Vorhersage p = 0,01 für die wahre Klasse, gegenüber p = 0,9?", ["Etwa 4,6 gegenüber etwa 0,1", "Etwa 0,99 gegenüber etwa 0,1", "Etwa 1,0 gegenüber etwa 0,9"], 0, "Kreuzentropie ist −log p(wahre Klasse): −log 0,01 ≈ 4,6, während −log 0,9 ≈ 0,1 ist."),
      q("Deine Regressionsziele enthalten einige riesige Ausreißer, die das Training nicht dominieren sollen. Welche Loss-Wahl folgt dem Rat der Lektion?", ["Mittlerer quadratischer Fehler, weil Quadrieren Ausreißer zähmt", "MAE oder Huber-Loss, die robuster gegen Ausreißer sind als MSE", "Kreuzentropie, weil sie große Werte ignoriert"], 1, "Die Loss-Wahl kodiert Prioritäten: Robustheit gegen Ausreißer spricht für MAE oder Huber statt MSE."),
    ],
  },
  "gradient-descent": {
    en: [
      q("Why estimate the gradient on a mini-batch (SGD) instead of the full dataset at every step?", ["The full-data gradient points uphill", "Mini-batches make the loss convex", "It is noisy but fast, and the noise can even regularise training"], 2, "Stochastic gradient descent estimates the gradient on a mini-batch: noisy but fast and regularising."),
      q("What distinguishes the Adam optimiser from plain gradient descent?", ["It adapts a per-parameter learning rate", "It needs no gradient information", "It updates only the biases, not the weights"], 0, "Adam adapts a per-parameter learning rate and is the default optimiser for most deep learning."),
    ],
    it: [
      q("Perché stimare il gradiente su un mini-batch (SGD) invece che sull'intero dataset a ogni passo?", ["Il gradiente sull'intero dataset punta in salita", "I mini-batch rendono la loss convessa", "È rumoroso ma veloce, e il rumore può persino regolarizzare l'addestramento"], 2, "La discesa del gradiente stocastica stima il gradiente su un mini-batch: rumorosa ma veloce e regolarizzante."),
      q("Che cosa distingue l'ottimizzatore Adam dalla semplice discesa del gradiente?", ["Adatta un learning rate per parametro", "Non ha bisogno di informazioni sul gradiente", "Aggiorna solo i bias, non i pesi"], 0, "Adam adatta un learning rate per parametro ed è l'ottimizzatore di default per gran parte del deep learning."),
    ],
    de: [
      q("Warum den Gradienten auf einem Mini-Batch schätzen (SGD) statt bei jedem Schritt auf dem ganzen Datensatz?", ["Der Gradient auf allen Daten zeigt bergauf", "Mini-Batches machen die Loss konvex", "Es ist verrauscht, aber schnell, und das Rauschen kann das Training sogar regularisieren"], 2, "Stochastischer Gradientenabstieg schätzt den Gradienten auf einem Mini-Batch: verrauscht, aber schnell und regularisierend."),
      q("Was unterscheidet den Adam-Optimierer vom einfachen Gradientenabstieg?", ["Er passt eine Lernrate pro Parameter an", "Er braucht keine Gradienteninformation", "Er aktualisiert nur die Biases, nicht die Gewichte"], 0, "Adam passt eine Lernrate pro Parameter an und ist der Standard-Optimierer für das meiste Deep Learning."),
    ],
  },
  "backpropagation": {
    en: [
      q("In a very deep network, gradients reaching the first layers are near zero. What mechanism causes this?", ["The optimiser's learning rate decays to zero automatically", "Many small local derivatives multiply along the chain rule, shrinking the gradient layer by layer", "The cached activations expire before the backward pass"], 1, "Vanishing gradients arise when many small derivatives multiply across layers during backpropagation."),
      q("Why is backpropagation fast enough to train networks with billions of parameters?", ["It tries each parameter value in parallel on a GPU", "It skips layers whose weights are small", "Chain rule plus cached activations reuse computations, so cost is about one forward pass and grows linearly with network size"], 2, "Caching intermediate activations makes gradient computation linear in network size, not exponential."),
    ],
    it: [
      q("In una rete molto profonda, i gradienti che raggiungono i primi strati sono vicini a zero. Quale meccanismo lo causa?", ["Il learning rate dell'ottimizzatore decade automaticamente a zero", "Molte derivate locali piccole si moltiplicano lungo la regola della catena, restringendo il gradiente strato dopo strato", "Le attivazioni memorizzate scadono prima della passata all'indietro"], 1, "I gradienti evanescenti nascono quando molte derivate piccole si moltiplicano tra strati durante la backpropagation."),
      q("Perché la backpropagation è abbastanza veloce da addestrare reti con miliardi di parametri?", ["Prova ogni valore dei parametri in parallelo su una GPU", "Salta gli strati i cui pesi sono piccoli", "Regola della catena più attivazioni memorizzate riutilizzano i calcoli, quindi il costo è circa un forward pass e cresce linearmente con la dimensione della rete"], 2, "Memorizzare le attivazioni intermedie rende il calcolo del gradiente lineare nella dimensione della rete, non esponenziale."),
    ],
    de: [
      q("In einem sehr tiefen Netz sind die Gradienten, die die ersten Schichten erreichen, nahe null. Welcher Mechanismus verursacht das?", ["Die Lernrate des Optimierers fällt automatisch auf null", "Viele kleine lokale Ableitungen multiplizieren sich entlang der Kettenregel und schrumpfen den Gradienten Schicht für Schicht", "Die zwischengespeicherten Aktivierungen verfallen vor dem Rückwärtsdurchlauf"], 1, "Verschwindende Gradienten entstehen, wenn sich viele kleine Ableitungen über Schichten multiplizieren."),
      q("Warum ist Backpropagation schnell genug, um Netze mit Milliarden von Parametern zu trainieren?", ["Sie probiert jeden Parameterwert parallel auf einer GPU aus", "Sie überspringt Schichten, deren Gewichte klein sind", "Kettenregel plus zwischengespeicherte Aktivierungen verwenden Berechnungen wieder, sodass die Kosten etwa einem Forward Pass entsprechen und linear mit der Netzgröße wachsen"], 2, "Zwischenspeichern der Aktivierungen macht die Gradientenberechnung linear in der Netzgröße statt exponentiell."),
    ],
  },
  "learning-rate": {
    en: [
      q("Why do training schedules often warm the learning rate up from near zero instead of starting at its peak?", ["To prevent early divergence while gradients are large and parameters are still random", "Because the loss is not differentiable at the start", "To let the validation set be loaded first"], 0, "Warmup prevents early divergence when gradients are large and parameters are random."),
      q("In a learning-rate range test, you increase η exponentially during a short run. What are you looking for?", ["The η where training accuracy first reaches 100%", "The region where the loss stops improving and starts to worsen, to pick an η below it", "The η that makes gradients exactly zero"], 1, "A range test increases η exponentially and watches where the loss stops improving."),
    ],
    it: [
      q("Perché gli schedule di addestramento spesso fanno salire il learning rate da quasi zero invece di partire dal picco?", ["Per prevenire la divergenza iniziale mentre i gradienti sono grandi e i parametri ancora casuali", "Perché la loss non è differenziabile all'inizio", "Per lasciare che il validation set venga caricato prima"], 0, "Il warmup previene la divergenza iniziale quando i gradienti sono grandi e i parametri casuali."),
      q("In un range test del learning rate, aumenti η esponenzialmente durante una run breve. Che cosa cerchi?", ["L'η a cui l'accuratezza di training raggiunge per la prima volta il 100%", "La regione in cui la loss smette di migliorare e inizia a peggiorare, per scegliere un η al di sotto", "L'η che rende i gradienti esattamente zero"], 1, "Un range test aumenta η esponenzialmente e osserva dove la loss smette di migliorare."),
    ],
    de: [
      q("Warum lassen Trainingszeitpläne die Lernrate oft von nahe null ansteigen, statt beim Höhepunkt zu starten?", ["Um frühe Divergenz zu verhindern, solange Gradienten groß und Parameter noch zufällig sind", "Weil die Loss am Anfang nicht differenzierbar ist", "Damit das Validierungsset zuerst geladen werden kann"], 0, "Warmup verhindert frühe Divergenz, wenn Gradienten groß und Parameter zufällig sind."),
      q("In einem Lernraten-Range-Test erhöhst du η während eines kurzen Laufs exponentiell. Wonach suchst du?", ["Das η, bei dem die Trainingsgenauigkeit zuerst 100 % erreicht", "Den Bereich, in dem die Loss aufhört, sich zu verbessern, und schlechter wird, um ein η darunter zu wählen", "Das η, das die Gradienten exakt null macht"], 1, "Ein Range Test erhöht η exponentiell und beobachtet, wo die Loss aufhört, sich zu verbessern."),
    ],
  },
  "batches-epochs": {
    en: [
      q("After epoch 30, training loss keeps falling but validation error starts rising. What is happening and what should you do?", ["The batch size is too large; double it", "The learning rate is too small; raise it sharply", "The model is memorising training specifics; early stopping should end training around the turning point"], 2, "More epochs is not monotonically better: validation error rises once memorisation sets in, which early stopping catches."),
      q("You shrink the batch size to 4 examples and training becomes unstable with batch normalisation. Why?", ["Batch-norm statistics estimated from tiny batches are noisy and can destabilise training", "Small batches make gradients exactly zero", "Batch normalisation requires the full dataset in one batch"], 0, "Batch normalisation statistics depend on batch size, so tiny batches can destabilise it."),
    ],
    it: [
      q("Dopo l'epoca 30, la loss di training continua a scendere ma l'errore di validazione inizia a salire. Che cosa sta succedendo e che cosa dovresti fare?", ["La batch size è troppo grande; raddoppiala", "Il learning rate è troppo piccolo; alzalo bruscamente", "Il modello sta memorizzando i dettagli del training; l'early stopping dovrebbe fermare l'addestramento attorno al punto di svolta"], 2, "Più epoche non è sempre meglio: l'errore di validazione sale quando inizia la memorizzazione, e l'early stopping lo intercetta."),
      q("Riduci la batch size a 4 esempi e l'addestramento diventa instabile con la batch normalization. Perché?", ["Le statistiche della batch norm stimate da batch minuscoli sono rumorose e possono destabilizzare l'addestramento", "Batch piccoli rendono i gradienti esattamente zero", "La batch normalization richiede l'intero dataset in un unico batch"], 0, "Le statistiche della batch normalization dipendono dalla batch size, quindi batch minuscoli possono destabilizzarla."),
    ],
    de: [
      q("Nach Epoche 30 sinkt die Trainings-Loss weiter, aber der Validierungsfehler beginnt zu steigen. Was geschieht, und was solltest du tun?", ["Die Batchgröße ist zu groß; verdopple sie", "Die Lernrate ist zu klein; erhöhe sie stark", "Das Modell memoriert Trainingsdetails; Early Stopping sollte das Training um den Wendepunkt beenden"], 2, "Mehr Epochen ist nicht monoton besser: Der Validierungsfehler steigt, sobald Memorieren einsetzt, was Early Stopping erwischt."),
      q("Du verkleinerst die Batchgröße auf 4 Beispiele und das Training wird mit Batch Normalization instabil. Warum?", ["Aus winzigen Batches geschätzte Batch-Norm-Statistiken sind verrauscht und können das Training destabilisieren", "Kleine Batches machen Gradienten exakt null", "Batch Normalization verlangt den ganzen Datensatz in einem Batch"], 0, "Statistiken der Batch Normalization hängen von der Batchgröße ab, winzige Batches können sie destabilisieren."),
    ],
  },
  "regularization-dropout": {
    en: [
      q("A colleague leaves dropout switched on during evaluation and predictions change between runs. What is wrong?", ["Nothing: dropout at test time improves accuracy", "Dropout must be disabled at inference so the full network is used; leaving it on makes predictions random and weaker", "The dropout probability p must be raised to 1 at test time"], 1, "Frameworks handle this via train/eval modes — forgetting to switch is a classic source of bugs."),
      q("How can dropout be interpreted as an ensemble method?", ["It trains many separate networks and stores all of them", "It averages the weights of all layers", "Each mask trains a thinned sub-network, so training effectively fits an exponential ensemble of sub-networks"], 2, "Dropout can be read as training an exponential ensemble of thinned sub-networks sharing weights."),
    ],
    it: [
      q("Un collega lascia il dropout attivo durante la valutazione e le previsioni cambiano tra una run e l'altra. Che cosa non va?", ["Nulla: il dropout in fase di test migliora l'accuratezza", "Il dropout va disattivato in inferenza per usare la rete completa; lasciarlo attivo rende le previsioni casuali e più deboli", "La probabilità di dropout p va alzata a 1 in fase di test"], 1, "I framework lo gestiscono con le modalità train/eval: dimenticare di cambiare è una classica fonte di bug."),
      q("Come si può interpretare il dropout come metodo ensemble?", ["Addestra molte reti separate e le memorizza tutte", "Media i pesi di tutti gli strati", "Ogni maschera addestra una sotto-rete assottigliata, quindi l'addestramento adatta di fatto un ensemble esponenziale di sotto-reti"], 2, "Il dropout può leggersi come l'addestramento di un ensemble esponenziale di sotto-reti assottigliate che condividono i pesi."),
    ],
    de: [
      q("Ein Kollege lässt Dropout während der Bewertung eingeschaltet und die Vorhersagen ändern sich zwischen Läufen. Was ist falsch?", ["Nichts: Dropout zur Testzeit verbessert die Genauigkeit", "Dropout muss bei der Inferenz deaktiviert werden, damit das vollständige Netz genutzt wird; eingeschaltet macht es Vorhersagen zufällig und schwächer", "Die Dropout-Wahrscheinlichkeit p muss zur Testzeit auf 1 erhöht werden"], 1, "Frameworks regeln das über Train/Eval-Modi — das Umschalten zu vergessen ist eine klassische Fehlerquelle."),
      q("Wie lässt sich Dropout als Ensemble-Verfahren deuten?", ["Es trainiert viele getrennte Netze und speichert sie alle", "Es mittelt die Gewichte aller Schichten", "Jede Maske trainiert ein ausgedünntes Teilnetz, sodass das Training effektiv ein exponentielles Ensemble von Teilnetzen anpasst"], 2, "Dropout lässt sich als Training eines exponentiellen Ensembles ausgedünnter Teilnetze mit geteilten Gewichten lesen."),
    ],
  },
  "hyperparameters-optimization": {
    en: [
      q("With a budget of 50 training runs, why does random search usually beat grid search over learning rate and weight decay?", ["It tries more distinct values of each hyperparameter instead of repeating the same grid values", "It guarantees finding the global optimum", "It does not need a validation set"], 0, "Random search explores more distinct values per hyperparameter than grid search for the same budget."),
      q("What does Bayesian optimization add over plain random search for tuning?", ["It learns hyperparameters by gradient descent on the training loss", "It models which configurations look promising from past results and proposes the next candidates accordingly", "It evaluates configurations directly on the test set"], 1, "Bayesian optimization models which configurations are promising instead of sampling blindly."),
    ],
    it: [
      q("Con un budget di 50 run di addestramento, perché la random search di solito batte la grid search su learning rate e weight decay?", ["Prova più valori distinti di ciascun iperparametro invece di ripetere gli stessi valori della griglia", "Garantisce di trovare l'ottimo globale", "Non ha bisogno di un validation set"], 0, "La random search esplora più valori distinti per iperparametro rispetto alla grid search a parità di budget."),
      q("Che cosa aggiunge l'ottimizzazione bayesiana rispetto alla semplice random search per il tuning?", ["Impara gli iperparametri con la discesa del gradiente sulla loss di training", "Modella quali configurazioni sembrano promettenti dai risultati passati e propone di conseguenza i prossimi candidati", "Valuta le configurazioni direttamente sul test set"], 1, "L'ottimizzazione bayesiana modella quali configurazioni sono promettenti invece di campionare alla cieca."),
    ],
    de: [
      q("Warum schlägt Random Search bei einem Budget von 50 Trainingsläufen meist Grid Search über Lernrate und Weight Decay?", ["Sie testet mehr verschiedene Werte jedes Hyperparameters, statt dieselben Rasterwerte zu wiederholen", "Sie garantiert, das globale Optimum zu finden", "Sie braucht kein Validierungsset"], 0, "Random Search erkundet pro Hyperparameter mehr verschiedene Werte als Grid Search bei gleichem Budget."),
      q("Was fügt Bayes'sche Optimierung gegenüber reiner Random Search beim Einstellen hinzu?", ["Sie lernt Hyperparameter per Gradientenabstieg auf der Trainings-Loss", "Sie modelliert aus vergangenen Ergebnissen, welche Konfigurationen vielversprechend wirken, und schlägt entsprechend die nächsten Kandidaten vor", "Sie bewertet Konfigurationen direkt auf dem Testset"], 1, "Bayes'sche Optimierung modelliert, welche Konfigurationen vielversprechend sind, statt blind zu ziehen."),
    ],
  },
};
