// Dati dei giorni in Italiano
const dayNamesIT = {
  lunedi: { short: 'Lun', long: 'Lunedì' },
  martedi: { short: 'Mar', long: 'Martedì' },
  mercoledi: { short: 'Mer', long: 'Mercoledì' },
  giovedi: { short: 'Gio', long: 'Giovedì' },
  venerdi: { short: 'Ven', long: 'Venerdì' },
  sabato: { short: 'Sab', long: 'Sabato' },
  domenica: { short: 'Dom', long: 'Domenica' }
};

const dayList = ['lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato', 'domenica'];

const mealIcons = {
  colazione: 'coffee',
  spuntino_mattina: 'cookie',
  pranzo: 'lunch_dining',
  merenda: 'eco',
  cena: 'flatware'
};

const mealTitles = {
  colazione: 'Colazione',
  spuntino_mattina: 'Spuntino Mattina',
  pranzo: 'Pranzo',
  merenda: 'Merenda',
  cena: 'Cena'
};

const catNamesIT = {
  carboidrati: 'Carboidrati',
  carne: 'Carne',
  pesce: 'Pesce',
  uova: 'Uova',
  latticini: 'Latticini',
  legumi: 'Legumi',
  frutta: 'Frutta',
  frutta_secca: 'Frutta Secca',
  verdura: 'Verdura',
  condimenti: 'Olio e Condimenti',
  libero: 'Pasto Libero',
  bevande: 'Bevande',
  dolci: 'Dolci',
  snack: 'Snack',
  altro: 'Altro'
};

// Stato dell'applicazione
let currentDay = getTodayDayKey();
let activeView = 'view-daily';
let currentUser = localStorage.getItem('currentUser') || null;
let currentPiano = pianoAlimentare;
let isUsingCustomPlan = false;
let userChoices = {};

// Carica i dati dell'utente attivo o del Guest
function loadUserData() {
  if (currentUser) {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const user = users[currentUser];
    if (user) {
      if (user.customPiano) {
        currentPiano = user.customPiano;
        isUsingCustomPlan = true;
      } else {
        currentPiano = pianoAlimentare;
        isUsingCustomPlan = false;
      }
      userChoices = user.userChoices || {};
      localStorage.setItem('userChoices', JSON.stringify(userChoices));
      localStorage.setItem('customPiano', currentPiano ? JSON.stringify(currentPiano) : '');
      return;
    }
  }
  
  // Ospite / Guest
  const savedPlan = localStorage.getItem('customPiano');
  if (savedPlan) {
    try {
      currentPiano = JSON.parse(savedPlan);
      isUsingCustomPlan = true;
    } catch(e) {
      currentPiano = pianoAlimentare;
      isUsingCustomPlan = false;
    }
  } else {
    currentPiano = pianoAlimentare;
    isUsingCustomPlan = false;
  }
  userChoices = JSON.parse(localStorage.getItem('userChoices')) || {};
}

// Salva la scelta dell'alternativa (swap)
function saveUserChoice(day, mealKey, groupId, selectedOptionName) {
  const choiceKey = `${day}_${mealKey}_group${groupId}`;
  
  if (currentUser) {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    if (users[currentUser]) {
      if (!users[currentUser].userChoices) users[currentUser].userChoices = {};
      users[currentUser].userChoices[choiceKey] = selectedOptionName;
      localStorage.setItem('users', JSON.stringify(users));
      userChoices = users[currentUser].userChoices;
      localStorage.setItem('userChoices', JSON.stringify(userChoices));
    }
  } else {
    const choices = JSON.parse(localStorage.getItem('userChoices')) || {};
    choices[choiceKey] = selectedOptionName;
    localStorage.setItem('userChoices', JSON.stringify(choices));
    userChoices = choices;
  }
}

// Trova il giorno corrente della settimana
function getTodayDayKey() {
  const dayIndex = new Date().getDay(); // 0 = Domenica, 1 = Lunedì, ...
  const mapping = {
    0: 'domenica',
    1: 'lunedi',
    2: 'martedi',
    3: 'mercoledi',
    4: 'giovedi',
    5: 'venerdi',
    6: 'sabato'
  };
  return mapping[dayIndex] || 'lunedi';
}

