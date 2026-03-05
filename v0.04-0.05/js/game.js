// js/game.js - точка входа

document.addEventListener('DOMContentLoaded', async () => {
    const gameHeader = document.querySelector('.game-header');
    if (gameHeader) {
        gameHeader.style.display = 'flex';
        gameHeader.style.visibility = 'visible';
    }
    
    // Показываем загрузку
    showLoadingIndicator('Загрузка спрайтов из папки images...');
    
    try {
        // Создаем менеджер спрайтов
        window.spriteManager = new SpriteManager();
        
        // Загружаем локальные спрайты
        await window.spriteManager.loadSprites();
        
        // Инициализируем игру
        initializeGame();
        
        hideLoadingIndicator();
        showNotification('✅ Спрайты загружены!', 2000);
        
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        hideLoadingIndicator();
        
        // Пробуем инициализироваться без спрайтов
        initializeGame();
        showNotification('⚠️ Используются заглушки вместо спрайтов', 3000);
    }
});

function showLoadingIndicator(text) {
    const existing = document.getElementById('loadingIndicator');
    if (existing) existing.remove();
    
    const loader = document.createElement('div');
    loader.id = 'loadingIndicator';
    loader.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #16213e;
        color: #e94560;
        padding: 20px 40px;
        border-radius: 10px;
        z-index: 9999;
        border: 2px solid #e94560;
        font-size: 18px;
        box-shadow: 0 0 30px rgba(233,69,96,0.3);
    `;
    loader.textContent = text || 'Загрузка...';
    document.body.appendChild(loader);
}

function hideLoadingIndicator() {
    const loader = document.getElementById('loadingIndicator');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.remove(), 500);
    }
}

function showNotification(text, duration) {
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #e94560;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 10000;
        animation: fadeInOut ${duration}ms;
    `;
    notif.textContent = text;
    document.body.appendChild(notif);
    
    setTimeout(() => notif.remove(), duration);
}

function initializeGame() {
    console.log('🎮 Инициализация игры...');
    
    // Инициализируем хранилища
    if (!window.GameState.backpack) window.GameState.backpack = [];
    if (!window.GameState.materials) {
        window.GameState.materials = {
            wood: 5,
            iron: 2,
            cloth: 3
        };
    }
    
    // Создаем героев
    const warrior = new window.Hero('1', 'Воин', { hp: 120, attack: 18, defense: 12, speed: 8 }, 'warrior');
    const archer = new window.Hero('2', 'Лучник', { hp: 80, attack: 22, defense: 6, speed: 15 }, 'archer');
    const mage = new window.Hero('3', 'Маг', { hp: 70, attack: 25, defense: 4, speed: 12 }, 'mage');
    const rogue = new window.Hero('4', 'Разбойник', { hp: 90, attack: 16, defense: 8, speed: 18 }, 'rogue');
    
    window.GameState.heroes.push(warrior, archer, mage, rogue);
    window.GameState.selectHero('1');
    
    // Добавляем тестовые предметы в рюкзак
    window.GameState.addToBackpack(new window.Weapon('weapon_sword_1', 'Деревянный меч', 'common', 10, { damage: 5, range: 1 }, '⚔️'));
    window.GameState.addToBackpack(new window.Weapon('weapon_bow_1', 'Короткий лук', 'common', 15, { damage: 7, range: 3 }, '🏹'));
    window.GameState.addToBackpack(new window.Armor('armor_cloth_1', 'Тканевая броня', 'common', 8, { defense: 3, hp: 5 }, '👕'));
    
    // Добавляем тестовые материалы
    window.GameState.addMaterial('wood', 5);
    window.GameState.addMaterial('iron', 2);
    window.GameState.addMaterial('cloth', 3);
    
    // Инициализируем системы
    window.GameState.initShop();
    window.GameState.initRecipes();
    window.GameState.initSkills();
    
    window.ui = new window.UIManager();
    window.arenaController = new window.ArenaController();
    
    console.log('✅ Игра готова!');
}

// Обработчики кнопок локаций
document.querySelectorAll('.start-match-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const location = e.target.closest('.location-card').dataset.location;
        const costType = e.target.dataset.costType;
        
        const hero = window.GameState.getCurrentHero();
        
        if (!hero) {
            showNotification('❌ Сначала выберите героя!', 2000);
            return;
        }
        
        if (window.GameState.resources[costType] < 1) {
            showNotification(`❌ Не хватает ${costType}!`, 2000);
            return;
        }
        
        window.GameState.updateResource(costType, -1);
        
        const started = window.arenaController.startExpedition(location, hero);
        
        if (!started) {
            window.GameState.updateResource(costType, 1);
        }
    });
});

// Добавляем анимацию для уведомлений
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -20px); }
        10% { opacity: 1; transform: translate(-50%, 0); }
        90% { opacity: 1; transform: translate(-50%, 0); }
        100% { opacity: 0; transform: translate(-50%, -20px); }
    }
`;
document.head.appendChild(style);