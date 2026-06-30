import json
import re

def parse_meal_plan():
    with open('extracted_text.txt', 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()

    # Clean lines
    new_lines = []
    for line in lines:
        line = line.encode('ascii', 'ignore').decode('ascii').strip()
        if line:
            new_lines.append(line)
    lines = new_lines
    
    plan = {}
    current_day = None
    current_meal = None
    
    # normalize names
    day_map = {
        'Lunedi': 'lunedi',
        'Lunedì': 'lunedi',
        'Martedi': 'martedi',
        'Martedì': 'martedi',
        'Mercoledi': 'mercoledi',
        'Mercoledì': 'mercoledi',
        'Giovedi': 'giovedi',
        'Giovedì': 'giovedi',
        'Gioved': 'giovedi',
        'Venerdi': 'venerdi',
        'Venerdì': 'venerdi',
        'Venerd': 'venerdi',
        'Sabato': 'sabato',
        'Domenica': 'domenica'
    }
    
    meal_map = {
        'Colazione': 'colazione',
        'Spuntino matt.': 'spuntino_mattina',
        'Pranzo': 'pranzo',
        'Merenda': 'merenda',
        'Cena': 'cena'
    }
    
    current_food = None
    in_notes = False
    
    for i in range(len(lines)):
        line = lines[i]
        
        # Check if we hit a day name first, which resets the notes section
        if line in day_map:
            current_day = day_map[line]
            current_meal = None
            current_food = None
            in_notes = False
            if current_day not in plan:
                plan[current_day] = {}
            continue
        
        # fallback for accents
        line_fallback = line.replace('e', 'e').replace('i', 'i')
        if line_fallback in day_map:
            current_day = day_map[line_fallback]
            current_meal = None
            current_food = None
            in_notes = False
            if current_day not in plan:
                plan[current_day] = {}
            continue
            
        # Stop parsing when we hit general notes section
        if "INDICAZIONI PIANO" in line or "INDICAZIONI" in line:
            break
            
        # If we see "Note agli Alimenti", set in_notes to True and stop accumulating food
        if "Note agli Alimenti" in line:
            in_notes = True
            current_food = None
            current_meal = None
            continue
            
        # Skip headers and metadata lines
        if "Dott.ssa" in line or "Nutrizionista" in line or "Consiglia il seguente" in line or "Piano Alimentare" in line or "=== PAGINA" in line:
            continue
            
        # If we are inside the notes section, skip the line
        if in_notes:
            continue
            
        # Clean weird encoding artifacts like Caff
        line = line.replace('Caff', 'Caffè').replace('Rag', 'Ragù').replace('Venerd', 'Venerdì')
            
        if line in meal_map:
            current_meal = meal_map[line]
            current_food = None  # Reset food on meal change to avoid leakage
            if current_day and current_meal:
                plan[current_day][current_meal] = {'alimenti': [], 'note': []}
            continue
            
        # Parse food and weight
        if current_day and current_meal:
            # If line is just a number, it's a note reference
            if re.match(r'^\d+$', line) and len(line) <= 2:
                plan[current_day][current_meal]['note'].append(f"Vedi nota {line}")
                continue
                
            # If line ends with 'g', it's a quantity
            if re.match(r'^.* \d+ g$', line) or re.match(r'^\d+ g$', line):
                if current_food:
                    # try to classify category roughly
                    cat = "altro"
                    f_lower = current_food.lower()
                    if "pane" in f_lower or "pasta" in f_lower or "riso" in f_lower or "farro" in f_lower or "cous" in f_lower or "fette" in f_lower or "wasa" in f_lower or "cracker" in f_lower or "gallette" in f_lower or "patate" in f_lower or "piadina" in f_lower or "friselle" in f_lower:
                        cat = "carboidrati"
                    elif "pollo" in f_lower or "tacchino" in f_lower or "vitello" in f_lower or "bresaola" in f_lower or "prosciutto" in f_lower or "coniglio" in f_lower or "rag" in f_lower or "hamburger" in f_lower:
                        cat = "carne"
                    elif "pesce" in f_lower or "tonno" in f_lower or "sgombro" in f_lower or "gamberi" in f_lower or "vongola" in f_lower or "calamari" in f_lower or "polpo" in f_lower or "seppie" in f_lower or "insalata di mare" in f_lower:
                        cat = "pesce"
                    elif "uova" in f_lower:
                        cat = "uova"
                    elif "formaggio" in f_lower or "mozzarella" in f_lower or "feta" in f_lower or "primo sale" in f_lower or "parmigiano" in f_lower or "ricotta" in f_lower or "philadelphia" in f_lower or "yogurt" in f_lower:
                        cat = "latticini"
                    elif "ceci" in f_lower or "fagioli" in f_lower or "lenticchie" in f_lower or "piselli" in f_lower or "legumi" in f_lower or "hummus" in f_lower:
                        cat = "legumi"
                    elif "mandorle" in f_lower or "noci" in f_lower or "crema 100%" in f_lower:
                        cat = "frutta_secca"
                    elif "frutta" in f_lower:
                        cat = "frutta"
                    elif "verdure" in f_lower or "insalatona" in f_lower:
                        cat = "verdura"
                    elif "olio" in f_lower:
                        cat = "condimenti"
                    
                    plan[current_day][current_meal]['alimenti'].append({
                        'nome': current_food,
                        'quantita': line.strip(),
                        'categoria': cat
                    })
                    current_food = None
                else:
                    pass
            elif line == "PASTO LIBERO":
                plan[current_day][current_meal]['alimenti'].append({
                        'nome': "PASTO LIBERO",
                        'quantita': "-",
                        'categoria': "libero"
                    })
                current_food = None
            elif line == "Note agli Alimenti":
                # We reached notes section, skip this line
                pass
            else:
                if current_food:
                    current_food += " " + line
                else:
                    current_food = line

    # Write JS file
    js_content = f"const pianoAlimentare = {json.dumps(plan, indent=2, ensure_ascii=False)};\n"
    
    # Add notes anonimized
    js_content += """
const noteDettagliate = {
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
};

const noteGenerali = [
  "I pesi si riferiscono agli alimenti PESATI SEMPRE A CRUDO.",
  "Bere almeno 1,5-2 litri di acqua al giorno. NO bibite zuccherate o alcolici.",
  "Il quantitativo di verdura è indicativo (consigliate 2 porzioni al giorno).",
  "Spezie e erbe aromatiche vivamente consigliate.",
  "Durante i pasti fuori casa privilegiare cotture semplici e condimenti leggeri.",
  "Metodi di cottura: piastra, vapore, acqua, forno. Olio aggiunto sempre a crudo."
];
"""

    with open('js/data.js', 'w', encoding='utf-8') as f:
        f.write(js_content)
    print("data.js generated successfully!")

if __name__ == '__main__':
    parse_meal_plan()