// Inizializzazione al caricamento
document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  
  setupTheme();
  setupNavigation();
  setupDaySelector();
  setupConverter();
  setupShoppingView();
  renderProfileSection();
  
  // Try to initialize settings
  if (typeof initSettings === 'function') {
    initSettings();
  }
  
  // Renderizzazione iniziale
  renderDailyMeals(currentDay);
  renderWeeklyGrid();
  
  // Seleziona il giorno corretto nella vista spesa inizialmente
  document.getElementById('shopping-days-selector').querySelectorAll('input').forEach(checkbox => {
    if (checkbox.value === currentDay) {
      checkbox.checked = true;
    }
  });
});

// Gestione Tema (Chiaro / Scuro)
function setupTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme') || 'light';
  
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    themeToggle.querySelector('.material-symbols-rounded').textContent = 'light_mode';
  }
  
  themeToggle.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.querySelector('.material-symbols-rounded').textContent = isDark ? 'light_mode' : 'dark_mode';
    
    // Cambia il colore del tema della barra di stato mobile (PWA)
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#0f172a' : '#386641');
    }
  });
}

// Gestione Navigazione Bottom Bar
function setupNavigation() {
  const navItems = document.querySelectorAll('.bottom-nav .nav-item');
  const views = document.querySelectorAll('.view');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetView = item.getAttribute('data-target');
      if (!targetView) return;
      
      // Cambia stato bottone
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // Cambia vista
      views.forEach(view => view.classList.remove('active'));
      document.getElementById(targetView).classList.add('active');
      
      activeView = targetView;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // Se si va su spesa o settimanale, aggiorna
      if (targetView === 'view-shopping') {
        generateShoppingList();
      }
    });
  });
}

// Selettore del giorno (Vista Giornaliera)
function setupDaySelector() {
  const daySelector = document.getElementById('day-selector');
  daySelector.innerHTML = '';
  
  dayList.forEach(day => {
    const activeClass = day === currentDay ? 'active' : '';
    const btn = document.createElement('button');
    btn.className = `day-btn ${activeClass}`;
    btn.dataset.day = day;
    btn.innerHTML = `
      <span class="day-short">${dayNamesIT[day].short}</span>
      <span class="day-dot"></span>
    `;
    
    btn.addEventListener('click', () => {
      document.querySelectorAll('.day-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentDay = day;
      renderDailyMeals(currentDay);
    });
    
    daySelector.appendChild(btn);
  });
  
  // Scorri il selettore per mostrare il giorno attivo (mobile scroll)
  const activeBtn = daySelector.querySelector('.active');
  if (activeBtn) {
    daySelector.scrollLeft = activeBtn.offsetLeft - daySelector.offsetWidth / 2 + activeBtn.offsetWidth / 2;
  }
}

// Renderizzazione Pasti Giornalieri
function renderDailyMeals(day) {
  const mealsContainer = document.getElementById('meals-container');
  mealsContainer.innerHTML = '';
  
  const dayData = currentPiano[day];
  if (!dayData) {
    mealsContainer.innerHTML = '<p class="empty-state">Nessun piano disponibile per questo giorno.</p>';
    return;
  }
  
  // Usa la variabile globale userChoices (già caricata da loadUserData)
  
  const mealsOrder = ['colazione', 'spuntino_mattina', 'pranzo', 'merenda', 'cena'];
  
  mealsOrder.forEach(mealKey => {
    const meal = dayData[mealKey];
    if (!meal) return;
    
    const mealCard = document.createElement('div');
    mealCard.className = 'meal-card animate-fade-in';
    
    // Header pasto
    const hasNotes = meal.note && meal.note.length > 0;
    const noteBadge = hasNotes 
      ? `<button class="meal-note-badge" data-meal="${mealKey}" data-day="${day}">
           <span class="material-symbols-rounded">notes</span> Note
         </button>` 
      : '';
      
    // Raggruppamento per Gruppo (Opzioni)
    const groupedAlimenti = {};
    (meal.alimenti || []).forEach(a => {
        let groupId = a.gruppoId;
        if (groupId === undefined) {
            groupId = a.categoria || 'altro'; // fallback per dati vecchi
        }
        if (!groupedAlimenti[groupId]) groupedAlimenti[groupId] = [];
        groupedAlimenti[groupId].push(a);
    });

    let foodListHtml = '';
    
    Object.keys(groupedAlimenti).forEach(groupId => {
        const options = groupedAlimenti[groupId];
        let selectedIndex = 0;
        
        // Controllo scelta utente
        const choiceKey = `${day}_${mealKey}_group${groupId}`;
        if (userChoices[choiceKey] !== undefined) {
            const foundIdx = options.findIndex(o => o.nome === userChoices[choiceKey]);
            if (foundIdx !== -1) selectedIndex = foundIdx;
        }
        
        const selectedFood = options[selectedIndex];
        const hasOptions = options.length > 1;
        
        const isLibero = selectedFood.categoria === 'libero' || selectedFood.nome === 'PASTO LIBERO';
        const catClass = `cat-${selectedFood.categoria || 'altro'}`;
        const catName = catNamesIT[selectedFood.categoria || 'altro'] || selectedFood.categoria;
        
        const optionsData = encodeURIComponent(JSON.stringify(options));
        
        const swapButton = hasOptions 
            ? `<button class="swap-btn" data-day="${day}" data-meal="${mealKey}" data-group="${groupId}" data-options="${optionsData}" data-selected="${selectedIndex}">
                 <span class="material-symbols-rounded">swap_horiz</span>
               </button>`
            : '';
            
        foodListHtml += `
          <li class="food-item">
            <div class="food-info-block">
              <span class="category-indicator ${catClass}" title="${catName}"></span>
              <span class="food-name ${isLibero ? 'pasto-libero' : ''}">${selectedFood.nome}</span>
              ${swapButton}
            </div>
            <span class="food-qty">${selectedFood.quantita}</span>
          </li>
        `;
    });
      
    mealCard.innerHTML = `
      <div class="meal-header">
        <div class="meal-title-group">
          <span class="material-symbols-rounded meal-icon">${mealIcons[mealKey] || 'restaurant'}</span>
          <h3 class="meal-title">${mealTitles[mealKey] || mealKey}</h3>
        </div>
        ${noteBadge}
      </div>
      <div class="meal-content">
        <ul class="food-list">
          ${foodListHtml}
        </ul>
      </div>
    `;
    
    if (hasNotes) {
      const noteButton = mealCard.querySelector('.meal-note-badge');
      noteButton.addEventListener('click', (e) => {
        e.stopPropagation();
        openNoteModal(day, mealKey, meal.note);
      });
    }
    
    const swapBtns = mealCard.querySelectorAll('.swap-btn');
    swapBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const d = btn.dataset.day;
        const m = btn.dataset.meal;
        const g = btn.dataset.group;
        const opts = JSON.parse(decodeURIComponent(btn.dataset.options));
        const selIdx = parseInt(btn.dataset.selected);
        openSwapModal(d, m, g, opts, selIdx);
      });
    });
    
    mealsContainer.appendChild(mealCard);
  });
}

