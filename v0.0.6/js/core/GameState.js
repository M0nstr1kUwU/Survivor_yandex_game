const GameState = {
    resources: {
        proviziya: 1000,
        toplivo: 1000,
        instrumenty: 1000,
        gold: 1000
    },
    heroes: [],
    currentHeroId: null,
    shop: null,
    inventory: {
        material_wood: 5,
        material_iron: 2,
        material_cloth: 3
    },
    recipeManager: null,
    lastPassiveUpdate: Date.now(),
    _listeners: [],
    saveManager: null, // ИЗМЕНЕНО: сначала null, потом инициализируем
    autoSaveEnabled: true,
    
    subscribe(callback) {
        this._listeners.push(callback);
    },
    
    notify() {
        this._listeners.forEach(cb => cb(this));
    },
    
    // updateResource объявлен ТОЛЬКО ОДИН РАЗ
    updateResource(type, amount) {
        if (this.resources[type] !== undefined) {
            this.resources[type] = Math.max(0, this.resources[type] + amount);
            this.notify();
            
            // Автосохранение при важных изменениях
            if (this.autoSaveEnabled && this.saveManager && Math.abs(amount) >= 10) {
                this.saveGame();
            }
        }
    },
    
    getCurrentHero() {
        return this.heroes.find(h => h.id === this.currentHeroId);
    },
    
    passiveUpdate() {
        const now = Date.now();
        const diffSeconds = Math.floor((now - this.lastPassiveUpdate) / 1000);
    
        if (diffSeconds >= 1) {
            this.heroes.forEach(hero => {
                this.resources.proviziya += 0.1 * diffSeconds;
                this.resources.toplivo += 0.1 * diffSeconds;
                this.resources.instrumenty += 0.1 * diffSeconds;
            });
        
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
    
        const heroNameSpan = document.getElementById('currentHeroName');
        const hero = this.heroes.find(h => h.id === heroId);
        heroNameSpan.textContent = `Герой: ${hero ? hero.name : 'Не выбран'}`;
    },
    
    getMaterials() {
        return {
            wood: this.inventory.material_wood || 0,
            iron: this.inventory.material_iron || 0,
            cloth: this.inventory.material_cloth || 0
        };
    },
    
    initRecipes() {
        if (typeof window.RecipeManager !== 'undefined') {
            this.recipeManager = new window.RecipeManager();
            console.log('RecipeManager инициализирован', this.recipeManager);
        } else {
            console.error('RecipeManager не найден! Проверьте порядок загрузки скриптов.');
        }
        this.notify();
    },
    
    craftItem(recipeId, heroId) {
        if (!this.recipeManager) {
            return { success: false, message: 'Система крафта не инициализирована' };
        }

        const hero = this.heroes.find(h => h.id === heroId);
        if (!hero) {
            return { success: false, message: 'Герой не найден' };
        }

        const result = this.recipeManager.craft(recipeId, hero, this.inventory);

        if (result.success) {
            this.notify(); // Обновляем UI
        }

        return result;
    },
    
    addBattleRewards() {
        const materials = [
            { type: 'material_wood', amount: Math.floor(Math.random() * 3) + 1 },
            { type: 'material_iron', amount: Math.floor(Math.random() * 2) },
            { type: 'material_cloth', amount: Math.floor(Math.random() * 2) + 1 }
        ];
        
        let rewards = {
            materials: [],
            newRecipe: null
        };
        
        materials.forEach(mat => {
            if (mat.amount > 0) {
                this.inventory[mat.type] = (this.inventory[mat.type] || 0) + mat.amount;
                rewards.materials.push({
                    type: mat.type,
                    amount: mat.amount
                });
            }
        });
        
        if (this.recipeManager) {
            const newRecipe = this.recipeManager.tryUnlockRandomRecipe();
            if (newRecipe) {
                rewards.newRecipe = newRecipe;
            }
        }
        
        this.notify();
        return rewards;
    },

    initSaveManager() {
        if (typeof SaveManager !== 'undefined' && !this.saveManager) {
            this.saveManager = new SaveManager();
            console.log('SaveManager инициализирован');
        }
    },

    saveGame() {
        if (this.saveManager) {
            this.saveManager.saveGame(this);
        } else {
            console.warn('SaveManager не инициализирован');
        }
    },

    loadGame() {
        if (this.saveManager) {
            return this.saveManager.loadGame(this);
        }
        console.warn('SaveManager не инициализирован');
        return false;
    },

    enableAutoSave() {
        this.autoSaveEnabled = true;
        if (this.saveManager) {
            this.saveManager.autoSave(this);
        }
    }
};

window.GameState = GameState;