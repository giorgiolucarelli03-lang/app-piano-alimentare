import json

colazione = [
    {"nome": "Caffè", "quantita": "40 g", "categoria": "bevande"},
    {"nome": "The verde", "quantita": "250 g", "categoria": "bevande"},
    {"nome": "Pane integrale", "quantita": "70 g", "categoria": "carboidrati"},
    {"nome": "Fette biscottate integrali", "quantita": "40 g", "categoria": "carboidrati"},
    {"nome": "Pancakes allo yogurt", "quantita": "40 g", "categoria": "carboidrati"},
    {"nome": "marmellata", "quantita": "25 g", "categoria": "dolci"},
    {"nome": "Miele", "quantita": "20 g", "categoria": "dolci"},
    {"nome": "Prosciutto crudo San Daniele magro", "quantita": "30 g", "categoria": "carne"},
    {"nome": "Tacchino - fesa", "quantita": "30 g", "categoria": "carne"},
    {"nome": "Uova", "quantita": "50 g", "categoria": "uova"},
    {"nome": "Mandorle", "quantita": "20 g", "categoria": "frutta_secca"},
    {"nome": "Noci", "quantita": "15 g", "categoria": "frutta_secca"},
    {"nome": "Crema 100% Frutta secca", "quantita": "10 g", "categoria": "frutta_secca"}
]

spuntino = [
    {"nome": "Frutta fresca", "quantita": "200 g", "categoria": "frutta"},
    {"nome": "Mandorle", "quantita": "20 g", "categoria": "frutta_secca"},
    {"nome": "Noci", "quantita": "15 g", "categoria": "frutta_secca"}
]

merenda_standard = [
    {"nome": "Frutta fresca", "quantita": "200 g", "categoria": "frutta"}
]

