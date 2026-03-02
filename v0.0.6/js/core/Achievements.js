class AchievementManager {
    constructor() {
        this.achievements = [
            { id: 'first_blood', name: 'Первая кровь', description: 'Выиграть первый бой', condition: (state) => state.stats.battlesWon >= 1, reward: { proviziya: 50 } },
            { id: 'collector', name: 'Коллекционер', description: 'Иметь 10 разных предметов', condition: (state) => state.globalInventory.items.size >= 10, reward: { gold: 100 } },
            { id: 'blacksmith', name: 'Кузнец', description: 'Скрафтить 5 предметов', condition: (state) => state.stats.itemsCrafted >= 5, reward: { instrumenty: 20 } },
            { id: 'veteran', name: 'Ветеран', description: 'Достичь 5 уровня любым героем', condition: (state) => state.heroes.some(h => h.level >= 5), reward: { gold: 200 } }
        ];
        this.completed = JSON.parse(localStorage.getItem('achievements_completed')) || [];
    }
    
    checkAchievements(gameState) {
        const newlyCompleted = [];
        
        this.achievements.forEach(ach => {
            if (!this.completed.includes(ach.id) && ach.condition(gameState)) {
                this.completed.push(ach.id);
                newlyCompleted.push(ach);
                
                // Выдать награду
                if (ach.reward) {
                    Object.keys(ach.reward).forEach(res => {
                        gameState.updateResource(res, ach.reward[res]);
                    });
                }
            }
        });
        
        if (newlyCompleted.length > 0) {
            this.save();
            this.showNotifications(newlyCompleted);
        }
        
        return newlyCompleted;
    }
    
    showNotifications(achievements) {
        achievements.forEach(ach => {
            alert(`🏆 Достижение разблокировано: ${ach.name}!`);
        });
    }
    
    save() {
        localStorage.setItem('achievements_completed', JSON.stringify(this.completed));
    }
}