// Funzione di lookup delle note con fallback
function getNoteContent(noteStr, dayKey, mealKey) {
  // Se la nota contiene già il testo estrapolato dal PDF (es. "1 - Testo")
  if (noteStr.includes(" - ")) return noteStr;
  
  const match = noteStr.match(/\d+/);
  if (!match) return noteStr;
  const num = match[0];
  
  const key1 = `${num}_${mealKey}`;
  const key2 = `${num}_${dayKey}`;
  const key3 = num;
  
  return noteDettagliate[key1] || noteDettagliate[key2] || noteDettagliate[key3] || noteStr;
}

// Gestione Modale delle Note
function openNoteModal(dayKey, mealKey, notesArray) {
  const modal = document.getElementById('note-modal');
  const modalBody = document.getElementById('note-modal-body');
  const modalHeaderTitle = modal.querySelector('.modal-header h3');
  
  modalHeaderTitle.textContent = `Note: ${mealTitles[mealKey]} di ${dayNamesIT[dayKey].long}`;
  
  let html = '<ul class="modal-notes-list">';
  notesArray.forEach(noteStr => {
    const text = getNoteContent(noteStr, dayKey, mealKey);
    html += `<li>
      <span class="note-bullet"><span class="material-symbols-rounded">check_circle</span></span>
      <span class="note-text">${text}</span>
    </li>`;
  });
  html += '</ul>';
  
  modalBody.innerHTML = html;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  
  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };
  
  modal.querySelector('.close-modal').onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
}

