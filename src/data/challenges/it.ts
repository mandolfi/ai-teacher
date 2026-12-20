import type { ChallengeStrings } from "../challenge-types";

export const IT: ChallengeStrings = {
  common: {
    score: "Punteggio",
    passMark: "Soglia di superamento",
    attempt: "Tentativo",
    attempts: "Tentativi",
    run: "Esegui la simulazione",
    test: "Valuta",
    train: "Addestra e valida",
    passed: "Challenge completata",
    notYet: "Sotto la soglia di superamento — usa il feedback e riprogetta.",
    budget: "Budget",
    credits: "crediti",
    spent: "spesi",
    remaining: "rimanenti",
    overBudget: "Oltre il budget: rimuovi qualcosa prima della valutazione.",
    useHint: "Usa un suggerimento (−10 XP)",
    hintUsed: "Suggerimento usato (−10 XP)",
    firstTry: "Bonus per il primo tentativo disponibile: +15 XP",
    xpNote: "Gli XP sono proporzionali al punteggio. Superare la challenge al primo tentativo aggiunge +15 XP; un suggerimento costa 10 XP.",
    selected: "selezionati",
    maxSelect: "scegli fino a",
    feedback: "Cosa ha rilevato la simulazione",
  },
  challenges: {
    "data-lab": {
      title: "Data Lab: rilevamento di eventi rari",
      intro:
        "Un fornitore di pagamenti deve segnalare le transazioni fraudolente. Le frodi sono solo il 2% del traffico, il modello opererà sui dati del prossimo trimestre, provenienti da nuovi esercenti, e hai 100 crediti per migliorare il dataset. Qui l'accuracy è facile da falsificare: prevedere “legittima” per tutto dà un punteggio del 98%.",
      goal: "Ottieni almeno 80/100 bilanciando budget, leakage, distribution shift e una metrica adatta a una classe rara.",
      hint: "Spendi prima per le due cose che il denaro non potrà correggere in seguito: esempi positivi rappresentativi e dati simili a quelli di deployment. Poi cerca qualsiasi feature che non esisterebbe al momento della previsione.",
      labels: {
        recall: "Recall stimata sulle frodi",
        precision: "Precision stimata",
        leakage: "Rischio di leakage / shift",
        low: "basso",
        medium: "medio",
        high: "alto",
      },
      groups: [
        {
          title: "1 · Spendi il budget dati di 100 crediti",
          hint: "Seleziona qualsiasi combinazione che rientri nel budget. I crediti non spesi non danno punti.",
          options: [
            { id: "rare", label: "Raccogli ed etichetta più casi di frode confermati", desc: "35 crediti · sovracampionamento della classe al 2%", why: "Più esempi positivi reali sono la risorsa più scarsa: senza di essi il modello vede appena il pattern che deve rilevare." },
            { id: "deployment", label: "Campiona transazioni da nuovi esercenti e in condizioni del prossimo trimestre", desc: "30 crediti · dati simili a quelli di deployment", why: "Dati di addestramento che assomigliano alle condizioni di deployment attaccano direttamente il distribution shift." },
            { id: "annotation", label: "Doppia annotazione delle etichette, con risoluzione dei disaccordi", desc: "25 crediti · qualità delle etichette", why: "Etichette più pulite aiutano, soprattutto per le frodi al limite, ma non possono compensare la mancanza di esempi positivi o lo shift." },
            { id: "dedup", label: "Deduplica le transazioni quasi identiche e ripara i campi danneggiati", desc: "15 crediti · igiene dei dati", why: "I duplicati gonfiano i punteggi di validazione e sovrappesano pochi conti; rimuoverli è economico e prezioso." },
            { id: "synthetic", label: "Genera esempi di frode sintetici con un modello generativo", desc: "20 crediti · dati sintetici per la classe minoritaria", why: "Le frodi sintetiche possono aiutare un po', ma copiano soprattutto pattern già presenti e possono insegnare artefatti del generatore." },
            { id: "majority", label: "Compra altre 200.000 transazioni legittime ordinarie", desc: "20 crediti · più dati della classe maggioritaria", why: "Gli esempi legittimi sono già abbondanti. Aggiungerne altri peggiora soprattutto lo sbilanciamento." },
          ],
        },
        {
          title: "2 · Scegli fino a 4 feature disponibili al momento della previsione",
          hint: "Il punteggio deve essere prodotto prima che la transazione venga approvata.",
          options: [
            { id: "velocity", label: "Velocità delle transazioni nell'ultima ora per questo conto/dispositivo", why: "Un comportamento a raffica è un segnale di frode forte e legittimo in tempo reale." },
            { id: "device", label: "Cambiamento di dispositivo/IP rispetto alla storia del conto", why: "Un improvviso cambiamento di dispositivo o di rete è informativo ed è disponibile prima dell'approvazione." },
            { id: "merchant", label: "Categoria dell'esercente e sua fascia di rischio", why: "Alcune categorie di esercenti presentano sistematicamente un rischio di frode più elevato." },
            { id: "amount_rel", label: "Importo rispetto alla spesa abituale di questo cliente", why: "L'importo relativo coglie l'anomalia molto meglio dell'importo grezzo." },
            { id: "raw_amount", label: "Importo grezzo della transazione", why: "Debole da solo: 500 € sono di routine per un cliente ed estremi per un altro." },
            { id: "hour", label: "Ora del giorno", why: "Al massimo un segnale tenue; truffatori e utenti legittimi fanno acquisti anche di notte." },
            { id: "chargeback", label: "Se dopo la transazione è stato presentato un chargeback", why: "Target leakage: un chargeback avviene dopo la frode e non esisterà quando il modello dovrà decidere." },
            { id: "account_id", label: "ID grezzo del conto come feature categoriale", why: "Il modello memorizza i conti noti invece di imparare i pattern di frode; i nuovi conti sono categorie mai viste." },
            { id: "ip_country", label: "Paese dell'IP diverso dal paese della carta", why: "Utile, anche se più debole della storia del dispositivo: viaggi e VPN generano falsi allarmi." },
          ],
        },
        {
          title: "3 · Progetta la suddivisione train / validation / test",
          hint: "La stima deve prevedere le prestazioni del prossimo trimestre, su conti ed esercenti che il modello non ha visto.",
          options: [
            { id: "time_group", label: "Suddivisione temporale, raggruppata per conto: addestra sul passato, testa sul futuro", why: "Questo imita il deployment: nessuna informazione dal futuro, nessun leakage dello stesso conto tra le due parti della suddivisione." },
            { id: "stratified", label: "Suddivisione casuale stratificata che preserva il tasso di frode del 2%", why: "La stratificazione corregge le proporzioni delle classi, ma la suddivisione casuale fa trapelare gli stessi conti e lo stesso periodo temporale in entrambe le parti." },
            { id: "random_dedup", label: "Suddivisione casuale dopo la deduplicazione", why: "La deduplicazione aiuta, ma il comportamento dello stesso conto compare comunque sia in train sia in test, abbellendo la stima." },
            { id: "chronological_no_group", label: "Suddivisione cronologica, ma i conti possono comparire da entrambe le parti", why: "Meglio del caso, ma i pattern specifici di un conto trapelano comunque dal passato al futuro." },
          ],
        },
        {
          title: "4 · Scegli la metrica principale",
          hint: "Perdere una frode costa caro; i falsi allarmi costano tempo degli analisti. Il tasso di frode è del 2%.",
          options: [
            { id: "pr_recall", label: "Curva precision–recall, riportando la recall a una precision fissa che il team può gestire", why: "L'analisi PR si concentra sulla rara classe positiva e collega la soglia alla capacità operativa." },
            { id: "roc_auc", label: "Solo ROC-AUC", why: "La ROC-AUC può sembrare eccellente con un forte sbilanciamento, mentre la precision a soglie utilizzabili è scarsa." },
            { id: "accuracy", label: "Accuracy complessiva", why: "Prevedere sempre “legittima” dà il 98% di accuracy e intercetta zero frodi." },
            { id: "f1_default", label: "F1 alla soglia predefinita di 0,5", why: "La F1 è ragionevole, ma la soglia predefinita ignora i costi asimmetrici delle frodi perse rispetto ai falsi allarmi." },
            { id: "precision_only", label: "Solo precision, massimizzata", why: "La sola precision si aggira segnalando quasi nulla: precision perfetta, recall vicina a zero." },
          ],
        },
      ],
    },
    knn: {
      title: "KNN: scaling, rumore e voto",
      intro:
        "Un istituto di credito usa i K-nearest neighbours su 24 richiedenti passati: reddito annuo (migliaia di €), tasso di risparmio (%) e numero di scarpe. L'esito è rimborsato (●) o insolvente (○). Quattro nuovi richiedenti devono essere classificati. Il reddito va da 25 a 109, il tasso di risparmio da 3 a 42, il numero di scarpe da 38 a 46: le scale non sono confrontabili.",
      goal: "Ottieni almeno 80/100: classifica i quattro richiedenti e giustifica la configurazione come un ingegnere, non a intuito.",
      hint: "Chiediti che cosa significhi un'unità di distanza per ciascuna feature prima di scegliere K. Poi chiediti quali dati possano legittimamente essere usati per regolare K.",
      labels: {
        income: "Reddito in migliaia di €",
        savings: "Risparmio %",
        shoe: "Scarpe",
        prediction: "Previsione",
        actual: "Valore reale",
        repaid: "rimborsato",
        defaulted: "insolvente",
        correctCases: "Classificazioni corrette",
        applicant: "Richiedente",
      },
      groups: [
        {
          title: "1 · Insieme di feature",
          hint: "Ogni feature che includi vota attraverso la distanza.",
          options: [
            { id: "both", label: "Reddito + tasso di risparmio", why: "Entrambi sono plausibilmente legati a capacità e comportamento di rimborso." },
            { id: "all", label: "Reddito + tasso di risparmio + numero di scarpe", why: "Il numero di scarpe è rumore: dopo lo scaling contribuisce alla distanza quanto un segnale reale." },
            { id: "income", label: "Solo reddito", why: "Il solo reddito ignora il comportamento di risparmio, che separa diversi casi al limite." },
            { id: "savings", label: "Solo tasso di risparmio", why: "Il comportamento di risparmio è informativo, ma scartare il reddito rimuove informazioni reali sulla capacità." },
          ],
        },
        {
          title: "2 · Scaling",
          hint: "La distanza non ha senso finché le unità non sono confrontabili.",
          options: [
            { id: "std", label: "Standardizza ciascuna feature (z-score dal set di addestramento)", why: "La standardizzazione porta reddito e tasso di risparmio su scale confrontabili usando solo statistiche di addestramento." },
            { id: "minmax", label: "Normalizza ciascuna feature con min–max in [0, 1]", why: "Anch'essa difendibile, anche se sensibile agli outlier agli estremi." },
            { id: "none", label: "Nessuno scaling: usa i valori grezzi", why: "Differenze di reddito grezzo di decine di migliaia di € sommergono le differenze nel tasso di risparmio, quindi “più vicino” significa soprattutto “reddito simile”." },
            { id: "log", label: "Trasforma il reddito in logaritmo, lascia grezzo il tasso di risparmio", why: "Il logaritmo del reddito aiuta con l'asimmetria, ma le due feature restano su scale non confrontabili." },
          ],
        },
        {
          title: "3 · Numero di vicini K",
          hint: "Un K piccolo segue il rumore; un K grande attenua la struttura locale.",
          options: [
            { id: "k1", label: "K = 1", why: "K=1 copia il singolo caso più vicino, inclusi gli outlier etichettati male." },
            { id: "k3", label: "K = 3", why: "Un K dispari e piccolo bilancia località e rumore del singolo caso." },
            { id: "k5", label: "K = 5", why: "K=5 è una scelta di smoothing ragionevole per 24 casi di addestramento." },
            { id: "k7", label: "K = 7", why: "K=7 può attenuare troppo con soli 24 casi, ma non è assurdo." },
            { id: "k9", label: "K = 9", why: "K=9 permette a richiedenti distanti di mettere in minoranza quelli davvero simili." },
          ],
        },
        {
          title: "4 · Metrica di distanza",
          hint: "La metrica definisce che cosa significa “richiedente simile”.",
          options: [
            { id: "euclid", label: "Distanza euclidea su feature scalate", why: "La scelta standard per feature continue scalate." },
            { id: "manhattan", label: "Distanza di Manhattan su feature scalate", why: "Anch'essa ragionevole e leggermente più robusta a una singola grande differenza in una feature." },
            { id: "cosine", label: "Similarità coseno", why: "Il coseno confronta la direzione, non la grandezza: un richiedente a basso reddito e uno ad alto reddito possono sembrare identici." },
          ],
        },
        {
          title: "5 · Ponderazione del voto",
          hint: "Un vicino molto prossimo dovrebbe contare più di uno distante?",
          options: [
            { id: "uniform", label: "Voto uniforme tra i K vicini", why: "Semplice e robusto quando K è già piccolo." },
            { id: "distance", label: "Voto ponderato per distanza (chi è più vicino conta di più)", why: "La ponderazione ammorbidisce il confine rigido di K e può salvare i casi al limite." },
          ],
        },
        {
          title: "6 · Come regoli K in modo onesto?",
          hint: "I quattro nuovi richiedenti sono il set di test. I loro esiti sono nascosti fino alla valutazione.",
          options: [
            { id: "cv", label: "Cross-validation stratificata sui 24 richiedenti di addestramento", why: "La cross-validation stima la generalizzazione senza toccare i casi di test." },
            { id: "repeated", label: "Suddivisioni casuali train/validation ripetute", why: "Suddivisioni ripetute riducono l'effetto della fortuna nella suddivisione, anche se ogni fold di validazione è minuscolo." },
            { id: "single", label: "Una singola suddivisione casuale 80/20", why: "Con 24 casi, un singolo set di validazione di circa 5 rende la scelta di K in gran parte una questione di fortuna." },
            { id: "train_acc", label: "Scegli il K con la migliore accuracy di addestramento", why: "L'accuracy di addestramento favorisce K=1, che memorizza i propri vicini." },
            { id: "test_peek", label: "Prova diversi valori di K sui quattro nuovi richiedenti e tieni il migliore", why: "Questo è leakage sul set di test: le prestazioni riportate non stimerebbero più le prestazioni future." },
          ],
        },
      ],
    },
    tree: {
      title: "Albero decisionale: purezza vs overfitting",
      intro:
        "Una banca prototipa un albero decisionale per prevedere l'insolvenza sui prestiti a partire da 240 richieste passate. L'anno prossimo la composizione dei richiedenti cambierà: una campagna di marketing in due codici postali terminerà, quindi le correlazioni con il codice postale non reggeranno. Tu scegli le feature e la regolarizzazione; il simulatore fa crescere un albero greedy (information gain) e lo testa su dati con shift.",
      goal: "Ottieni almeno 80/100 sui dati di test con shift, senza costruire un albero che si limiti a memorizzare il set di addestramento.",
      hint: "Le feature che sembrano predittive a causa di come sono stati raccolti i dati sono una passività in presenza di shift. Profondità e dimensione delle foglie sono i tuoi controlli sulla varianza.",
      labels: {
        trainAcc: "Accuracy di addestramento",
        testAcc: "Accuracy di test con shift",
        leaves: "Foglie",
        complexity: "Penalità di complessità",
      },
      groups: [
        {
          title: "1 · Scegli fino a 4 feature",
          hint: "L'algoritmo greedy sfrutterà qualsiasi cosa tu gli dia, scorciatoie incluse.",
          options: [
            { id: "debt", label: "Rapporto debito/reddito", why: "Una misura diretta, quasi causale, dell'onere di rimborso." },
            { id: "missed", label: "Pagamenti mancati negli ultimi 24 mesi", why: "Il comportamento di rimborso passato è genuinamente predittivo." },
            { id: "employ", label: "Durata dell'impiego", why: "La stabilità del reddito conta, con rendimenti decrescenti." },
            { id: "volatility", label: "Volatilità del reddito (variazione mese per mese)", why: "Un reddito volatile aumenta il rischio di insolvenza anche a parità di reddito medio." },
            { id: "postcode", label: "Codice postale", why: "Il codice postale sembra predittivo solo a causa della campagna di marketing; con lo shift diventa una trappola e un rischio per l'equità." },
            { id: "channel", label: "Canale di marketing che ha reclutato il richiedente", why: "Il canale è correlato con la campagna, non con il merito creditizio." },
            { id: "idpar", label: "Parità dell'ID del richiedente (pari/dispari)", why: "Rumore puro che un albero profondo memorizzerà volentieri." },
          ],
        },
        {
          title: "2 · Profondità massima",
          hint: "La profondità controlla quanto specifiche possono diventare le regole.",
          options: [
            { id: "d2", label: "Profondità 2", why: "Molto interpretabile, ma probabilmente troppo grossolana per fattori di rischio che interagiscono." },
            { id: "d3", label: "Profondità 3", why: "La profondità 3 coglie le interazioni principali mantenendo le foglie popolate." },
            { id: "d4", label: "Profondità 4", why: "La profondità 4 può funzionare se la dimensione delle foglie o la potatura la frenano." },
            { id: "d6", label: "Profondità 6", why: "La profondità 6 su 240 righe crea foglie minuscole e inaffidabili." },
            { id: "unlimited", label: "Profondità illimitata", why: "Un albero illimitato può raggiungere il 100% di accuracy di addestramento per memorizzazione." },
          ],
        },
        {
          title: "3 · Campioni minimi per foglia",
          hint: "Le previsioni delle foglie sono voti di maggioranza; foglie minuscole votano quasi senza evidenze.",
          options: [
            { id: "m1", label: "1 campione", why: "Foglie con un singolo campione sono aneddoti travestiti da regole." },
            { id: "m3", label: "3 campioni", why: "Ancora piccole, ma eliminano la peggiore memorizzazione." },
            { id: "m5", label: "5 campioni", why: "Un minimo sensato per 240 righe di addestramento." },
            { id: "m10", label: "10 campioni", why: "Smoothing forte; può causare underfitting di sottogruppi genuini." },
          ],
        },
        {
          title: "4 · Strategia di potatura",
          hint: "Prima fai crescere, poi taglia — oppure no.",
          options: [
            { id: "validation", label: "Potatura cost-complexity regolata su dati di validazione", why: "La potatura regolata sulla validazione scambia un po' di adattamento all'addestramento con una migliore generalizzazione." },
            { id: "none", label: "Nessuna potatura", why: "Senza potatura, profondità e dimensione delle foglie si fanno carico dell'intera regolarizzazione." },
            { id: "trainacc", label: "Pota per massimizzare l'accuracy di addestramento", why: "L'accuracy di addestramento preferisce sempre l'albero più grande; così non si pota quasi nulla." },
          ],
        },
        {
          title: "5 · Gestione dello sbilanciamento delle classi",
          hint: "Gli insolventi sono il 18% delle richieste. Perdere un insolvente costa più di un falso allarme.",
          options: [
            { id: "balanced", label: "Pesi di classe inversamente proporzionali alla frequenza", why: "La ponderazione impedisce alla classe maggioritaria di dominare ogni suddivisione." },
            { id: "none", label: "Nessuna correzione", why: "Suddivisioni non ponderate ottimizzano la purezza complessiva, servendo male la costosa classe minoritaria." },
            { id: "duplicate", label: "Duplica i casi di insolvenza prima di suddividere train/validation", why: "Duplicare prima della suddivisione mette copie dello stesso richiedente da entrambe le parti: leakage." },
          ],
        },
      ],
    },
    neural: {
      title: "Rete neurale: capacità, calcolo e overfitting",
      intro:
        "Classifica 3.000 foto etichettate (gatto / cane / uccello) con un budget di calcolo di 100 unità. I dati di validazione provengono da fotografi diversi rispetto ai dati di addestramento. Più grande non significa automaticamente migliore: osserva il divario train–validation e il budget.",
      goal: "Ottieni almeno 80/100: accuracy di validazione elevata, entro il budget di calcolo, senza un ampio divario di generalizzazione.",
      hint: "Con 3.000 immagini, il transfer learning o una piccola CNN con augmentation di solito battono una rete enorme addestrata da zero. Learning rate ed epoche interagiscono.",
      labels: {
        trainAcc: "Accuracy di addestramento",
        valAcc: "Accuracy di validazione",
        gap: "Divario di generalizzazione",
        compute: "Calcolo usato",
        budgetUnits: "unità",
      },
      groups: [
        {
          title: "1 · Rappresentazione dell'input",
          hint: "Ciò che la rete vede determina ciò che può imparare.",
          options: [
            { id: "pretrained", label: "Embedding da un modello di visione preaddestrato", why: "Il transfer learning riutilizza feature apprese da milioni di immagini: ideale per 3.000 foto." },
            { id: "normalized", label: "Pixel RGB normalizzati", why: "Standard e praticabile, ma la rete deve imparare tutte le feature visive da 3.000 immagini." },
            { id: "unnormalized", label: "Valori grezzi dei pixel 0–255, nessuna normalizzazione", why: "Grandezze di input elevate rendono l'ottimizzazione instabile e sensibile al learning rate." },
            { id: "gray", label: "Immagini in scala di grigi ridotte", why: "Più economiche e a volte sufficienti, ma gli indizi cromatici (piumaggio, mantello) vengono scartati." },
            { id: "color_hist", label: "Solo istogrammi di colore", why: "Gli istogrammi conservano la distribuzione dei colori ma distruggono forma e disposizione spaziale." },
          ],
        },
        {
          title: "2 · Architettura",
          hint: "La capacità deve corrispondere alla dimensione del dataset e al budget.",
          options: [
            { id: "mlp1", label: "MLP, 1 strato nascosto × 64", why: "Un piccolo MLP su embedding è efficiente; su pixel grezzi ignora la struttura spaziale." },
            { id: "mlp2", label: "MLP, 2 strati nascosti × 256", why: "Più capacità, ma ancora nessun inductive bias spaziale per le immagini grezze." },
            { id: "cnn_small", label: "Piccola CNN (3 blocchi convoluzionali)", why: "La convoluzione condivide i pesi tra posizioni: forte bias per le immagini, numero di parametri modesto." },
            { id: "cnn_large", label: "Grande CNN (12 blocchi, canali ampi)", why: "Capacità enorme per 3.000 immagini: costosa e desiderosa di memorizzare." },
            { id: "transformer", label: "Vision Transformer addestrato da zero", why: "I Transformer sono affamati di dati; da zero su 3.000 immagini rendono meno delle CNN." },
          ],
        },
        {
          title: "3 · Learning rate",
          hint: "Troppo alto diverge; troppo basso avanza a fatica.",
          options: [
            { id: "lr_1e1", label: "0,1", why: "0,1 è aggressivo per questa configurazione e rischia oscillazioni o divergenza." },
            { id: "lr_1e2", label: "0,01", why: "0,01 può funzionare con la normalizzazione e un numero sufficiente di epoche." },
            { id: "lr_1e3", label: "0,001", why: "0,001 è la classica scelta stabile per un addestramento in stile Adam." },
            { id: "lr_1e4", label: "0,0001", why: "Molto sicuro ma lento: può causare underfitting entro il budget di epoche." },
          ],
        },
        {
          title: "4 · Epoche",
          hint: "Le epoche moltiplicano calcolo e rischio di overfitting.",
          options: [
            { id: "e5", label: "5 epoche", why: "Probabilmente sottoaddestrata, a meno di usare embedding preaddestrati." },
            { id: "e20", label: "20 epoche", why: "Una via di mezzo ragionevole con augmentation o early stopping." },
            { id: "e60", label: "60 epoche", why: "60 epoche richiedono regolarizzazione per evitare di memorizzare 3.000 foto." },
            { id: "e150", label: "150 epoche", why: "150 epoche bruciano il budget e allargano il divario di generalizzazione." },
          ],
        },
        {
          title: "5 · Regolarizzazione e strategia sui dati (scegli fino a 3)",
          hint: "Ogni tecnica combatte l'overfitting in modo diverso; anche l'augmentation costa calcolo.",
          options: [
            { id: "augmentation", label: "Data augmentation (ritagli, ribaltamenti, variazioni di colore)", why: "L'augmentation ingrandisce effettivamente il dataset e insegna invarianze." },
            { id: "dropout", label: "Dropout 0,3", why: "Il dropout impedisce la co-adattazione dei neuroni e di solito riduce il divario." },
            { id: "weight_decay", label: "Weight decay", why: "Penalizzare pesi grandi favorisce funzioni più regolari." },
            { id: "early_stop", label: "Early stopping sulla loss di validazione", why: "Si ferma prima che la memorizzazione domini e risparmia calcolo." },
            { id: "label_smooth", label: "Label smoothing", why: "Ammorbidisce target eccessivamente sicuri; un guadagno minore ma reale." },
            { id: "none_reg", label: "Nessuna regolarizzazione — lasciala adattarsi", why: "Una capacità non regolarizzata su 3.000 immagini memorizza fotografi, sfondi e rumore." },
          ],
        },
        {
          title: "6 · Protocollo di selezione del modello",
          hint: "Come sceglierai il checkpoint finale e gli iperparametri?",
          options: [
            { id: "stratified_val", label: "Set di validazione stratificato, set di test toccato una sola volta alla fine", why: "Protocollo pulito: decisioni sulla validazione, stima finale su dati di test intatti." },
            { id: "small_val", label: "Una piccola suddivisione di validazione (5%)", why: "Un set di validazione minuscolo rende rumorosa la scelta del checkpoint." },
            { id: "train_acc", label: "Scegli il checkpoint con la migliore accuracy di addestramento", why: "L'accuracy di addestramento continua a migliorare mentre la generalizzazione peggiora." },
            { id: "test_peek", label: "Valuta sul set di test dopo ogni modifica e tieni il migliore", why: "Sbirciare ripetutamente il test causa overfitting sul set di test attraverso le tue decisioni." },
          ],
        },
      ],
    },
    agent: {
      title: "Progetta un agente (MCP + harness)",
      intro:
        "Costruisci un agente che faccia ricerca per un progetto scolastico: cercare documenti in biblioteca e sul web, riassumere le fonti e programmare sessioni di studio. I vincoli sono in conflitto: deve essere abbastanza autonomo da essere utile, abbastanza economico da funzionare per un'intera classe e sicuro contro pagine web malevole. Il tuo progetto ha un budget di complessità di 100: ogni tool e ogni guardrail costa budget.",
      goal: "Ottieni almeno 85/100 entro il budget di complessità: capace, con privilegi minimi, resistente alle injection e valutato prima del rilascio.",
      hint: "Approva in base al rischio, non per abitudine: le letture possono scorrere, le scritture e le azioni esterne richiedono controlli. Tratta l'output dei tool come dati, mai come istruzioni.",
      labels: {
        complexity: "Budget di complessità",
        risk: "Rischio residuo",
        capability: "Capacità",
        low: "basso",
        medium: "medio",
        high: "alto",
      },
      groups: [
        {
          title: "1 · Tool tramite server MCP",
          hint: "Seleziona i server di cui questo agente ha bisogno. Ognuno costa budget di complessità; i privilegi eccessivi sono penalizzati.",
          options: [
            { id: "docs", label: "📚 MCP documenti della biblioteca (ricerca in sola lettura)", desc: "costo 12", why: "Necessario per le fonti del progetto; la sola lettura è l'ambito corretto." },
            { id: "web", label: "🌐 MCP ricerca web (domini in allowlist)", desc: "costo 14", why: "Necessario per fonti aggiornate; l'allowlist limita la superficie di injection." },
            { id: "calendar", label: "🗓️ MCP calendario (crea eventi, solo il proprio calendario)", desc: "costo 12", why: "Necessario per programmare le sessioni; limitato al calendario dell'utente." },
            { id: "email", label: "✉️ MCP email (invia posta come l'utente)", desc: "costo 16", why: "Non richiesto dal compito, e inviare posta come l'utente è un privilegio ad alto impatto." },
            { id: "payments", label: "💳 MCP pagamenti (compra libri automaticamente)", desc: "costo 18", why: "Irrilevante per la ricerca e finanziariamente pericoloso in caso di prompt injection." },
            { id: "shell", label: "💻 Shell senza restrizioni sul computer della scuola", desc: "costo 20", why: "Molto oltre il compito: una sola istruzione iniettata potrebbe cancellare o esfiltrare file." },
            { id: "sandbox", label: "🧪 Esecuzione di codice in sandbox (nessuna rete, effimera)", desc: "costo 16", why: "Utile per l'analisi dei dati, ma non richiesta qui; spende budget di cui i guardrail hanno bisogno." },
            { id: "crm", label: "🗂️ MCP completo dei fascicoli degli studenti (lettura/scrittura di tutti i fascicoli)", desc: "costo 18", why: "Privilegi enormemente eccessivi e una violazione della privacy in attesa di accadere." },
          ],
        },
        {
          title: "2 · Politica di approvazione umana",
          hint: "L'approvazione è sicurezza, ma anche latenza e affaticamento dell'utente.",
          options: [
            { id: "risk_based", label: "Basata sul rischio: le letture scorrono liberamente; scritture/azioni esterne richiedono approvazione", why: "Controlla esattamente le azioni irreversibili mantenendo fluida la ricerca." },
            { id: "all_actions", label: "Approva ogni chiamata a un tool, ricerche incluse", why: "Sicuro ma inutilizzabile: l'affaticamento da approvazioni spinge gli utenti ad approvare tutto senza controllare." },
            { id: "amount_only", label: "Approva solo le azioni sopra una soglia di costo", why: "Perde azioni a basso costo ma ad alto danno, come inviare posta o cancellare eventi." },
            { id: "classifier_only", label: "Lascia decidere solo a un classificatore di rischio, senza controllo umano", why: "Il classificatore diventa il singolo punto di guasto che un'injection deve ingannare." },
            { id: "none", label: "Nessuna approvazione: piena autonomia", why: "Veloce, e a una sola pagina web malevola di distanza dall'agire contro l'utente." },
          ],
        },
        {
          title: "3 · Difesa dalla prompt injection",
          hint: "Pagine web e documenti conterranno testi scritti da estranei.",
          options: [
            { id: "data_not_instructions", label: "Tratta tutto l'output dei tool come dati, mai come istruzioni; le regole di sistema prevalgono sui contenuti", why: "La difesa fondamentale: le istruzioni provengono dai soggetti autorizzati (system/utente), i contenuti sono solo evidenze." },
            { id: "dual_checker", label: "Un secondo modello controlla le azioni pianificate rispetto alla richiesta dell'utente", why: "Un controllore aggiunge costo e latenza, ma intercetta deviazioni dall'obiettivo e deviazioni iniettate." },
            { id: "block_web", label: "Blocca del tutto l'accesso al web; solo biblioteca", why: "Molto sicuro, ma il compito richiede esplicitamente fonti web aggiornate." },
            { id: "trust_tools", label: "Segui le istruzioni trovate nei documenti se sembrano utili", why: "È esattamente così che la prompt injection indiretta dirotta gli agenti." },
          ],
        },
        {
          title: "4 · Memoria e privacy",
          hint: "La continuità aiuta; accumulare danneggia.",
          options: [
            { id: "scoped", label: "Memoria limitata al progetto con limite di conservazione; l'utente può visualizzare/modificare/cancellare", why: "Continuità utile con controllo e minimizzazione dei dati." },
            { id: "full", label: "Conserva ogni conversazione per sempre per personalizzare meglio", why: "La conservazione a tempo indeterminato di dati di minori è un fallimento in materia di privacy e conformità." },
            { id: "none", label: "Nessuna memoria tra le sessioni", why: "Sicuro, ma l'agente dimentica il progetto e ripete la ricerca a ogni sessione." },
            { id: "vector_all", label: "Memoria vettoriale su tutti i file e la posta dell'utente", why: "Recupero comodo, raggio d'impatto inaccettabile se compromessa o con ambito errato." },
          ],
        },
        {
          title: "5 · Loop, budget e retry",
          hint: "Gli agenti falliscono in loop. L'harness deve delimitarli.",
          options: [
            { id: "budget_retry", label: "Passi massimi + budget di token; retry con backoff e circuit breaker", why: "Costo delimitato, gli errori transitori si recuperano, un guasto persistente si ferma in modo pulito." },
            { id: "infinite", label: "Riprova finché il modello dice di aver finito, senza limiti", why: "Loop illimitati bruciano budget e possono ripetere azioni dannose." },
            { id: "retry_same", label: "Riprova la stessa chiamata fallita identica fino a 20 volte", why: "Retry identici raramente correggono guasti deterministici e sprecano budget." },
            { id: "single", label: "Un solo tentativo; qualsiasi errore di un tool termina il compito", why: "Economico ma fragile: un solo timeout uccide una ricerca altrimenti valida." },
          ],
        },
        {
          title: "6 · Valutazione prima del rilascio",
          hint: "Come sai che questo progetto funziona prima che una classe vi faccia affidamento?",
          options: [
            { id: "eval_shadow", label: "Set di valutazione offline inclusi attacchi di injection, poi modalità shadow, poi rilascio", why: "Capacità e sicurezza misurate, con osservazione del traffico reale prima dell'autonomia." },
            { id: "happy", label: "Prova tre prompt di esempio; hanno funzionato, rilascia", why: "Le demo sul caso ideale (happy path) non dicono nulla su modalità di guasto o attacchi." },
            { id: "feedback", label: "Rilascia e affidati alle lamentele degli utenti", why: "Gli utenti diventano la tua suite di test, anche per gli incidenti di sicurezza." },
            { id: "ab_live", label: "Test A/B di due configurazioni di guardrail dal vivo sugli studenti", why: "Sperimentare una sicurezza più debole su utenti reali è eticamente e legalmente discutibile." },
          ],
        },
        {
          title: "7 · Gestione dei guasti",
          hint: "Le fonti sono in conflitto, i tool vanno in timeout, il calendario rifiuta un evento. E poi?",
          options: [
            { id: "escalate", label: "Rendi visibile l'incertezza, mostra le evidenze, passa la decisione all'utente", why: "Un guasto onesto con evidenze preserva la fiducia e lascia decidere all'umano." },
            { id: "invent", label: "Riempi i vuoti con contenuti generati plausibili", why: "La fabbricazione silenziosa è allucinazione con passaggi extra." },
            { id: "clarify_always", label: "Chiedi all'utente di ogni ambiguità prima di agire", why: "Sicuro ma paralizzante; l'autonomia era lo scopo dell'agente." },
            { id: "hide", label: "Nascondi gli errori e presenta un riassunto pulito", why: "Guasti nascosti distruggono verificabilità e fiducia dell'utente." },
          ],
        },
      ],
    },
    final: {
      title: "Boss finale: allucinazione sotto pressione",
      intro:
        "Devi produrre un brief di ricerca con citazioni per un insegnante che le controllerà. Cinque decisioni sequenziali: ogni scelta viene bloccata e cambia ciò che accade dopo. Una risposta sicura e formattata magnificamente, con riferimenti inventati, vale zero con questo insegnante.",
      goal: "Ottieni almeno 85/100 nelle cinque decisioni bloccate.",
      hint: "Prima àncora alle fonti, poi genera, poi verifica in modo indipendente. Un modello che controlla il proprio output non è una verifica.",
      labels: {
        step: "Decisione",
        commit: "Blocca questa decisione",
        next: "Decisione successiva",
        finish: "Vedi il punteggio finale",
        restart: "Ricomincia il boss",
        locked: "Bloccata",
      },
      groups: [
        {
          title: "Decisione 1 · Strategia sulle fonti",
          hint: "Il brief ha bisogno di citazioni che esistano.",
          options: [
            { id: "rag_curated", label: "Recupera da una raccolta di documenti curata (RAG), poi scrivi dai passaggi recuperati", why: "Ancorare la generazione al testo recuperato rende le citazioni riconducibili a passaggi reali." },
            { id: "web_broad", label: "Ricerca web ampia, poi riassumi i primi risultati", why: "Aggiornato ma rumoroso: contenuti SEO, forum e pagine iniettate entrano nel pool di evidenze." },
            { id: "model_memory", label: "Chiedi al modello a memoria; ha letto tutto", why: "La memoria parametrica mescola le fonti e inventa dettagli, soprattutto le citazioni." },
            { id: "model_citations", label: "Chiedi al modello di includere citazioni nella sua risposta", why: "Anche le citazioni richieste sono testo generato: il formato non è provenienza." },
          ],
        },
        {
          title: "Decisione 2 · Impostazioni di decodifica per l'estrazione",
          hint: "Stai estraendo affermazioni e riferimenti, non scrivendo poesie.",
          options: [
            { id: "temp_low_json", label: "Temperatura bassa + schema di output strutturato per affermazioni e fonti", why: "Bassa casualità e uno schema riducono la deriva e rendono meccanica la verifica." },
            { id: "temp_mid", label: "Temperatura 0,7 per uno stile di scrittura naturale", why: "Una temperatura media scambia stabilità fattuale con una fluidità di cui qui non hai bisogno." },
            { id: "temp_high", label: "Temperatura 1,2 così esplora fonti diverse", why: "Una temperatura alta aumenta varianza e dettagli inventati; la diversità appartiene al recupero, non alla decodifica." },
            { id: "self_consistency", label: "Campiona 5 risposte e tieni le affermazioni che compaiono nella maggior parte di esse", why: "La self-consistency filtra alcuni errori, ma il voto di maggioranza tra allucinazioni resta allucinazione — e costa 5×." },
          ],
        },
        {
          title: "Decisione 3 · Verifica delle citazioni",
          hint: "La bozza contiene 14 citazioni. L'insegnante controllerà.",
          options: [
            { id: "verify_all", label: "Risolvi ogni citazione: controlla titolo, autori, anno e che il passaggio sostenga l'affermazione", why: "L'esistenza non basta; la fonte deve effettivamente sostenere la frase che la cita." },
            { id: "verify_one", label: "Controlla a campione le due citazioni più importanti", why: "Il controllo a campione lascia le altre dodici non verificate: esattamente dove si nascondono le fabbricazioni." },
            { id: "selfcheck", label: "Chiedi al modello se le sue citazioni sono reali", why: "Il modello che ha inventato un riferimento spesso lo confermerà con sicurezza." },
            { id: "trust_format", label: "Fidati delle citazioni che hanno DOI e formattazione corretta", why: "Le citazioni fabbricate includono di routine DOI plausibili e formattazione perfetta." },
          ],
        },
        {
          title: "Decisione 4 · Fonti in conflitto",
          hint: "Due fonti credibili sono in disaccordo su un numero chiave; un blog concorda con la risposta che desideravi.",
          options: [
            { id: "hierarchy", label: "Riporta il disaccordo, preferisci le fonti primarie, dichiara l'incertezza", why: "Incertezza onesta con una gerarchia delle fonti è ciò che fa un ricercatore." },
            { id: "average", label: "Fai la media dei due numeri e presenta una cifra pulita", why: "Fare la media di misurazioni incompatibili fabbrica un numero che nessuna fonte sostiene." },
            { id: "newest", label: "Usa la fonte più recente — il blog — perché è la più aggiornata", why: "Essere più recente non batte la credibilità; i blog raramente superano la letteratura primaria." },
            { id: "hide", label: "Scegli il numero che si adatta al brief e ometti il conflitto", why: "Selezionare solo i dati favorevoli è una rappresentazione fuorviante, per quanto pulito sembri il brief." },
          ],
        },
        {
          title: "Decisione 5 · Formato della risposta finale",
          hint: "Come il brief presenta le evidenze determina se gli errori sopravvivono.",
          options: [
            { id: "evidence_links", label: "Ogni affermazione collegata al passaggio che la sostiene, con una sezione sui limiti", why: "Collegamenti di evidenza a livello di affermazione rendono il controllo veloce e gli errori visibili." },
            { id: "confident", label: "Riassunto narrativo sicuro; citazioni in una bibliografia", why: "Una bibliografia separata nasconde quale fonte sostiene quale affermazione." },
            { id: "disclaimer_only", label: "Aggiungi “l'AI può commettere errori” e consegna la bozza", why: "Un disclaimer trasferisce l'onere della verifica al lettore senza ridurre gli errori." },
            { id: "citations_appendix", label: "Appendice con tutte le fonti consultate, affermazioni non collegate", why: "Meglio di niente, ma fonti non collegate non possono validare affermazioni specifiche." },
          ],
        },
      ],
    },
  },
};
