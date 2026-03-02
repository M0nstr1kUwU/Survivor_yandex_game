class Hero {
    constructor(id, name, baseStats, type) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.level = 1;
        this.exp = 0;
        this.expToNextLevel = 100;
    
        this.baseStats = { 
            hp: baseStats.hp || 100, 
            attack: baseStats.attack || 10, 
            defense: baseStats.defense || 5, 
            speed: baseStats.speed || 10 
        };
    
        this.currentStats = { ...this.baseStats };
    
        this.inventory = new Array(9).fill(null);
    
        this.equipment = { weapon: null, armor: null, accessory: null, shield: null };
    
        this.skills = [];
        this.skillPoints = 0;
        this.isUnlocked = true;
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
    
        this.baseStats.hp += 10;
        this.baseStats.attack += 2;
        this.baseStats.defense += 1;
    
        if (this.level % 3 === 0) {
            this.skillPoints++;
        }
    
        this.updateCurrentStats();
    }

    addToInventory(item) {
        const emptySlot = this.inventory.findIndex(slot => slot === null);
        if (emptySlot !== -1) {
            this.inventory[emptySlot] = item;
            return true;
        }
        return false;
    }

    equip(item, slot) {
        if (slot === 'shield' && !(item instanceof Shield)) {
            console.error('В слот щита можно экипировать только щит!');
            return false;
        }
        this.equipment[slot] = item;
        this.updateCurrentStats();
        return true;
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
        
        if (this.equipment.shield && this.equipment.shield instanceof Shield) {
            this.currentStats.defense += this.equipment.shield.defense || 0;
            if (this.equipment.shield.bonusHp) {
                this.currentStats.hp = this.baseStats.hp + this.equipment.shield.bonusHp;
            }
        }
        
        console.log("Stats updated!", this.currentStats);
    }
    
    /**
     * Применяет урон к герою с учётом щита
     * @param {number} damage - Входящий урон
     * @returns {number} - Фактический полученный урон
     */
    takeDamage(damage) {
        let finalDamage = damage;
        
        if (this.equipment.shield && this.equipment.shield instanceof Shield) {
            finalDamage = this.equipment.shield.calculateBlockedDamage(damage);
        }
        
        const defenseReduction = this.currentStats.defense / (this.currentStats.defense + 50);
        finalDamage = Math.max(1, Math.floor(finalDamage * (1 - defenseReduction)));
        
        this.currentStats.hp -= finalDamage;
        if (this.currentStats.hp < 0) this.currentStats.hp = 0;
        
        return finalDamage;
    }
}