// Apri Modale Swap
function openSwapModal(day, mealKey, groupId, options, selectedIndex) {
  const modal = document.getElementById('modal-swap');
  const modalBody = document.getElementById('modal-swap-body');
  
  if (!modal || !modalBody) return;
  
  let html = '<div class="swap-option-list">';
  
  options.forEach((opt, idx) => {
    const isSelected = idx === selectedIndex;
    const catClass = `cat-${opt.categoria || 'altro'}`;
    
    html += `
      <div class="swap-option-item ${isSelected ? 'selected' : ''}" data-idx="${idx}">
        <div class="swap-option-details">
          <span class="swap-option-name">${opt.nome}</span>
          <span class="swap-option-qty">${opt.quantita}</span>
        </div>
        <span class="material-symbols-rounded swap-option-check">check_circle</span>
      </div>
    `;
  });
  
  html += '</div>';
  modalBody.innerHTML = html;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  
  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };
  
  modal.querySelector('.close-modal-swap').onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
  
  // Gestione selezione
  const items = modalBody.querySelectorAll('.swap-option-item');
  items.forEach(item => {
    item.addEventListener('click', () => {
      const newIdx = parseInt(item.dataset.idx);
      if (newIdx !== selectedIndex) {
        saveUserChoice(day, mealKey, groupId, options[newIdx].nome);
        
        closeModal();
        
        // Re-render
        renderDailyMeals(currentDay);
        // Genera nuova spesa se ci troviamo nella spesa
        if (activeView === 'view-shopping') {
            generateShoppingList();
        }
      } else {
        closeModal();
      }
    });
  });
}

// ----------------------------------------------------
// VISTA SETTIMANALE (Griglia)
// ----------------------------------------------------
function renderWeeklyGrid() {
  const gridTable = document.getElementById('weekly-grid');
  gridTable.innerHTML = '';
  
  const mealsOrder = ['colazione', 'spuntino_mattina', 'pranzo', 'merenda', 'cena'];
  
  let headerHtml = '<thead><tr><th>Pasto</th>';
  dayList.forEach(day => {
    headerHtml += `<th>${dayNamesIT[day].short}</th>`;
  });
  headerHtml += '</tr></thead>';
  
  let bodyHtml = '<tbody>';
  mealsOrder.forEach(mealKey => {
    bodyHtml += `<tr>
      <td class="meal-col">
        <span class="material-symbols-rounded">${mealIcons[mealKey]}</span>
        <span class="meal-col-title">${mealTitles[mealKey]}</span>
      </td>`;
      
    dayList.forEach(dayKey => {
      const dayData = currentPiano[dayKey];
      const meal = dayData ? dayData[mealKey] : null;
      
      bodyHtml += '<td class="foods-cell">';
      if (meal && meal.alimenti && meal.alimenti.length > 0) {
        
        const groupedAlimenti = {};
        meal.alimenti.forEach(a => {
            let groupId = a.gruppoId;
            if (groupId === undefined) {
                groupId = a.categoria || 'altro';
            }
            if (!groupedAlimenti[groupId]) groupedAlimenti[groupId] = [];
            groupedAlimenti[groupId].push(a);
        });
        
        const userChoicesLocal = userChoices; // usa la globale
        
        Object.keys(groupedAlimenti).forEach(groupId => {
          const options = groupedAlimenti[groupId];
          let selectedIndex = 0;
          
          const choiceKey = `${dayKey}_${mealKey}_group${groupId}`;
          if (userChoicesLocal[choiceKey] !== undefined) {
              const foundIdx = options.findIndex(o => o.nome === userChoicesLocal[choiceKey]);
              if (foundIdx !== -1) selectedIndex = foundIdx;
          }
          
          const alimento = options[selectedIndex];
          
          const isLibero = alimento.categoria === 'libero' || alimento.nome === 'PASTO LIBERO';
          const catClass = `category-${alimento.categoria || 'altro'}`;
          
          bodyHtml += `
            <div class="weekly-food-tag ${catClass} ${isLibero ? 'pasto-libero' : ''}">
              <span class="tag-name">${alimento.nome}</span>
              <span class="tag-qty">${alimento.quantita}</span>
            </div>
          `;
        });
      } else {
        bodyHtml += '<span class="no-food">-</span>';
      }
      bodyHtml += '</td>';
    });
    
    bodyHtml += '</tr>';
  });
  bodyHtml += '</tbody>';
  
  gridTable.innerHTML = headerHtml + bodyHtml;
}

// Convertitore Crudo-Cotto
function setupConverter() {
  const alimentoSelect = document.getElementById('conv-alimento');
  const inputCrudo = document.getElementById('conv-crudo');
  const inputCotto = document.getElementById('conv-cotto');
  const generalNotesList = document.getElementById('general-notes-list');
  
  if (generalNotesList) {
    generalNotesList.innerHTML = noteGenerali.map(note => `
      <li>
        <span class="material-symbols-rounded text-primary">arrow_right</span>
        <span>${note}</span>
      </li>
    `).join('');
  }
  
  function recalculate(source) {
    const factor = parseFloat(alimentoSelect.value);
    
    if (source === 'crudo') {
      const crudoVal = parseFloat(inputCrudo.value);
      if (!isNaN(crudoVal)) {
        inputCotto.value = Math.round(crudoVal * factor);
      } else {
        inputCotto.value = '';
      }
    } else {
      const cottoVal = parseFloat(inputCotto.value);
      if (!isNaN(cottoVal)) {
        inputCrudo.value = Math.round(cottoVal / factor);
      } else {
        inputCrudo.value = '';
      }
    }
  }
  
  inputCrudo.addEventListener('input', () => recalculate('crudo'));
  inputCotto.addEventListener('input', () => recalculate('cotto'));
  alimentoSelect.addEventListener('change', () => recalculate('crudo'));
}

