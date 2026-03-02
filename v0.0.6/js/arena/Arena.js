class SurvivorsArena {
    constructor(hero, spriteManager) {
        this.hero = hero;
        this.spriteManager = spriteManager;
        this.skillManager = new SkillManager();
        this.canvas = null;
        this.ctx = null;
        this.container = null;
        
        // Параметры арены
        this.enemies = [];
        this.wave = 1;
        this.enemiesPerWave = 3;
        this.waveActive = false;
        this.waveTimer = 0;
        this.waveCooldown = 5000; // 5 секунд между волнами
        this.battleLog = [];
        
        // Размеры арены
        this.width = 800;
        this.height = 600;
        
        // Управление
        this.keys = {};
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseDown = false;
        
        // Игровой цикл
        this.lastTime = 0;
        this.gameLoop = this.gameLoop.bind(this);
        this.isRunning = false;
        this.isPaused = false;
        
        // Статистика
        this.startTime = Date.now();
        this.totalKills = 0;
        this.balanceManager = window.balanceManager || new BalanceManager();
        this.waveCooldown = this.balanceManager.balances.wave.waveCooldown;
    }
    
    // Инициализация арены и создание DOM-элементов
    init(containerId = 'gameScreen') {
        this.container = document.getElementById(containerId);
        if (!this.container) return false;
        
        // Очищаем контейнер
        this.container.innerHTML = '';
        this.container.classList.add('arena-container');
        
        // Создаем canvas
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'arena-canvas';
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.ctx = this.canvas.getContext('2d');
        
        // Создаем информационные панели
        this.createInfoPanels();
        
        // Добавляем canvas в контейнер
        this.container.appendChild(this.canvas);
        
        // Добавляем обработчики событий
        this.addEventListeners();
        
        // Создаем героя на арене
        this.heroEntity = new ArenaHero(
            this.hero,
            this.width / 2,
            this.height / 2,
            this.spriteManager
        );
        
        // Добавляем расходники из инвентаря (до 3 штук)
        this.selectConsumablesForBattle();
        
        // Запускаем игру
        this.startGame();
        
        return true;
    }
    
    selectConsumablesForBattle() {
        // Берем первые 3 расходника из инвентаря героя
        const consumables = this.hero.inventory.filter(item => 
            item && item.type === 'consumable'
        ).slice(0, 3);
        
        consumables.forEach(item => {
            this.heroEntity.addConsumable(item);
        });
    }
    
    createInfoPanels() {
        // Информация о герое
        this.infoPanel = document.createElement('div');
        this.infoPanel.className = 'arena-info';
        this.container.appendChild(this.infoPanel);
        
        // Информация о волне
        this.wavePanel = document.createElement('div');
        this.wavePanel.className = 'arena-wave';
        this.container.appendChild(this.wavePanel);
        
        // Таймер
        this.timerPanel = document.createElement('div');
        this.timerPanel.className = 'arena-timer';
        this.container.appendChild(this.timerPanel);
        
        // Лог боя
        this.logPanel = document.createElement('div');
        this.logPanel.className = 'battle-log';
        this.container.appendChild(this.logPanel);
        
        // Панель расходников
        this.consumablesPanel = document.createElement('div');
        this.consumablesPanel.className = 'arena-consumables';
        this.consumablesPanel.style.cssText = `
            position: absolute;
            bottom: 80px;
            right: 10px;
            display: flex;
            gap: 5px;
        `;
        this.container.appendChild(this.consumablesPanel);
        
        // Кнопки управления
        this.controls = document.createElement('div');
        this.controls.className = 'arena-controls';
        this.controls.innerHTML = `
            <button class="arena-btn pause">⏸️ Пауза</button>
            <button class="arena-btn exit">🚪 Выйти</button>
        `;
        this.container.appendChild(this.controls);
    }
    
    addEventListeners() {
        // Управление мышью
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            
            this.mouseX = (e.clientX - rect.left) * scaleX;
            this.mouseY = (e.clientY - rect.top) * scaleY;
        });
        
        this.canvas.addEventListener('mousedown', () => {
            this.mouseDown = true;
        });
        
        this.canvas.addEventListener('mouseup', () => {
            this.mouseDown = false;
        });
        
        // Кнопки управления
        this.controls.querySelector('.exit').addEventListener('click', () => {
            this.exitArena();
        });
        
        this.controls.querySelector('.pause').addEventListener('click', (e) => {
            this.togglePause();
            e.target.textContent = this.isPaused ? '▶️ Пуск' : '⏸️ Пауза';
        });
        
        // Горячие клавиши для расходников (1,2,3)
        window.addEventListener('keydown', (e) => {
            if (!this.isRunning || this.isPaused) return;
            
            if (e.key === '1' || e.key === '2' || e.key === '3') {
                const index = parseInt(e.key) - 1;
                this.useConsumable(index);
            }
        });
    }
    
    useConsumable(index) {
        if (this.heroEntity.useConsumable(index)) {
            this.addToLog(`🧪 Использовано зелье`);
            this.updateConsumablesPanel();
        }
    }
    
    updateConsumablesPanel() {
        if (!this.consumablesPanel) return;
        
        this.consumablesPanel.innerHTML = this.heroEntity.consumables.map((item, i) => `
            <div class="consumable-slot" 
                 style="background:#0f3460; padding:5px 10px; border-radius:5px; cursor:pointer;"
                 onclick="window.currentArena && window.currentArena.useConsumable(${i})">
                ${item.icon} ${item.name}
            </div>
        `).join('');
    }
    
    startGame() {
        this.isRunning = true;
        this.isPaused = false;
        this.startWave();
        requestAnimationFrame(this.gameLoop);
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
        if (!this.isPaused) {
            requestAnimationFrame(this.gameLoop);
        }
    }
    
    exitArena() {
        this.isRunning = false;
        
        // Сохраняем прогресс
        this.hero.currentStats.hp = this.heroEntity.hp;
        this.hero.addExp(this.heroEntity.expGained);
        
        // Добавляем награду
        const goldReward = this.totalKills * 5 + this.wave * 10;
        window.GameState.updateResource('proviziya', goldReward);
        
        // Добавляем материалы за убийства
        window.GameState.inventory.material_wood += Math.floor(this.totalKills * 0.5);
        window.GameState.inventory.material_iron += Math.floor(this.totalKills * 0.3);
        window.GameState.inventory.material_cloth += Math.floor(this.totalKills * 0.4);
        
        // Возвращаемся в лобби
        this.container.innerHTML = '';
        this.container.classList.remove('arena-container');
        
        if (window.uiManager) {
            window.uiManager.returnToLobby();
        }
        
        // Показываем результаты
        alert(`🎉 Результаты боя:\n` +
              `🌊 Волн пройдено: ${this.wave}\n` +
              `💀 Врагов убито: ${this.totalKills}\n` +
              `✨ Опыта получено: ${this.heroEntity.expGained}\n` +
              `💰 Награда: ${goldReward} провизии`);
        
        window.GameState.notify();
    }
    
    startWave() {
        this.waveActive = true;
        this.enemies = [];
    
        this.enemiesPerWave = this.balanceManager.getEnemiesPerWave(this.wave);
    
        const hasBoss = this.balanceManager.shouldSpawnBoss(this.wave);
        
        if (hasBoss) {
            const x = Math.random() * (this.width - 100) + 50;
            const y = Math.random() * (this.height - 100) + 50;
            const boss = new Enemy(x, y, 'boss', this.spriteManager, this.wave);
            this.enemies.push(boss);
            this.addToLog(`БОСС появился!`);
        }
        
        for (let i = 0; i < this.enemiesPerWave; i++) {
            const x = Math.random() * (this.width - 100) + 50;
            const y = Math.random() * (this.height - 100) + 50;
            
            // Выбираем тип врага в зависимости от волны
            let type;
            const rand = Math.random();
            if (this.wave < 3) {
                type = 'goblin';
            } else if (this.wave < 6) {
                type = rand < 0.6 ? 'goblin' : 'skeleton';
            } else if (this.wave < 10) {
                type = rand < 0.4 ? 'goblin' : (rand < 0.7 ? 'skeleton' : 'ghost');
            } else {
                type = rand < 0.3 ? 'goblin' : (rand < 0.6 ? 'skeleton' : (rand < 0.8 ? 'ghost' : 'orc'));
            }
            
            const enemy = new Enemy(x, y, type, this.spriteManager, this.wave);
            this.enemies.push(enemy);
        }
        
        this.addToLog(`🌊 Волна ${this.wave} началась! Врагов: ${this.enemies.length}`);
        this.waveTimer = Date.now();
        this.updateConsumablesPanel();
    }
    
    gameLoop(currentTime) {
        if (!this.isRunning || this.isPaused) return;
        
        this.update();
        this.render();
        
        requestAnimationFrame(this.gameLoop);
    }
    
    update() {
        // Движение героя к курсору
        if (this.mouseDown && this.heroEntity && !this.heroEntity.isDead) {
            const dx = this.mouseX - this.heroEntity.x;
            const dy = this.mouseY - this.heroEntity.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 5) {
                const speed = 3;
                this.heroEntity.x += (dx / distance) * speed;
                this.heroEntity.y += (dy / distance) * speed;
                
                // Ограничиваем границами
                this.heroEntity.x = Math.max(30, Math.min(this.width - 30, this.heroEntity.x));
                this.heroEntity.y = Math.max(30, Math.min(this.height - 30, this.heroEntity.y));
            }
        }
        
        // Обновление героя
        if (this.heroEntity) {
            this.heroEntity.update();
        }
        
        // Обновление врагов и атаки
        this.enemies.forEach(enemy => {
            enemy.update(this.heroEntity);
            
            // Враг атакует героя
            if (enemy.tryAttack(this.heroEntity)) {
                this.addToLog(`💥 ${enemy.type} нанес ${enemy.attackDamage} урона`);
            }
        });
        
        // Герой атакует врагов
        if (this.heroEntity && !this.heroEntity.isDead) {
            this.enemies.forEach(enemy => {
                const attackResult = this.heroEntity.tryAttack(enemy);
                if (attackResult.success) {
                    const critText = attackResult.critical ? ' (КРИТ!)' : '';
                    this.addToLog(`⚔️ Урон ${attackResult.damage}${critText} по ${enemy.type}`);
                }
            });
        }
        
        // Проверка убийств
        const killedEnemies = this.enemies.filter(e => e.isDead);
        killedEnemies.forEach(enemy => {
            this.totalKills++;
            const leveledUp = this.heroEntity.addKill();
            
            if (leveledUp) {
                this.addToLog(`✨ Герой достиг ${this.heroEntity.heroData.level} уровня!`);
                this.showSkillChoice();
            }
        });
        
        // Удаляем мертвых врагов
        this.enemies = this.enemies.filter(e => !e.isDead);
        
        // Проверка смерти героя
        if (this.heroEntity && this.heroEntity.isDead) {
            this.addToLog('💀 Герой погиб...');
            setTimeout(() => this.exitArena(), 2000);
            this.isPaused = true;
            return;
        }
        
        // Проверка завершения волны
        if (this.waveActive && this.enemies.length === 0) {
            this.waveActive = false;
            this.waveTimer = Date.now();
            this.addToLog(`✅ Волна ${this.wave} пройдена!`);
            
            // Бонус за прохождение волны
            const waveBonus = 10 * this.wave;
            this.heroEntity.expGained += waveBonus;
        }
        
        // Запуск следующей волны
        if (!this.waveActive && Date.now() - this.waveTimer > this.waveCooldown) {
            this.wave++;
            this.startWave();
        }
        
        // Обновление информации на панелях
        this.updateInfoPanels();
    }
    
    showSkillChoice() {
        // Пауза для выбора навыка
        this.isPaused = true;
        
        // Получаем случайные навыки
        const skills = this.skillManager.getRandomSkills(3, this.hero.type);
        
        // Создаем модальное окно выбора
        const modal = document.createElement('div');
        modal.className = 'skill-choice-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.9);
            z-index: 2000;
            display: flex;
            justify-content: center;
            align-items: center;
        `;
        
        modal.innerHTML = `
            <div style="background:#16213e; padding:30px; border-radius:10px; max-width:600px;">
                <h2 style="color:#e94560; margin-bottom:20px;">🎉 Новый уровень!</h2>
                <p style="margin-bottom:20px;">Выберите навык:</p>
                <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:15px;">
                    ${skills.map((skill, i) => `
                        <div class="skill-card" data-skill-index="${i}" 
                             style="background:#0f3460; padding:15px; border-radius:5px; cursor:pointer; text-align:center;">
                            <div style="font-size:40px; margin-bottom:10px;">${skill.icon}</div>
                            <h3>${skill.name}</h3>
                            <p style="font-size:12px; color:#a0a0a0;">${skill.description}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Обработчики выбора
        modal.querySelectorAll('.skill-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const index = e.currentTarget.dataset.skillIndex;
                const selectedSkill = skills[index];
                
                // Добавляем навык герою
                this.heroEntity.addSkill(selectedSkill);
                this.addToLog(`🌟 Новый навык: ${selectedSkill.name}`);
                
                // Закрываем модальное окно
                modal.remove();
                this.isPaused = false;
            });
        });
    }
    
    updateInfoPanels() {
        if (this.infoPanel) {
            this.infoPanel.innerHTML = `
                ❤️ ${Math.max(0, Math.floor(this.heroEntity.hp))}/${this.heroEntity.maxHp} |
                ⚔️ ${this.heroEntity.attackDamage} |
                🛡️ ${this.heroEntity.defense} |
                ⭐ Ур.${this.heroEntity.heroData.level}
            `;
        }
        
        if (this.wavePanel) {
            this.wavePanel.textContent = `🌊 Волна ${this.wave} | 💀 ${this.totalKills}`;
        }
        
        if (this.timerPanel) {
            if (!this.waveActive && this.enemies.length === 0) {
                const timeUntilNext = Math.max(0, Math.ceil((this.waveTimer + this.waveCooldown - Date.now()) / 1000));
                this.timerPanel.textContent = `⏳ Следующая волна: ${timeUntilNext}с`;
            } else {
                this.timerPanel.textContent = `👾 Врагов: ${this.enemies.length}`;
            }
        }
        
        this.updateConsumablesPanel();
    }
    
    render() {
        if (!this.ctx) return;
        
        // Очищаем canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Рисуем фон
        this.drawBackground();
        
        // Рисуем героя
        if (this.heroEntity && !this.heroEntity.isDead) {
            this.heroEntity.draw(this.ctx);
        }
        
        // Рисуем врагов
        this.enemies.forEach(enemy => {
            enemy.draw(this.ctx);
        });
        
        // Рисуем эффекты
        this.drawEffects();
    }
    
    drawBackground() {
        // Темный градиент
        const gradient = this.ctx.createLinearGradient(0, 0, this.width, this.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Сетка
        this.ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x < this.width; x += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y < this.height; y += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }
    
    drawEffects() {
        // Рисуем курсор
        if (this.mouseDown) {
            this.ctx.beginPath();
            this.ctx.strokeStyle = '#e94560';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.arc(this.mouseX, this.mouseY, 20, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
    }
    
    addToLog(message) {
        this.battleLog.unshift(`[${new Date().toLocaleTimeString()}] ${message}`);
        if (this.battleLog.length > 5) {
            this.battleLog.pop();
        }
        
        if (this.logPanel) {
            this.logPanel.innerHTML = this.battleLog
                .map(msg => `<div>${msg}</div>`)
                .join('');
        }
    }
    
    getStatsForType(type, wave) {
        return this.balanceManager.getEnemyStats(type, wave);
    }
}

window.SurvivorsArena = SurvivorsArena;