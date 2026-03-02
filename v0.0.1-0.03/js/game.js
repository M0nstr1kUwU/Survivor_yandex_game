document.addEventListener('DOMContentLoaded', () => {
    console.log('Инициализация игры...');
    
    window.GameState.heroes = [];
    
    const warrior = new Hero('1', 'Воин', { hp: 120, attack: 18, defense: 12, speed: 8 }, 'warrior');
    const archer = new Hero('2', 'Лучник', { hp: 85, attack: 22, defense: 6, speed: 15 }, 'archer');
    const rogue = new Hero('3', 'Разбойник', { hp: 70, attack: 28, defense: 4, speed: 20 }, 'rogue');
    
    const healthPotion = new Consumable(
        'potion_heal_small',
        'Малое зелье здоровья', 
        'common', 
        5, 
        'heal', 
        30, 
        '💗');
    const woodenSword = new Weapon('sword_1', 'Деревянный меч', 'common', 10, { damage: 5, range: 1 }, '⚔️');
    const leatherArmor = new Armor('armor_leather_1', 'Кожаная броня', 'common', 15, { defense: 5, bonusHp: 10 }, '🛡️');
    
    warrior.addToInventory(healthPotion);
    warrior.addToInventory(woodenSword);
    warrior.addToInventory(leatherArmor);
    
    window.GameState.heroes.push(warrior);
    window.GameState.heroes.push(archer);
    window.GameState.heroes.push(rogue);
    
    // Инициализируем магазин
    window.GameState.shop = new Shop();
    
    // Инициализируем UI Manager
    const uiManager = new UIManager();
    window.uiManager = uiManager;
    
    // Обновляем UI
    uiManager.updateResourcesUI();
    uiManager.renderHeroes();
    
    // Обработчики кнопок локаций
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
            } else {
                alert(`Недостаточно ${costType}!`);
            }
        });
    });

    console.log('Игра успешно запущена!', window.GameState);
});