// Vista Lista della Spesa
function setupShoppingView() {
  const daysSelector = document.getElementById('shopping-days-selector');
  const generateBtn = document.getElementById('btn-generate-shopping');
  
  daysSelector.innerHTML = '';
  
  dayList.forEach(day => {
    const checkboxWrapper = document.createElement('div');
    checkboxWrapper.className = 'day-checkbox-item';
    checkboxWrapper.innerHTML = `
      <label class="checkbox-container-day">
        <input type="checkbox" value="${day}">
        <span class="day-chip">${dayNamesIT[day].short}</span>
      </label>
    `;
    daysSelector.appendChild(checkboxWrapper);
  });
  
  generateBtn.addEventListener('click', () => {
    generateShoppingList();
  });
}

// Funzione di generazione della lista della spesa aggregata
function generateShoppingList() {
  const selectedDays = [];
  document.querySelectorAll('#shopping-days-selector input:checked').forEach(checkbox => {
    selectedDays.push(checkbox.value);
  });
  
  const resultsContainer = document.getElementById('shopping-list-results');
  if (selectedDays.length === 0) {
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <span class="material-symbols-rounded empty-icon">shopping_cart_off</span>
        <p>Seleziona almeno un giorno per generare la lista della spesa.</p>
      </div>
    `;
    return;
  }
  
  const shoppingItems = {};
  
  selectedDays.forEach(day => {
    const dayData = currentPiano[day];
    if (!dayData) return;
    

    Object.keys(dayData).forEach(mealKey => {
      const alimenti = dayData[mealKey].alimenti || [];
      
      alimenti.forEach(alimento => {
          if (!alimento) return;
          
          const nome = alimento.nome.trim();
          const qtyStr = alimento.quantita.trim();
          const catName = alimento.categoria || 'altro';
          
          if (nome === "PASTO LIBERO" || catName === "libero") return;
          
          if (!shoppingItems[catName]) {
            shoppingItems[catName] = {};
          }
          
          const weightMatch = qtyStr.match(/^(\d+(?:\.\d+)?)\s*g$/i);
          
          if (!shoppingItems[catName][nome]) {
            shoppingItems[catName][nome] = {
              totalWeight: 0,
              hasWeightOnly: true,
              otherQuantities: []
            };
          }
          
          if (weightMatch) {
            shoppingItems[catName][nome].totalWeight += parseFloat(weightMatch[1]);
          } else {
            shoppingItems[catName][nome].hasWeightOnly = false;
            if (qtyStr && qtyStr !== '-') {
              shoppingItems[catName][nome].otherQuantities.push(qtyStr);
            }
          }
      });
    });
  });
  
  // Renderizzazione dei risultati raggruppati per categoria
  let html = '';
  const categoriesList = Object.keys(shoppingItems).sort();
  
  if (categoriesList.length === 0) {
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <span class="material-symbols-rounded empty-icon">shopping_cart_off</span>
        <p>Nessun alimento da comprare per i giorni selezionati.</p>
      </div>
    `;
    return;
  }
  
  categoriesList.forEach(cat => {
    const catName = catNamesIT[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
    html += `
      <div class="shopping-category-card animate-fade-in">
        <h3 class="shopping-cat-title category-${cat}">
          <span class="cat-dot bg-${cat}"></span>
          ${catName}
        </h3>
        <ul class="shopping-item-list">
    `;
    
    const items = shoppingItems[cat];
    Object.keys(items).sort().forEach(nome => {
      const info = items[nome];
      let displayQty = '';
      
      if (info.totalWeight > 0) {
        displayQty += `${info.totalWeight} g`;
      }
      
      if (info.otherQuantities.length > 0) {
        if (displayQty) displayQty += ' + ';
        // Elimina duplicati e unisci
        const uniqueOthers = [...new Set(info.otherQuantities)];
        displayQty += uniqueOthers.join(', ');
      }
      
      if (!displayQty) {
        displayQty = 'q.b.';
      }
      
      const itemId = `shop-${cat}-${nome.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`;
      
      html += `
        <li class="shopping-item">
          <label class="checkbox-container" for="${itemId}">
            <input type="checkbox" id="${itemId}">
            <span class="checkmark"></span>
            <span class="item-name">${nome}</span>
            <span class="item-qty">${displayQty}</span>
          </label>
        </li>
      `;
    });
    
    html += `</ul></div>`;
  });
  
  resultsContainer.innerHTML = html;
  
  // Aggiungi micro-animazione al check/uncheck
  resultsContainer.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      const itemName = checkbox.closest('.shopping-item').querySelector('.item-name');
      const itemQty = checkbox.closest('.shopping-item').querySelector('.item-qty');
      if (checkbox.checked) {
        itemName.style.textDecoration = 'line-through';
        itemName.style.opacity = '0.5';
        itemQty.style.opacity = '0.5';
      } else {
        itemName.style.textDecoration = 'none';
        itemName.style.opacity = '1';
        itemQty.style.opacity = '1';
      }
    });
  });
}

