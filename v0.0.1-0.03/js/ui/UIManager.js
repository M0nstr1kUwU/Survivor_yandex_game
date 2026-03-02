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
        
        let inventoryHTML = '';
        for (let i = 0; i < 9; i++) {
            const item = hero.inventory[i];
            if (item) {
                inventoryHTML += `<div class="inventory-slot" data-slot="${i}">
                    ${item.icon || '📦'} ${item.name || 'Предмет'}
                </div>`;
            } else {
                inventoryHTML += `<div class="inventory-slot empty" data-slot="${i}">
                    Пусто
                </div>`;
            }
        }
        
        this.modalBody.innerHTML = `
            <h2>Инвентарь ${hero.name}</h2>
            <div class="inventory-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 20px 0;">
                ${inventoryHTML}
            </div>
            <h3>Экипировка</h3>
            <div class="equipment-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 20px 0;">
                <div style="background: #1a2639; padding: 10px; border-radius: 5px;">
                    <strong>Оружие:</strong> ${hero.equipment?.weapon?.name || 'Пусто'}
                </div>
                <div style="background: #1a2639; padding: 10px; border-radius: 5px;">
                    <strong>Броня:</strong> ${hero.equipment?.armor?.name || 'Пусто'}
                </div>
                <div style="background: #1a2639; padding: 10px; border-radius: 5px;">
                    <strong>Аксессуар:</strong> ${hero.equipment?.accessory?.name || 'Пусто'}
                </div>
            </div>
        `;
        
        this.modal.style.display = 'block';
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
}

// Делаем глобальной
window.UIManager = UIManager;