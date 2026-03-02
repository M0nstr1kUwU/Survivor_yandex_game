class GameEntity {
    constructor(x, y, type, spriteManager) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.spriteManager = spriteManager;
        this.width = 50;
        this.height = 50;
        this.hp = 100;
        this.maxHp = 100;
        this.isDead = false;
        this.speed = 1;
        this.attackDamage = 10;
        this.attackCooldown = 0;
        this.attackRange = 40;
        this.bounceOffset = 0;
        this.isFlashing = false;
        this.flashEndTime = 0;
    }

    update() {
        // Анимация подпрыгивания
        this.bounceOffset = Math.sin(Date.now() * 0.01 + this.x) * 3;
        
        // Обновление кулдауна атаки
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
        
        // Обновление вспышки
        if (this.flashEndTime < Date.now()) {
            this.isFlashing = false;
        }
    }

    draw(ctx) {
        const sprite = this.spriteManager.getSprite(this.type);
        
        ctx.save();
        ctx.translate(this.x, this.y + this.bounceOffset);
        
        if (this.isFlashing) {
            ctx.globalAlpha = 0.7;
            ctx.filter = 'brightness(1.5)';
        }
        
        if (sprite) {
            ctx.drawImage(sprite, -this.width/2, -this.height/2, this.width, this.height);
        } else {
            // Заглушка
            ctx.fillStyle = this.getColor();
            ctx.beginPath();
            ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
            ctx.fill();
            
            // Глаза
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(-10, -5, 5, 0, Math.PI * 2);
            ctx.arc(10, -5, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(-12, -7, 2, 0, Math.PI * 2);
            ctx.arc(8, -7, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
        this.drawHealthBar(ctx);
    }
    
    getColor() {
        // Цвета для разных типов врагов (заглушки)
        const colors = {
            'goblin': '#4caf50',
            'skeleton': '#cccccc',
            'ghost': '#9c27b0',
            'orc': '#ff9800',
            'boss': '#e94560'
        };
        return colors[this.type] || '#e94560';
    }

    drawHealthBar(ctx) {
        const barWidth = 50;
        const barHeight = 5;
        const barX = this.x - barWidth/2;
        const barY = this.y - 35;

        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        let healthColor = '#4caf50';
        const healthPercent = this.hp / this.maxHp;
        if (healthPercent < 0.3) healthColor = '#e94560';
        else if (healthPercent < 0.6) healthColor = '#ff9800';
        
        ctx.fillStyle = healthColor;
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
    }

    takeDamage(amount) {
        this.hp -= amount;
        this.isFlashing = true;
        this.flashEndTime = Date.now() + 200;
        
        if (this.hp <= 0) {
            this.hp = 0;
            this.isDead = true;
        }
    }
}

// Класс врага с разными типами
class Enemy extends GameEntity {
    constructor(x, y, type, spriteManager, wave = 1) {
        super(x, y, type, spriteManager);
        this.wave = wave;
        
        // Характеристики в зависимости от типа
        const stats = this.getStatsForType(type, wave);
        this.maxHp = stats.hp;
        this.hp = stats.hp;
        this.speed = stats.speed;
        this.attackDamage = stats.attack;
        this.attackRange = stats.range;
        this.xpValue = stats.xp;
        this.goldValue = stats.gold;
        this.attackSpeed = stats.attackSpeed;
        this.attackCooldownMax = Math.floor(60 / this.attackSpeed); // 60 FPS
    }
    
    getStatsForType(type, wave) {
        const baseStats = {
            'goblin': { hp: 30, speed: 1.5, attack: 5, range: 35, attackSpeed: 1.2, xp: 10, gold: 5 },
            'skeleton': { hp: 45, speed: 1.2, attack: 8, range: 40, attackSpeed: 0.9, xp: 15, gold: 8 },
            'ghost': { hp: 25, speed: 2.0, attack: 4, range: 45, attackSpeed: 1.5, xp: 12, gold: 6 },
            'orc': { hp: 70, speed: 0.8, attack: 12, range: 35, attackSpeed: 0.7, xp: 25, gold: 15 },
            'boss': { hp: 200, speed: 0.6, attack: 20, range: 50, attackSpeed: 1.0, xp: 100, gold: 50 }
        };
        
        const stats = baseStats[type] || baseStats.goblin;
        
        // Масштабирование с волной
        const multiplier = 1 + (wave - 1) * 0.3;
        return {
            hp: Math.floor(stats.hp * multiplier),
            speed: stats.speed,
            attack: Math.floor(stats.attack * multiplier),
            range: stats.range,
            attackSpeed: stats.attackSpeed,
            xp: Math.floor(stats.xp * multiplier),
            gold: Math.floor(stats.gold * multiplier)
        };
    }
    
    update(hero) {
        super.update();
        
        // Движение к герою
        if (hero && !hero.isDead) {
            const dx = hero.x - this.x;
            const dy = hero.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > this.attackRange) {
                this.x += (dx / distance) * this.speed;
                this.y += (dy / distance) * this.speed;
            }
        }
    }
    
    tryAttack(hero) {
        if (this.attackCooldown <= 0 && hero && !hero.isDead) {
            const distance = Math.hypot(this.x - hero.x, this.y - hero.y);
            if (distance < this.attackRange) {
                hero.takeDamage(this.attackDamage);
                this.attackCooldown = this.attackCooldownMax;
                return true;
            }
        }
        return false;
    }
}

// Класс героя для арены с улучшенными возможностями
class ArenaHero extends GameEntity {
    constructor(heroData, x, y, spriteManager) {
        super(x, y, heroData.type, spriteManager);
        this.heroData = heroData;
        this.maxHp = heroData.currentStats.hp;
        this.hp = this.maxHp;
        this.attackDamage = heroData.currentStats.attack;
        this.defense = heroData.currentStats.defense;
        this.attackSpeed = 1.0;
        this.attackCooldown = 0;
        this.attackCooldownMax = Math.floor(60 / this.attackSpeed);
        this.attackRange = 50;
        this.criticalChance = 0.1;
        this.criticalDamage = 1.5;
        
        // Навыки героя
        this.skills = [];
        this.skillPoints = 0;
        
        // Выбранные расходники
        this.consumables = [];
        
        // Опыт за бой
        this.expGained = 0;
        this.kills = 0;
    }
    
    update() {
        super.update();
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
    }
    
    tryAttack(enemy) {
        if (this.attackCooldown <= 0 && enemy && !enemy.isDead) {
            const distance = Math.hypot(this.x - enemy.x, this.y - enemy.y);
            if (distance < this.attackRange) {
                // Расчет критического удара
                const isCritical = Math.random() < this.criticalChance;
                let damage = this.attackDamage;
                
                if (isCritical) {
                    damage = Math.floor(damage * this.criticalDamage);
                }
                
                enemy.takeDamage(damage);
                this.attackCooldown = this.attackCooldownMax;
                
                return {
                    success: true,
                    damage: damage,
                    critical: isCritical
                };
            }
        }
        return { success: false };
    }
    
    takeDamage(amount) {
        // Уменьшение урона защитой
        const reducedAmount = Math.max(1, Math.floor(amount * (100 / (100 + this.defense))));
        super.takeDamage(reducedAmount);
        this.heroData.currentStats.hp = this.hp; // Синхронизация
    }
    
    addSkill(skill) {
        this.skills.push(skill);
        this.applySkillEffects(skill);
    }
    
    applySkillEffects(skill) {
        switch(skill.effect) {
            case 'increaseAttack':
                this.attackDamage += skill.value;
                break;
            case 'increaseDefense':
                this.defense += skill.value;
                break;
            case 'increaseCrit':
                this.criticalChance += skill.value;
                break;
            case 'increaseAttackSpeed':
                this.attackSpeed += skill.value;
                this.attackCooldownMax = Math.floor(60 / this.attackSpeed);
                break;
            case 'healOnKill':
                // Будет применяться при убийстве
                break;
        }
    }
    
    addConsumable(item) {
        if (this.consumables.length < 3) {
            this.consumables.push(item);
            return true;
        }
        return false;
    }
    
    useConsumable(index) {
        if (index < this.consumables.length) {
            const item = this.consumables[index];
            if (item && item.type === 'consumable') {
                if (item.effect === 'heal') {
                    this.hp = Math.min(this.maxHp, this.hp + item.value);
                    this.heroData.currentStats.hp = this.hp;
                    this.consumables.splice(index, 1);
                    return true;
                }
            }
        }
        return false;
    }
    
    addKill() {
        this.kills++;
        this.expGained += 10;
        
        // Проверка на повышение уровня
        const oldLevel = this.heroData.level;
        this.heroData.addExp(10); // Добавляем опыт основному герою
        
        if (this.heroData.level > oldLevel) {
            return true; // Получен новый уровень
        }
        return false;
    }
}

window.GameEntity = GameEntity;
window.Enemy = Enemy;
window.ArenaHero = ArenaHero;