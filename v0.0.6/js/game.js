document.addEventListener('DOMContentLoaded', async () => {
    console.log('Инициализация игры...');
    
    if (typeof SaveManager !== 'undefined') {
        window.GameState.initSaveManager();
    } else {
        console.error('SaveManager не загружен! Проверьте порядок скриптов в index.html');
    }
    
    window.GameState.heroes = [];
    window.balanceManager = new BalanceManager();
    
    const warrior = new Hero('1', 'Воин', { hp: 120, attack: 18, defense: 12, speed: 8 }, 'warrior');
    const archer = new Hero('2', 'Лучник', { hp: 85, attack: 22, defense: 6, speed: 15 }, 'archer');
    const rogue = new Hero('3', 'Разбойник', { hp: 70, attack: 28, defense: 4, speed: 20 }, 'rogue');
    
    const healthPotion = new Consumable('potion_heal_small','Малое зелье здоровья', 'common', 5, 'heal', 30, '💗');
    const woodenSword = new Weapon('sword_1', 'Деревянный меч', 'common', 10, { damage: 5, range: 1 }, '⚔️');
    const leatherArmor = new Armor('armor_leather_1', 'Кожаная броня', 'common', 15, { defense: 5, bonusHp: 10 }, '🛡️');
    const woodenShield = new Shield('shield_wood_1', 'Деревянный щит', 'common', 20, { blockChance: 0.3, blockAmount: 0.5, defense: 3, bonusHp: 5 }, '🛡️');
    
    warrior.addToInventory(healthPotion);
    warrior.addToInventory(woodenSword);
    warrior.addToInventory(leatherArmor);
    warrior.addToInventory(woodenShield);
    
    window.GameState.heroes.push(warrior);
    window.GameState.heroes.push(archer);
    window.GameState.heroes.push(rogue);
    
    window.GameState.shop = new Shop();
    
    // Инициализация спрайтов (асинхронно)
    if (typeof SpriteManager !== 'undefined') {
        window.spriteManager = new SpriteManager();
        try {
            await window.spriteManager.loadSprites();
            console.log('Спрайты загружены');
        } catch (error) {
            console.error('Ошибка загрузки спрайтов:', error);
        }
    } else {
        console.warn('SpriteManager не загружен');
    }
    
    setTimeout(() => {
        window.GameState.initRecipes();
        console.log('RecipeManager после инициализации:', window.GameState.recipeManager);
    }, 100);
    
    const uiManager = new UIManager();
    window.uiManager = uiManager;
    
    uiManager.updateResourcesUI();
    uiManager.renderHeroes();

    // Загрузка сохранения (если есть)
    const loaded = window.GameState.loadGame();
    if (loaded) {
        console.log('Загружено предыдущее сохранение');
        uiManager.renderHeroes(); // Перерисовываем после загрузки
        uiManager.updateResourcesUI();
    }
    
    setTimeout(() => {
        if (uiManager.renderCraft) {
            uiManager.renderCraft();
        }
    }, 200);
    
    // Удаляем дублирующийся обработчик - оставляем только один с ареной
    document.querySelectorAll('.start-match-btn').forEach(btn => {
        // Удаляем старые обработчики
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        
        newBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const currentHero = window.GameState.getCurrentHero();
            
            if (!currentHero) {
                alert('Сначала выберите героя на вкладке "Герои"!');
                return;
            }
            
            const costType = e.target.dataset.costType;
            if (window.GameState.resources[costType] >= 1) {
                window.GameState.updateResource(costType, -1);
                
                if (typeof SurvivorsArena !== 'undefined' && window.spriteManager) {
                    const arena = new SurvivorsArena(currentHero, window.spriteManager);
                    const success = arena.init('gameScreen');
                    
                    if (success) {
                        document.querySelectorAll('.screen').forEach(screen => {
                            screen.classList.remove('active');
                        });
                        
                        window.currentArena = arena;
                    }
                } else {
                    alert('Арена временно недоступна');
                }
            } else {
                alert(`Недостаточно ${costType}!`);
            }
        });
    });

    console.log('Игра успешно запущена!', window.GameState);

    // Включаем автосохранение
    window.GameState.enableAutoSave();

    // Создаем кнопки сохранения (если метод существует)
    if (uiManager.createSaveLoadButtons) {
        uiManager.createSaveLoadButtons();
    }

    // Сохранение перед закрытием
    window.addEventListener('beforeunload', () => {
        window.GameState.saveGame();
    });

    // Горячие клавиши
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            window.GameState.saveGame();
            alert('Игра сохранена!');
        }
        
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            if (window.GameState.loadGame()) {
                alert('Игра загружена!');
                location.reload();
            }
        }
    });
});