// ==========================================
// 1. Firebase 設定區 (直接貼在最上面)
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyDLtCaHQLy-6FrNRCM7gWAU80e5ytRTD04",
    authDomain: "eodcc-c5e26.firebaseapp.com",
    projectId: "eodcc-c5e26",
    storageBucket: "eodcc-c5e26.firebasestorage.app",
    messagingSenderId: "173948086492",
    appId: "1:173948086492:web:cb902b4eab2df30a6e2c19",
    measurementId: "G-EGXH80Z4VD"
};

// 初始化 Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// ==========================================
// 2. 後端服務邏輯
// ==========================================
class BackendService {
    constructor() {
        // ★★★ 切換開關 ★★★
        // true = 使用假資料 (開發UI用，不用連網)
        // false = 使用真資料 (連線 Firebase)
        this.useMock = true; 

        if (!this.useMock) {
            this.db = firebase.firestore();
            this.auth = firebase.auth();
        }
    }

    // 登入
    async login(name, pass) {
        if (this.useMock) {
            return new Promise(resolve => setTimeout(() => resolve(this.mockUser(name)), 500));
        } else {
            // 真實登入邏輯：使用虛擬信箱法 (ID + @eod.game)
            const fakeEmail = `${name}@eod.game`;
            try {
                const userCredential = await this.auth.signInWithEmailAndPassword(fakeEmail, pass);
                // 這裡簡化處理，實際應該要去 Firestore 讀取使用者資料
                // 為了讓你現在能跑，我們先混用 Mock 產生資料，但 ID 是真的
                const u = this.mockUser(name);
                u.id = userCredential.user.uid; 
                return u;
            } catch (error) {
                alert("登入失敗: " + error.message);
                throw error;
            }
        }
    }

    // 註冊
    async register(data) {
        if (this.useMock) {
            return new Promise(resolve => setTimeout(() => resolve({ ...this.mockUser(data.name), ...data }), 500));
        } else {
            // 真實註冊邏輯
            const fakeEmail = `${data.name}@eod.game`;
            try {
                const userCredential = await this.auth.createUserWithEmailAndPassword(fakeEmail, data.pass);
                // 註冊成功後，應該要把 data 寫入 Firestore 的 users 集合
                // 這裡暫時回傳 Mock 結構讓前端能跑
                const u = this.mockUser(data.name);
                u.id = userCredential.user.uid;
                u.race = data.race;
                u.faction = data.faction;
                return u;
            } catch (error) {
                alert("註冊失敗: " + error.message);
                throw error;
            }
        }
    }

    // 產生假使用者資料 (Mock Data Generator)
    mockUser(name) {
        const isTester = name === 'tester';
        const mockReported = new Set(['https://plurk.com/p/old_report']);
        const mockCompletedMissions = new Set([999]);
        let race = 'human';
        // 注意：這裡依賴 global window.RACE_STATS，請確保 gamedata.js 有被引入
        const stats = window.RACE_STATS ? { ...window.RACE_STATS[race] } : { hp: 100, atk: 10, def: 10 };
        const inv = { 'w1': 1, 'a1': 1, 'c1': 5, 'i1': 2 };
        
        return {
            id: 'u_' + Math.floor(Math.random() * 1000),
            name: name,
            faction: isTester ? 'anonymous' : 'night_heron',
            race: race,
            money: 5000,
            honor: 1200,
            avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
            stats: stats,
            inventory: inv,
            title: '新人特工',
            unlockedTitles: ['新人特工', '荒漠行者'],
            plurkUrl: 'https://plurk.com',
            history: [],
            reportedUrls: mockReported,
            completedMissions: mockCompletedMissions
        };
    }

