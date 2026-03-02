class SaveManager {
    constructor() {
        this.saveKey = 'arena_survivors_save';
        this.version = '1.0.0';
    }

    // Сохранение всей игры
    saveGame(gameState) {
        try {
            const saveData = {
                version: this.version,
                timestamp: Date.now(),
                resources: { ...gameState.resources },
                heroes: this.serializeHeroes(gameState.heroes),
                currentHeroId: gameState.currentHeroId,
                inventory: { ...gameState.inventory },
                unlockedRecipes: this.getUnlockedRecipeIds(gameState.recipeManager),
                stats: this.getGameStats()
            };

            localStorage.setItem(this.saveKey, JSON.stringify(saveData));
            
            // Создаем бэкап
            this.createBackup(saveData);
            
            console.log('💾 Игра сохранена!');
            return true;
        } catch (error) {
            console.error('Ошибка сохранения:', error);
            return false;
        }
    }

    // Загрузка игры
    loadGame(gameState) {
        try {
            const savedData = localStorage.getItem(this.saveKey);
            if (!savedData) return false;

            const saveData = JSON.parse(savedData);
            
            // Проверка версии
            if (saveData.version !== this.version) {
                console.warn('Версия сохранения отличается, возможны проблемы');
            }

            // Восстанавливаем ресурсы
            Object.assign(gameState.resources, saveData.resources);
            
            // Восстанавливаем инвентарь
            Object.assign(gameState.inventory, saveData.inventory);
            
            // Восстанавливаем рецепты
            this.loadRecipes(saveData.unlockedRecipes, gameState.recipeManager);
            
            // Восстанавливаем статистику
            this.loadStats(saveData.stats);
            
            console.log('📂 Игра загружена!');
            return true;
        } catch (error) {
            console.error('Ошибка загрузки:', error);
            return false;
        }
    }

    // Сериализация героев (сохраняем только нужные данные)
    serializeHeroes(heroes) {
        return heroes.map(hero => ({
            id: hero.id,
            name: hero.name,
            type: hero.type,
            level: hero.level,
            exp: hero.exp,
            expToNextLevel: hero.expToNextLevel,
            baseStats: { ...hero.baseStats },
            currentStats: { ...hero.currentStats },
            skills: hero.skills.map(s => s.id), // Сохраняем только ID навыков
            inventory: hero.inventory.map(item => item ? {
                id: item.id,
                name: item.name,
                type: item.type,
                rarity: item.rarity,
                icon: item.icon,
                // Специфичные поля для разных типов
                ...(item.damage && { damage: item.damage }),
                ...(item.defense && { defense: item.defense }),
                ...(item.effect && { effect: item.effect, value: item.value })
            } : null)
        }));
    }

    // Получение ID открытых рецептов
    getUnlockedRecipeIds(recipeManager) {
        if (!recipeManager) return [];
        return recipeManager.recipes
            .filter(r => r.isUnlocked)
            .map(r => r.id);
    }

    // Загрузка рецептов
    loadRecipes(unlockedIds, recipeManager) {
        if (!recipeManager || !unlockedIds) return;
        
        recipeManager.recipes.forEach(recipe => {
            if (unlockedIds.includes(recipe.id)) {
                recipe.isUnlocked = true;
            }
        });
    }

    // Создание бэкапа
    createBackup(saveData) {
        const backups = this.getBackups();
        backups.push(saveData);
        
        // Храним только последние 5 бэкапов
        if (backups.length > 5) {
            backups.shift();
        }
        
        localStorage.setItem(this.saveKey + '_backups', JSON.stringify(backups));
    }

    // Получение списка бэкапов
    getBackups() {
        try {
            const backups = localStorage.getItem(this.saveKey + '_backups');
            return backups ? JSON.parse(backups) : [];
        } catch {
            return [];
        }
    }

    // Автосохранение
    autoSave(gameState) {
        // Сохраняем каждые 30 секунд
        if (!this.autoSaveTimer) {
            this.autoSaveTimer = setInterval(() => {
                this.saveGame(gameState);
            }, 30000);
        }
    }

    // Статистика игры
    getGameStats() {
        return {
            totalPlayTime: this.getTotalPlayTime(),
            lastSaveTime: Date.now()
        };
    }

    getTotalPlayTime() {
        const stats = JSON.parse(localStorage.getItem(this.saveKey + '_stats') || '{}');
        const now = Date.now();
        const lastSession = stats.lastSessionEnd || now;
        const sessionTime = now - (stats.sessionStart || now);
        
        return (stats.totalPlayTime || 0) + sessionTime;
    }

    loadStats(stats) {
        // Загружаем статистику
    }

    // Экспорт сохранения в файл
    exportSave() {
        const saveData = localStorage.getItem(this.saveKey);
        if (!saveData) return;

        const blob = new Blob([saveData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `arena_save_${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Импорт сохранения из файла
    importSave(file, gameState) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const saveData = JSON.parse(e.target.result);
                localStorage.setItem(this.saveKey, JSON.stringify(saveData));
                this.loadGame(gameState);
                alert('✅ Сохранение импортировано!');
                location.reload(); // Перезагружаем для применения
            } catch (error) {
                alert('❌ Ошибка импорта сохранения');
            }
        };
        reader.readAsText(file);
    }

    // Очистка сохранений
    clearSaves() {
        if (confirm('Удалить все сохранения?')) {
            localStorage.removeItem(this.saveKey);
            localStorage.removeItem(this.saveKey + '_backups');
            localStorage.removeItem(this.saveKey + '_stats');
            alert('Сохранения удалены');
            location.reload();
        }
    }
}

window.SaveManager = SaveManager;