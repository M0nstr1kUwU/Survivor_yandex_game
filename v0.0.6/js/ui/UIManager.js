class UIManager {
    constructor() {
        this.screens = {
            lobby: document.getElementById('screenLobby'),
            heroes: document.getElementById('screenHeroes'),
            shop: document.getElementById('screenShop'),
            craft: document.getElementById('screenCraft')
        };
        
        this.navButtons = document.querySelectorAll('.nav-btn');
        this.resourceElements = {
            proviziya: document.querySelector('#proviziya span'),
            toplivo: document.querySelector('#toplivo span'),
            instrumenty: document.querySelector('#instrumenty span')
        };
        
        this.modal = document.getElementById('heroModal');
        this.modalBody = document.getElementById('modalBody');
        
        this.initEventListeners();
        this.subscribeToState();
        
        // Показываем стартовый экран
        this.showScreen('lobby');
        
        // Начальное обновление UI
        this.updateResourcesUI();
        this.renderHeroes();
    }
    
    initEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-btn')) {
                e.preventDefault();
                const screenId = e.target.dataset.screen;
                this.showScreen(screenId);
                this.setActiveNavButton(e.target);
    
                if (screenId === 'heroes') {
                    this.renderHeroes();
                } else if (screenId === 'shop') {
                    this.renderShop();
                }
            }
            
            // Кнопки выбора героя
            if (e.target.classList.contains('select-hero-btn')) {
                const heroId = e.target.dataset.heroId;
                window.GameState.selectHero(heroId);
            }
            
            // Кнопки инвентаря
            if (e.target.classList.contains('inventory-hero-btn')) {
                const heroId = e.target.dataset.heroId;
                this.showHeroInventory(heroId);
            }
            
            // Кнопки покупки в магазине
            if (e.target.classList.contains('buy-item-btn')) {
                const itemId = e.target.dataset.itemId;
                const currentHero = window.GameState.getCurrentHero();
                
                if (!currentHero) {
                    alert('Сначала выберите героя!');
                    return;
                }
                
                const result = window.GameState.shop.buyItem(itemId, currentHero.id);
                
                if (result.success) {
                    alert(result.message);
                    this.renderShop(); // Обновляем отображение
                    this.updateResourcesUI(); // Обновляем ресурсы
                } else {
                    alert(result.message);
                }
            }
        });
        
        // Закрытие модального окна
        document.querySelector('.close-modal').addEventListener('click', () => {
            this.modal.style.display = 'none';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.modal.style.display = 'none';
            }
        });
    }
    
    showScreen(screenId) {
        // Скрываем все экраны
        Object.values(this.screens).forEach(screen => {
            if (screen) {
                screen.classList.remove('active');
            }
        });
        
        // Показываем нужный
        if (this.screens[screenId]) {
            this.screens[screenId].classList.add('active');
        }
    }
    
    setActiveNavButton(activeBtn) {
        this.navButtons.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }
    
    subscribeToState() {
        window.GameState.subscribe((state) => {
            this.updateResourcesUI();
            this.renderHeroes();
            
            // Обновляем имя героя в шапке
            const heroNameSpan = document.getElementById('currentHeroName');
            const currentHero = state.getCurrentHero();
            heroNameSpan.textContent = `Герой: ${currentHero ? currentHero.name : 'Не выбран'}`;
        });
    }
    
    updateResourcesUI() {
        this.resourceElements.proviziya.textContent = Math.floor(window.GameState.resources.proviziya);
        this.resourceElements.toplivo.textContent = Math.floor(window.GameState.resources.toplivo);
        this.resourceElements.instrumenty.textContent = Math.floor(window.GameState.resources.instrumenty);
    }

    renderHeroes() {
        const container = document.getElementById('heroesList');
        if (!container) return;
        
        container.innerHTML = '';
        
        window.GameState.heroes.forEach(hero => {
            const heroCard = document.createElement('div');
            heroCard.className = 'hero-card';
            
            if (hero.id === window.GameState.currentHeroId) {
                heroCard.style.border = '2px solid #e95e45';
                heroCard.style.backgroundColor = '#1a1a3d';
            }
            
            const stats = hero.currentStats || hero.baseStats;
            
            heroCard.innerHTML = `
                <h3>${hero.name} (Ур. ${hero.level})</h3>
                <div class="hero-stats">
                    <p>❤️ HP: ${stats.hp || 100}</p>
                    <p>⚔️ Атака: ${stats.attack || 10}</p>
                    <p>🛡️ Защита: ${stats.defense || 5}</p>
                </div>
                <div class="hero-exp">
                    <progress value="${hero.exp}" max="${hero.expToNextLevel || 100}" style="width:100%;height:10px;"></progress>
                    <p>${hero.exp}/${hero.expToNextLevel || 100} опыта</p>
                </div>
                <button class="select-hero-btn" data-hero-id="${hero.id}">Выбрать для боя</button>
                <button class="inventory-hero-btn" data-hero-id="${hero.id}">Инвентарь</button>
            `;
            
            container.appendChild(heroCard);
        });
    }

    showHeroInventory(heroId) {
        const hero = window.GameState.heroes.find(h => h.id === heroId);
        if (!hero) return;
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Инвентарь ${hero.name}</h2>
            <div class="inventory-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px;">
                ${hero.inventory.map((item, index) => {
                    if (item) {
                        return `<div class="inventory-slot" data-slot="${index}" style="background: #0f3460; padding: 15px; border-radius: 5px; text-align: center;">
                            <div style="font-size: 2rem;">${item.icon}</div>
                            <div>${item.name}</div>
                            ${item.type === 'consumable' ? '<button class="use-item-btn" data-hero-id="' + heroId + '" data-slot="' + index + '">Использовать</button>' : ''}
                            ${item.type === 'shield' ? '<button class="use-shield-btn" data-hero-id="' + heroId + '" data-slot="' + index + '">Применить</button>' : ''}
                        </div>`;
                    } else {
                        return `<div class="inventory-slot empty" data-slot="${index}" style="background: #1a1a2e; padding: 15px; border-radius: 5px; border: 1px dashed #0f3460; text-align: center;">
                            Пусто
                        </div>`;
                    }
                }).join('')}
            </div>
            <h3>Экипировка</h3>
            <div class="equipment-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 10px;">
                <div class="equipment-slot" style="background: #0f3460; padding: 10px; border-radius: 5px;">
                    <strong>Оружие:</strong><br>
                    ${hero.equipment.weapon ? hero.equipment.weapon.name : 'Пусто'}
                </div>
                <div class="equipment-slot" style="background: #0f3460; padding: 10px; border-radius: 5px;">
                    <strong>Броня:</strong><br>
                    ${hero.equipment.armor ? hero.equipment.armor.name : 'Пусто'}
                </div>
                <div class="equipment-slot" style="background: #0f3460; padding: 10px; border-radius: 5px;">
                    <strong>Аксессуар:</strong><br>
                    ${hero.equipment.accessory ? hero.equipment.accessory.name : 'Пусто'}
                </div>
            </div>
        `;
        
        // Добавляем обработчики для использования
        document.querySelectorAll('.use-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const heroId = e.target.dataset.heroId;
                const slot = parseInt(e.target.dataset.slot);
                const hero = window.GameState.heroes.find(h => h.id === heroId);
                
                if (hero && hero.useConsumable(slot)) {
                    alert('Предмет использован!');
                    this.showHeroInventory(heroId); // Обновляем отображение
                } else {
                    alert('Нельзя использовать этот предмет сейчас');
                }
            });
        });

        document.querySelectorAll('.use-shield-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const heroId = e.target.dataset.heroId;
                const slot = parseInt(e.target.dataset.slot);
                const hero = window.GameState.heroes.find(h => h.id === heroId);
                
                if (hero && hero.equip(item, slot)) {
                    alert('Предмет использован!');
                    this.showHeroInventory(heroId); // Обновляем отображение
                } else {
                    alert('Нельзя применить этот предмет сейчас');
                }
            });
        });
        
        document.getElementById('heroModal').style.display = 'block';
    }

    renderShop() {
        const container = document.getElementById('shopItems');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Проверяем, выбран ли герой
        const currentHero = window.GameState.getCurrentHero();
        if (!currentHero) {
            container.innerHTML = '<p style="text-align:center;padding:20px;">Сначала выберите героя на вкладке "Герои"</p>';
            return;
        }
        
        if (!window.GameState.shop || !window.GameState.shop.dailyItems) {
            container.innerHTML = '<p style="text-align:center;padding:20px;">Магазин временно не работает</p>';
            return;
        }
        
        window.GameState.shop.dailyItems.forEach(item => {
            const itemCard = document.createElement('div');
            itemCard.className = 'shop-item';
            
            let rarityColor = '#ffffff';
            if (item.rarity === 'rare') rarityColor = '#4caaff';
            if (item.rarity === 'epic') rarityColor = '#aa4cff';
            if (item.rarity === 'legendary') rarityColor = '#ffaa4c';
            
            itemCard.innerHTML = `
                <div style="font-size: 3rem;">${item.icon}</div>
                <h3 style="color: ${rarityColor};">${item.name}</h3>
                <p class="item-type">${item.type}</p>
                <p class="item-description">${item.description || ''}</p>
                <p class="item-price">💰 ${item.getPrice()} провизии</p>
                <p class="item-rarity" style="color: ${rarityColor};">${item.rarity}</p>
                <button class="buy-item-btn" data-item-id="${item.id}">Купить</button>
            `;
            
            container.appendChild(itemCard);
        });
        
        this.addShopTimer(container);
    }
    
    addShopTimer(container) {
        const lastUpdate = window.GameState.shop.lastUpdate;
        const timeLeft = Math.max(0, 30 - Math.floor((Date.now() - lastUpdate) / 1000));
        
        const timerHTML = document.createElement('div');
        timerHTML.className = 'shop-info';
        timerHTML.innerHTML = `
            <p style="text-align:center;margin-top:20px;color:#888;">
                Ассортимент обновится через: <span id="shopTimer">${timeLeft}</span>с
            </p>
        `;
        container.appendChild(timerHTML);
        
        // Запускаем обновление таймера
        const timerInterval = setInterval(() => {
            const timerElement = document.getElementById('shopTimer');
            if (timerElement) {
                const newTimeLeft = Math.max(0, 30 - Math.floor((Date.now() - lastUpdate) / 1000));
                timerElement.textContent = newTimeLeft;
                
                if (newTimeLeft <= 0) {
                    clearInterval(timerInterval);
                    this.renderShop(); // Перерисовываем при обновлении
                }
            }
        }, 1000);
    }

    renderCraft() {
        const container = document.getElementById('craftRecipes');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Проверяем, выбран ли герой
        const currentHero = window.GameState.getCurrentHero();
        if (!currentHero) {
            container.innerHTML = '<p style="text-align:center;padding:20px;">Сначала выберите героя на вкладке "Герои"</p>';
            return;
        }
        
        if (!window.GameState.recipeManager) {
            container.innerHTML = '<p style="text-align:center;padding:20px;">Система крафта не инициализирована</p>';
            return;
        }
        
        // Получаем открытые рецепты
        const unlockedRecipes = window.GameState.recipeManager.getUnlockedRecipes();
        
        if (unlockedRecipes.length === 0) {
            container.innerHTML = '<p style="text-align:center;padding:20px;">Нет доступных рецептов</p>';
            return;
        }
        
        // Получаем материалы для отображения
        const materials = window.GameState.getMaterials();
        
        // Отображаем материалы сверху
        const materialsDiv = document.createElement('div');
        materialsDiv.className = 'craft-materials';
        materialsDiv.style.cssText = 'display: flex; justify-content: space-around; margin-bottom: 20px; padding: 10px; background: #0b101f; border-radius: 10px;';
        materialsDiv.innerHTML = `
            <div>Дерево: <span id="material-wood">${materials.wood}</span></div>
            <div>Железо: <span id="material-iron">${materials.iron}</span></div>
            <div>Ткань: <span id="material-cloth">${materials.cloth}</span></div>
        `;
        container.appendChild(materialsDiv);
        
        // Отображаем рецепты
        unlockedRecipes.forEach(recipe => {
            const recipeCard = document.createElement('div');
            recipeCard.className = 'craft-item';
            
            // Проверяем возможность крафта
            const canCraft = recipe.canCraft(currentHero, window.GameState.inventory);
            
            // Формируем строку материалов
            const materialsList = recipe.materials.map(m => {
                const materialNames = {
                    'wood': 'Дерево',
                    'iron': 'Железо',
                    'cloth': 'Ткань'
                };
                return `${materialNames[m.itemId] || m.itemId}: ${m.quantity}`;
            }).join(', ');
            
            // Определяем цвет редкости
            let rarityColor = '#ffffff';
            if (recipe.resultItem.rarity === 'rare') rarityColor = '#4caaff';
            if (recipe.resultItem.rarity === 'epic') rarityColor = '#aa4cff';
            if (recipe.resultItem.rarity === 'legendary') rarityColor = '#ffaa4c';
            
            recipeCard.innerHTML = `
                <div style="font-size: 2rem;">${recipe.resultItem.icon || '📦'}</div>
                <h3 style="color: ${rarityColor};">${recipe.name}</h3>
                <p class="item-type">Требуется уровень: ${recipe.requiredLevel}</p>
                <p class="item-description">${recipe.description}</p>
                <p class="craft-materials">Материалы: ${materialsList}</p>
                <p class="craft-result">Результат: ${recipe.resultItem.name}</p>
                <button class="craft-btn" data-recipe-id="${recipe.id}" ${!canCraft.success ? 'disabled' : ''}>
                    ${canCraft.success ? 'Скрафтить' : canCraft.message}
                </button>
            `;
            
            if (!canCraft.success) {
                recipeCard.querySelector('button').style.background = '#666';
                recipeCard.querySelector('button').style.cursor = 'not-allowed';
            }
            
            container.appendChild(recipeCard);
        });
        
        document.querySelectorAll('.craft-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const recipeId = e.target.dataset.recipeId;
                const currentHero = window.GameState.getCurrentHero();
                
                if (!currentHero) {
                    alert('Сначала выберите героя!');
                    return;
                }
                
                const result = window.GameState.craftItem(recipeId, currentHero.id);
                
                if (result.success) {
                    alert(result.message);
                    this.renderCraft();
                    this.updateResourcesUI();
                } else {
                    alert(result.message);
                }
            });
        });
    }

    returnToLobby() {
        this.showScreen('lobby');
        this.setActiveNavButton(document.querySelector('[data-screen="lobby"]')); 
        this.updateResourcesUI();
    }

    createSaveLoadButtons() {
        const headerRight = document.querySelector('.header-right');
        
        const saveBtn = document.createElement('button');
        saveBtn.textContent = 'Сохранить';
        saveBtn.style.cssText = 'margin-right:10px; width:auto; padding:5px 10px;';
        saveBtn.onclick = () => {
            window.GameState.saveGame();
            alert('Игра сохранена!');
        };
        
        const loadBtn = document.createElement('button');
        loadBtn.textContent = 'Загрузить';
        loadBtn.style.cssText = 'margin-right:10px; width:auto; padding:5px 10px;';
        loadBtn.onclick = () => {
            if (window.GameState.loadGame()) {
                alert('Игра загружена!');
                this.renderHeroes();
                this.updateResourcesUI();
                if (this.renderCraft) this.renderCraft();
            } else {
                alert('Нет сохранений!');
            }
        };
        
        const exportBtn = document.createElement('button');
        exportBtn.textContent = 'Экспорт';
        exportBtn.style.cssText = 'margin-right:10px; width:auto; padding:5px 10px;';
        exportBtn.onclick = () => {
            window.GameState.saveManager.exportSave();
        };
        
        headerRight.prepend(exportBtn);
        headerRight.prepend(loadBtn);
        headerRight.prepend(saveBtn);
        
        const difficultySelect = document.createElement('select');
        difficultySelect.style.cssText = 'margin-right:10px; padding:5px; background:#0f3460; color:white; border:none; border-radius:5px;';
        difficultySelect.innerHTML = `
            <option value="easy">Легко</option>
            <option value="normal" selected>Нормально</option>
            <option value="hard">Сложно</option>
        `;
        
        difficultySelect.onchange = (e) => {
            if (window.balanceManager) {
                window.balanceManager.setDifficulty(e.target.value);
                alert(`Сложность изменена на ${e.target.options[e.target.selectedIndex].text}`);
            }
        };
        
        headerRight.prepend(difficultySelect);
    }
}

window.UIManager = UIManager;