class Recipe {
    constructor(id, name, resultItem, materials, requiredLevel = 1, requiredSkill = null) {
        this.id = id;
        this.name = name;
        this.resultItem = resultItem;
        this.materials = materials;
        this.requiredLevel = requiredLevel;
        this.requiredSkill = requiredSkill;
        this.isUnlocked = false; // По умолчанию закрыт
        this.unlockChance = 0.05; // 5% шанс открыть при крафте
        this.description = `Создает ${resultItem.name}`;
    }

    canCraft(hero, availableMaterials) {
        if (hero.level < this.requiredLevel) {
            return { success: false, message: `Требуется уровень ${this.requiredLevel}` };
        }

        for (const material of this.materials) {
            if (!availableMaterials[material.itemId] || availableMaterials[material.itemId] < material.quantity) {
                return { success: false, message: `Не хватает ${material.itemId}` };
            }
        }

        return { success: true, message: 'Можно скрафтить' };
    }

    tryUnlockNewRecipe(allRecipes) {
        const lockedRecipes = allRecipes.filter(r => !r.isUnlocked && r.id !== this.id);

        if (lockedRecipes.length > 0 && Math.random() < this.unlockChance) {
            const randomRecipe = lockedRecipes[Math.floor(Math.random() * lockedRecipes.length)];
            randomRecipe.isUnlocked = true;
            return randomRecipe;
        }
        return null;
    }
}

class RecipeManager {
    constructor() {
        this.recipes = [];
        this.initializeRecipes();
    }

    initializeRecipes() {
        const WeaponClass = window.Weapon || Weapon;
        const ArmorClass = window.Armor || Armor;
        const ConsumableClass = window.Consumable || Consumable;
        
        const recipes = [
            new Recipe(
                'recipe_wooden_sword',
                'Деревянный меч',
                new WeaponClass('weapon_sword_1', 'Деревянный меч', 'common', 10, { damage: 5, range: 1 }, '⚔️'),
                [
                    { itemId: 'material_wood', quantity: 2 }
                ],
                1
            ),
            new Recipe(
                'recipe_iron_sword',
                'Железный меч',
                new WeaponClass('weapon_sword_2', 'Железный меч', 'rare', 50, { damage: 12, range: 1 }, '⚔️'),
                [
                    { itemId: 'material_wood', quantity: 1 },
                    { itemId: 'material_iron', quantity: 3 }
                ],
                3
            ),
            new Recipe(
                'recipe_short_bow',
                'Короткий лук',
                new WeaponClass('weapon_bow_1', 'Короткий лук', 'common', 15, { damage: 7, range: 3, attackSpeed: 0.8 }, '🏹'),
                [
                    { itemId: 'material_wood', quantity: 3 },
                    { itemId: 'material_cloth', quantity: 1 }
                ],
                2
            ),

            new Recipe(
                'recipe_cloth_armor',
                'Не понятно какая броня',
                new ArmorClass('armor_cloth_1', 'Не понятно какая броня', 'common', 8, { defense: 3, bonusHp: 5 }, '👕'),
                [
                    { itemId: 'material_cloth', quantity: 3 }
                ],
                1
            ),
            new Recipe(
                'recipe_leather_armor',
                'Кожаная броня',
                new ArmorClass('armor_leather_1', 'Кожаная броня', 'common', 15, { defense: 5, bonusHp: 10 }, '👕'),
                [
                    { itemId: 'material_cloth', quantity: 2 },
                    { itemId: 'material_wood', quantity: 1 }
                ],
                2
            ),

            new Recipe(
                'recipe_hp_potion_small',
                'Малое зелье здоровья',
                new ConsumableClass('consumable_hp_small', 'Малое зелье здоровья', 'common', 5, 'heal', 30, '🍎'),
                [
                    { itemId: 'material_cloth', quantity: 1 },
                    { itemId: 'material_wood', quantity: 1 }
                ],
                1
            ),

            new Recipe(
                'recipe_long_bow',
                'Длинный лук',
                new WeaponClass('weapon_bow_2', 'Длинный лук', 'rare', 60, { damage: 15, range: 5, attackSpeed: 0.7 }, '🏹'),
                [
                    { itemId: 'material_wood', quantity: 4 },
                    { itemId: 'material_iron', quantity: 2 },
                    { itemId: 'material_cloth', quantity: 2 }
                ],
                5
            ),
            new Recipe(
                'recipe_iron_armor',
                'Железный нагрудник',
                new ArmorClass('armor_iron_1', 'Железный нагрудник', 'rare', 40, { defense: 10, bonusHp: 20 }, '👕'),
                [
                    { itemId: 'material_iron', quantity: 5 },
                    { itemId: 'material_cloth', quantity: 2 }
                ],
                4
            ),
            new Recipe(
                'recipe_shield_wood',
                'Деревянный щит',
                new ShieldClass('shield_wood_1', 'Деревянный щит', 'common', 20, { blockChance: 0.3, blockAmount: 0.5, defense: 3, bonusHp: 5 }, '🛡️')
            )
        ];

        recipes.forEach((recipe, index) => {
            if (index < 2) {
                recipe.isUnlocked = true;
            }
        });

        this.recipes = recipes;
    }

    getUnlockedRecipes() {
        return this.recipes.filter(r => r.isUnlocked);
    }

    getRecipe(id) {
        return this.recipes.find(r => r.id === id);
    }

    craft(recipeId, hero, materials) {
        const recipe = this.getRecipe(recipeId);
        if (!recipe) {
            return { success: false, message: 'Рецепт не найден' };
        }

        if (!recipe.isUnlocked) {
            return { success: false, message: 'Рецепт еще не открыт' };
        }

        const canCraft = recipe.canCraft(hero, materials);
        if (!canCraft.success) {
            return canCraft;
        }

        const added = hero.addToInventory({ ...recipe.resultItem });
        if (!added) {
            return { success: false, message: 'Инвентарь героя полон' };
        }

        for (const material of recipe.materials) {
            materials[material.itemId] -= material.quantity;
        }

        const newRecipe = recipe.tryUnlockNewRecipe(this.recipes);

        let message = `Создан ${recipe.resultItem.name}`;
        if (newRecipe) {
            message += `\nОткрыт новый рецепт: ${newRecipe.name}!`;
        }

        return {
            success: true,
            message: message,
            item: recipe.resultItem,
            newRecipe: newRecipe
        };
    }

    tryUnlockRandomRecipe() {
        const lockedRecipes = this.recipes.filter(r => !r.isUnlocked);
        if (lockedRecipes.length > 0 && Math.random() < 0.1) { // 10% шанс
            const randomRecipe = lockedRecipes[Math.floor(Math.random() * lockedRecipes.length)];
            randomRecipe.isUnlocked = true;
            return randomRecipe;
        }
        return null;
    }
}

if (typeof window.Recipe === 'undefined') {
    window.Recipe = Recipe;
}
if (typeof window.RecipeManager === 'undefined') {
    window.RecipeManager = RecipeManager;
}