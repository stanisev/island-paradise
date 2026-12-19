// Island Paradise — game data (all values are original balancing for this build)
window.IP = window.IP || {};

(function (IP) {
  const MIN = 60;

  // ---------- Resources (things that live in the inventory) ----------
  // kind: crop | fruit | animal | dish | find
  IP.RES = {
    raspberry: { name: 'Raspberries', desc: 'Sweet berries on a thorny little bush.', price: 3, kind: 'crop' },
    onion: { name: 'Onions', desc: 'Crisp onions. No tears, promise.', price: 5, kind: 'crop' },
    cabbage: { name: 'Cabbage', desc: 'Big leafy heads for hearty stews.', price: 5, kind: 'crop' },
    beans: { name: 'Green Beans', desc: 'Climbing vines full of crunchy pods.', price: 10, kind: 'crop' },
    corn: { name: 'Corn', desc: 'Sweet wonderful corn.', price: 9, kind: 'crop' },
    tomato: { name: 'Tomatoes', desc: 'Sun-ripened and juicy.', price: 26, kind: 'crop' },
    pineapple: { name: 'Pineapple', desc: 'A spiky crown and a golden heart.', price: 14, kind: 'crop' },
    pumpkin: { name: 'Pumpkin', desc: 'Round, orange and pie-ready.', price: 11, kind: 'crop' },
    babybreath: { name: "Baby's Breath", desc: 'Tiny white blooms that make any bouquet look dreamy.', price: 46, kind: 'crop' },
    rice: { name: 'Rice', desc: 'Grown in flooded paddies and served with almost everything.', price: 9, kind: 'crop' },
    garlic: { name: 'Garlic', desc: 'Strong, fragrant, and it keeps the island vampire-free.', price: 59, kind: 'crop' },
    strawberry: { name: 'Strawberries', desc: 'Sweet, red and best eaten straight from the patch.', price: 10, kind: 'crop' },
    passionfruit: { name: 'Passion Fruits', desc: 'Blend it into fruit juice and drink it with passion!', price: 9, kind: 'crop' },
    pepper: { name: 'Peppers', desc: 'Crisp and colorful, with just a little kick.', price: 16, kind: 'crop' },
    watermelon: { name: 'Watermelons', desc: 'A big, juicy slice of island summer.', price: 24, kind: 'crop' },
    taro: { name: 'Taro Roots', desc: 'A starchy island staple, great boiled, mashed or fried.', price: 9, kind: 'crop' },
    carrot: { name: 'Carrots', desc: 'Carrot cake must be good for you, right?', price: 10, kind: 'crop' },
    yam: { name: 'Yams', desc: 'Have you tried the famous island yamburger yet?', price: 9, kind: 'crop' },
    sugarcane: { name: 'Sugarcane', desc: 'Tall canes full of sweetness.', price: 14, kind: 'crop' },
    vanilla: { name: 'Vanilla', desc: 'Rare orchids with fragrant pods.', price: 30, kind: 'crop' },
    blueberry: { name: 'Blueberries', desc: 'Perfect for making blueberry pancakes...', price: 40, kind: 'crop' },
    cantaloupe: { name: 'Cantaloupes', desc: 'This super speedy crop makes several delicious dishes!', price: 15, kind: 'crop' },
    lilikoi: { name: 'Lilikoi', desc: 'Tangy passion fruit from a flowering island vine.', price: 8, kind: 'crop' },
    cucumber: { name: 'Cucumbers', desc: 'Nothing is as cool as a cucumber! Try pickling some for a crunchy side dish!', price: 7, kind: 'crop' },
    leek: { name: 'Leeks', desc: 'This Welsh favorite makes a hearty soup!', price: 8, kind: 'crop' },
    eggplant: { name: 'Eggplants', desc: 'Glossy purple and great on the grill.', price: 53, kind: 'crop' },
    wheat: { name: 'Wheat', desc: 'A staple ingredient for flour!', price: 40, kind: 'crop' },
    grape: { name: 'Grapes', desc: 'Sweet bunches from a sunny island vine.', price: 10, kind: 'crop' },
    coffee: { name: 'Coffee', desc: 'Roasted beans for a strong island brew.', price: 20, kind: 'crop' },
    cauliflower: { name: 'Cauliflower', desc: 'Makes a delicious side dish!', price: 97, kind: 'crop' },
    spinach: { name: 'Spinach', desc: 'Whip up a delicious spinach lasagna!', price: 105, kind: 'crop' },
    beet: { name: 'Beets', desc: 'This super speedy crop makes several delicious dishes!', price: 6, kind: 'crop' },
    honeydew: { name: 'Honeydew Melon', desc: 'Add it to your honey-do list!', price: 3, kind: 'crop' },
    thyme: { name: 'Thyme', desc: 'Combine it with Fennel and Savory to make Herbs de Provence!', price: 32, kind: 'crop' },
    potato: { name: 'Potatoes', desc: 'What a versatile vegetable!', price: 6, kind: 'crop' },

    coconut: { name: 'Coconut', price: 10, kind: 'fruit' },
    banana: { name: 'Bananas', price: 10, kind: 'fruit' },
    orange: { name: 'Oranges', price: 14, kind: 'fruit' },
    lemon: { name: 'Lemons', price: 11, kind: 'fruit' },
    apple: { name: 'Apples', price: 5, kind: 'fruit' },
    mango: { name: 'Mangoes', price: 15, kind: 'fruit' },
    papaya: { name: 'Papaya', price: 15, kind: 'fruit' },
    cocoa: { name: 'Cocoa Pods', price: 16, kind: 'fruit' },

    egg: { name: 'Eggs', price: 12, kind: 'animal' },
    duck_egg: { name: 'Duck Eggs', price: 15, kind: 'animal' },
    cassowary_egg: { name: 'Cassowary Egg', price: 135, kind: 'animal' },
    shed_antlers: { name: 'Shed Antlers', price: 152, kind: 'animal' },
    lichen: { name: 'Lichen', price: 34, kind: 'animal' },
    gabilan_feather: { name: 'Gabilan Feathers', price: 16, kind: 'animal' },
    mohair: { name: 'Mohair', price: 26, kind: 'animal' },
    alpaca_fur: { name: 'Alpaca Fur', price: 100, kind: 'animal' },
    duck_feather: { name: 'Duck Feathers', price: 147, kind: 'animal' },
    truffle: { name: 'Truffles', price: 150, kind: 'animal' },
    milk: { name: 'Milk', price: 40, kind: 'animal' },
    buffalo_milk: { name: 'Buffalo Milk', price: 21, kind: 'animal' },
    goat_milk: { name: 'Goat Milk', price: 35, kind: 'animal' },
    wool: { name: 'Wool', price: 54, kind: 'animal' },
    black_wool: { name: 'Black Wool', price: 90, kind: 'animal' },
    llama_fur: { name: 'Llama Fur', price: 60, kind: 'animal' },
    feather: { name: 'Parrot Feather', price: 90, kind: 'animal' },

    // dishes from References/recipes-v1.png (the person's list; ingredients the island doesn't grow yet are left out)
    jam: { name: 'Raspberry Jam', desc: 'Spread it thick on anything.', price: 12, kind: 'dish' },
    stew: { name: 'Cabbage Soup', desc: 'A big warm bowl of island greens.', price: 110, kind: 'dish' },
    egg_toast: { name: 'Truffled Egg Toast', desc: 'A fancy breakfast for a lazy morning.', price: 162, kind: 'dish' },
    crab_dip: { name: 'Blue Crab Dip', desc: 'Creamy dip with crunchy chips on the side.', price: 588, kind: 'dish' },
    omelette: { name: 'Small Omelette', desc: 'Two eggs, a little onion, done.', price: 40, kind: 'dish' },
    fruit_salad: { name: 'Fruit Salad', desc: 'A bowl of every sweet thing in season.', price: 284, kind: 'dish' },
    bruschetta: { name: 'Bruschetta', desc: 'Toasted and topped with ripe tomato.', price: 300, kind: 'dish' },
    colada: { name: 'Colada Morada', desc: 'A fruity drink served in a coconut.', price: 375, kind: 'dish' },
    lemonade: { name: 'Lemonade', desc: 'Squeezed fresh, served ice cold.', price: 115, kind: 'dish' },
    pumpkin_pie: { name: 'Pumpkin Pie', desc: 'A golden slice with a puff of cream.', price: 387, kind: 'dish' },
    ice_cream: { name: 'Cherimoya Ice Cream', desc: 'Cool and creamy for the hottest days.', price: 162, kind: 'dish' },
    choc_cake: { name: 'Decadent Chocolate Cake', desc: 'Rich, dark and topped with a berry.', price: 360, kind: 'dish' },
    // dishes no longer in the cookbook: kept so any left in a save can still be sold
    onion_soup: { name: 'Onion Soup', price: 80, kind: 'dish' },
    baked_egg: { name: 'Baked Eggs', price: 95, kind: 'dish' },
    corn_bread: { name: 'Corn Bread', price: 150, kind: 'dish' },
  };

  // ---------- Crops ----------
  // look: drawing hints used by art.js
  IP.CROPS = {
    raspberry: { name: 'Raspberry Bush', seed: 10, time: 4 * 60 * MIN, yield: 10, xp: 1, lvl: 2, look: 'bush', leaf: '#4f9e2c', fruit: '#e0245e' },
    onion: { name: 'Onion', seed: 30, time: 8 * 60 * MIN, yield: 10, xp: 2, lvl: 4, look: 'bulb', leaf: '#6fbf3a', fruit: '#f4e3b5' },
    cabbage: { name: 'Cabbage', seed: 22, time: 12 * 60 * MIN, yield: 10, xp: 3, lvl: 2, look: 'head', leaf: '#8fd14f', fruit: '#b9ea7a' },
    beans: { name: 'Bean Plant', seed: 15, time: 24 * 60 * MIN, yield: 6, xp: 4, lvl: 2, look: 'vine', leaf: '#3f9a33', fruit: '#86d23a' },
    corn: { name: 'Corn Stalk', seed: 35, time: 2 * 24 * 60 * MIN, yield: 11, xp: 6, lvl: 3, look: 'stalk', leaf: '#5aae2e', fruit: '#ffd23f' },
    tomato: { name: 'Tomatoes', seed: 120, time: 8 * 60 * MIN, yield: 6, xp: 2, lvl: 25, look: 'vine', leaf: '#3c8f2b', fruit: '#ec3b2a' },
    pineapple: { name: 'Pineapple Plant', seed: 50, time: 3 * 24 * 60 * MIN, yield: 10, xp: 8, lvl: 6, look: 'pine', leaf: '#3f8f3a', fruit: '#f5b82e' },
    babybreath: { name: "Baby's Breath", seed: 38, time: 24 * 60 * MIN, yield: 2, xp: 1, plantXp: 2, lvl: 1, look: 'bush', leaf: '#4fa82f', fruit: '#ffffff' },
    rice: { name: 'Rice', seed: 35, time: 2 * 60 * MIN, yield: 6, xp: 1, plantXp: 2, lvl: 11, look: 'ground', leaf: '#7cc232', fruit: '#f3e2a8' },
    garlic: { name: 'Garlic', seed: 164, time: 4 * 24 * 60 * MIN, yield: 6, xp: 12, plantXp: 2, lvl: 12, look: 'ground', leaf: '#5fae3a', fruit: '#f4efe2' },
    strawberry: { name: 'Strawberries', seed: 63, time: 6 * 60 * MIN, yield: 9, xp: 1, plantXp: 2, lvl: 15, look: 'bush', leaf: '#3f9a2f', fruit: '#e8302a' },
    passionfruit: { name: 'Passion Fruit', seed: 75, time: 8 * 60 * MIN, yield: 12, xp: 2, plantXp: 2, lvl: 16, look: 'vine', leaf: '#3f9a2f', fruit: '#7a2f8a' },
    pepper: { name: 'Peppers', seed: 100, time: 24 * 60 * MIN, yield: 10, xp: 4, plantXp: 2, lvl: 21, look: 'bush', leaf: '#3f9a2f', fruit: '#e83a1a' },
    watermelon: { name: 'Watermelon', seed: 140, time: 48 * 60 * MIN, yield: 10, xp: 6, plantXp: 2, lvl: 24, look: 'ground', leaf: '#3f9a2f', fruit: '#3a8a2a' },
    taro: { name: 'Taro Roots', seed: 60, time: 4 * 60 * MIN, yield: 9, xp: 1, plantXp: 2, lvl: 14, look: 'ground', leaf: '#3f9a2f', fruit: '#9a6a4a' },
    carrot: { name: 'Carrots', seed: 85, time: 10 * 60 * MIN, yield: 12, xp: 2, plantXp: 2, lvl: 18, look: 'ground', leaf: '#4fa82f', fruit: '#f07a1a' },
    yam: { name: 'Yams', seed: 55, time: 6 * 60 * MIN, yield: 9, xp: 2, plantXp: 2, lvl: 8, look: 'ground', leaf: '#4fa82f', fruit: '#f08a2a' },
    pumpkin: { name: 'Pumpkin', seed: 15, time: 4 * 60 * MIN, yield: 4, xp: 1, lvl: 1, look: 'ground', leaf: '#4c9b2f', fruit: '#f58a1f' },
    vanilla: { name: 'Vanilla Orchid', seed: 190, time: 24 * 60 * MIN, yield: 9, xp: 4, lvl: 28, look: 'orchid', leaf: '#3e8a3a', fruit: '#fff4c9' },
    cantaloupe: { name: 'Cantaloupe', seed: 4, time: 3 * MIN, yield: 1, xp: 1, plantXp: 2, lvl: 1, look: 'ground', leaf: '#5aa83a', fruit: '#e6e3b0' },
    lilikoi: { name: 'Lilikoi', seed: 40, time: 4 * 60 * MIN, yield: 8, xp: 1, plantXp: 2, lvl: 1, look: 'bush', leaf: '#4f9e2c', fruit: '#f5a23a' },
    cucumber: { name: 'Cucumber', seed: 27, time: 60 * MIN, yield: 6, xp: 1, plantXp: 2, lvl: 2, look: 'vine', leaf: '#4f9e2c', fruit: '#3f8f2a' },
    leek: { name: 'Leek', seed: 27, time: 3 * 60 * MIN, yield: 6, xp: 1, plantXp: 2, lvl: 4, look: 'stalk', leaf: '#5aae2e', fruit: '#e8f2d0' },
    eggplant: { name: 'Eggplant', seed: 165, time: 12 * 60 * MIN, yield: 4, fixed: true, xp: 3, plantXp: 2, lvl: 27, look: 'vine', leaf: '#5aa83a', fruit: '#6a2a8a' }, // fixed: always 4, the well adds nothing
    wheat: { name: 'Wheat', seed: 80, time: 2 * 24 * 60 * MIN, yield: 4, xp: 6, plantXp: 2, lvl: 7, look: 'stalk', leaf: '#9cb83a', fruit: '#e8c25a' },
    grape: { name: 'Grape Vine', seed: 65, time: 12 * 60 * MIN, yield: 10, xp: 3, plantXp: 2, lvl: 10, look: 'vine', leaf: '#5aa83a', fruit: '#7a3a9a' },
    coffee: { name: 'Coffee Bush', seed: 95, time: 60 * 60 * MIN, yield: 10, xp: 7, plantXp: 2, lvl: 12, look: 'bush', leaf: '#3f8a2c', fruit: '#c0392b' },
    cauliflower: { name: 'Cauliflower', seed: 169, time: 2 * 24 * 60 * MIN, yield: 3, xp: 6, plantXp: 2, lvl: 28, look: 'head', leaf: '#5aa83a', fruit: '#f4efe0' },
    spinach: { name: 'Spinach', seed: 200, time: 3 * 24 * 60 * MIN, yield: 4, xp: 10, plantXp: 2, lvl: 30, look: 'head', leaf: '#3f8f2a', fruit: '#4f9e2c' },
    beet: { name: 'Beets', seed: 4, time: 5 * MIN, yield: 3, xp: 1, plantXp: 2, lvl: 1, look: 'bulb', leaf: '#4f9e2c', fruit: '#9a1f4a' },
    honeydew: { name: 'Honeydew Melon', seed: 6, time: 15 * MIN, yield: 6, xp: 1, plantXp: 2, lvl: 1, look: 'ground', leaf: '#5aa83a', fruit: '#d8f0a0' },
    thyme: { name: 'Thyme', seed: 46, time: 2 * 24 * 60 * MIN, yield: 4, xp: 6, plantXp: 2, lvl: 6, look: 'bush', leaf: '#6a9a4a', fruit: '#b8a0d8' },
    potato: { name: 'Potato', seed: 23, time: 30 * MIN, yield: 6, xp: 2, plantXp: 2, lvl: 5, look: 'bush', leaf: '#4f9e2c', fruit: '#c8975a' },
    blueberry: { name: 'Blueberry Bush', seed: 220, time: 5 * 24 * 60 * MIN, yield: 12, xp: 15, plantXp: 2, lvl: 33, look: 'bush', leaf: '#5aa83a', fruit: '#2a4fc8' },
  };

  // ---------- Crop stars (from level 5): harvests needed for each star (a number means ×1, ×3, ×6 of it), the chance of an excellent crop at 1/2/3 stars, and the third star's faster growing ----------
  IP.CROP_STAR_LVL = 5;
  IP.CROP_STAR_BASE = { raspberry: [150, 450, 900], onion: [200, 600, 1200], cabbage: [116, 350, 700], beans: [108, 325, 650], corn: [112, 337, 675],
    tomato: [725, 2175, 4350], pineapple: [116, 350, 700], pumpkin: [101, 303, 606], yam: [363, 1089, 2178], carrot: [457, 1371, 2742], taro: [814, 2442, 4885], strawberry: [600, 1800, 3600], babybreath: [136, 408, 816], rice: [600, 1800, 3600], garlic: [132, 396, 793], passionfruit: [500, 1500, 3000], pepper: [275, 826, 1652], watermelon: [200, 600, 1200], vanilla: [150, 450, 700], blueberry: [116, 350, 700], eggplant: [554, 1663, 3327],
    cantaloupe: [869, 2607, 5215], lilikoi: [300, 900, 1800], cucumber: [766, 2300, 4600], leek: [500, 1500, 3000],
    wheat: [457, 1371, 2742], grape: [253, 761, 1523], coffee: [140, 420, 840],
    cauliflower: [242, 726, 1452], spinach: [484, 1453, 2907], beet: [814, 2442, 4885], honeydew: [116, 350, 700], thyme: [123, 371, 742], potato: [116, 350, 700] }; // a list sets all three stars exactly
  IP.CROP_STAR_MULT = [1, 3, 6];
  IP.CROP_EXCELLENT = [0, 0.2, 0.35, 0.5];
  IP.CROP_STAR3_SPEED = 0.85;
  // the excellent-crop bonus: what the harvest sells for, less the seeds (at least 5)
  IP.CROP_BONUS = { raspberry: 16, onion: 20, cabbage: 28, corn: 72, tomato: 78, pineapple: 108, pumpkin: 41, yam: 34, carrot: 45, taro: 29, strawberry: 37, babybreath: 136, rice: 27, garlic: 298, passionfruit: 41, pepper: 82, watermelon: 138, vanilla: 130, blueberry: 330, eggplant: 143, cantaloupe: 33, lilikoi: 30, cucumber: 19, leek: 27, wheat: 150, grape: 45, coffee: 135,
    cauliflower: 306, spinach: 420, beet: 16, honeydew: 8, thyme: 136, potato: 15 };
  // crops whose stars change the harvest itself: more per plant from the 1st star, more XP from the 2nd, a set growing time at the 3rd
  IP.CROP_STAR_STATS = {
    raspberry: { yield: 12, xp: 3, time: (3 * 60 + 40) * MIN },
    onion: { yield: 12, xp: 4, time: (7 * 60 + 21) * MIN },
    corn: { yield: 13, xp: 8, time: 44 * 60 * MIN },
    tomato: { yield: 8, xp: 4, time: (7 * 60 + 21) * MIN },
    pineapple: { yield: 12, xp: 10, time: 66 * 60 * MIN },
    pumpkin: { yield: 6, xp: 3, time: (3 * 60 + 40) * MIN },
    yam: { yield: 11, xp: 4, time: (5 * 60 + 31) * MIN },
    carrot: { yield: 14, xp: 4, time: (9 * 60 + 12) * MIN },
    taro: { yield: 11, xp: 3, time: (3 * 60 + 40) * MIN },
    strawberry: { yield: 11, xp: 3, time: (5 * 60 + 31) * MIN },
    babybreath: { yield: 4, xp: 3, time: (22 * 60 + 4) * MIN },
    rice: { yield: 8, xp: 3, time: (60 + 50) * MIN },
    garlic: { yield: 8, xp: 14, time: (3 * 24 * 60 + 16 * 60) * MIN },
    passionfruit: { yield: 14, xp: 4, time: (7 * 60 + 21) * MIN },
    pepper: { yield: 12, xp: 6, time: (22 * 60 + 4) * MIN },
    watermelon: { yield: 12, xp: 8, time: (44 * 60) * MIN },
    vanilla: { yield: 11, xp: 6, time: (22 * 60 + 4) * MIN },
    cantaloupe: { yield: 3, xp: 3, time: 2 * MIN },
    lilikoi: { yield: 10, xp: 3, time: (3 * 60 + 40) * MIN },
    cucumber: { yield: 8, xp: 3, time: 55 * MIN },
    leek: { yield: 8, xp: 3, time: (2 * 60 + 45) * MIN },
    grape: { yield: 12, xp: 5, time: (11 * 60 + 2) * MIN },
    coffee: { yield: 12, xp: 9, time: 55 * 60 * MIN },
    cauliflower: { yield: 5, xp: 8, time: 44 * 60 * MIN },
    spinach: { yield: 6, xp: 12, time: 66 * 60 * MIN },
    beet: { yield: 5, xp: 3, time: 4 * MIN },
    honeydew: { yield: 8, xp: 3, time: 13 * MIN },
    potato: { yield: 8, xp: 4, time: 27 * MIN },
  }; // set bonuses
  IP.cropBonus = (id) => IP.CROP_BONUS[id] || Math.max(5, IP.CROPS[id].yield * IP.RES[id].price - IP.CROPS[id].seed);

  // ---------- Placeable items ----------
  // cat: tree | animal | decor | building | farm
  // zone: grass | land (grass or sand) | sand | water
  IP.ITEMS = {
    plot: { name: 'Farm Plot', cat: 'farm', cost: 15, lvl: 1, zone: 'grass', walk: true, desc: 'Tilled soil, ready for seeds.' },

    palm: { name: 'Coconut Palm', cat: 'tree', cost: 252, xp: 2, lvl: 1, zone: 'land', produce: { res: 'coconut', n: 2, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Drops fresh coconuts.' },
    banana_tree: { name: 'Banana Tree', cat: 'tree', cost: 802, xp: 8, lvl: 25, zone: 'land', produce: { res: 'banana', n: 4, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Big leaves, sweet bunches.' },
    orange_tree: { name: 'Orange Tree', cat: 'tree', cost: 580, xp: 5, lvl: 14, zone: 'land', produce: { res: 'orange', n: 5, time: 4 * 24 * 60 * MIN, xp: 1 }, desc: 'Juicy island oranges.' },
    lemon_tree: { name: 'Lemon Tree', cat: 'tree', cost: 454, xp: 4, lvl: 7, zone: 'land', produce: { res: 'lemon', n: 5, time: 4 * 24 * 60 * MIN, xp: 1 }, desc: 'Bright and zesty.' },
    apple_tree: { name: 'Apple Tree', cat: 'tree', cost: 302, xp: 3, lvl: 3, zone: 'land', produce: { res: 'apple', n: 3, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Shiny red apples.' },
    mango_tree: { name: 'Mango Tree', cat: 'tree', cost: 654, xp: 6, lvl: 19, zone: 'land', produce: { res: 'mango', n: 4, time: 3 * 24 * 60 * MIN, xp: 1 }, desc: 'Golden tropical mangoes.' },
    papaya_tree: { name: 'Papaya Tree', cat: 'tree', cost: 620, xp: 6, lvl: 17, zone: 'land', produce: { res: 'papaya', n: 3, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Fruit hangs right off the trunk.' },
    cocoa_tree: { name: 'Cocoa Tree', cat: 'tree', cost: 565, xp: 5, lvl: 12, zone: 'land', produce: { res: 'cocoa', n: 2, time: 2 * 24 * 60 * MIN, xp: 3 }, desc: 'Pods for chocolate.' },
    sugarcane_grove: { name: 'Sugarcane', cat: 'tree', cost: 967, xp: 7, lvl: 17, zone: 'land', produce: { res: 'sugarcane', n: 4, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Tall sweet canes for cakes, pies and lemonade.' },

    chicken: { name: 'Chicken', cat: 'animal', cost: 250, xp: 2, lvl: 1, zone: 'grass', walk: true, produce: { res: 'egg', n: 1, time: 24 * 60 * MIN, xp: 1 }, desc: 'Lays an egg every day.' },
    duck: { name: 'Duck', cat: 'animal', cost: 0, d: 450, xp: 1, lvl: 1, zone: 'shore', walk: true, produce: { res: 'duck_feather', n: 2, time: 3 * 24 * 60 * MIN, xp: 15 }, desc: 'Paddles in the shallows by the beach.' },
    pig: { name: 'Pig', cat: 'animal', cost: 5000, xp: 50, lvl: 49, zone: 'grass', walk: true, produce: { res: 'truffle', n: 1, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Sniffs out truffles.' },
    cow: { name: 'Cow', cat: 'animal', cost: 530, xp: 5, lvl: 15, zone: 'grass', walk: true, produce: { res: 'milk', n: 1, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Fresh island milk.' },
    // a pet: nothing to collect, and it does not count toward the animal limit
    calico_cat: { name: 'Calico Cat', cat: 'animal', pet: true, cost: 3200, xp: 320, lvl: 5, zone: 'grass', walk: true, desc: 'This calico cutie makes the purrr-fect pet!' },
    cassowary: { name: 'Cassowary', cat: 'animal', cost: 0, d: 550, xp: 1, lvl: 1, zone: 'grass', walk: true, produce: { res: 'cassowary_egg', n: 1, time: 24 * 60 * MIN, xp: 2 }, desc: 'Cassowaries are very protective of their islands.' },
    angora_goat: { name: 'Angora Goat', cat: 'animal', cost: 1300, xp: 13, lvl: 16, zone: 'grass', walk: true, produce: { res: 'mohair', n: 2, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'If you can collect his silky wool without being headbutted, you can make super soft velvet!' },
    real_alpaca: { name: 'Alpaca', cat: 'animal', cost: 0, d: 250, xp: 0, lvl: 1, zone: 'grass', walk: true, produce: { res: 'alpaca_fur', n: 1, time: 3 * 24 * 60 * MIN, xp: 3 }, desc: 'Grows a thick, fluffy coat of alpaca fur.' }, // 'alpaca' is the Llama's old id
    red_pony: { name: 'Red Pony', cat: 'animal', cost: 15000, xp: 150, lvl: 9, zone: 'grass', walk: true, produce: { res: 'gabilan_feather', n: 4, time: 3 * 24 * 60 * MIN, xp: 2 }, desc: 'This colorful little chap provides you with beautiful red Gabilan Feathers!' },
    jin_rabbit: { name: 'Jin Rabbit', cat: 'animal', pet: true, cost: 4079, xp: 47, lvl: 1, zone: 'grass', walk: true, desc: 'This cute little fella wiggles his tail when he\'s happy!' },
    moose: { name: 'Moose', cat: 'animal', cost: 60500, xp: 605, lvl: 27, zone: 'grass', walk: true, produce: { res: 'shed_antlers', n: 1, time: 4 * 24 * 60 * MIN, xp: 4 }, desc: 'This mighty mammal sheds his antlers for you to make a rustic table lamp!' },
    deer: { name: 'Deer', cat: 'animal', cost: 30000, xp: 300, lvl: 25, zone: 'grass', walk: true, produce: { res: 'lichen', n: 3, time: 3 * 24 * 60 * MIN, xp: 3 }, desc: 'Use the lichen harvest to create a complete Sea Witch or Sea Warlock outfit!' },
    water_buffalo: { name: 'Water Buffalo', cat: 'animal', cost: 28000, xp: 280, lvl: 23, zone: 'grass', walk: true, produce: { res: 'buffalo_milk', n: 3, time: 2 * 24 * 60 * MIN, xp: 2 }, desc: 'This gentle giant produces buffalo milk that you can use to make yummy mozzarella cheese!' },
    sheep: { name: 'Sheep', cat: 'animal', cost: 500, xp: 5, lvl: 11, zone: 'grass', walk: true, produce: { res: 'wool', n: 1, time: 3 * 24 * 60 * MIN, xp: 1 }, desc: 'Fluffy wool to sell.' },
    black_sheep: { name: 'Black Sheep', cat: 'animal', cost: 0, d: 350, xp: 1, lvl: 1, zone: 'grass', walk: true, produce: { res: 'black_wool', n: 1, time: 24 * 60 * MIN, xp: 1 }, desc: 'A rare sheep with soft black wool.' },
    goat: { name: 'Goat', cat: 'animal', cost: 350, xp: 3, lvl: 5, zone: 'land', walk: true, produce: { res: 'goat_milk', n: 1, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Climbs anything.' },
    parrot: { name: 'Parrot', cat: 'animal', cost: 0, d: 350, xp: 1, lvl: 1, exclusive: true, zone: 'land', walk: true, produce: { res: 'feather', n: 1, time: 24 * 60 * MIN, xp: 1 }, desc: 'An exclusive island friend that drops bright feathers.' },
    alpaca: { name: 'Llama', cat: 'animal', cost: 700, xp: 7, lvl: 22, zone: 'grass', walk: true, produce: { res: 'llama_fur', n: 1, time: 2 * 24 * 60 * MIN, xp: 1 }, desc: 'Grows a fluffy coat of llama fur.' }, // id kept from the old alpaca so saves carry over

    barn: { name: 'Barn', cat: 'building', cost: 0, lvl: 1, zone: 'grass', size: 2, unique: true, desc: 'Houses your animals.' },
    pot: { name: 'Cooking Pot', cat: 'building', cost: 250, lvl: 2, zone: 'land', desc: 'Cook recipes from your cookbook.' },

    rose_pot: { name: 'Potted Roses', cat: 'decor', cost: 60, lvl: 1, zone: 'land', desc: 'A round little rose tree in a clay pot.' },
    marigolds: { name: 'Marigolds', cat: 'decor', cost: 50, lvl: 1, zone: 'grass', desc: 'Sunny orange blooms in a leafy clump.' },
    sunflowers: { name: 'Sunflowers', cat: 'decor', cost: 70, lvl: 1, zone: 'grass', desc: 'Always facing the sun.' },
    orchids: { name: 'Pink Moth Orchid', cat: 'decor', cost: 90, lvl: 2, zone: 'land', desc: 'Phalaenopsis: arching sprays of pink blooms.' },
    anthurium: { name: 'Red Anthurium', cat: 'decor', cost: 80, lvl: 1, zone: 'land', desc: 'Flamingo flower: glossy red hearts with a yellow spike.' },
    fern: { name: 'Tropical Fern', cat: 'decor', cost: 50, lvl: 1, zone: 'land', desc: 'Lush green fronds.' },
    bird_paradise: { name: 'Bird of Paradise', cat: 'decor', cost: 120, lvl: 3, zone: 'grass', desc: 'Orange flower shaped like a bird.' },
    wood_fence: { name: 'Wooden Fence', cat: 'decor', cost: 25, lvl: 1, zone: 'land', walk: true, pen: true, desc: 'Pen your animals in: they can\'t get past it. Pieces join up on their own, corners too.' },
    monkey: { name: 'Monkey', cat: 'helper', noshop: true, cost: 5000, xp: 50, lvl: 1, zone: 'land', desc: 'A friendly monkey who loves to lend a hand! Feed him Mystic Bananas and he harvests for you. You can only have one.' },
    hedge_green: { name: 'Green Hedge', cat: 'decor', cost: 40, lvl: 1, zone: 'land', walk: true, pen: true, desc: 'A neat leafy hedge. Animals stay behind it; pieces line up into rows.' },
    hedge_autumn: { name: 'Autumn Hedge', cat: 'decor', cost: 60, lvl: 1, zone: 'land', walk: true, pen: true, desc: 'Leaves gone gold and orange. Pens animals in like a fence.' },
    hedge_flower: { name: 'Flowering Hedge', cat: 'decor', cost: 80, lvl: 1, zone: 'land', walk: true, pen: true, desc: 'Dotted with little yellow blossoms. Pens animals in like a fence.' },
    stone_path: { name: 'Stone Path', cat: 'decor', noshop: true, cost: 5, lvl: 1, zone: 'land', walk: true, flat: true, desc: 'Stepping stones.' },
    umbrella: { name: 'Beach Umbrella', cat: 'decor', cost: 180, lvl: 1, zone: 'land', desc: 'Shade on a sunny day.' },
    beach_chair: { name: 'Sun Lounger', cat: 'decor', cost: 200, lvl: 1, zone: 'land', desc: 'Striped deck chair. Kick back and relax.' },
    chopping_stump: { name: 'Chopping Block', cat: 'decor', cost: 150, lvl: 1, zone: 'land', desc: 'An axe in a log, with a pile of coconuts.' },
    conch_shell: { name: 'Conch Shell', cat: 'decor', cost: 60, lvl: 1, zone: 'land', desc: 'Hold it to your ear to hear the sea.' },
    daisies: { name: 'Daisies', cat: 'decor', cost: 40, lvl: 1, zone: 'land', desc: 'A cheerful clump of white daisies.' },
    tiki_torch: { name: 'Tiki Torch', cat: 'decor', cost: 120, lvl: 1, zone: 'land', desc: 'Flickers all day long.' },
    campfire: { name: 'Campfire', cat: 'decor', cost: 220, lvl: 1, zone: 'land', desc: 'Crackling stone fire pit.' },
    crates: { name: 'Crate', cat: 'decor', cost: 100, lvl: 1, zone: 'land', desc: 'A sturdy old shipping crate.' },
    barrels: { name: 'Barrel', cat: 'decor', cost: 120, lvl: 1, zone: 'land', desc: 'An old supply barrel.' },
    boat_shelter: { name: 'Wrecked Boat', cat: 'decor', cost: 700, lvl: 1, zone: 'land', desc: 'An old upturned boat, now a cosy hut.' },
    hammock: { name: 'Hammock', cat: 'decor', cost: 550, lvl: 3, zone: 'land', desc: 'Swing between two palms.' },
    tiki_statue: { name: 'Totem Pole', cat: 'decor', cost: 900, lvl: 4, zone: 'land', desc: 'Bird, monkey and bull carved in island wood.' },
    flag: { name: 'Pirate Flag', cat: 'decor', cost: 280, lvl: 3, zone: 'land', desc: 'Claim your island, arr!' },
    well: { name: 'Stone Well', cat: 'decor', cost: 0, d: 100, lvl: 5, zone: 'land', size: 2, desc: 'Lucky water: crops sometimes give 1 or 2 extra, and wither 20% slower.' },
    chest: { name: 'Treasure Chest', cat: 'decor', cost: 1200, lvl: 5, zone: 'land', desc: 'Gold not included.' },
    shipwreck: { name: 'Shipwreck', cat: 'decor', cost: 800, lvl: 3, zone: 'water', desc: 'Run aground on the rocks long ago.' },
    lighthouse: { name: 'Tiki Lighthouse', cat: 'decor', cost: 0, d: 100, lvl: 5, zone: 'water', size: 2, desc: 'Its fire keeps pirate ships from raiding your island.' },
    pirate_ship: { name: 'Pirate Ship', cat: 'decor', noshop: true, cost: 900, lvl: 8, zone: 'water', desc: 'Anchored, arr!' },
  };

  // ---------- Cookbook ----------
  // learn: coins to learn the recipe once its level is reached (0 = known from the start)
  // a recipe earns stars as it is cooked: 1 star at 1 dish, 2 at 5, 3 at 15
  IP.RECIPE_STARS = [1, 5, 15];
  IP.FAST_COOK = 5 * MIN; // the cookbook's Fast tab: dishes ready in this time or less
  // the person's recipe list (References/recipes-v1.png): ingredients the island doesn't have yet are left out
  IP.RECIPES = [
    { id: 'jam', learn: 0, lvl: 1, time: 3 * MIN, xp: 6, needs: { raspberry: 3 } },
    { id: 'stew', learn: 0, lvl: 1, time: 5 * MIN, xp: 8, needs: { cabbage: 5 } },
    { id: 'omelette', learn: 0, lvl: 1, time: 3 * MIN, xp: 6, needs: { egg: 2, onion: 2 } },
    { id: 'colada', learn: 3000, lvl: 1, time: 4 * MIN, xp: 16, needs: { pineapple: 3, sugarcane: 4 } },
    { id: 'lemonade', learn: 0, lvl: 2, time: 5 * MIN, xp: 10, needs: { lemon: 5 } },
    { id: 'ice_cream', learn: 700, lvl: 2, time: 4 * MIN, xp: 12, needs: { milk: 1 } },
    { id: 'egg_toast', learn: 0, lvl: 3, time: 6 * MIN, xp: 14, needs: { egg: 1, truffle: 3 } },
    { id: 'fruit_salad', learn: 620, lvl: 3, time: 5 * MIN, xp: 16, needs: { pineapple: 6, apple: 5, mango: 3, papaya: 2, orange: 3 } },
    { id: 'crab_dip', learn: 3800, lvl: 4, time: 9 * MIN, xp: 24, needs: { onion: 2, goat_milk: 3 } },
    { id: 'bruschetta', learn: 2300, lvl: 4, time: 5 * MIN, xp: 18, needs: { tomato: 3, goat_milk: 2 } },
    { id: 'pumpkin_pie', learn: 6000, lvl: 5, time: 13 * MIN, xp: 30, needs: { egg: 5, pumpkin: 2 } },
    { id: 'choc_cake', learn: 6000, lvl: 5, time: 11 * MIN, xp: 28, needs: { raspberry: 1, cocoa: 3 } },
  ];


  // ---------- Island expansion ----------
  // Island sizes from the person's table: coins (from the player level shown) or Ducats (any level).
  // pots = cooking pots that can cook at once; whirl = fishing pools in the sea (js/fishing.js).
  // r is the island's reach in tiles; for sizes 3 and up world.js measures it from the generated shape.
  IP.EXPANSIONS = [
    { name: 'Basic Island', r: 5.6, cost: 0, pearls: 0, lvl: 1, pots: 1, whirl: 3, desc: 'Where every castaway starts.' },
    { name: 'Sunny Isle', r: 6.6, cost: 2000, pearls: 10, lvl: 3, pots: 1, whirl: 4, desc: 'A little more beach to sun on.' },
    { name: 'Little Reef', r: 7.6, cost: 4200, pearls: 18, lvl: 6, pots: 2, whirl: 5, desc: 'Coral shallows and a wider shore.' },
    { name: 'Sandy Atoll', r: 8.4, cost: 9000, pearls: 30, lvl: 9, pots: 2, whirl: 5, desc: 'Sand as far as the eye can see.' },
    { name: 'Tropical Haven', r: 9.5, cost: 19000, pearls: 45, lvl: 12, pots: 3, whirl: 5, desc: 'Room for a proper farm.' },
    { name: 'Windswept Cay', r: 10.6, cost: 40000, pearls: 65, lvl: 15, pots: 3, whirl: 5, desc: 'Breezy headlands on both sides.' },
    { name: 'Tranquil Bay', r: 11.7, cost: 85000, pearls: 95, lvl: 18, pots: 4, whirl: 5, desc: 'Calm water and quiet beaches.' },
    { name: 'Grand Isle', r: 12.8, cost: 175000, pearls: 140, lvl: 21, pots: 4, whirl: 5, desc: 'Now that is an island.' },
    { name: 'Jumbo Barrier Reef', r: 14.0, cost: 375000, pearls: 200, lvl: 24, pots: 5, whirl: 5, desc: 'A reef big enough to get lost on.' },
    { name: 'Colossal Cove', r: 15.2, cost: 800000, pearls: 300, lvl: 28, pots: 5, whirl: 5, desc: 'Coves, capes and acres of grass.' },
    { name: 'Luxury Lagoon', r: 16.5, cost: 1650000, pearls: 420, lvl: 31, pots: 6, whirl: 5, desc: 'Only the finest sand.' },
    { name: 'Prosperous Peninsula', r: 17.8, cost: 3500000, pearls: 600, lvl: 35, pots: 7, whirl: 5, desc: "It's prosperous!" },
  ];

  // Barn levels: each level lifts the animal limit by 2 above the normal limit for the player's level.
  // Upgrades cost building materials (bought with Ducats in the shop's Buildings tab, or found on the beach).
  IP.BARN = [
    { name: 'Driftwood Shack', need: 0 },
    { name: 'Thatched Barn', need: 8 },
    { name: 'Sunny Barn', need: 10 },
    { name: 'Patchwork Barn', need: 12 },
    { name: 'Big Red Barn', need: 14 },
  ];
  IP.BARN_BONUS = 2; // extra animal slots per barn level
  // the person's table: 10 animals at levels 1-4, then +2 every 5 levels up to 22 from level 30 on
  IP.baseAnimalLimit = (lvl) => (lvl < 5 ? 10 : Math.min(22, 12 + 2 * Math.floor((lvl - 5) / 5)));
  // the barn's +2 per level counts from player level 5 (the table's 'cannot purchase barn yet' below that), so the top is 22 + 10 = 32
  IP.barnAnimalBonus = (lvl, barnLvl) => (lvl < 5 ? 0 : IP.BARN_BONUS * barnLvl);
  IP.MATS = {
    nails: { name: 'Nails', ducats: 5 },
    leaf: { name: 'Giant Leaves', ducats: 5 },
    paint: { name: 'Natural Paints', ducats: 5 },
    rope: { name: 'Ropes', ducats: 5 },
    wood: { name: 'Logs', ducats: 5 },
  };
  IP.ANIMAL_NAME_MAX = 30;
  IP.ISLAND_NAME_MAX = 22;
  // pirate raids: about once a day. After a raid (or a new game) none can come for 20–28 hours; after that the game
  // rolls every 10–30 minutes of play with a 50% chance. Only from level 5, and never with a Tiki Lighthouse.
  IP.PIRATES = { lvl: 5, gapH: [20, 28], every: [10, 30], chance: 0.5, steal: 1000, stay: 30 };

  IP.NPCS = [
    { name: 'Captain Barnaby', col: '#2b5d9b' },
    { name: 'Granny Lani', col: '#c2417a' },
    { name: 'Fisher Tomas', col: '#2f8a6e' },
    { name: 'Chef Pua', col: '#d9682a' },
    { name: 'Trader Iko', col: '#8b5a2b' },
    { name: 'Professor Wren', col: '#6c4fb0' },
    { name: 'Little Nalu', col: '#e0a21a' },
  ];

  IP.xpToNext = (lvl) => Math.round(45 * Math.pow(lvl, 1.55) + 35);

  // Tutorial / goal chain. ev = event name, n = count needed
  IP.GOALS = [
    { text: 'Plow 3 farm plots', ev: 'plow', n: 3, coins: 30, xp: 5, hint: 'Pick the shovel tool and click on grass.' },
    { text: 'Plant 3 crops', ev: 'plant', n: 3, coins: 25, xp: 10, hint: 'Buy seeds in the Shop (or click a plowed plot), then click plowed plots to plant.' },
    { text: 'Harvest 3 crops', ev: 'harvest', n: 3, coins: 40, xp: 10, hint: 'Click crops when they are ripe.' },
    { text: 'Sell 5 items', ev: 'sell', n: 5, coins: 30, xp: 5, hint: 'Open the chest (inventory) to sell.' },
    { text: 'Buy a Coconut Palm', ev: 'buy:palm', n: 1, coins: 30, xp: 10, hint: 'Shop → Trees.' },
    { text: 'Collect fruit from trees', ev: 'collect_tree', n: 2, coins: 40, xp: 10, hint: 'Click a tree with fruit on it.' },
    { text: 'Buy a Chicken', ev: 'buy:chicken', n: 1, coins: 40, xp: 10, hint: 'Shop → Animals.' },
    { text: 'Collect an egg', ev: 'collect_animal', n: 1, coins: 50, xp: 15, hint: 'Click an animal when it shows a bubble.' },
    { text: 'Deliver an order', ev: 'order', n: 1, coins: 60, xp: 15, hint: 'Orders are in the chest → Orders tab.' },
    { text: 'Place 3 decorations', ev: 'decor', n: 3, coins: 50, xp: 15, hint: 'Shop → Decor.' },
    { text: 'Build a Cooking Pot', ev: 'buy:pot', n: 1, coins: 80, xp: 20, hint: 'Shop → Buildings (level 2).' },
    { text: 'Cook a dish', ev: 'cook', n: 1, coins: 80, xp: 20, hint: 'Click your pot to open the cookbook.' },
    { text: 'Expand your island', ev: 'expand', n: 1, coins: 120, xp: 30, hint: 'Shop → Expand.' },
    { text: 'Rest an animal in the barn', ev: 'barn_in', n: 1, coins: 150, xp: 30, hint: 'Click the barn and press Move in, or pick an animal up with the Move tool and press the Barn button.' },
  ];
  // fertilizers, bought with Ducats one plant (or one tree) at a time: they cut the time left to grow; no XP for buying them
  IP.FERTS = {
    fert: { name: 'Fertilizer', d: 1, cut: 24 * 60 * MIN, on: 'crop', img: 'fert', desc: 'Makes one growing crop ready 1 day sooner. Excellent crops can still happen.' },
    supagro: { name: 'Supa-Gro!', d: 2, cut: 48 * 60 * MIN, on: 'crop', img: 'supagro', desc: 'Makes one growing crop ready 2 days sooner. Excellent crops can still happen.' },
    fishgro: { name: 'Fish-Gro', d: 2, cut: 0, on: 'fish', img: 'fishgro', desc: 'Use it on a fishing trap to make it ready now, or on the sea to bring back a fishing pool right away.' },
    treegro: { name: 'Tree-Gro', d: 2, cut: 72 * 60 * MIN, on: 'tree', img: 'treegro', desc: 'Makes one tree ready up to 3 days sooner.' },
  };
  // Mystic Bananas for the monkey: [how many, Ducats]; one banana per job he does
  IP.BANANA_PACKS = [[100, 3], [1000, 20], [5000, 85], [15000, 230], [40000, 480]];
  IP.MONKEY_GIFT = 25; // a first bunch that comes with him
})(window.IP);
