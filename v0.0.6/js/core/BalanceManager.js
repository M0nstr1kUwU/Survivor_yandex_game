class BalanceManager {
    constructor() {
        this.difficulty = 'normal'; // 'easy', 'normal', 'hard'
        this.initBalances();
    }

    initBalances() {
        this.balances = {
            // Баланс волн
            wave: {
                baseEnemies: 3,
                enemiesPerWave: 0.5,
                bossWave: 5,
                bossChance: 0.2,
                waveCooldown: 5000 // мс
            },
            
            // Баланс врагов
            enemies: {
                goblin: { hp: 30, speed: 1.5, attack: 5, xp: 10, gold: 5 },
                skeleton: { hp: 45, speed: 1.2, attack: 8, xp: 15, gold: 8 },
                ghost: { hp: 25, speed: 2.0, attack: 4, xp: 12, gold: 6 },
                orc: { hp: 70, speed: 0.8, attack: 12, xp: 25, gold: 15 },
                boss: { hp: 200, speed: 0.6, attack: 20, xp: 100, gold: 50 }
            },
            
            // Множители сложности
            difficultyMultipliers: {
                easy: { enemyHp: 0.7, enemyAttack: 0.7, heroDamage: 1.3, reward: 1.5 },
                normal: { enemyHp: 1.0, enemyAttack: 1.0, heroDamage: 1.0, reward: 1.0 },
                hard: { enemyHp: 1.5, enemyAttack: 1.3, heroDamage: 0.8, reward: 2.0 }
            },
            
            // Редкость предметов
            rarity: {
                common: { chance: 0.6, priceMultiplier: 1.0 },
                rare: { chance: 0.3, priceMultiplier: 1.5 },
                epic: { chance: 0.08, priceMultiplier: 2.5 },
                legendary: { chance: 0.02, priceMultiplier: 4.0 }
            },
            
            // Крафт
            crafting: {
                unlockChance: 0.05,
                newRecipeChance: 0.1
            },
            
            // Награды за бой
            battleRewards: {
                baseGold: 10,
                goldPerWave: 5,
                goldPerKill: 2,
                materialsPerKill: { wood: 0.5, iron: 0.3, cloth: 0.4 }
            }
        };
    }

    // Получение характеристик врага с учетом волны и сложности
    getEnemyStats(type, wave) {
        const base = this.balances.enemies[type] || this.balances.enemies.goblin;
        const multiplier = 1 + (wave - 1) * 0.3;
        const diff = this.balances.difficultyMultipliers[this.difficulty];
        
        return {
            hp: Math.floor(base.hp * multiplier * diff.enemyHp),
            speed: base.speed,
            attack: Math.floor(base.attack * multiplier * diff.enemyAttack),
            xp: Math.floor(base.xp * multiplier),
            gold: Math.floor(base.gold * multiplier * diff.reward)
        };
    }

    // Получение количества врагов в волне
    getEnemiesPerWave(wave) {
        const base = this.balances.wave.baseEnemies;
        const perWave = this.balances.wave.enemiesPerWave;
        return Math.floor(base + wave * perWave);
    }

    // Проверка появления босса
    shouldSpawnBoss(wave) {
        if (wave % this.balances.wave.bossWave === 0) {
            return Math.random() < this.balances.wave.bossChance;
        }
        return false;
    }

    // Получение редкости предмета
    getRandomRarity() {
        const rand = Math.random();
        let cumulative = 0;
        
        for (const [rarity, data] of Object.entries(this.balances.rarity)) {
            cumulative += data.chance;
            if (rand < cumulative) {
                return rarity;
            }
        }
        return 'common';
    }

    // Расчет цены предмета с учетом редкости
    calculatePrice(basePrice, rarity) {
        const multiplier = this.balances.rarity[rarity]?.priceMultiplier || 1;
        return Math.floor(basePrice * multiplier);
    }

    // Расчет награды за бой
    calculateBattleRewards(wave, kills) {
        const base = this.balances.battleRewards;
        const diff = this.balances.difficultyMultipliers[this.difficulty];
        
        const gold = Math.floor(
            (base.baseGold + wave * base.goldPerWave + kills * base.goldPerKill) * diff.reward
        );
        
        const materials = {
            wood: Math.floor(kills * base.materialsPerKill.wood),
            iron: Math.floor(kills * base.materialsPerKill.iron),
            cloth: Math.floor(kills * base.materialsPerKill.cloth)
        };
        
        return { gold, materials };
    }

    // Установка сложности
    setDifficulty(difficulty) {
        if (this.balances.difficultyMultipliers[difficulty]) {
            this.difficulty = difficulty;
            return true;
        }
        return false;
    }
}

window.BalanceManager = BalanceManager;