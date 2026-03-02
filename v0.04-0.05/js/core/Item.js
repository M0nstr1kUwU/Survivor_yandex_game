class Item {
    constructor(id, name, type, rarity, basePrice, icon = '📦') {
        this.id = id;
        this.name = name;
        this.type = type;
        this.rarity = rarity;
        this.basePrice = basePrice;
        this.icon = icon;
        this.description = '';
    }
    
    getPrice() {
        return this.basePrice;
    }
}

class Weapon extends Item {
    constructor(id, name, rarity, basePrice, stats, icon = '⚔️') {
        super(id, name, 'weapon', rarity, basePrice, icon);
        this.damage = stats.damage || 0;
        this.range = stats.range || 1;
        this.attackSpeed = stats.attackSpeed || 1.0;
        this.description = `Урон: ${this.damage}, Дальность: ${this.range}`;
    }
}

class Armor extends Item {
    constructor(id, name, rarity, basePrice, stats, icon = '🛡️') {
        super(id, name, 'armor', rarity, basePrice, icon);
        this.defense = stats.defense || 0;
        this.bonusHp = stats.bonusHp || 0;
        this.description = `Защита: ${this.defense}, HP: +${this.bonusHp}`;
    }
}

class Shield extends Item {
    constructor(id, name, rarity, basePrice, stats, icon = '🛡️') {
        super(id, name, 'shield', rarity, basePrice, icon);
        this.blockChance = stats.blockChance || 0;
        this.blockAmount = stats.blockAmount || 0;
        this.defense = stats.defense || 0;
        this.bonusHp = stats.bonusHp || 0;
        this.description = `Шанс блока: ${Math.round(this.blockChance * 100)}%, Блокирует ${Math.round(this.blockAmount * 100)}% урона, Защита: +${this.defense}`;
    }
    
    calculateBlockedDamage(incomingDamage) {
        if (Math.random() < this.blockChance) {
            return Math.floor(incomingDamage * (1 - this.blockAmount));
        }
        return incomingDamage;
    }
}

class Consumable extends Item {
    constructor(id, name, rarity, basePrice, effect, value, icon = '🧪') {
        super(id, name, 'consumable', rarity, basePrice, icon);
        this.effect = effect;
        this.value = value;
        this.usableInBattle = true;
        this.description = `${effect === 'heal' ? 'Восстанавливает' : 'Дает'} ${value}`;
    }
}

class Material extends Item {
    constructor(id, name, rarity, basePrice, icon = '🔨') {
        super(id, name, 'material', rarity, basePrice, icon);
        this.description = 'Используется для крафта';
    }
}