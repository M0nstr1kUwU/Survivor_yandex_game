class Shop {
    constructor() {
        this.items = []; // Все доступные предметы
        this.dailyItems = []; // Предметы в продаже сегодня
        this.lastUpdate = Date.now();
        this.initializeShop();
    }
    
    initializeShop() {
        this.items = [
            new Weapon(
                'sword_1', 
                'Деревянный меч', 
                'common', 
                10, 
                { damage: 5 }
            ),
            new Weapon(
                'bow_1', 
                'Короткий лук', 
                'common', 
                15, 
                { damage: 7, range: 3 }
            ),
            new Armor(
                'armor_leather_1', 
                'Кожаная броня', 
                'common', 
                15, 
                { defense: 5 }
            ),
            new Consumable(
                'potion_heal_small', 
                'Зелье здоровья', 
                'common', 
                5, 
                'heal', 
                30
            )
        ];
        
        this.refreshDailyItems();
    }

    buyItem(itemId, heroId) {
        const item = this.dailyItems.find(i => i.id === itemId);
        if (!item) return { success: false, message: 'Предмет не найден' };
        
        const price = item.getPrice();
        const hero = window.GameState.heroes.find(h => h.id === heroId);
    
        if (window.GameState.resources.proviziya < price) {
            return { success: false, message: 'Недостаточно провизии' };
        }
        
        const added = hero.addToInventory({ ...item });
        
        if (!added) {
            return { success: false, message: 'Инвентарь героя полон' };
        }
        
        window.GameState.updateResource('proviziya', -price);
        
        return { success: true, message: `Куплен ${item.name}` };
    }

    refreshDailyItems() {
        const shuffled = [...this.items].sort(() => 0.5 - Math.random());
        this.dailyItems = shuffled.slice(0, 2);
        this.lastUpdate = Date.now();
    }

    checkAndRefresh() {
        const testInterval = 30 * 1000;
        
        if (Date.now() - this.lastUpdate > testInterval) {
            this.refreshDailyItems();
            return true;
        }
        return false;
    }
}