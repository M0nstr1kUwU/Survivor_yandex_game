class CraftSystem {
    constructor() {
        this.recipes = []; // Все доступные рецепты
        this.unlockedRecipes = []; // Открытые рецепты
    }
    
    addRecipe(recipe) {
        this.recipes.push(recipe);
    }
    
    canCraft(recipeId, hero) {

    }
    
    craft(recipeId, hero) {

    }
    
    unlockRecipe(recipeId) {
        this.unlockedRecipes.push(recipeId);
    }
}

class Recipe {
    constructor(id, name, resultItemId, materials, skillRequirement = null) {
        this.id = id;
        this.name = name;
        this.resultItemId = resultItemId; // ID предмета, который получается
        this.materials = materials; // [{ materialId: 'wood', amount: 5 }, ...]
        this.skillRequirement = skillRequirement; // Какой навык нужен
    }
}