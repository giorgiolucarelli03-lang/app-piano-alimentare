/**
 * Strumento di Parsing del PDF Nutrizionale
 * 
 * Estrae il testo da un PDF generato dal nutrizionista tramite PDF.js,
 * mappa gli elementi, capisce la differenza tra nomi e grammature,
 * formatta il file JSON risultante e lo anonimizza.
 */

async function extractTextFromPDF(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        let fullTextItems = [];
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            
            // Ordiniamo gli item in base alla posizione Y, poi X
            // In PDF.js l'origine (0,0) è in basso a sinistra.
            const items = textContent.items.sort((a, b) => {
                if (Math.abs(a.transform[5] - b.transform[5]) > 5) {
                    return b.transform[5] - a.transform[5]; // Y descending (top to bottom)
                }
                return a.transform[4] - b.transform[4]; // X ascending (left to right)
            });
            
            for (let item of items) {
                let text = item.str.trim();
                // Rimuoviamo artefatti o spazi vuoti multipli
                if (text && text.length > 0 && text !== " ") {
                    fullTextItems.push({
                        text: text,
                        x: item.transform[4],
                        y: item.transform[5]
                    });
                }
            }
        }
        
        return fullTextItems;
    } catch (error) {
        console.error("Errore nell'estrazione del PDF:", error);
        throw new Error("Impossibile leggere il file PDF. Assicurati che non sia protetto da password.");
    }
}

