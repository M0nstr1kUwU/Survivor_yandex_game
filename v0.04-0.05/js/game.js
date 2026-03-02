document.addEventListener('DOMContentLoaded', () => {
    console.log('Инициализация игры...');
    
    window.GameState.heroes = [];
    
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
    
    setTimeout(() => {
        window.GameState.initRecipes();
        console.log('RecipeManager после инициализации:', window.GameState.recipeManager);
    }, 100);
    
    const uiManager = new UIManager();
    window.uiManager = uiManager;
    
    uiManager.updateResourcesUI();
    uiManager.renderHeroes();
    
    setTimeout(() => {
        if (uiManager.renderCraft) {
            uiManager.renderCraft();
        }
    }, 200);
    
    document.querySelectorAll('.start-match-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const currentHero = window.GameState.getCurrentHero();
            
            if (!currentHero) {
                alert('Сначала выберите героя на вкладке "Герои"!');
                return;
            }
            
            const costType = e.target.dataset.costType;
            if (window.GameState.resources[costType] >= 1) {
                window.GameState.updateResource(costType, -1);
                alert(`Герой ${currentHero.name} отправился в бой. Потрачен 1 ${costType}.`);
                
                const rewards = window.GameState.addBattleRewards();
                if (rewards.materials.length > 0) {
                    alert(`Получены материалы: ${rewards.materials.map(m => `${m.amount} ${m.type}`).join(', ')}`);
                }
                if (rewards.newRecipe) {
                    alert(`Открыт новый рецепт: ${rewards.newRecipe.name}!`);
                }
                
                if (uiManager.renderCraft) {
                    uiManager.renderCraft();
                }
            } else {
                alert(`Недостаточно ${costType}!`);
            }
        });
    });

    console.log('Игра успешно запущена!', window.GameState);
});