class Skill {
    constructor(id, name, description, effect, value, icon = '⭐', classRestriction = null) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.effect = effect; // 'increaseAttack', 'increaseDefense', 'increaseCrit', 'healOnKill' и т.д.
        this.value = value;
        this.icon = icon;
        this.classRestriction = classRestriction; // null - для всех, иначе 'warrior', 'archer' и т.д.
    }
}

class SkillManager {
    constructor() {
        this.allSkills = this.initializeSkills();
    }
    
    initializeSkills() {
        return [
            new Skill('skill_attack_1', 'Сила', 'Увеличивает атаку на 5', 'increaseAttack', 5, '⚔️'),
            new Skill('skill_attack_2', 'Мощь', 'Увеличивает атаку на 10', 'increaseAttack', 10, '⚔️'),
            new Skill('skill_defense_1', 'Стойкость', 'Увеличивает защиту на 3', 'increaseDefense', 3, '🛡️'),
            new Skill('skill_defense_2', 'Несокрушимость', 'Увеличивает защиту на 6', 'increaseDefense', 6, '🛡️'),
            new Skill('skill_crit_1', 'Острота', 'Увеличивает шанс крита на 5%', 'increaseCrit', 0.05, '🎯'),
            new Skill('skill_crit_2', 'Смертельность', 'Увеличивает шанс крита на 10%', 'increaseCrit', 0.1, '🎯'),
            new Skill('skill_speed_1', 'Скорость', 'Увеличивает скорость атаки на 10%', 'increaseAttackSpeed', 0.1, '⚡'),
            new Skill('skill_vampire', 'Вампиризм', 'Восстанавливает 5 HP при убийстве', 'healOnKill', 5, '🩸'),
            
            new Skill('skill_warrior_1', 'Берсерк', 'Урон +15, но защита -3', 'warriorBerserk', 15, '🔥', 'warrior'),
            new Skill('skill_warrior_2', 'Стена щитов', 'Защита +10', 'increaseDefense', 10, '🛡️', 'warrior'),
            
            new Skill('skill_archer_1', 'Меткий глаз', 'Дальность атаки +20', 'increaseRange', 20, '🏹', 'archer'),
            new Skill('skill_archer_2', 'Пробивание', 'Игнорирует 20% защиты', 'armorPenetration', 0.2, '🎯', 'archer'),
            
            new Skill('skill_rogue_1', 'Теневая атака', 'Шанс крита +15%', 'increaseCrit', 0.15, '🗡️', 'rogue'),
            new Skill('skill_rogue_2', 'Уклонение', 'Шанс уклонения 10%', 'increaseDodge', 0.1, '💨', 'rogue')
        ];
    }
    
    getRandomSkills(count = 3, heroClass = null) {
        // Получаем доступные навыки для класса героя
        let available = this.allSkills.filter(skill => 
            skill.classRestriction === null || skill.classRestriction === heroClass
        );
        
        // Перемешиваем и берем случайные
        const shuffled = [...available].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }
}

window.Skill = Skill;
window.SkillManager = SkillManager;