import type { Lang, Quiz } from "../types";

const q = (question: string, options: [string, string, string], correct: number, explain: string): Quiz => ({ q: question, options, correct, explain });

/**
 * Extra quiz questions for the Base path: 2 additional questions per
 * lesson and language, on top of the one already in base.ts.
 */
export const QUIZ_BASE: Record<string, Record<Lang, Quiz[]>> = {
  "what-is-ai": {
    en: [
      q("Your phone unlocks when it sees your face. How?", ["It learned patterns of your face from examples", "It knows you and likes you", "It guesses randomly until it opens"], 0, "Exactly! It learned the pattern of your face from examples — no magic, just patterns."),
      q("An AI says a photo is “85% cat”. What does that mean?", ["The photo is 85% made of cat", "It counted 85 cats in the photo", "It is quite sure, but it is still a guess"], 2, "Well spotted! The percentage shows how sure the guess is — and guesses can be wrong."),
    ],
    it: [
      q("Il telefono si sblocca quando vede la tua faccia. Come fa?", ["Ha imparato gli schemi della tua faccia dagli esempi", "Ti conosce e gli stai simpatico", "Indovina a caso finché si apre"], 0, "Esatto! Ha imparato lo schema della tua faccia dagli esempi: niente magia, solo schemi."),
      q("Un'AI dice che una foto è «gatto all'85%». Cosa significa?", ["La foto è fatta per l'85% di gatto", "Ha contato 85 gatti nella foto", "È abbastanza sicura, ma resta un'ipotesi"], 2, "Ben visto! La percentuale dice quanto è sicura l'ipotesi — e le ipotesi possono sbagliare."),
    ],
    de: [
      q("Dein Handy entsperrt sich, wenn es dein Gesicht sieht. Wie?", ["Es hat Muster deines Gesichts aus Beispielen gelernt", "Es kennt dich und mag dich", "Es rät zufällig, bis es sich öffnet"], 0, "Genau! Es hat das Muster deines Gesichts aus Beispielen gelernt — keine Magie, nur Muster."),
      q("Eine KI sagt, ein Foto sei „85 % Katze“. Was heißt das?", ["Das Foto besteht zu 85 % aus Katze", "Sie hat 85 Katzen auf dem Foto gezählt", "Sie ist ziemlich sicher, aber es bleibt eine Vermutung"], 2, "Gut erkannt! Die Prozentzahl zeigt, wie sicher die Vermutung ist — und Vermutungen können falsch sein."),
    ],
  },
  "data-everywhere": {
    en: [
      q("Which of these can be data for an AI?", ["Only numbers in a maths book", "Photos, clicks, songs and words", "Only things written on paper"], 1, "Right! Almost anything a computer can store can become data for AI."),
      q("A music app suggests songs similar to ones you replay. What did it learn from?", ["Your listening data", "Your dreams", "The colour of your phone"], 0, "Yes! Which songs you replay or skip is data — and the app finds patterns in it."),
    ],
    it: [
      q("Quali di queste cose possono essere dati per un'AI?", ["Solo i numeri in un libro di matematica", "Foto, clic, canzoni e parole", "Solo cose scritte su carta"], 1, "Giusto! Quasi tutto ciò che un computer può salvare può diventare un dato per l'AI."),
      q("Un'app musicale suggerisce canzoni simili a quelle che riascolti. Da cosa ha imparato?", ["Dai dati del tuo ascolto", "Dai tuoi sogni", "Dal colore del tuo telefono"], 0, "Sì! Quali canzoni riascolti o salti sono dati — e l'app ci trova degli schemi."),
    ],
    de: [
      q("Was davon kann Daten für eine KI sein?", ["Nur Zahlen in einem Mathebuch", "Fotos, Klicks, Lieder und Wörter", "Nur Dinge auf Papier"], 1, "Richtig! Fast alles, was ein Computer speichern kann, kann Daten für KI werden."),
      q("Eine Musik-App schlägt Lieder vor, die denen ähneln, die du wiederholst. Woraus hat sie gelernt?", ["Aus deinen Hördaten", "Aus deinen Träumen", "Aus der Farbe deines Handys"], 0, "Ja! Welche Lieder du wiederholst oder überspringst, sind Daten — und die App findet darin Muster."),
    ],
  },
  "labels": {
    en: [
      q("A photo of a cat is wrongly labelled “dog”. What can happen?", ["Nothing, labels do not matter", "The AI may learn the wrong pattern", "The photo becomes a dog"], 1, "Good thinking! Wrong labels teach wrong patterns, so careful labelling really matters."),
      q("Who usually attaches labels to examples?", ["The examples label themselves", "Nobody — labels are not needed", "People, often one example at a time"], 2, "Exactly! Labelling is real human work, sometimes for millions of examples."),
    ],
    it: [
      q("Una foto di gatto è etichettata per sbaglio «cane». Cosa può succedere?", ["Niente, le etichette non contano", "L'AI potrebbe imparare lo schema sbagliato", "La foto diventa un cane"], 1, "Buona osservazione! Etichette sbagliate insegnano schemi sbagliati: etichettare bene conta davvero."),
      q("Chi attacca di solito le etichette agli esempi?", ["Gli esempi si etichettano da soli", "Nessuno: le etichette non servono", "Le persone, spesso un esempio alla volta"], 2, "Esatto! Etichettare è un vero lavoro umano, a volte per milioni di esempi."),
    ],
    de: [
      q("Ein Katzenfoto ist falsch als „Hund“ beschriftet. Was kann passieren?", ["Nichts, Beschriftungen zählen nicht", "Die KI könnte das falsche Muster lernen", "Das Foto wird ein Hund"], 1, "Gut gedacht! Falsche Beschriftungen lehren falsche Muster — sorgfältiges Beschriften zählt wirklich."),
      q("Wer hängt normalerweise Beschriftungen an Beispiele?", ["Die Beispiele beschriften sich selbst", "Niemand — Beschriftungen braucht man nicht", "Menschen, oft ein Beispiel nach dem anderen"], 2, "Genau! Beschriften ist echte menschliche Arbeit, manchmal für Millionen Beispiele."),
    ],
  },
  "patterns": {
    en: [
      q("Dark clouds often come before rain. What can AI do with that pattern?", ["Promise it will rain for sure", "Guess that rain is likely", "Stop the rain"], 1, "Yes! Patterns let AI make smart guesses — likely, but never a promise."),
      q("Students who carry umbrellas often arrive with wet shoes. What does that show?", ["Umbrellas make shoes wet", "A pattern: both go with rainy days", "AI should ban umbrellas"], 1, "Brilliant! Both go together because of the rain — a pattern is not always a cause."),
    ],
    it: [
      q("Le nuvole scure spesso precedono la pioggia. Cosa può fare l'AI con questo schema?", ["Promettere che pioverà di sicuro", "Ipotizzare che la pioggia è probabile", "Fermare la pioggia"], 1, "Sì! Gli schemi permettono all'AI ipotesi intelligenti: probabili, ma mai una promessa."),
      q("Gli studenti con l'ombrello spesso arrivano con le scarpe bagnate. Cosa mostra?", ["Gli ombrelli bagnano le scarpe", "Uno schema: entrambe le cose vanno con la pioggia", "L'AI dovrebbe vietare gli ombrelli"], 1, "Ottimo! Vanno insieme a causa della pioggia: uno schema non è sempre una causa."),
    ],
    de: [
      q("Dunkle Wolken kommen oft vor Regen. Was kann KI mit diesem Muster tun?", ["Versprechen, dass es sicher regnet", "Vermuten, dass Regen wahrscheinlich ist", "Den Regen stoppen"], 1, "Ja! Muster erlauben der KI kluge Vermutungen — wahrscheinlich, aber nie ein Versprechen."),
      q("Schüler mit Regenschirm kommen oft mit nassen Schuhen an. Was zeigt das?", ["Regenschirme machen Schuhe nass", "Ein Muster: beides gehört zu Regentagen", "KI sollte Regenschirme verbieten"], 1, "Stark! Beides gehört wegen des Regens zusammen — ein Muster ist nicht immer eine Ursache."),
    ],
  },
  "training": {
    en: [
      q("Why does training use so many examples?", ["To make the computer tired", "Many examples with small corrections make guesses better", "One example is always enough"], 1, "Right! Like practising a sport: many tries, small fixes, big improvement."),
      q("After training on cat and dog photos, the AI sees a new cat photo. What does it do?", ["It looks for that exact photo in training", "It refuses, because the photo is new", "It uses the patterns it learned to guess"], 2, "Exactly! Training teaches patterns, so new examples can be guessed too."),
    ],
    it: [
      q("Perché l'allenamento usa così tanti esempi?", ["Per stancare il computer", "Tanti esempi con piccole correzioni migliorano le ipotesi", "Un esempio basta sempre"], 1, "Giusto! Come allenarsi in uno sport: tanti tentativi, piccole correzioni, grande miglioramento."),
      q("Dopo l'allenamento su foto di gatti e cani, l'AI vede una nuova foto di gatto. Cosa fa?", ["Cerca quella foto esatta nell'allenamento", "Si rifiuta, perché la foto è nuova", "Usa gli schemi imparati per fare un'ipotesi"], 2, "Esatto! L'allenamento insegna schemi, così anche esempi nuovi si possono indovinare."),
    ],
    de: [
      q("Warum nutzt Training so viele Beispiele?", ["Um den Computer müde zu machen", "Viele Beispiele mit kleinen Korrekturen machen Vermutungen besser", "Ein Beispiel reicht immer"], 1, "Richtig! Wie beim Sport: viele Versuche, kleine Korrekturen, große Verbesserung."),
      q("Nach dem Training mit Katzen- und Hundefotos sieht die KI ein neues Katzenfoto. Was tut sie?", ["Sie sucht genau dieses Foto im Training", "Sie weigert sich, weil das Foto neu ist", "Sie nutzt die gelernten Muster zum Raten"], 2, "Genau! Training lehrt Muster, also lassen sich auch neue Beispiele erraten."),
    ],
  },
  "test-set": {
    en: [
      q("An AI scores 100% in training but only 55% on new examples. What probably happened?", ["It memorised the training answers", "It learned the pattern perfectly", "The test was too easy"], 0, "Spot on! A big gap like that is the sign of memorising, not really learning."),
      q("What must test examples be like to check real learning?", ["The same ones used in training", "New ones the AI has never seen, with labels to check", "Examples without any labels"], 1, "Yes! Hidden, labelled examples are the honest exam for an AI."),
    ],
    it: [
      q("Un'AI fa 100% in allenamento ma solo 55% su esempi nuovi. Cosa è probabilmente successo?", ["Ha memorizzato le risposte dell'allenamento", "Ha imparato lo schema perfettamente", "Il test era troppo facile"], 0, "Perfetto! Un divario così grande è il segno della memorizzazione, non del vero apprendimento."),
      q("Come devono essere gli esempi di test per controllare il vero apprendimento?", ["Gli stessi usati nell'allenamento", "Nuovi, mai visti dall'AI, con etichette per controllare", "Esempi senza etichette"], 1, "Sì! Esempi nascosti ed etichettati sono l'esame onesto per un'AI."),
    ],
    de: [
      q("Eine KI schafft 100 % im Training, aber nur 55 % bei neuen Beispielen. Was ist wahrscheinlich passiert?", ["Sie hat die Trainingsantworten auswendig gelernt", "Sie hat das Muster perfekt gelernt", "Der Test war zu leicht"], 0, "Genau! So eine große Lücke ist das Zeichen für Auswendiglernen, nicht echtes Lernen."),
      q("Wie müssen Testbeispiele sein, um echtes Lernen zu prüfen?", ["Dieselben wie im Training", "Neue, die die KI nie sah, mit Beschriftungen zum Prüfen", "Beispiele ganz ohne Beschriftungen"], 1, "Ja! Versteckte, beschriftete Beispiele sind die ehrliche Prüfung für eine KI."),
    ],
  },
  "features": {
    en: [
      q("To tell a lemon from a banana, which clues help most?", ["The shop they came from", "Colour and shape", "The day you bought them"], 1, "Nice! Colour and shape really differ — that is what a good feature does."),
      q("What can happen if you give AI lots of useless clues?", ["It always gets smarter", "Nothing can ever go wrong", "It can get confused and guess worse"], 2, "Exactly! Useless clues are like judging a book by its cover colour — they mislead."),
    ],
    it: [
      q("Per distinguere un limone da una banana, quali indizi aiutano di più?", ["Il negozio da cui vengono", "Colore e forma", "Il giorno in cui li hai comprati"], 1, "Bene! Colore e forma differiscono davvero: è questo che fa una buona caratteristica."),
      q("Cosa può succedere se dai all'AI tanti indizi inutili?", ["Diventa sempre più intelligente", "Non può mai andare storto nulla", "Può confondersi e indovinare peggio"], 2, "Esatto! Gli indizi inutili sono come giudicare un libro dal colore della copertina: fuorviano."),
    ],
    de: [
      q("Um eine Zitrone von einer Banane zu unterscheiden, welche Hinweise helfen am meisten?", ["Der Laden, aus dem sie kommen", "Farbe und Form", "Der Tag, an dem du sie gekauft hast"], 1, "Gut! Farbe und Form unterscheiden sich wirklich — das macht ein gutes Merkmal."),
      q("Was kann passieren, wenn du der KI viele nutzlose Hinweise gibst?", ["Sie wird immer klüger", "Es kann nie etwas schiefgehen", "Sie kann verwirrt werden und schlechter raten"], 2, "Genau! Nutzlose Hinweise sind wie ein Buch nach der Umschlagfarbe zu beurteilen — sie täuschen."),
    ],
  },
  "mistakes": {
    en: [
      q("During training, the AI's errors get smaller and smaller. What does that mean?", ["It is learning from its mistakes", "It is getting tired", "The data is disappearing"], 0, "Yes! Shrinking errors are the footprint of learning — keep going, AI!"),
      q("Why does training measure how wrong a guess is, not just right or wrong?", ["To know how big an adjustment to make", "To make the AI feel bad", "It makes no difference"], 0, "Clever! A very wrong guess needs a bigger nudge than a nearly-right one."),
    ],
    it: [
      q("Durante l'allenamento, gli errori dell'AI diventano sempre più piccoli. Cosa significa?", ["Sta imparando dai suoi errori", "Si sta stancando", "I dati stanno sparendo"], 0, "Sì! Errori che si riducono sono l'impronta dell'apprendimento: continua così, AI!"),
      q("Perché l'allenamento misura quanto è sbagliata un'ipotesi, non solo giusto o sbagliato?", ["Per sapere quanto grande deve essere la correzione", "Per far sentire male l'AI", "Non fa nessuna differenza"], 0, "Astuto! Un'ipotesi molto sbagliata ha bisogno di una spinta più grande di una quasi giusta."),
    ],
    de: [
      q("Im Training werden die Fehler der KI immer kleiner. Was heißt das?", ["Sie lernt aus ihren Fehlern", "Sie wird müde", "Die Daten verschwinden"], 0, "Ja! Schrumpfende Fehler sind die Fußspur des Lernens — weiter so, KI!"),
      q("Warum misst das Training, wie falsch eine Vermutung ist, nicht nur richtig oder falsch?", ["Um zu wissen, wie groß die Korrektur sein muss", "Um die KI schlecht fühlen zu lassen", "Es macht keinen Unterschied"], 0, "Klug! Eine sehr falsche Vermutung braucht einen größeren Schubs als eine fast richtige."),
    ],
  },
  "knn": {
    en: [
      q("With k=3, the neighbours vote: 2 dogs, 1 cat. What does KNN predict?", ["Cat", "Dog", "A tie, so nothing"], 1, "Right! The majority wins the vote — 2 dogs beat 1 cat."),
      q("Why can k=1 be risky in KNN?", ["Voting takes too long", "k=1 is not allowed", "One odd neighbour can mislead the whole answer"], 2, "Exactly! One strange example can trick k=1; a small group vote is safer."),
    ],
    it: [
      q("Con k=3, i vicini votano: 2 cani, 1 gatto. Cosa prevede KNN?", ["Gatto", "Cane", "Pareggio, quindi niente"], 1, "Giusto! La maggioranza vince il voto: 2 cani battono 1 gatto."),
      q("Perché k=1 può essere rischioso in KNN?", ["Votare richiede troppo tempo", "k=1 non è permesso", "Un vicino strano può ingannare tutta la risposta"], 2, "Esatto! Un esempio strano può ingannare k=1; il voto di un piccolo gruppo è più sicuro."),
    ],
    de: [
      q("Mit k=3 stimmen die Nachbarn ab: 2 Hunde, 1 Katze. Was sagt KNN voraus?", ["Katze", "Hund", "Unentschieden, also nichts"], 1, "Richtig! Die Mehrheit gewinnt die Abstimmung — 2 Hunde schlagen 1 Katze."),
      q("Warum kann k=1 bei KNN riskant sein?", ["Abstimmen dauert zu lange", "k=1 ist nicht erlaubt", "Ein seltsamer Nachbar kann die ganze Antwort täuschen"], 2, "Genau! Ein seltsames Beispiel kann k=1 täuschen; eine kleine Gruppenabstimmung ist sicherer."),
    ],
  },
  "decision-tree": {
    en: [
      q("In a decision tree, what is a “leaf”?", ["A decoration on the tree", "The final answer at the end of the questions", "The first question"], 1, "Yes! You follow yes/no branches until a leaf gives you the answer."),
      q("A huge tree gets every training example right but fails on new ones. What went wrong?", ["It memorised instead of learning clear questions", "Trees should never ask questions", "The leaves fell off"], 0, "Spot on! Too-big trees can memorise — short, clear trees often work best."),
    ],
    it: [
      q("In un albero decisionale, cos'è una «foglia»?", ["Una decorazione dell'albero", "La risposta finale alla fine delle domande", "La prima domanda"], 1, "Sì! Segui i rami sì/no finché una foglia ti dà la risposta."),
      q("Un albero enorme azzecca ogni esempio di allenamento ma fallisce su quelli nuovi. Cosa è andato storto?", ["Ha memorizzato invece di imparare domande chiare", "Gli alberi non dovrebbero mai fare domande", "Le foglie sono cadute"], 0, "Perfetto! Alberi troppo grandi possono memorizzare: alberi corti e chiari spesso funzionano meglio."),
    ],
    de: [
      q("Was ist ein „Blatt“ in einem Entscheidungsbaum?", ["Eine Dekoration am Baum", "Die endgültige Antwort am Ende der Fragen", "Die erste Frage"], 1, "Ja! Du folgst den Ja/Nein-Zweigen, bis ein Blatt dir die Antwort gibt."),
      q("Ein riesiger Baum trifft jedes Trainingsbeispiel, versagt aber bei neuen. Was ging schief?", ["Er hat auswendig gelernt statt klare Fragen zu lernen", "Bäume sollten nie Fragen stellen", "Die Blätter sind abgefallen"], 0, "Genau! Zu große Bäume können auswendig lernen — kurze, klare Bäume funktionieren oft am besten."),
    ],
  },
  "clustering": {
    en: [
      q("You sort a box of mixed LEGO by colour and shape, with nobody telling you the groups. That is like…", ["Clustering", "Labelling", "Deleting data"], 0, "Exactly! Grouping similar things without labels is clustering."),
      q("AI groups songs by tempo, then by instruments, and gets different groups. Why?", ["The AI is broken", "Songs cannot be grouped", "Groups depend on the features you choose"], 2, "Great insight! Different clues, different groups — that is how clustering works."),
    ],
    it: [
      q("Riordini una scatola di LEGO misti per colore e forma, senza che nessuno ti dica i gruppi. È come…", ["Il clustering", "L'etichettatura", "Cancellare i dati"], 0, "Esatto! Raggruppare cose simili senza etichette è clustering."),
      q("L'AI raggruppa le canzoni per ritmo, poi per strumenti, e ottiene gruppi diversi. Perché?", ["L'AI è rotta", "Le canzoni non si possono raggruppare", "I gruppi dipendono dalle caratteristiche scelte"], 2, "Ottima intuizione! Indizi diversi, gruppi diversi: così funziona il clustering."),
    ],
    de: [
      q("Du sortierst eine Kiste gemischter LEGO-Steine nach Farbe und Form, ohne dass dir jemand die Gruppen sagt. Das ist wie …", ["Clustering", "Beschriften", "Daten löschen"], 0, "Genau! Ähnliche Dinge ohne Beschriftungen gruppieren ist Clustering."),
      q("Die KI gruppiert Songs nach Tempo, dann nach Instrumenten, und bekommt andere Gruppen. Warum?", ["Die KI ist kaputt", "Songs lassen sich nicht gruppieren", "Gruppen hängen von den gewählten Merkmalen ab"], 2, "Tolle Einsicht! Andere Hinweise, andere Gruppen — so funktioniert Clustering."),
    ],
  },
  "prediction": {
    en: [
      q("On hotter days an ice-cream stand sells more. Tomorrow will be very hot. What does AI predict?", ["Fewer ice creams than usual", "Many ice creams will sell", "Ice cream will melt into soup"], 1, "Yes! It learned the link between heat and sales from past days."),
      q("AI predicted 20 minutes for a trip, but a traffic jam made it 45. What does that show?", ["Predictions are best guesses, not promises", "AI must never predict again", "The trip did not happen"], 0, "Right! The future can surprise us — predictions are smart guesses, not promises."),
    ],
    it: [
      q("Nelle giornate più calde un chiosco vende più gelati. Domani farà molto caldo. Cosa prevede l'AI?", ["Meno gelati del solito", "Si venderanno tanti gelati", "Il gelato si scioglierà in zuppa"], 1, "Sì! Ha imparato il legame tra caldo e vendite dai giorni passati."),
      q("L'AI ha previsto 20 minuti per un viaggio, ma un ingorgo l'ha portato a 45. Cosa mostra?", ["Le previsioni sono le migliori ipotesi, non promesse", "L'AI non deve mai più prevedere", "Il viaggio non è avvenuto"], 0, "Giusto! Il futuro può sorprenderci: le previsioni sono ipotesi intelligenti, non promesse."),
    ],
    de: [
      q("An heißeren Tagen verkauft ein Eisstand mehr. Morgen wird es sehr heiß. Was sagt die KI voraus?", ["Weniger Eis als sonst", "Es wird viel Eis verkauft", "Das Eis schmilzt zu Suppe"], 1, "Ja! Sie hat den Zusammenhang zwischen Hitze und Verkäufen aus vergangenen Tagen gelernt."),
      q("Die KI sagte 20 Minuten für eine Fahrt voraus, aber ein Stau machte 45 daraus. Was zeigt das?", ["Vorhersagen sind beste Vermutungen, keine Versprechen", "KI darf nie wieder vorhersagen", "Die Fahrt hat nicht stattgefunden"], 0, "Richtig! Die Zukunft kann uns überraschen — Vorhersagen sind kluge Vermutungen, keine Versprechen."),
    ],
  },
  "neural-network": {
    en: [
      q("In a network recognising faces, what do the first layers usually spot?", ["Whole faces right away", "Simple things like lines and colours", "People's names"], 1, "Yes! Layers build up: lines first, then eyes and noses, then the whole face."),
      q("A friend says: “A neural network thinks and feels like a brain.” What is true?", ["Yes, it has feelings", "Only on weekends", "No — it is maths inspired by brains, with no thoughts or feelings"], 2, "Well said! Inspired by brains, but it is numbers passing through layers."),
    ],
    it: [
      q("In una rete che riconosce volti, cosa vedono di solito i primi strati?", ["Volti interi subito", "Cose semplici come linee e colori", "I nomi delle persone"], 1, "Sì! Gli strati costruiscono passo passo: prima linee, poi occhi e nasi, poi il volto intero."),
      q("Un amico dice: «Una rete neurale pensa e sente come un cervello». Cosa è vero?", ["Sì, ha sentimenti", "Solo nei weekend", "No: è matematica ispirata ai cervelli, senza pensieri né sentimenti"], 2, "Ben detto! Ispirata ai cervelli, ma sono numeri che passano tra strati."),
    ],
    de: [
      q("Was sehen die ersten Schichten in einem Netz, das Gesichter erkennt, normalerweise?", ["Ganze Gesichter sofort", "Einfache Dinge wie Linien und Farben", "Die Namen der Menschen"], 1, "Ja! Schichten bauen auf: erst Linien, dann Augen und Nasen, dann das ganze Gesicht."),
      q("Ein Freund sagt: „Ein neuronales Netz denkt und fühlt wie ein Gehirn.“ Was stimmt?", ["Ja, es hat Gefühle", "Nur am Wochenende", "Nein — es ist Mathe, inspiriert von Gehirnen, ohne Gedanken oder Gefühle"], 2, "Gut gesagt! Von Gehirnen inspiriert, aber es sind Zahlen, die durch Schichten laufen."),
    ],
  },
  "pixels": {
    en: [
      q("You zoom far into a phone photo and see tiny coloured squares. Those are…", ["Pixels — the picture as a grid of numbers", "Tiny windows in the phone", "Small robots painting the photo"], 0, "Exactly! That grid of pixel numbers is all the AI ever sees."),
      q("AI says “cat!” for a photo. What did it really look at?", ["The cat's feelings", "Patterns in pixel numbers, like pointy ears", "The photo's file name"], 1, "Right! Edges and shapes in the numbers — it sees numbers, not meanings."),
    ],
    it: [
      q("Ingrandisci molto una foto sul telefono e vedi quadratini colorati. Sono…", ["Pixel: l'immagine come griglia di numeri", "Finestrine nel telefono", "Piccoli robot che dipingono la foto"], 0, "Esatto! Quella griglia di numeri-pixel è tutto ciò che l'AI vede."),
      q("L'AI dice «gatto!» per una foto. Cosa ha davvero guardato?", ["I sentimenti del gatto", "Schemi nei numeri-pixel, come le orecchie a punta", "Il nome del file della foto"], 1, "Giusto! Bordi e forme nei numeri: vede numeri, non significati."),
    ],
    de: [
      q("Du zoomst weit in ein Handyfoto und siehst winzige farbige Quadrate. Das sind …", ["Pixel — das Bild als Zahlenraster", "Winzige Fenster im Handy", "Kleine Roboter, die das Foto malen"], 0, "Genau! Dieses Raster aus Pixelzahlen ist alles, was die KI je sieht."),
      q("Die KI sagt „Katze!“ zu einem Foto. Was hat sie wirklich angeschaut?", ["Die Gefühle der Katze", "Muster in Pixelzahlen, wie spitze Ohren", "Den Dateinamen des Fotos"], 1, "Richtig! Kanten und Formen in den Zahlen — sie sieht Zahlen, keine Bedeutungen."),
    ],
  },
  "next-word": {
    en: [
      q("Your phone keyboard suggests the next word while you type. A big language model…", ["Does the same trick, much better, for whole paragraphs", "Reads your mind", "Phones a friend for every word"], 0, "Yes! Same idea, much bigger: guess the next word, again and again."),
      q("A writing AI produces a smooth, confident sentence that is false. How can that happen?", ["Smooth sentences are always true", "It wanted to trick you on purpose", "It guesses likely-sounding words, not checked facts"], 2, "Spot on! Fluent does not mean true — it is still guessing word by word."),
    ],
    it: [
      q("La tastiera del telefono suggerisce la prossima parola mentre scrivi. Un grande modello linguistico…", ["Fa lo stesso trucco, molto meglio, per interi paragrafi", "Ti legge nel pensiero", "Chiama un amico per ogni parola"], 0, "Sì! Stessa idea, molto più grande: indovinare la prossima parola, ancora e ancora."),
      q("Un'AI che scrive produce una frase scorrevole e sicura ma falsa. Come può succedere?", ["Le frasi scorrevoli sono sempre vere", "Voleva ingannarti di proposito", "Indovina parole che suonano probabili, non fatti verificati"], 2, "Perfetto! Scorrevole non significa vero: sta sempre indovinando parola per parola."),
    ],
    de: [
      q("Deine Handytastatur schlägt beim Tippen das nächste Wort vor. Ein großes Sprachmodell …", ["Macht denselben Trick, viel besser, für ganze Absätze", "Liest deine Gedanken", "Ruft für jedes Wort einen Freund an"], 0, "Ja! Gleiche Idee, viel größer: das nächste Wort raten, immer wieder."),
      q("Eine schreibende KI erzeugt einen flüssigen, sicheren Satz, der falsch ist. Wie kann das passieren?", ["Flüssige Sätze sind immer wahr", "Sie wollte dich absichtlich täuschen", "Sie rät wahrscheinlich klingende Wörter, keine geprüften Fakten"], 2, "Genau! Flüssig heißt nicht wahr — sie rät immer noch Wort für Wort."),
    ],
  },
  "generative": {
    en: [
      q("You ask generative AI for “a robot drinking lemonade”. What does it do?", ["Finds a real photo of that exact robot", "Mixes learned patterns into a brand-new picture", "Draws it with a pencil"], 1, "Yes! Familiar patterns, new combination — like a cook inventing a dish."),
      q("An AI picture looks amazing, but the person has six fingers. What is the lesson?", ["AI pictures are always perfect", "Always check what generative AI makes", "Six fingers is the new fashion"], 1, "Ha, exactly! Generative AI can be amazing and weird — checking is your superpower."),
    ],
    it: [
      q("Chiedi all'AI generativa «un robot che beve limonata». Cosa fa?", ["Trova una vera foto di quel robot esatto", "Mescola schemi imparati in un'immagine nuovissima", "Lo disegna con una matita"], 1, "Sì! Schemi familiari, combinazione nuova: come un cuoco che inventa un piatto."),
      q("Un'immagine AI sembra fantastica, ma la persona ha sei dita. Qual è la lezione?", ["Le immagini AI sono sempre perfette", "Controlla sempre ciò che crea l'AI generativa", "Sei dita è la nuova moda"], 1, "Ah, esatto! L'AI generativa può essere fantastica e strana: controllare è il tuo superpotere."),
    ],
    de: [
      q("Du bittest generative KI um „einen Roboter, der Limonade trinkt“. Was tut sie?", ["Sie findet ein echtes Foto genau dieses Roboters", "Sie mischt gelernte Muster zu einem brandneuen Bild", "Sie zeichnet ihn mit einem Bleistift"], 1, "Ja! Vertraute Muster, neue Kombination — wie ein Koch, der ein Gericht erfindet."),
      q("Ein KI-Bild sieht toll aus, aber die Person hat sechs Finger. Was ist die Lehre?", ["KI-Bilder sind immer perfekt", "Prüfe immer, was generative KI macht", "Sechs Finger sind die neue Mode"], 1, "Ha, genau! Generative KI kann toll und seltsam sein — Prüfen ist deine Superkraft."),
    ],
  },
  "prompts": {
    en: [
      q("Your prompt “Tell me stuff about space” gave a boring answer. What helps most?", ["Typing it in capital letters", "Adding details: topic, who it is for, length, style", "Asking the exact same thing again"], 1, "Right! Clear details mean the AI does not have to guess what you want."),
      q("The AI's answer misses what you wanted. What is a smart next step?", ["Give up on AI forever", "Blame the computer screen", "Improve the prompt and try again"], 2, "Yes! Prompting is a loop: ask, check, improve, retry — you are in charge."),
    ],
    it: [
      q("Il tuo prompt «Dimmi cose sullo spazio» ha dato una risposta noiosa. Cosa aiuta di più?", ["Scriverlo in maiuscolo", "Aggiungere dettagli: argomento, per chi è, lunghezza, stile", "Chiedere esattamente la stessa cosa di nuovo"], 1, "Giusto! Dettagli chiari significano che l'AI non deve indovinare cosa vuoi."),
      q("La risposta dell'AI non è ciò che volevi. Qual è una mossa intelligente?", ["Abbandonare l'AI per sempre", "Dare la colpa allo schermo del computer", "Migliorare il prompt e riprovare"], 2, "Sì! Il prompt è un giro: chiedi, controlla, migliora, riprova — comandi tu."),
    ],
    de: [
      q("Dein Prompt „Erzähl mir Sachen über den Weltraum“ gab eine langweilige Antwort. Was hilft am meisten?", ["Ihn in Großbuchstaben tippen", "Details hinzufügen: Thema, für wen, Länge, Stil", "Genau dasselbe noch einmal fragen"], 1, "Richtig! Klare Details bedeuten, die KI muss nicht raten, was du willst."),
      q("Die Antwort der KI trifft nicht, was du wolltest. Was ist ein kluger nächster Schritt?", ["KI für immer aufgeben", "Dem Computerbildschirm die Schuld geben", "Den Prompt verbessern und es erneut versuchen"], 2, "Ja! Prompten ist eine Schleife: fragen, prüfen, verbessern, wiederholen — du hast das Sagen."),
    ],
  },
  "hallucinations": {
    en: [
      q("AI invents a book title and author that do not exist, sounding totally sure. That is…", ["A hallucination", "A secret real book", "Proof AI knows everything"], 0, "Exactly! Confident invention is a hallucination — checking keeps you safe."),
      q("Why does a confident tone not prove an AI answer is true?", ["Confidence is a style it learned; it guesses likely words", "Confident answers are always false", "Tone has nothing to do with words"], 0, "Well reasoned! Sounding right and being right are two different things."),
    ],
    it: [
      q("L'AI inventa un titolo di libro e un autore che non esistono, con totale sicurezza. È…", ["Un'allucinazione", "Un vero libro segreto", "La prova che l'AI sa tutto"], 0, "Esatto! Un'invenzione sicura di sé è un'allucinazione: controllare ti protegge."),
      q("Perché un tono sicuro non prova che una risposta AI sia vera?", ["La sicurezza è uno stile imparato; indovina parole probabili", "Le risposte sicure sono sempre false", "Il tono non c'entra con le parole"], 0, "Ben ragionato! Suonare giusto ed essere giusto sono due cose diverse."),
    ],
    de: [
      q("Die KI erfindet einen Buchtitel und Autor, die es nicht gibt, und klingt total sicher. Das ist …", ["Eine Halluzination", "Ein geheimes echtes Buch", "Der Beweis, dass KI alles weiß"], 0, "Genau! Sicheres Erfinden ist eine Halluzination — Prüfen hält dich sicher."),
      q("Warum beweist ein sicherer Ton nicht, dass eine KI-Antwort wahr ist?", ["Sicherheit ist ein gelernter Stil; sie rät wahrscheinliche Wörter", "Sichere Antworten sind immer falsch", "Ton hat nichts mit Wörtern zu tun"], 0, "Gut begründet! Richtig klingen und richtig sein sind zwei verschiedene Dinge."),
    ],
  },
  "bias": {
    en: [
      q("Training photos mostly show group A, so the AI works badly for group B. This unfairness is called…", ["Bias", "Clustering", "A prompt"], 0, "Right! When data is unfair, the AI can copy that unfairness — that is bias."),
      q("What helps make an AI fairer?", ["Hiding the test results", "Training it only on one group", "Fairer data and testing it for everyone"], 2, "Yes! Fair data plus testing for everyone is how bias gets fixed."),
    ],
    it: [
      q("Le foto di allenamento mostrano soprattutto il gruppo A, così l'AI funziona male per il gruppo B. Questa ingiustizia si chiama…", ["Bias", "Clustering", "Prompt"], 0, "Giusto! Quando i dati sono ingiusti, l'AI può copiare quell'ingiustizia: è il bias."),
      q("Cosa aiuta a rendere un'AI più giusta?", ["Nascondere i risultati dei test", "Allenarla solo su un gruppo", "Dati più equi e test su tutti"], 2, "Sì! Dati equi più test per tutti: così si corregge il bias."),
    ],
    de: [
      q("Trainingsfotos zeigen meist Gruppe A, also funktioniert die KI schlecht für Gruppe B. Diese Unfairness heißt …", ["Bias", "Clustering", "Ein Prompt"], 0, "Richtig! Sind Daten unfair, kann die KI diese Unfairness kopieren — das ist Bias."),
      q("Was hilft, eine KI fairer zu machen?", ["Die Testergebnisse verstecken", "Sie nur mit einer Gruppe trainieren", "Fairere Daten und Tests für alle"], 2, "Ja! Faire Daten plus Tests für alle — so wird Bias behoben."),
    ],
  },
  "safety": {
    en: [
      q("Which use of AI helps you learn maths best?", ["Copying the final answer", "Asking it to explain the steps, then trying yourself", "Letting it do all your homework"], 1, "Exactly! AI as a learning buddy beats AI as a shortcut — and its answer might be wrong anyway."),
      q("A chatbot asks for a private photo of you. What should you do?", ["Send it, chats are totally private", "Not send it — chats can be stored and reviewed", "Send two photos"], 1, "Smart and safe! Private things stay private, even with a friendly chatbot."),
    ],
    it: [
      q("Quale uso dell'AI ti aiuta a imparare meglio la matematica?", ["Copiare la risposta finale", "Chiederle di spiegare i passi, poi provare tu", "Lasciarle fare tutti i compiti"], 1, "Esatto! L'AI come compagna di studio batte l'AI scorciatoia — e la sua risposta potrebbe comunque essere sbagliata."),
      q("Un chatbot ti chiede una tua foto privata. Cosa dovresti fare?", ["Mandarla, le chat sono totalmente private", "Non mandarla: le chat possono essere salvate e riviste", "Mandare due foto"], 1, "Intelligente e sicuro! Le cose private restano private, anche con un chatbot gentile."),
    ],
    de: [
      q("Welche KI-Nutzung hilft dir am besten, Mathe zu lernen?", ["Die Endantwort kopieren", "Sie die Schritte erklären lassen, dann selbst versuchen", "Sie alle Hausaufgaben machen lassen"], 1, "Genau! KI als Lernpartner schlägt KI als Abkürzung — und ihre Antwort könnte sowieso falsch sein."),
      q("Ein Chatbot bittet dich um ein privates Foto von dir. Was solltest du tun?", ["Es schicken, Chats sind total privat", "Es nicht schicken — Chats können gespeichert und geprüft werden", "Zwei Fotos schicken"], 1, "Klug und sicher! Private Dinge bleiben privat, auch bei einem freundlichen Chatbot."),
    ],
  },
};