function parseDietLines(items) {
    const dayMap = {
        'lunedi': 'lunedi', 'lunedì': 'lunedi', 'lunedi\'': 'lunedi',
        'martedi': 'martedi', 'martedì': 'martedi', 'martedi\'': 'martedi',
        'mercoledi': 'mercoledi', 'mercoledì': 'mercoledi', 'mercoledi\'': 'mercoledi',
        'giovedi': 'giovedi', 'giovedì': 'giovedi', 'gioved': 'giovedi',
        'venerdi': 'venerdi', 'venerdì': 'venerdi', 'venerd': 'venerdi',
        'sabato': 'sabato',
        'domenica': 'domenica'
    };
    
    const mealMap = {
        'colazione': 'colazione',
        'spuntino matt.': 'spuntino_mattina',
        'pranzo': 'pranzo',
        'merenda': 'merenda',
        'cena': 'cena'
    };

    let plan = {};
    let currentDay = null;
    let currentMeal = null;
    let unassignedQuantities = [];
    let inNotes = false;
    let currentNoteId = null;
    let currentFood = null;
    let currentGroupId = 0; // ID gruppo opzioni
    let currentGroupX = null; // X coordinata del gruppo attuale

    
    // Funzione helper per categorizzare
    function guessCategory(foodName) {
        const f = foodName.toLowerCase();
        if (f.includes('pane') || f.includes('pasta') || f.includes('riso') || f.includes('farro') || f.includes('cous') || f.includes('fette') || f.includes('wasa') || f.includes('cracker') || f.includes('gallette') || f.includes('patate') || f.includes('piadina') || f.includes('friselle') || f.includes('avena')) return 'carboidrati';
        if (f.includes('pollo') || f.includes('tacchino') || f.includes('vitello') || f.includes('bresaola') || f.includes('prosciutto') || f.includes('coniglio') || f.includes('rag') || f.includes('hamburger') || f.includes('carne')) return 'carne';
        if (f.includes('pesce') || f.includes('tonno') || f.includes('sgombro') || f.includes('gamberi') || f.includes('vongole') || f.includes('calamari') || f.includes('polpo') || f.includes('seppie') || f.includes('salmone') || f.includes('orata') || f.includes('spigola')) return 'pesce';
        if (f.includes('uova') || f.includes('uovo') || f.includes('albume')) return 'uova';
        if (f.includes('formaggio') || f.includes('mozzarella') || f.includes('feta') || f.includes('primo sale') || f.includes('parmigiano') || f.includes('ricotta') || f.includes('philadelphia') || f.includes('yogurt') || f.includes('grana') || f.includes('latte')) return 'latticini';
        if (f.includes('ceci') || f.includes('fagioli') || f.includes('lenticchie') || f.includes('piselli') || f.includes('legumi') || f.includes('hummus')) return 'legumi';
        if (f.includes('mandorle') || f.includes('noci') || f.includes('crema 100%') || f.includes('anacardi') || f.includes('nocciole') || f.includes('arachidi')) return 'frutta_secca';
        if (f.includes('frutta') || f.includes('mela') || f.includes('banana')) return 'frutta';
        if (f.includes('verdure') || f.includes('insalata') || f.includes('zucchine') || f.includes('melanzane') || f.includes('pomodori') || f.includes('carote') || f.includes('broccoli') || f.includes('spinaci') || f.includes('rucola')) return 'verdura';
        if (f.includes('olio') || f.includes('burro') || f.includes('pesto') || f.includes('maionese')) return 'condimenti';
        if (f.includes('caffè') || f.includes('caffe') || f.includes('the') || f.includes('tè') || f.includes('infuso')) return 'bevande';
        if (f.includes('marmellata') || f.includes('miele') || f.includes('zucchero') || f.includes('cioccolato')) return 'dolci';
        if (f.includes('cereali') || f.includes('barretta') || f.includes('snack')) return 'snack';
        if (f.includes('pasto libero') || f.includes('libero')) return 'libero';
        return 'altro';
    }

    // Inizializza i giorni base
    Object.values(dayMap).forEach(d => {
        if (!plan[d]) plan[d] = {};
    });

    for (let i = 0; i < items.length; i++) {
        let item = items[i];
        let line = item.text.trim();
        let lowerLine = line.toLowerCase();
        let currentX = item.x;
        
        // Controllo se è un giorno
        if (dayMap[lowerLine]) {
            const newDay = dayMap[lowerLine];
            if (newDay === currentDay) {
                // Stesso giorno su pagina successiva: mantieni currentMeal
                // (il pasto potrebbe continuare dalla pagina precedente)
                continue;
            }
            currentDay = newDay;
            currentMeal = null;
            currentFood = null;
            inNotes = false;
            currentNoteId = null;
            unassignedQuantities = [];
            currentGroupId = 0;
            continue;
        }
        
        // Se c'è una parola chiave di stop
        if (lowerLine.includes("indicazioni piano") || lowerLine.includes("indicazioni generali")) {
            break;
        }
        
        if (lowerLine.includes("note agli alimenti")) {
            inNotes = true;
            currentFood = null;
            currentMeal = null;
            currentNoteId = null;
            continue;
        }
        
        // Skip header e rumore, pulizia nomi personali
        if (lowerLine.includes("dott.ssa") || lowerLine.includes("nutrizionista") || lowerLine.includes("consiglia il seguente") || lowerLine.includes("piano alimentare") || lowerLine.includes("=== pagina")) {
            continue;
        }
        
        if (inNotes) {
            if (/^\d{1,2}$/.test(line)) {
                currentNoteId = line;
                if (!plan[currentDay].testoNote) plan[currentDay].testoNote = {};
                plan[currentDay].testoNote[currentNoteId] = "";
            } else if (line === "-" && currentNoteId) {
                // skip hyphen
            } else if (currentNoteId) {
                plan[currentDay].testoNote[currentNoteId] += line + " ";
            }
            continue;
        }
        
        // Correzione typo comuni PDF (solo parole esatte troncate)
        if (line === 'Caff') line = 'Caffè';
        if (line === 'Rag') line = 'Ragù';
        if (line === 'Venerd') line = 'Venerdì';
        lowerLine = line.toLowerCase();
        
        // Controllo Pasto
        if (mealMap[lowerLine]) {
            const newMeal = mealMap[lowerLine];
            if (newMeal === currentMeal) {
                continue; // Il pasto sta continuando su una nuova pagina e l'intestazione è ripetuta
            }
            currentMeal = newMeal;
            currentFood = null;
            unassignedQuantities = [];
            currentGroupId = 0;
            currentGroupX = null;
            if (currentDay && currentMeal && !plan[currentDay][currentMeal]) {
                plan[currentDay][currentMeal] = { alimenti: [], note: [] };
            }
            continue;
        }
        
        if (currentDay && currentMeal) {
            // Nota singola (es: "1" o "2" o "3")
            if (/^\d{1,2}$/.test(line)) {
                plan[currentDay][currentMeal].note.push(line);
                continue;
            }
            
            // Controllo Quantità (es. "100 g", "40 g", "250 g")
            if (/^\d+\s*g$/i.test(line) || /^.* \d+\s*g$/i.test(line)) {
                let qty = line.match(/\d+\s*g/i)[0]; // Estrae "100 g"
                
                if (currentFood) {
                    // Abbiamo un cibo precedente a cui assegnare la quantità
                    plan[currentDay][currentMeal].alimenti.push({
                        nome: currentFood,
                        quantita: qty,
                        categoria: guessCategory(currentFood),
                        gruppoId: currentGroupId
                    });
                    currentFood = null;
                } else {
                    // Abbiamo una quantità senza cibo. La teniamo in coda per assegnarla al prossimo cibo
                    unassignedQuantities.push(qty);
                }
            } 
            else if (lowerLine === "pasto libero") {
                currentGroupId++;
                plan[currentDay][currentMeal].alimenti.push({
                    nome: "PASTO LIBERO",
                    quantita: "-",
                    categoria: "libero",
                    gruppoId: currentGroupId
                });
                currentFood = null;
            }
            else {
                // E' una stringa di testo (nome cibo)
                // Logica Layout a Colonne
                if (currentGroupX === null || currentX < currentGroupX + 50) {
                    // Siamo nella colonna di sinistra (Principale)
                    currentGroupId++;
                    currentGroupX = currentX;
                }
                
                if (unassignedQuantities.length > 0) {
                    // Se c'erano grammature lette *prima* del cibo (bug tipico del layout a 2 colonne)
                    // Assegnamo la prima grammatura trovata a questo cibo
                    let qty = unassignedQuantities.shift();
                    plan[currentDay][currentMeal].alimenti.push({
                        nome: line,
                        quantita: qty,
                        categoria: guessCategory(line),
                        gruppoId: currentGroupId
                    });
                } else {
                    // Salviamo come currentFood in attesa della grammatura
                    if (currentFood) {
                        currentFood += " " + line; // concatena se spezzato
                    } else {
                        currentFood = line;
                    }
                }
            }
        }
    }

    // Se alla fine del parsing c'è un cibo in sospeso, lo aggiungiamo
    if (currentDay && currentMeal && currentFood) {
        let fallbackQty = unassignedQuantities.length > 0 ? unassignedQuantities.shift() : "q.b.";
        plan[currentDay][currentMeal].alimenti.push({
            nome: currentFood,
            quantita: fallbackQty,
            categoria: guessCategory(currentFood),
            gruppoId: currentGroupId
        });
    }

    // Risolvi i testi delle note per ogni pasto e pulisce i giorni vuoti
    for (let day in plan) {
        let hasMeals = false;
        const noteMap = plan[day].testoNote || {};
        
        for (let meal in plan[day]) {
            if (meal === "testoNote") continue;
            
            hasMeals = true;
            if (plan[day][meal].note && plan[day][meal].note.length > 0) {
                // Sostituisci i numeri con i testi effettivi
                plan[day][meal].note = plan[day][meal].note.map(num => {
                    let text = noteMap[num] ? noteMap[num].trim() : "";
                    return text ? `${num} - ${text}` : `Nota ${num}`;
                });
            }
        }
        
        delete plan[day].testoNote;
        
        if (!hasMeals) {
            delete plan[day];
        }
    }
    
    return plan;
}

// Funzione principale esposta all'app
async function processMealPlanPDF(file) {
    const lines = await extractTextFromPDF(file);
    const newPiano = parseDietLines(lines);
    
    // Controlliamo che il parsing abbia prodotto risultati validi
    let daysFound = Object.keys(newPiano).filter(day => Object.keys(newPiano[day]).length > 0);
    if (daysFound.length === 0) {
        throw new Error("Non sono riuscito a trovare alcun giorno (Lunedì, Martedì...) in questo PDF. Il layout potrebbe essere incompatibile.");
    }
    
    return newPiano;
}
