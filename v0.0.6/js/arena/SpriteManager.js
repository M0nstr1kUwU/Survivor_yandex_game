    class SpriteManager {
    constructor() {
        this.sprites = new Map();
        this.loaded = false;
        this.spritePaths = {
            warrior: 'images/heroes/warrior.png',
            archer: 'images/heroes/archer.png',
            mage: 'images/heroes/elementalist.png',
            rogue: 'images/heroes/assasin.png',

            goblin: 'images/enemies/peasant.png',
            goblin_1: 'images/enemies/peasant.png',
            goblin_2: 'images/enemies/peasant.png',
            skeleton: 'images/enemies/ronin.png',
            skeleton_1: 'images/enemies/ronin.png',
            ghost: 'images/enemies/bandit.png',
            orc: 'images/enemies/raider.png',

            expGem: 'images/items/gem_yellow.png',
            potion: 'images/items/potion_red.png',

            default_hero: 'images/default_hero.png'
        };
    }

    async loadSprites() {
        console.log('🎨 Загрузка спрайтов из локальной папки /images...');
        const loadPromises = [];

        for (const [key, path] of Object.entries(this.spritePaths)) {
            loadPromises.push(this.loadImage(key, path).catch(err => {
                console.warn(`⚠️ Не удалось загрузить ${key} из ${path}, создаю fallback`);
            }));
        }

        await Promise.allSettled(loadPromises);
        this.loaded = true;
        console.log(`✅ Загружено спрайтов: ${this.sprites.size}`);
    }

    loadImage(key, path) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = 64;
                canvas.height = 64;
                const ctx = canvas.getContext('2d');
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';

                const size = Math.min(img.width, img.height);
                const sourceX = (img.width - size) / 2;
                const sourceY = (img.height - size) / 2;

                ctx.drawImage(img, sourceX, sourceY, size, size, 2, 2, 60, 60);

                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(32, 32, 30, 0, Math.PI * 2);
                ctx.stroke();

                this.sprites.set(key, canvas);
                console.log(`✅ Загружен: ${key}`);
                resolve();
            };
            img.onerror = (err) => {
                console.error(`❌ Ошибка загрузки ${key} из ${path}:`, err);
                reject(err);
            };
            img.src = path + '?t=' + Date.now();
        });
    }

    getSprite(key) {
        if (key === 'goblin' || key === 'skeleton') {
            const variants = [`${key}`, `${key}_1`, `${key}_2`].filter(v => this.sprites.has(v));
            if (variants.length > 0) {
                return this.sprites.get(variants[Math.floor(Math.random() * variants.length)]);
            }
        }
        return this.sprites.get(key) || this.sprites.get('default_hero') || this.createFallbackOnDemand(key);
    }

    createFallbackOnDemand(key) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#e94560';
        ctx.beginPath();
        ctx.arc(32, 32, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', 32, 34);
        return canvas;
    }

    getAvatarUrl(type, seed = null) {
        const path = this.spritePaths[type] || this.spritePaths.default_hero || 'images/default_hero.png';
        return path + '?t=' + Date.now();
    }
}

window.SpriteManager = SpriteManager;