// ----------------------------------------------------
// IMPOSTAZIONI E PARSING PDF
// ----------------------------------------------------

function initSettings() {
  const uploadInput = document.getElementById('pdf-upload');
  const uploadArea = document.getElementById('upload-area');
  const btnReset = document.getElementById('btn-reset-plan');
  
  if (!uploadInput) return; // fail-safe

  // Drag and drop effetti
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });
  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
  });
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  });

  // Input change
  uploadInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
    }
  });

  // Reset
  btnReset.addEventListener('click', () => {
    if (confirm("Vuoi rimuovere il piano caricato e tornare a quello originale?")) {
      if (currentUser) {
        const users = JSON.parse(localStorage.getItem('users')) || {};
        if (users[currentUser]) {
          users[currentUser].customPiano = null;
          localStorage.setItem('users', JSON.stringify(users));
        }
      } else {
        localStorage.removeItem('customPiano');
      }
      currentPiano = pianoAlimentare;
      isUsingCustomPlan = false;
      
      updateSettingsStatus();
      renderDailyMeals(currentDay);
      renderWeeklyGrid();
      setupDaySelector();
      
      const resultsContainer = document.getElementById('shopping-list-results');
      if (resultsContainer) resultsContainer.innerHTML = '';
      
      showUploadResult("Piano ripristinato con successo.", "success");
    }
  });
  
  updateSettingsStatus();
}

async function handleFileUpload(file) {
  if (file.type !== 'application/pdf') {
    showUploadResult("Per favore seleziona un file PDF.", "error");
    return;
  }

  const statusEl = document.getElementById('upload-status');
  const resultEl = document.getElementById('upload-result');
  
  statusEl.classList.remove('hidden');
  resultEl.classList.add('hidden');

  try {
    const newPiano = await processMealPlanPDF(file);
    
    // Successo
    if (currentUser) {
      const users = JSON.parse(localStorage.getItem('users')) || {};
      if (users[currentUser]) {
        users[currentUser].customPiano = newPiano;
        localStorage.setItem('users', JSON.stringify(users));
      }
    } else {
      localStorage.setItem('customPiano', JSON.stringify(newPiano));
    }
    currentPiano = newPiano;
    isUsingCustomPlan = true;
    
    updateSettingsStatus();
    renderDailyMeals(currentDay);
    renderWeeklyGrid();
    setupDaySelector();
    
    const resultsContainer = document.getElementById('shopping-list-results');
    if (resultsContainer) resultsContainer.innerHTML = '';

    showUploadResult("Piano Alimentare caricato e analizzato con successo!", "success");
  } catch (err) {
    showUploadResult("Errore: " + err.message, "error");
  } finally {
    statusEl.classList.add('hidden');
    document.getElementById('pdf-upload').value = ''; // reset input
  }
}

function showUploadResult(message, type) {
  const resultEl = document.getElementById('upload-result');
  resultEl.textContent = message;
  resultEl.className = `upload-result ${type}`;
  resultEl.classList.remove('hidden');
  
  setTimeout(() => {
    resultEl.classList.add('hidden');
  }, 5000);
}