    getBattleState() {
        return {
            name: '第14次防衛戰 - 廢棄工業區',
            status: 'active',
            startTime: Date.now() - 3600000,
            beasts: {
                night_heron: [
                    { id: 'b1', name: '輻射巨蠍', hp: 15000, maxHp: 20000, def: 10, atk: 50, img: 'https://placehold.co/100x100/331111/aa3333?text=SCORPION' },
                    { id: 'b3', name: '沙蟲', hp: 8000, maxHp: 10000, def: 5, atk: 40, img: 'https://placehold.co/100x100/553311/dd8833?text=WORM' }
                ],
                association: [
                    { id: 'b2', name: '暴走機甲', hp: 28000, maxHp: 30000, def: 50, atk: 70, img: 'https://placehold.co/100x100/111133/3333aa?text=MECH' }
                ]
            },
            mvp: {
                night_heron: [{ name: 'Kael', dmg: 5400, avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Kael' }],
                association: [{ name: 'Rex', dmg: 6100, avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Rex' }]
            }
        };
    }

    getFactionWarState() {
        const activeHeron = 42;
        const activeAssoc = 85;
        const baseScoreHeron = 150000;
        const baseScoreAssoc = 180000;
        return {
            activeCount: { night_heron: activeHeron, association: activeAssoc },
            baseScore: { night_heron: baseScoreHeron, association: baseScoreAssoc },
            history: [{ period: '賽季 13', winner: 'night_heron', score: '1250 vs 1100' }, { period: '賽季 12', winner: 'association', score: '980 vs 1400' }]
        };
    }

    getMissionFeed() {
        const randomName = () => 'Agent_' + Math.floor(Math.random() * 1000);
        const factions = ['night_heron', 'association', 'anonymous'];
        const cats = ['main_normal', 'side_premium', 'side_normal'];
        const missionNames = ['初入荒漠', '物資運送', '戰地記者'];
        const titles = ['第一天報到', '好累...', '遭遇戰分享', '這是標題'];
        const feed = [];
        for (let i = 0; i < 8; i++) {
            feed.push({
                name: randomName(),
                faction: factions[Math.floor(Math.random() * 3)],
                category: cats[Math.floor(Math.random() * 3)],
                missionName: missionNames[Math.floor(Math.random() * 3)],
                customTitle: titles[Math.floor(Math.random() * 4)],
                url: 'https://plurk.com/p/...'
            });
        }
        return feed;
    }
}

// ==========================================
// 3. 前端控制器邏輯 (UI Controller)
// ==========================================
const backend = new BackendService();
let appState = { user: null, users: [], activeBattle: null, factionWar: null, battleSession: { currentSide: null, viewingTab: null, targetIndex: -1, cooldownEnd: 0, equipped: [null, null], activeBuff: null } };
let selectedCraftSlots = [null, null];

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        appState.user = await backend.login(document.getElementById('loginName').value, document.getElementById('loginPass').value);
        loginSuccess();
    } catch(err) {
        console.error(err);
    }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        name: document.getElementById('regName').value,
        pass: document.getElementById('regPass').value, // 傳遞密碼
        race: document.getElementById('regRace').value,
        faction: document.getElementById('regFaction').value,
        plurkUrl: document.getElementById('regPlurk').value,
        avatar: document.getElementById('regAvatarUrl').value,
        history: [],
        reportedUrls: new Set(),
        completedMissions: new Set()
    };
    // 防止 gamedata 還沒載入導致錯誤
    const baseStats = window.RACE_STATS ? window.RACE_STATS[data.race] : { hp: 100, atk: 10, def: 10 };
    data.stats = { ...baseStats };
    data.inventory = { 'c1': 3 };
    
    try {
        appState.user = await backend.register(data);
        loginSuccess();
    } catch (err) {
        console.error(err);
    }
});

document.getElementById('missionReportForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = document.getElementById('reportUrl').value;
    const mid = parseInt(document.getElementById('reportTarget').value);
    const mission = window.MISSIONS.find(m => m.id === mid);
    if (appState.user.reportedUrls.has(url)) { alert("此連結已提交過，請勿重複回報。"); return; }
    if (mission.oneTime && appState.user.completedMissions.has(mid)) { alert("此任務為單次限定，您已完成過。"); return; }
    appState.user.reportedUrls.add(url);
    if (mission.oneTime) appState.user.completedMissions.add(mid);
    alert("回報成功！系統審核中...");
    e.target.reset();
    updateMissionPreview();
});

function loginSuccess() {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('gameInterface').classList.remove('hidden');
    document.getElementById('userInfoDisplay').classList.remove('hidden');
    appState.activeBattle = backend.getBattleState();
    appState.factionWar = backend.getFactionWarState();
    const gearKeys = Object.keys(appState.user.inventory).filter(id => { const i = window.ITEM_DB[id]; return i && (i.type === 'weapon' || i.type === 'armor'); });
    appState.battleSession.equipped = [gearKeys[0] || null, gearKeys[1] || null];
    appState.user.currentHp = appState.user.stats.hp;
    generateDummyUsers();
    updateUI();
    setText('rosterUpdateTime', `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')} 00:00`);
    setInterval(updateCooldownVisuals, 100);
}

function setText(id, text) { const el = document.getElementById(id); if (el) el.innerText = text; }
function setSrc(id, src) { const el = document.getElementById(id); if (el) el.src = src; }

function updateUI() {
    if (!appState.user) return;
    const u = appState.user;
    setText('headerName', u.name);
    setSrc('headerAvatar', u.avatar);
    setText('headerFaction', u.faction === 'anonymous' ? '流浪者' : (u.faction === 'night_heron' ? '夜鷺' : '協會'));
    setText('headerRace', (window.RACES && window.RACES[u.race]) || u.race);
    setText('headerMoney', u.money);
    setText('headerHonor', u.honor);
    const hFaction = document.getElementById('headerFaction');
    if (hFaction) hFaction.className = `px-1 rounded border text-[10px] faction-${u.faction.replace('_', '-')}`;
    setText('dashName', u.name);
    setSrc('dashAvatar', u.avatar);
    setText('dashFactionLabel', u.faction === 'anonymous' ? '流浪者' : u.faction);
    setText('dashRace', (window.RACES && window.RACES[u.race]) || u.race);
    setText('dashHP', u.stats.hp);
    setText('dashATK', u.stats.atk);
    setText('dashDEF', u.stats.def);
    setText('dashHonor', u.honor);
    setText('dashTitleText', u.title || '無稱號');
    setText('shopMoneyDisplay', u.money);
    const titleSel = document.getElementById('titleSelector');
    if (titleSel) {
        titleSel.innerHTML = '';
        u.unlockedTitles.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.innerText = t;
            if (t === u.title) opt.selected = true;
            titleSel.appendChild(opt);
        });
    }
    renderInventory();
    renderPersonalLog();
    checkWandererMissionOptions();
    renderMissionFeed();
    renderRecipeList();
}