cena_standard_carne = [
    {"nome": "Hamburger tacchino/pollo", "quantita": "200 g", "categoria": "carne"},
    {"nome": "Tacchino - petto", "quantita": "200 g", "categoria": "carne"},
    {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
    {"nome": "Pane integrale", "quantita": "60 g", "categoria": "carboidrati"},
    {"nome": "Cracker Integrali", "quantita": "40 g", "categoria": "carboidrati"},
    {"nome": "Wasa integrali", "quantita": "40 g", "categoria": "carboidrati"},
    {"nome": "Gallette di Riso Integrale", "quantita": "40 g", "categoria": "carboidrati"},
    {"nome": "Olio di oliva extravergine", "quantita": "10 g", "categoria": "condimenti"}
]

# Note: Using notes exact as extracted (or clean)
# We don't need to put the note indices perfectly if we don't have them all mapped perfectly, 
# but we can try to include the generic ones.

piano = {
    "lunedi": {
        "colazione": {"alimenti": colazione, "note": ["Vedi nota 1", "Vedi nota 2", "Vedi nota 3"]},
        "spuntino_mattina": {"alimenti": spuntino, "note": []},
        "pranzo": {
            "alimenti": [
                {"nome": "Pasta di semola", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Riso Basmati", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Pane integrale", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Ceci Precotti", "quantita": "110 g", "categoria": "legumi"},
                {"nome": "Fagioli borlotti precotti", "quantita": "100 g", "categoria": "legumi"},
                {"nome": "Piselli precotti", "quantita": "150 g", "categoria": "legumi"},
                {"nome": "Lenticchie precotte", "quantita": "120 g", "categoria": "legumi"},
                {"nome": "Tonno al naturale", "quantita": "80 g", "categoria": "pesce"},
                {"nome": "Sgombro al naturale", "quantita": "80 g", "categoria": "pesce"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Olio di oliva extravergine", "quantita": "15 g", "categoria": "condimenti"}
            ],
            "note": ["Vedi nota 4", "Vedi nota 5", "Vedi nota 6", "Vedi nota 7", "Vedi nota 8", "Vedi nota 9", "Vedi nota 10"]
        },
        "merenda": {
            "alimenti": [
                {"nome": "Frutta fresca", "quantita": "200 g", "categoria": "frutta"},
                {"nome": "Cereali da colazione", "quantita": "30 g", "categoria": "snack"}
            ],
            "note": ["Vedi nota 11"]
        },
        "cena": {
            "alimenti": cena_standard_carne,
            "note": ["Vedi nota 12", "Vedi nota 13", "Vedi nota 14"]
        }
    },
    "martedi": {
        "colazione": {"alimenti": colazione, "note": []},
        "spuntino_mattina": {"alimenti": spuntino, "note": []},
        "pranzo": {
            "alimenti": [
                {"nome": "Riso Basmati", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Pane integrale", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Ceci Precotti", "quantita": "110 g", "categoria": "legumi"},
                {"nome": "Fagioli borlotti precotti", "quantita": "100 g", "categoria": "legumi"},
                {"nome": "Piselli precotti", "quantita": "150 g", "categoria": "legumi"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Olio di oliva extravergine", "quantita": "15 g", "categoria": "condimenti"},
                {"nome": "Mozzarelline", "quantita": "100 g", "categoria": "latticini"}
            ],
            "note": ["Vedi nota 1"]
        },
        "merenda": {"alimenti": merenda_standard, "note": []},
        "cena": {
            "alimenti": [
                {"nome": "Uova", "quantita": "200 g", "categoria": "uova"},
                {"nome": "Vitello - magro", "quantita": "150 g", "categoria": "carne"},
                {"nome": "Pesce", "quantita": "200 g", "categoria": "pesce"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Pane integrale", "quantita": "60 g", "categoria": "carboidrati"},
                {"nome": "Cracker Integrali", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Wasa integrali", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Gallette di Riso Integrale", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Olio di oliva extravergine", "quantita": "10 g", "categoria": "condimenti"}
            ],
            "note": ["Vedi nota 2", "Vedi nota 3", "Vedi nota 4"]
        }
    },
    "mercoledi": {
        "colazione": {"alimenti": colazione, "note": []},
        "spuntino_mattina": {"alimenti": spuntino, "note": []},
        "pranzo": {
            "alimenti": [
                {"nome": "Pasta di semola", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Riso Basmati", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Pane integrale", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Tonno al naturale", "quantita": "80 g", "categoria": "pesce"},
                {"nome": "Sgombro al naturale", "quantita": "80 g", "categoria": "pesce"},
                {"nome": "Uova", "quantita": "100 g", "categoria": "uova"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Olio di oliva extravergine", "quantita": "15 g", "categoria": "condimenti"}
            ],
            "note": ["Vedi nota 1"]
        },
        "merenda": {
            "alimenti": [
                {"nome": "Frutta fresca", "quantita": "200 g", "categoria": "frutta"},
                {"nome": "Yogurt Greco Bianco Magro", "quantita": "170 g", "categoria": "latticini"},
                {"nome": "Cereali da colazione", "quantita": "30 g", "categoria": "snack"}
            ],
            "note": []
        },
        "cena": {
            "alimenti": [
                {"nome": "Tacchino - petto", "quantita": "200 g", "categoria": "carne"},
                {"nome": "Hamburger tacchino/pollo", "quantita": "200 g", "categoria": "carne"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Pane integrale", "quantita": "60 g", "categoria": "carboidrati"},
                {"nome": "Cracker Integrali", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Wasa integrali", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Gallette di Riso Integrale", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Olio di oliva extravergine", "quantita": "10 g", "categoria": "condimenti"}
            ],
            "note": []
        }
    },
    "giovedi": {
        "colazione": {"alimenti": colazione, "note": []},
        "spuntino_mattina": {"alimenti": spuntino, "note": []},
        "pranzo": {
            "alimenti": [
                {"nome": "Pane integrale", "quantita": "90 g", "categoria": "carboidrati"},
                {"nome": "Pasta di semola", "quantita": "90 g", "categoria": "carboidrati"},
                {"nome": "Pollo - petto", "quantita": "150 g", "categoria": "carne"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Insalatona (lattuga,rucola,pomodori,cetrioli etc)", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Olio di oliva extravergine", "quantita": "15 g", "categoria": "condimenti"}
            ],
            "note": ["Vedi nota 1"]
        },
        "merenda": {"alimenti": merenda_standard, "note": []},
        "cena": {
            "alimenti": [
                {"nome": "Spiedini calamari e gamberi", "quantita": "300 g", "categoria": "pesce"},
                {"nome": "Insalata di mare", "quantita": "250 g", "categoria": "pesce"},
                {"nome": "Pesce", "quantita": "200 g", "categoria": "pesce"},
                {"nome": "Seppie", "quantita": "300 g", "categoria": "pesce"},
                {"nome": "Calamari freschi", "quantita": "300 g", "categoria": "pesce"},
                {"nome": "Polpo", "quantita": "300 g", "categoria": "pesce"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Patate", "quantita": "200 g", "categoria": "carboidrati"},
                {"nome": "Pane integrale", "quantita": "60 g", "categoria": "carboidrati"},
                {"nome": "Cracker Integrali", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Wasa integrali", "quantita": "50 g", "categoria": "carboidrati"},
                {"nome": "Gallette di Riso Integrale", "quantita": "40 g", "categoria": "carboidrati"},
                {"nome": "Olio di oliva extravergine", "quantita": "10 g", "categoria": "condimenti"}
            ],
            "note": ["Vedi nota 2", "Vedi nota 3", "Vedi nota 4"]
        }
    },
    "venerdi": {
        "colazione": {"alimenti": colazione, "note": []},
        "spuntino_mattina": {"alimenti": spuntino, "note": []},
        "pranzo": {
            "alimenti": [
                {"nome": "Pasta di semola", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Riso Basmati", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Pane integrale", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Tonno al naturale", "quantita": "80 g", "categoria": "pesce"},
                {"nome": "Sgombro al naturale", "quantita": "80 g", "categoria": "pesce"},
                {"nome": "Mozzarelline", "quantita": "100 g", "categoria": "latticini"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Insalatona (lattuga,rucola,pomodori,cetrioli etc)", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Olio di oliva extravergine", "quantita": "15 g", "categoria": "condimenti"}
            ],
            "note": []
        },
        "merenda": {
            "alimenti": [
                {"nome": "Barretta Kellogs", "quantita": "1", "categoria": "snack"}
            ],
            "note": []
        },
        "cena": {
            "alimenti": [
                {"nome": "Bresaola", "quantita": "80 g", "categoria": "carne"},
                {"nome": "Tacchino - fesa", "quantita": "80 g", "categoria": "carne"},
                {"nome": "Prosciutto crudo San Daniele magro", "quantita": "80 g", "categoria": "carne"},
                {"nome": "Fiocchi di formaggio magro", "quantita": "150 g", "categoria": "latticini"},
                {"nome": "Mozzarella", "quantita": "120 g", "categoria": "latticini"},
                {"nome": "Tacchino - petto", "quantita": "150 g", "categoria": "carne"},
                {"nome": "Pollo - petto", "quantita": "150 g", "categoria": "carne"},
                {"nome": "Coniglio - carne magra", "quantita": "150 g", "categoria": "carne"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Piadina Integrale ViviVerde Coop", "quantita": "75 g", "categoria": "carboidrati"},
                {"nome": "Pane integrale", "quantita": "80 g", "categoria": "carboidrati"},
                {"nome": "Wasa integrali", "quantita": "50 g", "categoria": "carboidrati"},
                {"nome": "Cracker Integrali", "quantita": "50 g", "categoria": "carboidrati"},
                {"nome": "Gallette di Riso Integrale", "quantita": "50 g", "categoria": "carboidrati"},
                {"nome": "Olio di oliva extravergine", "quantita": "10 g", "categoria": "condimenti"}
            ],
            "note": []
        }
    },
    "sabato": {
        "colazione": {"alimenti": colazione, "note": []},
        "spuntino_mattina": {"alimenti": spuntino, "note": []},
        "pranzo": {
            "alimenti": [
                {"nome": "Pasta di semola", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Riso Basmati", "quantita": "100 g", "categoria": "carboidrati"},
                {"nome": "Fagioli borlotti precotti", "quantita": "100 g", "categoria": "legumi"},
                {"nome": "Ceci Precotti", "quantita": "110 g", "categoria": "legumi"},
                {"nome": "Pesto alla Genovese", "quantita": "20 g", "categoria": "condimenti"},
                {"nome": "Parmigiano", "quantita": "20 g", "categoria": "latticini"},
                {"nome": "Verdure", "quantita": "150 g", "categoria": "verdura"},
                {"nome": "Mozzarelline", "quantita": "100 g", "categoria": "latticini"},
                {"nome": "Olio di oliva extravergine", "quantita": "15 g", "categoria": "condimenti"}
            ],
            "note": ["Vedi nota 1"]
        },
        "merenda": {"alimenti": merenda_standard, "note": []},
        "cena": {
            "alimenti": [
                {"nome": "PASTO LIBERO", "quantita": "-", "categoria": "libero"}
            ],
            "note": ["Vedi nota 2"]
        }
    },
    "domenica": {
        "colazione": {"alimenti": colazione, "note": []},
        "spuntino_mattina": {"alimenti": spuntino, "note": []},
        "pranzo": {
            "alimenti": [
                {"nome": "PASTO LIBERO", "quantita": "-", "categoria": "libero"}
            ],
            "note": []
        },
        "merenda": {"alimenti": merenda_standard, "note": []},
        "cena": {
            "alimenti": cena_standard_carne,
            "note": []
        }
    }
}

noteDettagliate = {
  "1_colazione": "Portata facoltativa. The verde biologico in foglie o bustine in acqua non bollente. Non usare zucchero. Ammessi dolcificanti di origine vegetale come Stevia o Eritritolo.",
  "2_colazione": "Ricetta Pancakes per una porzione: 40 gr di farina di avena, 100 ml di albume (circa 2 uova), 70 gr di yogurt bianco greco.",
  "3_colazione": "La frutta secca (mandorle, noci, ecc.) si riferisce alla parte edibile senza guscio. Al naturale (non tostati/salati). 5g di mandorle = 4-5 mandorle. 5g noci = 2-3 noci.",
  "4_pranzo": "Esempio Piatti: Pasta con tonno e pomodoro; Riso con verdure e tonno; Pasta e legumi; Pasta con pesto di spinacini, piselli e pomodorini; Insalatona di riso/farro/orzo/cous cous con ceci o fagiolini ecc. Anche in versione 'insalatona'.",
  "5_pranzo": "Qualora si optasse per insalatona: Rucola, pomodorini, ceci. Spinacini, carote e fagioli. Insalata iceberg, pomodorini, cetrioli e tonno.",
  "6_pranzo": "Peso riferito al legume in scatola parzialmente cotto. Sciacquare abbondantemente per eliminare sale. Non aggiungere sale, si a spezie. Cuocere/passare in padella anche se precotti.",
  "7_pranzo": "Il peso dei piselli precotti coincide con quelli surgelati/freschi.",
  "8_pranzo": "Peso riferito al legume secco crudo. Cuocere a lungo, preferibilmente con bicarbonato o semi di finocchio. Lenticchie rosse decorticate se si hanno difficoltà digestive.",
  "9_pranzo": "Da preferire pesce conservato in vetro o fresco.",
  "10_pranzo": "Olio a crudo. 5g = 1 cucchiaino, 10g = 1 cucchiaio, 15g = 1.5 cucchiaio. Distribuire tra le portate.",
  "11_merenda": "Cereali integrali non glassati o soffiato di farro/riso.",
  "12_cena": "Esempio Piatti: Petto pollo/tacchino piastrato; Insalatona pollo/limone/rosmarino; Insalatona pollo/curry/carote; Insalata spinaci/funghi/bocconcini pollo all'arancia.",
  "13_cena": "Hamburger home made (2 pax): 300g macinato pollo/tacchino, 15g parmigiano, cipolla/prezzemolo, sale, pepe. Cuocere alla griglia.",
  "14_cena": "Verdure da accompagnamento a scelta: bietole, spinaci, carciofi, finocchio, lattuga, sedano, radicchio, valeriana, zucchine, melanzane, peperoni ecc. Quantità indicativa (150-200g).",
  "1_martedi": "Esempio Piatti: Pasta fredda con pomodorini/rucola/parmigiano, o carote/primo sale, o pasta al pomodoro, crema di verdure e ricotta.",
  "2_martedi": "Preferire uova bio. 50-60g = 1 uovo. Esempio: uova tegamino o frittata. Aggiungere alla portata 100ml di albume.",
  "3_martedi": "Esempio Piatti: Fettine vitello in padella con pomodoro e origano, o con salvia.",
  "4_martedi": "Pesce bianco/azzurro anche surgelato. Cotture semplici (vapore, cartoccio). Pesce in scatola: sciacquare molto e non aggiungere sale.",
  "1_mercoledi": "Da preferire il pesce conservato in vetro o fresco.",
  "1_giovedi": "Esempio: riso con verdure e pollo, insalatona di verdure con pollo e pane.",
  "2_giovedi": "Circa 4 spiedini.",
  "3_giovedi": "Esempio Piatti: Insalatona polpo/seppie con pomodori rucola; polpo piastrato o in padella con pomodoro.",
  "4_giovedi": "Peso riferito a patate crude. Meglio dolci (IG più basso). Cuocere al forno o lesse.",
  "1_sabato": "2 Cucchiai di pesto.",
  "2_sabato": "Pasto Libero: evitare troppe portate differenti. Esempi: 1) primo+secondo, 2) secondo+dolce, 3) antipasto+primo, 4) pizza o sushi."
}

noteGenerali = [
  "I pesi si riferiscono agli alimenti PESATI SEMPRE A CRUDO.",
  "Bere almeno 1,5-2 litri di acqua al giorno. NO bibite zuccherate o alcolici.",
  "Il quantitativo di verdura è indicativo (consigliate 2 porzioni al giorno).",
  "Spezie e erbe aromatiche vivamente consigliate.",
  "Durante i pasti fuori casa privilegiare cotture semplici e condimenti leggeri.",
  "Metodi di cottura: piastra, vapore, acqua, forno. Olio aggiunto sempre a crudo."
]

js_content = f"const pianoAlimentare = {json.dumps(piano, indent=2, ensure_ascii=False)};\n"
js_content += f"const noteDettagliate = {json.dumps(noteDettagliate, indent=2, ensure_ascii=False)};\n"
js_content += f"const noteGenerali = {json.dumps(noteGenerali, indent=2, ensure_ascii=False)};\n"

with open('js/data.js', 'w', encoding='utf-8') as f:
    f.write(js_content)
print("js/data.js correctly generated and saved.")