function updateSettingsStatus() {
  const statusText = document.getElementById('current-plan-status');
  const btnReset = document.getElementById('btn-reset-plan');
  
  if (!statusText || !btnReset) return;
  
  if (isUsingCustomPlan) {
    statusText.textContent = "Piano Personalizzato (Caricato)";
    statusText.style.color = "var(--primary-color)";
    btnReset.classList.remove('hidden');
  } else {
    statusText.textContent = "Piano Predefinito";
    statusText.style.color = "var(--text-main)";
    btnReset.classList.add('hidden');
  }
}

// ----------------------------------------------------
// GESTIONE PROFILO E AUTENTICAZIONE (MULTI-UTENTE)
// ----------------------------------------------------

function renderProfileSection() {
  const container = document.getElementById('profile-container');
  if (!container) return;
  
  if (currentUser) {
    // Schermata Profilo Utente Loggato
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const user = users[currentUser] || { name: currentUser, weight: '', height: '' };
    
    container.innerHTML = `
      <div class="profile-header">
        <span class="material-symbols-rounded profile-icon">account_circle</span>
        <div>
          <h3 style="margin-bottom: 2px;">Profilo Utente</h3>
          <p class="profile-welcome">Benvenuto, <strong>${user.name || currentUser}</strong></p>
        </div>
      </div>
      
      <div class="profile-details-form">
        <div class="input-group" style="margin-bottom: 12px;">
          <label for="prof-name">Nome Completo</label>
          <input type="text" id="prof-name" value="${user.name || ''}" placeholder="Inserisci il tuo nome">
        </div>
        
        <div class="input-row-grid" style="margin-bottom: 16px;">
          <div class="input-group" style="margin-bottom: 0;">
            <label for="prof-height">Altezza (cm)</label>
            <input type="number" id="prof-height" value="${user.height || ''}" placeholder="es. 175" min="0">
          </div>
          <div class="input-group" style="margin-bottom: 0;">
            <label for="prof-weight">Peso (kg)</label>
            <input type="number" id="prof-weight" value="${user.weight || ''}" placeholder="es. 70" min="0">
          </div>
        </div>
        
        <button id="btn-save-profile" class="btn-primary" style="height: 40px; font-size: 13.5px; margin-bottom: 10px;">
          <span class="material-symbols-rounded" style="font-size: 18px; margin-right: 6px; vertical-align: middle;">save</span>
          Salva Modifiche
        </button>
        
        <button id="btn-logout" class="btn-outline" style="margin-top: 0; padding: 8px;">
          <span class="material-symbols-rounded" style="font-size: 18px; margin-right: 6px; vertical-align: middle;">logout</span>
          Disconnetti
        </button>
      </div>
    `;
    
    document.getElementById('btn-save-profile').addEventListener('click', saveProfileChanges);
    document.getElementById('btn-logout').addEventListener('click', logoutUser);
    
  } else {
    // Schermata Accedi / Registrati
    container.innerHTML = `
      <div class="auth-tabs">
        <button id="tab-login" class="auth-tab active">Accedi</button>
        <button id="tab-register" class="auth-tab">Registrati</button>
      </div>
      
      <div id="form-login" class="auth-form-content">
        <h3><span class="material-symbols-rounded">login</span> Accedi al tuo Profilo</h3>
        <p class="settings-desc">Entra per caricare il tuo piano personalizzato e salvare i tuoi alimenti preferiti.</p>
        
        <div class="input-group" style="margin-bottom: 12px;">
          <label for="login-username">Nome Utente</label>
          <input type="text" id="login-username" placeholder="Inserisci il tuo username">
        </div>
        <div class="input-group" style="margin-bottom: 12px;">
          <label for="login-password">Password</label>
          <input type="password" id="login-password" placeholder="Inserisci la tua password">
        </div>
        
        <div id="login-error" class="auth-error-msg hidden"></div>
        
        <button id="btn-login" class="btn-primary" style="margin-top: 8px; height: 42px;">Accedi</button>
      </div>
      
      <div id="form-register" class="auth-form-content hidden">
        <h3><span class="material-symbols-rounded">person_add</span> Crea un Nuovo Profilo</h3>
        <p class="settings-desc">Registrati per salvare il tuo piano separatamente da altri utenti del dispositivo.</p>
        
        <div class="input-group" style="margin-bottom: 10px;">
          <label for="reg-username">Nome Utente *</label>
          <input type="text" id="reg-username" placeholder="Scegli un username">
        </div>
        <div class="input-group" style="margin-bottom: 10px;">
          <label for="reg-password">Password *</label>
          <input type="password" id="reg-password" placeholder="Almeno 4 caratteri">
        </div>
        <div class="input-group" style="margin-bottom: 10px;">
          <label for="reg-name">Nome Completo</label>
          <input type="text" id="reg-name" placeholder="es. Giorgio Lucarelli">
        </div>
        
        <div class="input-row-grid" style="margin-bottom: 12px;">
          <div class="input-group" style="margin-bottom: 0;">
            <label for="reg-height">Altezza (cm)</label>
            <input type="number" id="reg-height" placeholder="es. 175" min="0">
          </div>
          <div class="input-group" style="margin-bottom: 0;">
            <label for="reg-weight">Peso (kg)</label>
            <input type="number" id="reg-weight" placeholder="es. 70" min="0">
          </div>
        </div>
        
        <div id="reg-error" class="auth-error-msg hidden"></div>
        
        <button id="btn-register" class="btn-primary" style="margin-top: 8px; height: 42px;">Registrati ed Entra</button>
      </div>
    `;
    
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    
    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      formLogin.classList.remove('hidden');
      formRegister.classList.add('hidden');
    });
    
    tabRegister.addEventListener('click', () => {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      formRegister.classList.remove('hidden');
      formLogin.classList.add('hidden');
    });
    
    document.getElementById('btn-login').addEventListener('click', loginUser);
    document.getElementById('btn-register').addEventListener('click', registerUser);
  }
}