function checkWandererMissionOptions() {
    if (appState.user.faction === 'anonymous') { document.getElementById('wandererOptions').classList.remove('hidden'); } else { document.getElementById('wandererOptions').classList.add('hidden'); }
}

function renderPersonalLog() {
    const container = document.getElementById('personalLogContainer');
    if (!container || !appState.user.history) return;
    container.innerHTML = '';
    const logs = [...appState.user.history].reverse();
    logs.forEach(log => {
        const row = document.createElement('div');
        row.className = 'log-entry';
        let icon = '', typeClass = '';
        switch (log.type) { case 'money': icon = '<i class="fas fa-coins"></i>'; typeClass = 'log-type-money'; break; case 'honor': icon = '<i class="fas fa-medal"></i>'; typeClass = 'log-type-honor'; break; case 'item': icon = '<i class="fas fa-box-open"></i>'; typeClass = 'log-type-item'; break; case 'title': icon = '<i class="fas fa-id-badge"></i>'; typeClass = 'log-type-title'; break; }
        row.innerHTML = `<span class="${typeClass} font-bold flex items-center gap-2">${icon} ${log.val}</span><span class="log-time">${log.time.split(' ')[1]}</span>`;
        container.appendChild(row);
    });
}

function renderFactionWarStatus() {
    const war = appState.factionWar;
    if (!war) return;
    const hActive = war.activeCount.night_heron;
    const aActive = war.activeCount.association;
    const totalActive = hActive + aActive;
    const hMult = hActive > 0 ? (totalActive / hActive) : 1;
    const aMult = aActive > 0 ? (totalActive / aActive) : 1;
    const hFinalScore = Math.floor(war.baseScore.night_heron * hMult);
    const aFinalScore = Math.floor(war.baseScore.association * aMult);
    const totalScore = hFinalScore + aFinalScore;
    setText('warHeronActive', hActive);
    setText('warAssocActive', aActive);
    setText('warHeronMulti', `x${hMult.toFixed(2)}`);
    setText('warAssocMulti', `x${aMult.toFixed(2)}`);
    const hPercent = totalScore > 0 ? (hFinalScore / totalScore) * 100 : 50;
    const aPercent = totalScore > 0 ? (aFinalScore / totalScore) * 100 : 50;
    const barH = document.getElementById('warBarHeron');
    const barA = document.getElementById('warBarAssoc');
    if (barH && barA) {
        barH.style.width = `${hPercent}%`;
        barH.innerText = hFinalScore.toLocaleString();
        barA.style.width = `${aPercent}%`;
        barA.innerText = aFinalScore.toLocaleString();
    }
    const histContainer = document.getElementById('warHistoryList');
    if (histContainer) {
        histContainer.innerHTML = '';
        war.history.forEach(h => {
            const badge = document.createElement('div');
            const colorClass = h.winner === 'night_heron' ? 'bg-red-900 border-red-500 text-red-200' : 'bg-blue-900 border-blue-500 text-blue-200';
            badge.className = `flex-shrink-0 border px-3 py-2 rounded text-xs ${colorClass} min-w-[80px] text-center`;
            badge.innerHTML = `<b>${h.period}</b><br>${h.score}`;
            histContainer.appendChild(badge);
        });
    }
}

function renderMissionFeed() {
    const container = document.getElementById('missionFeed');
    container.innerHTML = '';
    const feed = backend.getMissionFeed();
    feed.forEach(item => {
        const div = document.createElement('div');
        div.className = 'mission-feed-item flex flex-col gap-1';
        let factionClass = 'text-gray-400', factionName = '未知';
        if (item.faction === 'night_heron') { factionClass = 'text-red-500'; factionName = '夜鷺'; }
        if (item.faction === 'association') { factionClass = 'text-blue-500'; factionName = '協會'; }
        if (item.faction === 'anonymous') { factionClass = 'text-yellow-500'; factionName = '流浪者'; }
        div.innerHTML = `<div class="flex justify-between items-center"><span class="font-bold text-white">${item.name} <span class="text-[10px] border border-gray-700 rounded px-1 ${factionClass}">${factionName}</span></span><a href="${item.url}" target="_blank" class="text-xs text-orange-400 hover:text-orange-300"><i class="fas fa-external-link-alt"></i></a></div><div class="text-[10px] text-gray-500 flex gap-2"><span>${item.category}</span><span>|</span><span>${item.missionName}</span></div><div class="text-xs text-gray-300 italic">"${item.customTitle}"</div>`;
        container.appendChild(div);
    });
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.getElementById('tab-' + tabId).classList.remove('hidden');
    document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('tab-active'));
    document.querySelector(`[data-target="${tabId}"]`).classList.add('tab-active');
    if (tabId === 'roster') renderRoster('all');
    if (tabId === 'shop') renderShop();
    if (tabId === 'battle') initBattleView();
    if (tabId === 'war-room') renderFactionWarStatus();
    if (tabId === 'missions') { updateMissionList(); renderMissionFeed(); }
}

