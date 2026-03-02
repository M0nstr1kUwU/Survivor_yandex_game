class Hero {
    constructor(id, name, baseStats, type) {
        this.id = id;
        this.name = name;
        this.type = type; // 'warrior', 'archer', 'mage'
        this.level = 1;
        this.exp = 0;
        this.expToNextLevel = 100; // опыт до следующего уровня
    
        // Базовые характеристики (растут с уровнем)
        this.baseStats = { 
            hp: baseStats.hp || 100, 
            attack: baseStats.attack || 10, 
            defense: baseStats.defense || 5, 
            speed: baseStats.speed || 10 
        };
    
        // Текущие характеристики (с учётом экипировки)
        this.currentStats = { ...this.baseStats };
    
        // Инвентарь (9 слотов)
        this.inventory = new Array(9).fill(null);
    
        // Экипировка (оружие, броня, аксессуар)
        this.equipment = { weapon: null, armor: null, accessory: null };
    
        // Навыки и очки навыков (каждые 3 уровня)
        this.skills = [];
        this.skillPoints = 0;
        this.isUnlocked = true; // Добавлено для пассивной генерации
    }

    addExp(amount) {
        this.exp += amount;
        while (this.exp >= this.expToNextLevel) {
            this.levelUp();
        }
    }

    levelUp() {
        this.level++;
        this.exp -= this.expToNextLevel;
        this.expToNextLevel = Math.floor(this.expToNextLevel * 1.5);
    
        // Улучшаем характеристики
        this.baseStats.hp += 10;
        this.baseStats.attack += 2;
        this.baseStats.defense += 1;
    
        // Каждые 3 уровня — очко навыка
        if (this.level % 3 === 0) {
            this.skillPoints++;
        }
    
        this.updateCurrentStats();
    }

    addToInventory(item) {
        // Ищем первый пустой слот
        const emptySlot = this.inventory.findIndex(slot => slot === null);
        if (emptySlot !== -1) {
            this.inventory[emptySlot] = item;
            return true;
        }
        return false; // Инвентарь полон
    }

    equip(item, slot) {
        this.equipment[slot] = item;
        this.updateCurrentStats();
    }

    useConsumable(slotIndex) {
        const item = this.inventory[slotIndex];
        if (item && item.type === 'consumable') {
            if (item.effect === 'heal') {
                this.currentStats.hp += item.value;
            }
            this.inventory[slotIndex] = null;
            return true;
        }
        return false;
    }

    updateCurrentStats() {
        // Пересчитываем статы с учетом экипировки
        this.currentStats = { ...this.baseStats };
        
        if (this.equipment.weapon && this.equipment.weapon.statsBonus) {
            Object.keys(this.equipment.weapon.statsBonus).forEach(stat => {
                this.currentStats[stat] += this.equipment.weapon.statsBonus[stat];
            });
        }
        
        if (this.equipment.armor && this.equipment.armor.statsBonus) {
            Object.keys(this.equipment.armor.statsBonus).forEach(stat => {
                this.currentStats[stat] += this.equipment.armor.statsBonus[stat];
            });
        }
        
        console.log("Stats updated!", this.currentStats);
    }
}