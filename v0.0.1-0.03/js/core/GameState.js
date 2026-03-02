// Хранилище состояния игры (глобальная переменная)
const GameState = {
    resources: {
        proviziya: 100,
        toplivo: 3,
        instrumenty: 1,
        gold: 100
    },
    heroes: [],
    currentHeroId: null,
    shop: null,
    materials: {
        wood: 0,
        metal: 0,
        cloth: 0
    },
    lastPassiveUpdate: Date.now(),
    _listeners: [],
    
    subscribe(callback) {
        this._listeners.push(callback);
    },
    
    notify() {
        this._listeners.forEach(cb => cb(this));
    },
    
    updateResource(type, amount) {
        if (this.resources[type] !== undefined) {
            this.resources[type] = Math.max(0, this.resources[type] + amount);
            this.notify();
        }
    },
    
    getCurrentHero() {
        return this.heroes.find(h => h.id === this.currentHeroId);
    },
    
    passiveUpdate() {
        const now = Date.now();
        const diffSeconds = Math.floor((now - this.lastPassiveUpdate) / 1000);
    
        if (diffSeconds >= 1) {
            // Каждый открытый герой генерирует ресурсы
            this.heroes.forEach(hero => {
                // Проверяем, разблокирован ли герой (по умолчанию все разблокированы)
                this.resources.proviziya += 0.1 * diffSeconds;
                this.resources.toplivo += 0.1 * diffSeconds;
                this.resources.instrumenty += 0.1 * diffSeconds;
            });
        
            // Округляем до 2 знаков после запятой
            this.resources.proviziya = Math.round(this.resources.proviziya * 100) / 100;
            this.resources.toplivo = Math.round(this.resources.toplivo * 100) / 100;
            this.resources.instrumenty = Math.round(this.resources.instrumenty * 100) / 100;
        
            this.lastPassiveUpdate = now;
            this.notify();
        }

        if (this.shop) {
            const refreshed = this.shop.checkAndRefresh();
            if (refreshed) {
                console.log('Ассортимент магазина обновлен');
            }
        }
        
        this.notify();
    },
    
    selectHero(heroId) {
        this.currentHeroId = heroId;
        this.notify();
    
        // Обновляем отображение в шапке
        const heroNameSpan = document.getElementById('currentHeroName');
        const hero = this.heroes.find(h => h.id === heroId);
        heroNameSpan.textContent = `Герой: ${hero ? hero.name : 'Не выбран'}`;
    }
};

// Делаем глобальной
window.GameState = GameState;