function loginUser() {
  const usernameEl = document.getElementById('login-username');
  const passwordEl = document.getElementById('login-password');
  const errorEl = document.getElementById('login-error');
  
  const username = usernameEl.value.trim().toLowerCase();
  const password = passwordEl.value;
  
  if (!username || !password) {
    showAuthError(errorEl, "Compila tutti i campi richiesti.");
    return;
  }
  
  const users = JSON.parse(localStorage.getItem('users')) || {};
  const user = users[username];
  
  if (!user || user.password !== password) {
    showAuthError(errorEl, "Nome utente o password errati.");
    return;
  }
  
  // Login successo
  currentUser = username;
  localStorage.setItem('currentUser', username);
  
  // Ricarica e refresh
  loadUserData();
  refreshAllViews();
}

function registerUser() {
  const usernameEl = document.getElementById('reg-username');
  const passwordEl = document.getElementById('reg-password');
  const nameEl = document.getElementById('reg-name');
  const heightEl = document.getElementById('reg-height');
  const weightEl = document.getElementById('reg-weight');
  const errorEl = document.getElementById('reg-error');
  
  const username = usernameEl.value.trim().toLowerCase();
  const password = passwordEl.value;
  const name = nameEl.value.trim();
  const height = heightEl.value;
  const weight = weightEl.value;
  
  if (!username || !password) {
    showAuthError(errorEl, "Scegli un nome utente ed una password.");
    return;
  }
  
  if (password.length < 4) {
    showAuthError(errorEl, "La password deve contenere almeno 4 caratteri.");
    return;
  }
  
  const users = JSON.parse(localStorage.getItem('users')) || {};
  if (users[username]) {
    showAuthError(errorEl, "Questo nome utente è già in uso.");
    return;
  }
  
  // Crea utente
  users[username] = {
    password: password,
    name: name || username,
    height: height || '',
    weight: weight || '',
    customPiano: null,
    userChoices: {}
  };
  
  localStorage.setItem('users', JSON.stringify(users));
  
  // Login automatico
  currentUser = username;
  localStorage.setItem('currentUser', username);
  
  loadUserData();
  refreshAllViews();
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  
  // Ricarica defaults o guest
  loadUserData();
  refreshAllViews();
}

function saveProfileChanges() {
  if (!currentUser) return;
  
  const name = document.getElementById('prof-name').value.trim();
  const height = document.getElementById('prof-height').value;
  const weight = document.getElementById('prof-weight').value;
  
  const users = JSON.parse(localStorage.getItem('users')) || {};
  if (users[currentUser]) {
    users[currentUser].name = name || currentUser;
    users[currentUser].height = height || '';
    users[currentUser].weight = weight || '';
    
    localStorage.setItem('users', JSON.stringify(users));
    alert("Dati del profilo salvati correttamente!");
    renderProfileSection();
  }
}

function showAuthError(element, message) {
  element.textContent = message;
  element.classList.remove('hidden');
}

function refreshAllViews() {
  renderProfileSection();
  updateSettingsStatus();
  renderDailyMeals(currentDay);
  renderWeeklyGrid();
  setupDaySelector();
  
  const resultsContainer = document.getElementById('shopping-list-results');
  if (resultsContainer) resultsContainer.innerHTML = '';
}
