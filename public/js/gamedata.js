// --- 遊戲定義庫 (Game Data) ---
// 掛載到 window 物件，讓其他檔案可以全域讀取

window.ITEM_DB = {
    'w1': { id: 'w1', name: '鏽蝕鐵劍', type: 'weapon', atk: 10, price: 100, img: 'https://placehold.co/100x100/333/666?text=SWORD', faction: 'all', race: 'all' },
    'a1': { id: 'a1', name: '防彈背心', type: 'armor', def: 15, price: 300, img: 'https://placehold.co/100x100/333/666?text=ARMOR', faction: 'all', race: 'human' },
    'm1': { id: 'm1', name: '高能電池', type: 'material', price: 200, img: 'https://placehold.co/100x100/131/363?text=BATT', faction: 'all', race: 'all' },
    'c1': { id: 'c1', name: '急救噴霧', type: 'consumable', effect: 'heal', val: 50, price: 50, category: 'heal', img: 'https://placehold.co/100x100/311/633?text=HEAL', faction: 'all', race: 'all' },
    'i1': { id: 'i1', name: '手榴彈', type: 'consumable', effect: 'dmg', val: 200, price: 150, category: 'battle', img: 'https://placehold.co/100x100/633/911?text=BOMB', faction: 'all', race: 'all' },
    'w3': { id: 'w3', name: '電漿切割刃', type: 'weapon', atk: 60, price: 2000, hidden: false, img: 'https://placehold.co/100x100/551/aa3?text=PLASMA', faction: 'association', race: 'all' },
    'a2': { id: 'a2', name: '外骨骼裝甲', type: 'armor', atk: 5, def: 40, price: 1500, hidden: false, img: 'https://placehold.co/100x100/333/666?text=EXO', faction: 'night_heron', race: 'human' },
    'w4': { id: 'w4', name: '虛空法杖', type: 'weapon', atk: 80, price: 2500, hidden: false, img: 'https://placehold.co/100x100/404/808?text=VOID', faction: 'all', race: 'esper' }
};

window.RECIPES = [
    { ingredients: ['w1', 'm1'], result: 'w3' }, 
    { ingredients: ['a1', 'm1'], result: 'a2' }
];

window.RACES = { 'human': '純人類', 'esper': '超能者', 'corrupted': '侵蝕者' };

window.RACE_STATS = {
    'human': { hp: 100, atk: 10, def: 10 },
    'esper': { hp: 150, atk: 15, def: 10 },
    'corrupted': { hp: 200, atk: 15, def: 15 }
};

window.SKILL_DB = {
    'human_night_heron': { name: '戰術指揮', desc: '攻擊倍率提升', type: 'atk_buff', val: 1.5 },
    'human_association': { name: '精準射擊', desc: '攻擊倍率大幅提升', type: 'atk_buff', val: 2.0 },
    'human_anonymous': { name: '戰地急救', desc: '恢復HP', type: 'heal', val: 50 },
    'esper_night_heron': { name: '暗影護盾', desc: '防禦倍率提升', type: 'def_buff', val: 2.0 },
    'esper_association': { name: '能量超載', desc: '攻擊極大幅提升', type: 'atk_buff', val: 2.5 },
    'esper_anonymous': { name: '心靈屏障', desc: '無敵一回合', type: 'invincible', val: 1 },
    'corrupted_night_heron': { name: '嗜血本能', desc: '攻擊並恢復HP', type: 'heal_atk', val: 30 },
    'corrupted_association': { name: '硬化皮膚', desc: '防禦倍率大幅提升', type: 'def_buff', val: 3.0 },
    'corrupted_anonymous': { name: '混亂釋放', desc: '隨機攻擊加成', type: 'atk_buff', val: 1.8 }
};

window.MISSIONS = [
    { id: 1, category: 'main_normal', title: '初入荒漠', desc: '完成首次荒漠探索，並帶回地質掃描數據。', money: 1000, honor: 50, item: 'c1', titleReward: '新人特工', oneTime: true },
    { id: 2, category: 'main_premium', title: '深淵凝視', desc: '繪製或撰寫關於荒漠深處遺跡的詳細報告 (需500字或全彩圖)。', money: 3000, honor: 150, item: 'i1', titleReward: '深淵行者', oneTime: true },
    { id: 3, category: 'side_normal', title: '物資運送', desc: '協助將醫療物資運送至前線哨站。', money: 300, honor: 20, item: null, titleReward: null },
    { id: 4, category: 'side_premium', title: '戰地記者', desc: '紀錄一場精彩的戰役過程。', money: 1500, honor: 100, item: 'm1', titleReward: null }
];

window.TITLES = ['新人特工', '荒漠行者', '夜之守望', '協會精英', '自由之翼', '傳說級創作者'];