function renderInventory() {
    const equipList = document.getElementById('inventoryEquipList');
    const itemList = document.getElementById('inventoryItemList');
    if (!equipList || !itemList) return;
    equipList.innerHTML = '';
    itemList.innerHTML = '';
    Object.keys(appState.user.inventory).forEach(id => {
        const count = appState.user.inventory[id];
        if (count <= 0) return;
        const item = window.ITEM_DB[id];
        if (!item) return;
        const div = document.createElement('div');
        div.className = "bg-gray-800 p-2 border border-gray-700 flex flex-col items-center gap-1 cursor-pointer hover:border-orange-500 relative";
        div.innerHTML = `<img src="${item.img}" class="w-8 h-8 rounded object-cover"><span class="truncate w-full text-center">${item.name}</span><span class="absolute top-0 right-0 bg-white text-black text-[9px] px-1 rounded font-bold">${count}</span>`;
        if (item.type === 'weapon' || item.type === 'armor') equipList.appendChild(div); else itemList.appendChild(div);
    });
}

function generateDummyUsers() {
    const factions = ['night_heron', 'association', 'anonymous'];
    const names = ['Kael', 'Nova', 'Rex', 'Cipher'];
    appState.users = [];
    for (let i = 0; i < 15; i++) {
        const randomHonor = Math.floor(Math.random() * 2000) + 500;
        appState.users.push({ id: 'npc_' + i, name: names[i % 4] + '_' + i, faction: factions[Math.floor(Math.random() * 3)], race: 'human', title: window.TITLES[i % window.TITLES.length], plurkUrl: 'https://plurk.com', honor: randomHonor, avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${i}` });
    }
}

function filterRoster(type) { renderRoster(type); }
function renderRoster(filter) {
    const grid = document.getElementById('rosterGrid');
    grid.innerHTML = '';
    let list = appState.users.sort((a, b) => b.honor - a.honor);
    if (filter !== 'all') list = list.filter(u => u.faction === filter);
    list.forEach((u, i) => {
        const card = document.createElement('div');
        card.className = 'panel-box p-3 rounded flex gap-3 cursor-pointer hover:border-orange-500 transition-all relative group';
        card.onclick = (e) => { if (e.target.closest('.plurk-link')) return; showCharModal(u.id); };
        const plurkBtn = `<a href="${u.plurkUrl}" target="_blank" class="plurk-link absolute top-2 right-2 text-gray-600 hover:text-orange-500 z-10 p-1"><i class="fas fa-external-link-alt"></i></a>`;
        card.innerHTML = `${plurkBtn}<div class="relative"><img src="${u.avatar}" class="w-16 h-16 rounded border border-gray-700 bg-black"></div><div class="flex flex-col justify-center flex-1"><div class="text-white font-bold">${u.name}</div><div class="text-[10px] text-gray-400 border border-gray-800 w-fit px-1 rounded mb-1">${u.title}</div><div class="text-xs text-yellow-400 font-mono"><i class="fas fa-medal"></i> ${u.honor}</div></div>`;
        grid.appendChild(card);
    });
}

function showCharModal(id) { document.getElementById('charModal').classList.remove('hidden'); }
function closeCharModal() { document.getElementById('charModal').classList.add('hidden'); }

// --- NEW RENDER RECIPE LIST ---
function renderRecipeList() {
    const list = document.getElementById('recipeList');
    if (!list) return;
    list.innerHTML = '';
    window.RECIPES.forEach(recipe => {
        const div = document.createElement('div');
        div.className = "flex items-center gap-2 border-b border-gray-800 pb-1";
        const ing1 = window.ITEM_DB[recipe.ingredients[0]];
        const ing2 = window.ITEM_DB[recipe.ingredients[1]];
        const res = window.ITEM_DB[recipe.result];
        if (ing1 && ing2 && res) {
            div.innerHTML = `
                <div class="flex gap-1">
                    <span class="text-gray-400">${ing1.name}</span>
                    <span class="text-gray-500">+</span>
                    <span class="text-gray-400">${ing2.name}</span>
                </div>
                <i class="fas fa-arrow-right text-gray-600 text-[10px]"></i>
                <span class="text-orange-400 font-bold">${res.name}</span>
            `;
            list.appendChild(div);
        }
    });
}

// --- UPDATED SHOP LOGIC ---
function renderShop() {
    const grid = document.getElementById('shopGrid');
    grid.innerHTML = '';
    const userFaction = appState.user.faction;

    Object.values(window.ITEM_DB).forEach(item => {
        // Faction Filter
        if (item.faction !== 'all' && item.faction !== userFaction) return;
        if (item.hidden) return; 

        const div = document.createElement('div');
        div.className = "bg-gray-900 border border-gray-700 p-3 rounded flex flex-col gap-2 relative";

        let effectText = "";
        if (item.atk) effectText = `ATK +${item.atk}`;
        else if (item.def) effectText = `DEF +${item.def}`;
        else if (item.effect === 'heal') effectText = `恢復 ${item.val} HP`;
        else if (item.effect === 'dmg') effectText = `造成 ${item.val} 傷害`;

        // Badges
        let badges = '';
        if (item.faction !== 'all') {
            let fName = item.faction === 'night_heron' ? '夜鷺專用' : (item.faction === 'association' ? '協會專用' : '流浪者專用');
            let fColor = item.faction === 'night_heron' ? 'bg-red-900 text-red-200' : (item.faction === 'association' ? 'bg-blue-900 text-blue-200' : 'bg-yellow-900 text-yellow-200');
            badges += `<span class="absolute top-1 right-1 text-[9px] px-1 rounded ${fColor}">${fName}</span>`;
        }
        if (item.race !== 'all') {
            let rName = window.RACES[item.race];
            badges += `<span class="absolute top-5 right-1 text-[9px] px-1 rounded bg-purple-900 text-purple-200">限${rName}</span>`;
        }

        const owned = (item.type === 'weapon' || item.type === 'armor') && appState.user.inventory[item.id] > 0;

        div.innerHTML = `
            ${badges}
            <img src="${item.img}" class="w-full h-24 object-cover rounded bg-black">
            <div class="flex justify-between items-start mt-1">
                <div class="text-orange-400 font-bold text-sm leading-tight">${item.name}</div>
                <div class="text-yellow-400 text-xs">$${item.price}</div>
            </div>
            <div class="text-[10px] text-gray-400">${effectText}</div>
            <button onclick="buyItem('${item.id}')" ${owned ? 'disabled' : ''} class="mt-auto w-full py-1 text-xs border border-gray-600 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed">
                ${owned ? '已持有' : '購買'}
            </button>
        `;
        grid.appendChild(div);
    });
}

function buyItem(id) {
    const item = window.ITEM_DB[id];
    if (appState.user.money < item.price) { alert("資金不足！"); return; }
    appState.user.money -= item.price;
    if (!appState.user.inventory[id]) appState.user.inventory[id] = 0;
    appState.user.inventory[id]++;
    alert(`購買成功：${item.name}`); updateUI(); renderShop();
}

function selectCraftItem(slot) {
    const list = document.getElementById('craftInventoryList');
    list.innerHTML = '';
    document.getElementById('craftSelector').classList.remove('hidden');
    Object.keys(appState.user.inventory).forEach(id => {
        if (appState.user.inventory[id] <= 0) return;
        const item = window.ITEM_DB[id];
        const btn = document.createElement('div');
        btn.className = "bg-gray-800 p-2 border border-gray-600 flex gap-2 items-center cursor-pointer hover:bg-gray-700";
        btn.innerHTML = `<img src="${item.img}" class="w-6 h-6 rounded">${item.name}`;
        btn.onclick = () => {
            selectedCraftSlots[slot - 1] = id;
            document.getElementById(`craftSlot${slot}`).innerHTML = `<img src="${item.img}" class="w-full h-full object-cover">`;
            document.getElementById('craftSelector').classList.add('hidden');
        };
        list.appendChild(btn);
    });
}

function performCraft() {
    const [i1, i2] = selectedCraftSlots;
    if (!i1 || !i2) { alert("請選擇兩個素材"); return; }
    alert("合成模擬成功！");
}

function updateMissionList() {
    const catSel = document.getElementById('reportCategory');
    const targetSel = document.getElementById('reportTarget');
    const category = catSel.value;
    targetSel.innerHTML = '<option value="" disabled selected>-- 請選擇任務目標 --</option>';
    targetSel.disabled = false;
    if (!category) return;
    const filtered = window.MISSIONS.filter(m => m.category === category);
    filtered.forEach(m => {
        const isDone = appState.user.completedMissions.has(m.id);
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.innerText = m.title + (isDone ? ' (已完成)' : '');
        if (isDone) opt.disabled = true;
        targetSel.appendChild(opt);
    });
    updateMissionPreview();
}

function updateMissionPreview() {
    const sel = document.getElementById('reportTarget');
    const mid = parseInt(sel.value);
    const mission = window.MISSIONS.find(m => m.id === mid);
    const box = document.getElementById('missionPreviewBox');
    if (mission) {
        box.classList.remove('hidden');
        setText('missionDesc', mission.desc);
        setText('missionRewardMoney', mission.money);
        setText('missionRewardHonor', mission.honor);
        const item = mission.item ? window.ITEM_DB[mission.item].name : '無';
        setText('missionRewardItem', item);
        setText('missionRewardTitle', mission.titleReward || '無');
    } else {
        box.classList.add('hidden');
    }
}

// Battle
function updateBattlePlayerStatus() {
    if(!appState.user) return;
    const current = appState.user.currentHp;
    const max = appState.user.stats.hp;
    const percent = Math.max(0, Math.min(100, (current / max) * 100));
    
    const bar = document.getElementById('battlePlayerHPBar');
    const text = document.getElementById('battlePlayerHPText');
    
    if(bar) bar.style.width = `${percent}%`;
    if(text) text.innerText = `HP: ${current} / ${max}`;
    
    // Optional: color change based on HP
    if(bar) {
        bar.className = `h-full transition-all duration-500 ${percent < 30 ? 'bg-red-600' : (percent < 60 ? 'bg-yellow-500' : 'bg-green-600')}`;
    }
}
// Battle Logic (Updated v6.2)
function initBattleView() {
    const u = appState.user;
    if (u.faction === 'anonymous' && !appState.battleSession.currentSide) {
        document.getElementById('anonymousEngagePanel').classList.remove('hidden');
        document.getElementById('battleControlsBlocker').classList.remove('hidden');
        if(!appState.battleSession.viewingTab) appState.battleSession.viewingTab = 'night_heron';
    } else {
        if(!appState.battleSession.currentSide) appState.battleSession.currentSide = u.faction;
        if(!appState.battleSession.viewingTab) appState.battleSession.viewingTab = appState.battleSession.currentSide;
        document.getElementById('anonymousEngagePanel').classList.add('hidden');
        document.getElementById('battleControlsBlocker').classList.add('hidden');
    }
    
    // New: Update Player Status
    updateBattlePlayerStatus();

    renderBattleBaseStats();
    renderBattleEquipment();
    renderBattleConsumables();
    renderBattleSkills();
    updateBattleTabsUI();
    renderBattlefield();
}

function renderBattleBaseStats() {
    const stats = appState.user.stats; let bonusAtk = 0; let bonusDef = 0;
    appState.battleSession.equipped.forEach(eid => { 
        if(eid && window.ITEM_DB[eid]) { 
            if(window.ITEM_DB[eid].atk) bonusAtk += window.ITEM_DB[eid].atk; 
            if(window.ITEM_DB[eid].def) bonusDef += window.ITEM_DB[eid].def; 
        } 
    });
    const container = document.getElementById('battleBaseStats');
    if(container) {
        container.innerHTML = `<div class="bg-gray-900 border border-gray-700 rounded p-1"><div class="text-[10px] text-green-500">HP</div><div class="text-white font-bold">${stats.hp}</div></div><div class="bg-gray-900 border border-gray-700 rounded p-1"><div class="text-[10px] text-red-500">ATK</div><div class="text-white font-bold">${stats.atk} <span class="text-[9px] text-orange-400">+${bonusAtk}</span></div></div><div class="bg-gray-900 border border-gray-700 rounded p-1"><div class="text-[10px] text-blue-500">DEF</div><div class="text-white font-bold">${stats.def} <span class="text-[9px] text-blue-300">+${bonusDef}</span></div></div>`;
    }
}

function anonymousJoinSide(side) { if(confirm('確定要支援此陣營嗎？本場戰鬥期間無法更換。')) { appState.battleSession.currentSide = side; appState.battleSession.viewingTab = side; initBattleView(); } }
function switchBattleTab(tab) { appState.battleSession.viewingTab = tab; updateBattleTabsUI(); renderBattlefield(); }

function updateBattleTabsUI() {
    const tHeron = document.getElementById('tabBattleHeron'); const tAssoc = document.getElementById('tabBattleAssoc');
    tHeron.className = `battle-tab w-1/2 text-center ${appState.battleSession.viewingTab === 'night_heron' ? 'active' : ''}`;
    tAssoc.className = `battle-tab w-1/2 text-center ${appState.battleSession.viewingTab === 'association' ? 'active' : ''}`;
}

function renderBattlefield() {
    const viewing = appState.battleSession.viewingTab; const container = document.getElementById('beastContainer'); container.innerHTML = '';
    const beasts = appState.activeBattle.beasts[viewing] || []; const canInteract = appState.battleSession.currentSide === viewing;
    
    // Calc Total HP
    let totalMaxHP = 0; let totalCurrentHP = 0;
    beasts.forEach(b => { totalMaxHP += b.maxHp; totalCurrentHP += b.hp; });
    const totalPercent = totalMaxHP > 0 ? (totalCurrentHP / totalMaxHP) * 100 : 0;
    const hpBar = document.getElementById('battleTotalHPBar'); const hpText = document.getElementById('battleTotalHPText');
    if(hpBar && hpText) {
        hpBar.style.width = `${totalPercent}%`;
        hpText.innerText = `${totalCurrentHP.toLocaleString()} / ${totalMaxHP.toLocaleString()} (${totalPercent.toFixed(1)}%)`;
    }

    beasts.forEach((b, idx) => {
        const card = document.createElement('div'); card.className = 'beast-card panel-box p-3 rounded relative cursor-pointer border-gray-700 flex flex-row gap-4 items-center';
        if(canInteract) { card.onclick = () => { appState.battleSession.targetIndex = idx; renderBattlefield(); }; if(appState.battleSession.targetIndex === idx) card.classList.add('selected'); } else { card.classList.add('opacity-70'); }
        card.innerHTML = `<img src="${b.img}" class="w-24 h-24 object-cover rounded border border-gray-600 aspect-square"><div class="flex flex-col"><div class="text-white font-bold text-lg">${b.name}</div><div class="text-xs text-gray-400">ATK: ${b.atkFormula || b.atk}</div><div class="text-xs text-gray-400">HP: ${b.hp} / ${b.maxHp}</div><div class="w-32 h-1 bg-gray-700 mt-2 rounded overflow-hidden"><div class="h-full bg-red-600" style="width: ${(b.hp/b.maxHp)*100}%"></div></div></div>`;
        container.appendChild(card);
    });

    const isAnonPreview = appState.user.faction === 'anonymous' && !appState.battleSession.currentSide; const overlay = document.getElementById('battleOverlayMessage');
    if (!canInteract && !isAnonPreview) { overlay.classList.remove('hidden'); container.classList.add('opacity-50', 'pointer-events-none'); } else { overlay.classList.add('hidden'); if(!isAnonPreview) container.classList.remove('opacity-50', 'pointer-events-none'); }
}

function renderBattleEquipment() {
    const display = document.getElementById('battleEquipmentDisplay'); display.innerHTML = '';
    for(let i=0; i<2; i++) {
        const itemId = appState.battleSession.equipped[i]; const item = itemId ? window.ITEM_DB[itemId] : null;
        const div = document.createElement('div'); div.className = "bg-gray-800 border border-gray-600 h-16 rounded flex items-center justify-center cursor-pointer hover:border-orange-500 relative";
        div.onclick = () => openEquipSelector(i);
        if(item) { div.innerHTML = `<img src="${item.img}" class="w-full h-full object-cover rounded opacity-50"><span class="absolute text-[10px] font-bold text-white bg-black/50 px-1 rounded">${item.name}</span><span class="absolute bottom-0 right-0 text-[9px] bg-blue-900 px-1 rounded text-white">${item.type === 'weapon' ? 'ATK+'+item.atk : 'DEF+'+item.def}</span>`; } else { div.innerHTML = `<span class="text-gray-500 text-xs">空欄位</span>`; }
        display.appendChild(div);
    }
}

function openEquipSelector(slotIndex) {
    const selector = document.getElementById('equipSelector'); const list = document.getElementById('equipList'); list.innerHTML = '';
    const gearKeys = Object.keys(appState.user.inventory).filter(id => { const i = window.ITEM_DB[id]; return i && (i.type === 'weapon' || i.type === 'armor') && appState.user.inventory[id] > 0; });
    gearKeys.forEach(id => {
        const isEquipped = appState.battleSession.equipped.includes(id) && appState.battleSession.equipped[slotIndex] !== id; if (isEquipped) return; 
        const item = window.ITEM_DB[id]; const btn = document.createElement('div'); btn.className = "bg-gray-900 border border-gray-600 p-1 text-[10px] text-center cursor-pointer hover:bg-gray-700 truncate"; btn.innerText = item.name;
        btn.onclick = () => { appState.battleSession.equipped[slotIndex] = id; renderBattleEquipment(); renderBattleBaseStats(); closeEquipSelector(); };
        list.appendChild(btn);
    });
    const clearBtn = document.createElement('div'); clearBtn.className = "bg-red-900 border border-red-600 p-1 text-[10px] text-center cursor-pointer hover:bg-red-700"; clearBtn.innerText = "卸下";
    clearBtn.onclick = () => { appState.battleSession.equipped[slotIndex] = null; renderBattleEquipment(); renderBattleBaseStats(); closeEquipSelector(); }; list.appendChild(clearBtn);
    selector.classList.remove('hidden');
}

function closeEquipSelector() { document.getElementById('equipSelector').classList.add('hidden'); }

function renderBattleConsumables() {
    const container = document.getElementById('battleConsumablesDisplay'); container.innerHTML = '';
    const items = Object.keys(appState.user.inventory).filter(id => { return window.ITEM_DB[id].type === 'consumable' && appState.user.inventory[id] > 0; });
    items.forEach(id => {
        const item = window.ITEM_DB[id]; const count = appState.user.inventory[id]; const btn = document.createElement('button');
        const onCD = Date.now() < appState.battleSession.cooldownEnd; btn.disabled = onCD;
        btn.className = `w-full py-2 text-xs border rounded transition-all flex justify-between px-2 items-center relative ${onCD ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-800 border-gray-600 hover:bg-gray-700 text-white'}`;
        const badgeColor = item.category === 'heal' ? 'text-green-400' : 'text-red-400';
        btn.innerHTML = `<span>${item.name}</span><div class="flex items-center gap-2"><span class="text-[9px] border px-1 rounded border-gray-500">x${count}</span><i class="fas fa-flask ${badgeColor}"></i></div>`;
        btn.onclick = () => performUseItem(id); container.appendChild(btn);
    });
}

function renderBattleSkills() {
    const container = document.getElementById('battleSkillButtons'); if(!container) return; container.innerHTML = '';
    const u = appState.user; let key = `${u.race}_${u.faction}`;
    const skill = window.SKILL_DB[key];
    if(skill) {
        const btn = document.createElement('button'); const onCD = Date.now() < appState.battleSession.cooldownEnd; btn.disabled = onCD;
        btn.className = `col-span-2 w-full py-2 text-xs border border-yellow-600 rounded text-yellow-500 font-bold hover:bg-yellow-900/30 ${onCD ? 'opacity-50 cursor-not-allowed' : ''}`;
        btn.innerText = `[技能] ${skill.name}`; btn.onclick = () => performSkill(skill); container.appendChild(btn);
        const desc = document.createElement('div'); desc.className = "col-span-2 text-[9px] text-gray-500 text-center -mt-1"; desc.innerText = skill.desc; container.appendChild(desc);
    }
}

function performUseItem(itemId) {
    if(appState.battleSession.targetIndex === -1) { alert("請先選擇目標！"); return; }
    if(Date.now() < appState.battleSession.cooldownEnd) return;
    const item = window.ITEM_DB[itemId]; appState.user.inventory[itemId]--; addLog(`使用道具: ${item.name} (剩餘: ${appState.user.inventory[itemId]})`, 'text-blue-400');
    if(item.category === 'heal') { 
        const heal = item.val; 
        appState.user.currentHp += heal;
        if(appState.user.currentHp > appState.user.stats.hp) appState.user.currentHp = appState.user.stats.hp;
        addLog(`回復了 ${heal} 點 HP`, 'text-green-500'); 
        updateBattlePlayerStatus();
    } else { 
        addLog(`道具效果發動！造成 ${item.val} 傷害`, 'text-yellow-500'); 
    }
    triggerGlobalCooldown();
}

function performSkill(skill) {
    if(Date.now() < appState.battleSession.cooldownEnd) return;
    addLog(`發動技能: ${skill.name}`, 'text-yellow-400 font-bold');
    if(skill.type === 'heal' || skill.type === 'heal_atk') { 
        appState.user.currentHp += skill.val;
        if(appState.user.currentHp > appState.user.stats.hp) appState.user.currentHp = appState.user.stats.hp;
        addLog(`技能回復了 ${skill.val} 點 HP`, 'text-green-500'); 
        updateBattlePlayerStatus();
    }
    appState.battleSession.activeBuff = { type: skill.type, val: skill.val, expires: Date.now() + 20000 };
    triggerGlobalCooldown();
    if(skill.type !== 'invincible') { triggerBeastRetaliation(); } else { addLog("無敵狀態生效！本回合免疫傷害。", 'text-blue-300'); }
}

function performAttack() { 
    if(appState.battleSession.targetIndex === -1) { alert("請先選擇攻擊目標！"); return; }
    if(Date.now() < appState.battleSession.cooldownEnd) return;
    let totalAtk = appState.user.stats.atk;
    appState.battleSession.equipped.forEach(eid => { if(eid && window.ITEM_DB[eid].atk) totalAtk += window.ITEM_DB[eid].atk; });
    let mult = 1; const buff = appState.battleSession.activeBuff;
    if(buff && (buff.type === 'atk_buff' || buff.type === 'heal_atk') && Date.now() < buff.expires) { mult = buff.val; addLog(`技能加成生效！攻擊力 x${mult}`, 'text-yellow-500'); }
    const playerRoll = Math.floor(Math.random() * 10) + 1 + 5; const finalPlayerDmg = Math.floor((totalAtk + playerRoll) * mult);
    addLog(`發動攻擊！ ${finalPlayerDmg} 傷害`, 'text-orange-400');
    triggerGlobalCooldown(); triggerBeastRetaliation();
}

function triggerBeastRetaliation() {
    setTimeout(() => {
        const buff = appState.battleSession.activeBuff;
        if(buff && buff.type === 'invincible' && Date.now() < buff.expires) { addLog(`[回合結算] 災獸攻擊被無敵技能無效化！`, 'text-gray-500'); return; }
        const tab = appState.battleSession.viewingTab; const beasts = appState.activeBattle.beasts[tab];
        if(beasts && beasts.length > 0) {
            const beast = beasts[0]; const beastRoll = Math.floor(Math.random() * 20) + 1 + 10;
            let totalDef = appState.user.stats.def; appState.battleSession.equipped.forEach(eid => { if(eid && window.ITEM_DB[eid].def) totalDef += window.ITEM_DB[eid].def; });
            if(buff && buff.type === 'def_buff' && Date.now() < buff.expires) { totalDef *= buff.val; addLog(`技能加成生效！防禦力 x${buff.val}`, 'text-blue-300'); }
            const playerDefRoll = Math.floor(Math.random() * 10) + 1 + 5; const finalDef = totalDef + playerDefRoll;
            let dmgTaken = Math.max(1, beastRoll - (finalDef * 0.5)); dmgTaken = Math.floor(dmgTaken);
            
            // Deduct HP
            appState.user.currentHp -= dmgTaken;
            if(appState.user.currentHp < 0) appState.user.currentHp = 0;
            updateBattlePlayerStatus();

            addLog(`[回合結算] ${beast.name} 反擊！ (獸攻:${beastRoll} vs 防禦:${finalDef})`, 'text-red-400'); addLog(`受到 ${dmgTaken} 點傷害`, 'text-red-500 font-bold');
        }
    }, 1000); 
}

function triggerGlobalCooldown() { appState.battleSession.cooldownEnd = Date.now() + 20000; updateCooldownVisuals(); }

function updateCooldownVisuals() {
    const now = Date.now(); const end = appState.battleSession.cooldownEnd;
    const btn = document.getElementById('btnAttack'); const bar = document.getElementById('cooldownBar');
    if(!btn || !bar) return;
    if(now < end) {
        const remaining = end - now; const percent = (remaining / 20000) * 100; bar.style.width = `${percent}%`;
        btn.classList.add('opacity-50', 'cursor-not-allowed'); btn.disabled = true;
        renderBattleConsumables(); renderBattleSkills();
    } else {
        bar.style.width = '0%';
        if(btn.disabled) {
            btn.classList.remove('opacity-50', 'cursor-not-allowed'); btn.disabled = false;
            renderBattleConsumables(); renderBattleSkills();
            addLog("回合冷卻結束，請下達指令。", 'text-gray-500'); appState.battleSession.activeBuff = null;
        }
    }
}

function addLog(msg, colorClass='text-gray-400') {
    const log = document.getElementById('battleLog'); const entry = document.createElement('div');
    entry.className = `mb-1 ${colorClass}`; entry.innerText = `[${new Date().toLocaleTimeString()}] ${msg}`; log.prepend(entry);
}

function toggleAuthMode(m) {
    document.getElementById('loginForm').classList.toggle('hidden', m !== 'login');
    document.getElementById('registerForm').classList.toggle('hidden', m !== 'register');
}

function logout() { location.reload(); }

function changeTitle() {
    appState.user.title = document.getElementById('titleSelector').value;
    updateUI();
}