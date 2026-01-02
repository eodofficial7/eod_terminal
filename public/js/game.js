// ==========================================
// 1. Firebase 設定區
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
// 2. 後端服務邏輯 (Backend Service)
// ==========================================
class BackendService {
    constructor() {
        this.useMock = false; 
        if (!this.useMock) {
            this.db = firebase.firestore();
            this.auth = firebase.auth();
        }
    }

    _encodeEmail(name) {
        try {
            const encoded = btoa(unescape(encodeURIComponent(name)));
            return `u_${encoded}@eod.game`;
        } catch (e) {
            console.error("編碼失敗", e);
            return `${name}@eod.game`;
        }
    }

    async login(name, pass) {
        if (this.useMock) {
            return new Promise(resolve => setTimeout(() => resolve(this.mockUser(name)), 500));
        } else {
            const fakeEmail = this._encodeEmail(name);
            try {
                const userCredential = await this.auth.signInWithEmailAndPassword(fakeEmail, pass);
                const uid = userCredential.user.uid;
                const doc = await this.db.collection('players').doc(uid).get();
                
                if (!doc.exists) throw new Error("找不到角色資料");
                
                const userData = doc.data();
                if (userData.activated !== true) {
                    await this.auth.signOut();
                    throw new Error("ACCOUNT_PENDING"); 
                }

                userData.id = uid;
                userData.reportedUrls = new Set(userData.reportedUrls || []);
                userData.completedMissions = new Set(userData.completedMissions || []);
                return userData;
            } catch (error) {
                throw error;
            }
        }
    }

    async register(data) {
        if (this.useMock) {
            return new Promise(resolve => setTimeout(() => resolve({ ...this.mockUser(data.name), ...data }), 500));
        } else {
            const fakeEmail = this._encodeEmail(data.name);
            try {
                const userCredential = await this.auth.createUserWithEmailAndPassword(fakeEmail, data.pass);
                const uid = userCredential.user.uid;

                const newPlayerData = {
                    name: data.name,
                    race: data.race,
                    faction: data.faction,
                    plurkUrl: data.plurkUrl,
                    avatar: data.avatar,
                    
                    // ★★★ 關鍵：寫入角色卡連結 ★★★
                    characterUrl: data.characterUrl, 
                    
                    activated: false, 
                    money: 1000, 
                    honor: 0,
                    stats: data.stats,
                    inventory: data.inventory, 
                    title: '新人特工',
                    unlockedTitles: ['新人特工'],
                    history: [],
                    reportedUrls: [],
                    completedMissions: [],
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                };

                await this.db.collection('players').doc(uid).set(newPlayerData);
                throw new Error("REGISTRATION_SUCCESS_WAIT_APPROVAL");

            } catch (error) {
                throw error; 
            }
        }
    }

    mockUser(name) { return { name: name, money: 5000, inventory: {} }; }
    getBattleState() { return { name: '讀取中...', status: 'active', beasts: { night_heron: [], association: [] }, mvp: { night_heron: [], association: [] } }; }
    getFactionWarState() { return { activeCount: { night_heron: 0, association: 0 }, baseScore: { night_heron: 0, association: 0 }, history: [] }; }
    getMissionFeed() { return []; }
    async getRoster() {
        if(this.useMock) return [];
        try {
            const snap = await this.db.collection('players').orderBy('honor', 'desc').limit(50).get();
            const list = [];
            snap.forEach(d => { const p = d.data(); if(!p.isAdmin) { p.id=d.id; list.push(p); } });
            return list;
        } catch(e) { console.error(e); return []; }
    }
}

// ==========================================
// 3. 前端控制器 (UI Controller)
// ==========================================
const backend = new BackendService();
let appState = { user: null, users: [], activeBattle: null, factionWar: null, battleSession: { currentSide: null, viewingTab: null, targetIndex: -1, cooldownEnd: 0, equipped: [null, null], activeBuff: null } };
let selectedCraftSlots = [null, null];

function showSystemMessage(title, msg, type = 'info', callback = null) {
    const modal = document.getElementById('systemModal');
    const titleEl = document.getElementById('sysModalTitle');
    const msgEl = document.getElementById('sysModalMsg');
    const iconEl = document.getElementById('sysModalIcon');
    const btn = document.getElementById('sysModalBtn');

    titleEl.innerText = title;
    msgEl.innerText = msg;
    
    if (type === 'error') {
        iconEl.innerHTML = '<i class="fas fa-times-circle"></i>';
        iconEl.className = 'text-4xl mb-4 text-red-500 animate-pulse';
        titleEl.className = 'text-xl font-bold mb-4 text-red-500 tracking-widest';
    } else if (type === 'success') {
        iconEl.innerHTML = '<i class="fas fa-check-circle"></i>';
        iconEl.className = 'text-4xl mb-4 text-green-500';
        titleEl.className = 'text-xl font-bold mb-4 text-green-500 tracking-widest';
    } else {
        iconEl.innerHTML = '<i class="fas fa-exclamation-circle"></i>';
        iconEl.className = 'text-4xl mb-4 text-orange-500';
        titleEl.className = 'text-xl font-bold mb-4 text-orange-500 tracking-widest';
    }

    btn.onclick = function() {
        closeSystemModal();
        if (callback) callback();
    };
    modal.classList.remove('hidden');
}

function closeSystemModal() {
    document.getElementById('systemModal').classList.add('hidden');
}

// [監聽器] 登入
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const origText = btn.innerText;
    btn.innerText = "連線中..."; btn.disabled = true;

    try {
        appState.user = await backend.login(document.getElementById('loginName').value, document.getElementById('loginPass').value);
        loginSuccess();
    } catch(err) {
        let title = "登入失敗";
        let msg = err.message;
        if (err.message === "ACCOUNT_PENDING") {
            title = "存取被拒";
            msg = "您的帳號目前處於「待審核」狀態。\n請等待管理員開通權限。";
        } else if (err.code === 'auth/invalid-login-credentials' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
            msg = "帳號不存在或密碼錯誤。";
        } else if (err.code === 'auth/invalid-email') {
            msg = "ID 格式無效。";
        } else if (err.code === 'auth/too-many-requests') {
            msg = "嘗試次數過多，請稍後再試。";
        }
        showSystemMessage(title, msg, 'error');
    } finally {
        btn.innerText = origText; btn.disabled = false;
    }
});

// [監聽器] 註冊 (★★ 包含驗證邏輯與角色卡 ★★)
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // 1. 取得欄位值
    const name = document.getElementById('regName').value.trim();
    const pass = document.getElementById('regPass').value;
    const race = document.getElementById('regRace').value;
    const faction = document.getElementById('regFaction').value;
    const pUrl = document.getElementById('regPlurk').value.trim();
    const aUrl = document.getElementById('regAvatarUrl').value.trim();
    
    // 取得角色卡 (如果沒填就給空字串，防止報錯，但因為 HTML 有 required 應該會有值)
    const cUrlInput = document.getElementById('regCharUrl');
    const cUrl = cUrlInput ? cUrlInput.value.trim() : "";

    // 2. 嚴格驗證區
    if (!pUrl.startsWith('https://www.plurk.com/')) {
        showSystemMessage("格式錯誤", "Plurk 個人頁面網址必須以\n'https://www.plurk.com/' 開頭", "error");
        return;
    }
    if (!aUrl.startsWith('https://images.plurk.com/')) {
        showSystemMessage("格式錯誤", "大頭貼必須使用 Plurk 圖床\n(開頭需為 https://images.plurk.com/)", "error");
        return;
    }
    if (!cUrl.startsWith('https://images.plurk.com/')) {
        showSystemMessage("格式錯誤", "角色卡必須使用 Plurk 圖床\n(開頭需為 https://images.plurk.com/)", "error");
        return;
    }

    const btn = e.target.querySelector('button');
    const origText = btn.innerText;
    btn.innerText = "建立中..."; btn.disabled = true;

    // 3. 準備資料物件
    const data = {
        name: name,
        pass: pass,
        race: race,
        faction: faction,
        plurkUrl: pUrl,
        avatar: aUrl,
        characterUrl: cUrl, // ★ 放入 data
        history: [], 
        reportedUrls: new Set(), 
        completedMissions: new Set()
    };
    
    const baseStats = window.RACE_STATS ? window.RACE_STATS[data.race] : { hp: 100, atk: 10, def: 10 };
    data.stats = { ...baseStats };
    data.inventory = { 'c1': 3 };
    
    try {
        await backend.register(data);
    } catch (err) {
        if (err.message === "REGISTRATION_SUCCESS_WAIT_APPROVAL") {
            showSystemMessage(
                "註冊申請成功", 
                "您的檔案已建立，目前處於「待審核」狀態。\n\n請等待管理員開通後，即可使用此 ID 登入。", 
                "success", 
                () => { location.reload(); }
            );
        } else {
            let msg = err.message;
            if (err.code === 'auth/email-already-in-use') msg = "此 ID 已被其他人註冊。";
            if (err.code === 'auth/weak-password') msg = "密碼強度不足 (需至少 6 位數)。";
            showSystemMessage("註冊失敗", msg, 'error');
        }
    } finally {
        btn.innerText = origText; btn.disabled = false;
    }
});

// [UI 與其他邏輯保持不變]
document.getElementById('missionReportForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = document.getElementById('reportUrl').value;
    const mid = parseInt(document.getElementById('reportTarget').value);
    const mission = window.MISSIONS.find(m => m.id === mid);
    if (appState.user.reportedUrls.has(url)) { showSystemMessage("回報錯誤", "此連結已提交過，請勿重複回報。", 'error'); return; }
    if (mission.oneTime && appState.user.completedMissions.has(mid)) { showSystemMessage("回報錯誤", "此任務為單次限定，您已完成過。", 'error'); return; }
    appState.user.reportedUrls.add(url);
    if (mission.oneTime) appState.user.completedMissions.add(mid);
    showSystemMessage("回報成功", "任務回報已提交！\n系統審核中...", "success");
    e.target.reset();
    updateMissionPreview();
});

async function loginSuccess() {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('gameInterface').classList.remove('hidden');
    document.getElementById('userInfoDisplay').classList.remove('hidden');
    appState.activeBattle = backend.getBattleState();
    appState.factionWar = backend.getFactionWarState();
    if(appState.user.inventory) {
        const gearKeys = Object.keys(appState.user.inventory).filter(id => { const i = window.ITEM_DB[id]; return i && (i.type === 'weapon' || i.type === 'armor'); });
        appState.battleSession.equipped = [gearKeys[0] || null, gearKeys[1] || null];
    }
    if(appState.user.stats) appState.user.currentHp = appState.user.stats.hp;
    appState.users = await backend.getRoster();
    updateUI();
    setText('rosterUpdateTime', new Date().toLocaleString());
    setInterval(updateCooldownVisuals, 100);
}

function setText(id, text) { const el = document.getElementById(id); if (el) el.innerText = text; }
function setSrc(id, src) { const el = document.getElementById(id); if (el) el.src = src; }

function updateUI() {
    if (!appState.user) return;
    const u = appState.user;
    setText('headerName', u.name); setSrc('headerAvatar', u.avatar);
    setText('headerFaction', u.faction === 'anonymous' ? '流浪者' : (u.faction === 'night_heron' ? '夜鷺' : '協會'));
    setText('headerRace', (window.RACES && window.RACES[u.race]) || u.race);
    setText('headerMoney', u.money); setText('headerHonor', u.honor);
    const hFaction = document.getElementById('headerFaction');
    if (hFaction) hFaction.className = `px-1 rounded border text-[10px] faction-${u.faction.replace('_', '-')}`;
    setText('dashName', u.name); setSrc('dashAvatar', u.avatar);
    setText('dashFactionLabel', u.faction === 'anonymous' ? '流浪者' : u.faction);
    setText('dashRace', (window.RACES && window.RACES[u.race]) || u.race);
    setText('dashHP', u.stats.hp); setText('dashATK', u.stats.atk); setText('dashDEF', u.stats.def); setText('dashHonor', u.honor);
    setText('dashTitleText', u.title || '無稱號'); setText('shopMoneyDisplay', u.money);
    const titleSel = document.getElementById('titleSelector');
    if (titleSel && u.unlockedTitles) {
        titleSel.innerHTML = '';
        u.unlockedTitles.forEach(t => {
            const opt = document.createElement('option'); opt.value = t; opt.innerText = t;
            if (t === u.title) opt.selected = true; titleSel.appendChild(opt);
        });
    }
    renderInventory(); renderPersonalLog(); checkWandererMissionOptions(); renderMissionFeed(); renderRecipeList();
}

function checkWandererMissionOptions() { if (appState.user.faction === 'anonymous') { document.getElementById('wandererOptions').classList.remove('hidden'); } else { document.getElementById('wandererOptions').classList.add('hidden'); } }
function renderPersonalLog() {
    const container = document.getElementById('personalLogContainer'); if (!container || !appState.user.history) return;
    container.innerHTML = '';
    const logs = [...appState.user.history].reverse();
    logs.forEach(log => {
        const row = document.createElement('div'); row.className = 'log-entry';
        let icon = '', typeClass = '';
        switch (log.type) { case 'money': icon = '<i class="fas fa-coins"></i>'; typeClass = 'log-type-money'; break; case 'honor': icon = '<i class="fas fa-medal"></i>'; typeClass = 'log-type-honor'; break; case 'item': icon = '<i class="fas fa-box-open"></i>'; typeClass = 'log-type-item'; break; case 'title': icon = '<i class="fas fa-id-badge"></i>'; typeClass = 'log-type-title'; break; }
        row.innerHTML = `<span class="${typeClass} font-bold flex items-center gap-2">${icon} ${log.val}</span><span class="log-time">${log.time.split(' ')[1]}</span>`;
        container.appendChild(row);
    });
}
function renderFactionWarStatus() {
    const war = appState.factionWar; if (!war) return;
    const hActive = war.activeCount.night_heron; const aActive = war.activeCount.association;
    const totalActive = hActive + aActive;
    const hMult = hActive > 0 ? (totalActive / hActive) : 1; const aMult = aActive > 0 ? (totalActive / aActive) : 1;
    const hFinalScore = Math.floor(war.baseScore.night_heron * hMult); const aFinalScore = Math.floor(war.baseScore.association * aMult);
    setText('warHeronActive', hActive); setText('warAssocActive', aActive); setText('warHeronMulti', `x${hMult.toFixed(2)}`); setText('warAssocMulti', `x${aMult.toFixed(2)}`);
    const hPercent = (hFinalScore + aFinalScore) > 0 ? (hFinalScore / (hFinalScore + aFinalScore)) * 100 : 50;
    const barH = document.getElementById('warBarHeron'); const barA = document.getElementById('warBarAssoc');
    if (barH && barA) { barH.style.width = `${hPercent}%`; barH.innerText = hFinalScore.toLocaleString(); barA.style.width = `${100-hPercent}%`; barA.innerText = aFinalScore.toLocaleString(); }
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
    const container = document.getElementById('missionFeed'); container.innerHTML = '';
    const feed = backend.getMissionFeed();
    feed.forEach(item => {
        const div = document.createElement('div'); div.className = 'mission-feed-item flex flex-col gap-1';
        let factionClass = 'text-gray-400', factionName = '未知';
        if (item.faction === 'night_heron') { factionClass = 'text-red-500'; factionName = '夜鷺'; }
        if (item.faction === 'association') { factionClass = 'text-blue-500'; factionName = '協會'; }
        if (item.faction === 'anonymous') { factionClass = 'text-yellow-500'; factionName = '流浪者'; }
        div.innerHTML = `<div class="flex justify-between items-center"><span class="font-bold text-white">${item.name} <span class="text-[10px] border border-gray-700 rounded px-1 ${factionClass}">${factionName}</span></span><a href="${item.url}" target="_blank" class="text-xs text-orange-400 hover:text-orange-300"><i class="fas fa-external-link-alt"></i></a></div><div class="text-[10px] text-gray-500 flex gap-2"><span>${item.category}</span><span>|</span><span>${item.missionName}</span></div><div class="text-xs text-gray-300 italic">"${item.customTitle}"</div>`;
        container.appendChild(div);
    });
}
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden')); document.getElementById('tab-' + tabId).classList.remove('hidden');
    document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('tab-active')); document.querySelector(`[data-target="${tabId}"]`).classList.add('tab-active');
    if (tabId === 'roster') renderRoster('all'); if (tabId === 'shop') renderShop(); if (tabId === 'battle') initBattleView(); if (tabId === 'war-room') renderFactionWarStatus(); if (tabId === 'missions') { updateMissionList(); renderMissionFeed(); }
}
function renderInventory() {
    const equipList = document.getElementById('inventoryEquipList'); const itemList = document.getElementById('inventoryItemList');
    if (!equipList || !itemList) return; equipList.innerHTML = ''; itemList.innerHTML = '';
    if (!appState.user.inventory) return;
    Object.keys(appState.user.inventory).forEach(id => {
        const count = appState.user.inventory[id]; if (count <= 0) return; const item = window.ITEM_DB[id]; if (!item) return;
        const div = document.createElement('div'); div.className = "bg-gray-800 p-2 border border-gray-700 flex flex-col items-center gap-1 cursor-pointer hover:border-orange-500 relative";
        div.innerHTML = `<img src="${item.img}" class="w-8 h-8 rounded object-cover"><span class="truncate w-full text-center">${item.name}</span><span class="absolute top-0 right-0 bg-white text-black text-[9px] px-1 rounded font-bold">${count}</span>`;
        if (item.type === 'weapon' || item.type === 'armor') equipList.appendChild(div); else itemList.appendChild(div);
    });
}
function generateDummyUsers() {}
function filterRoster(type) { renderRoster(type); }
function renderRoster(filter) {
    const grid = document.getElementById('rosterGrid'); grid.innerHTML = '';
    let list = appState.users.sort((a, b) => b.honor - a.honor);
    if (filter !== 'all') list = list.filter(u => u.faction === filter);
    list.forEach((u, i) => {
        const card = document.createElement('div'); card.className = 'panel-box p-3 rounded flex gap-3 cursor-pointer hover:border-orange-500 transition-all relative group';
        card.onclick = (e) => { if (e.target.closest('.plurk-link')) return; showCharModal(u.id); };
        const plurkBtn = `<a href="${u.plurkUrl}" target="_blank" class="plurk-link absolute top-2 right-2 text-gray-600 hover:text-orange-500 z-10 p-1"><i class="fas fa-external-link-alt"></i></a>`;
        card.innerHTML = `${plurkBtn}<div class="relative"><img src="${u.avatar}" class="w-16 h-16 rounded border border-gray-700 bg-black"></div><div class="flex flex-col justify-center flex-1"><div class="text-white font-bold">${u.name}</div><div class="text-[10px] text-gray-400 border border-gray-800 w-fit px-1 rounded mb-1">${u.title}</div><div class="text-xs text-yellow-400 font-mono"><i class="fas fa-medal"></i> ${u.honor}</div></div>`;
        grid.appendChild(card);
    });
}
function showCharModal(id) { document.getElementById('charModal').classList.remove('hidden'); }
function closeCharModal() { document.getElementById('charModal').classList.add('hidden'); }
function renderRecipeList() {
    const list = document.getElementById('recipeList'); if (!list) return; list.innerHTML = '';
    window.RECIPES.forEach(recipe => {
        const div = document.createElement('div'); div.className = "flex items-center gap-2 border-b border-gray-800 pb-1";
        const ing1 = window.ITEM_DB[recipe.ingredients[0]]; const ing2 = window.ITEM_DB[recipe.ingredients[1]]; const res = window.ITEM_DB[recipe.result];
        if (ing1 && ing2 && res) {
            div.innerHTML = `<div class="flex gap-1"><span class="text-gray-400">${ing1.name}</span><span class="text-gray-500">+</span><span class="text-gray-400">${ing2.name}</span></div><i class="fas fa-arrow-right text-gray-600 text-[10px]"></i><span class="text-orange-400 font-bold">${res.name}</span>`;
            list.appendChild(div);
        }
    });
}
function renderShop() {
    const grid = document.getElementById('shopGrid'); grid.innerHTML = ''; const userFaction = appState.user.faction;
    Object.values(window.ITEM_DB).forEach(item => {
        if (item.faction !== 'all' && item.faction !== userFaction) return; if (item.hidden) return;
        const div = document.createElement('div'); div.className = "bg-gray-900 border border-gray-700 p-3 rounded flex flex-col gap-2 relative";
        let effectText = ""; if (item.atk) effectText = `ATK +${item.atk}`; else if (item.def) effectText = `DEF +${item.def}`; else if (item.effect === 'heal') effectText = `恢復 ${item.val} HP`; else if (item.effect === 'dmg') effectText = `造成 ${item.val} 傷害`;
        let badges = '';
        if (item.faction !== 'all') { let fName = item.faction === 'night_heron' ? '夜鷺專用' : (item.faction === 'association' ? '協會專用' : '流浪者專用'); let fColor = item.faction === 'night_heron' ? 'bg-red-900 text-red-200' : (item.faction === 'association' ? 'bg-blue-900 text-blue-200' : 'bg-yellow-900 text-yellow-200'); badges += `<span class="absolute top-1 right-1 text-[9px] px-1 rounded ${fColor}">${fName}</span>`; }
        if (item.race !== 'all') { let rName = window.RACES[item.race]; badges += `<span class="absolute top-5 right-1 text-[9px] px-1 rounded bg-purple-900 text-purple-200">限${rName}</span>`; }
        const owned = (item.type === 'weapon' || item.type === 'armor') && appState.user.inventory[item.id] > 0;
        div.innerHTML = `${badges}<img src="${item.img}" class="w-full h-24 object-cover rounded bg-black"><div class="flex justify-between items-start mt-1"><div class="text-orange-400 font-bold text-sm leading-tight">${item.name}</div><div class="text-yellow-400 text-xs">$${item.price}</div></div><div class="text-[10px] text-gray-400">${effectText}</div><button onclick="buyItem('${item.id}')" ${owned ? 'disabled' : ''} class="mt-auto w-full py-1 text-xs border border-gray-600 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed">${owned ? '已持有' : '購買'}</button>`;
        grid.appendChild(div);
    });
}
function buyItem(id) { const item = window.ITEM_DB[id]; if (appState.user.money < item.price) { showSystemMessage("交易失敗", "資金不足！", 'error'); return; } appState.user.money -= item.price; if (!appState.user.inventory[id]) appState.user.inventory[id] = 0; appState.user.inventory[id]++; showSystemMessage("交易成功", `購買了 ${item.name}`, 'success'); updateUI(); renderShop(); }
function selectCraftItem(slot) { const list = document.getElementById('craftInventoryList'); list.innerHTML = ''; document.getElementById('craftSelector').classList.remove('hidden'); Object.keys(appState.user.inventory).forEach(id => { if (appState.user.inventory[id] <= 0) return; const item = window.ITEM_DB[id]; const btn = document.createElement('div'); btn.className = "bg-gray-800 p-2 border border-gray-600 flex gap-2 items-center cursor-pointer hover:bg-gray-700"; btn.innerHTML = `<img src="${item.img}" class="w-6 h-6 rounded">${item.name}`; btn.onclick = () => { selectedCraftSlots[slot - 1] = id; document.getElementById(`craftSlot${slot}`).innerHTML = `<img src="${item.img}" class="w-full h-full object-cover">`; document.getElementById('craftSelector').classList.add('hidden'); }; list.appendChild(btn); }); }
function performCraft() { const [i1, i2] = selectedCraftSlots; if (!i1 || !i2) { showSystemMessage("合成失敗", "請選擇兩個素材", 'error'); return; } showSystemMessage("系統提示", "合成功能尚未實裝後端，此為演示。", 'info'); }
function updateMissionList() { const catSel = document.getElementById('reportCategory'); const targetSel = document.getElementById('reportTarget'); const category = catSel.value; targetSel.innerHTML = '<option value="" disabled selected>-- 請選擇任務目標 --</option>'; targetSel.disabled = false; if (!category) return; const filtered = window.MISSIONS.filter(m => m.category === category); filtered.forEach(m => { const isDone = appState.user.completedMissions.has(m.id); const opt = document.createElement('option'); opt.value = m.id; opt.innerText = m.title + (isDone ? ' (已完成)' : ''); if (isDone) opt.disabled = true; targetSel.appendChild(opt); }); updateMissionPreview(); }
function updateMissionPreview() { const sel = document.getElementById('reportTarget'); const mid = parseInt(sel.value); const mission = window.MISSIONS.find(m => m.id === mid); const box = document.getElementById('missionPreviewBox'); if (mission) { box.classList.remove('hidden'); setText('missionDesc', mission.desc); setText('missionRewardMoney', mission.money); setText('missionRewardHonor', mission.honor); const item = mission.item ? window.ITEM_DB[mission.item].name : '無'; setText('missionRewardItem', item); setText('missionRewardTitle', mission.titleReward || '無'); } else { box.classList.add('hidden'); } }
function updateBattlePlayerStatus() { if(!appState.user) return; const current = appState.user.currentHp; const max = appState.user.stats.hp; const percent = Math.max(0, Math.min(100, (current / max) * 100)); const bar = document.getElementById('battlePlayerHPBar'); const text = document.getElementById('battlePlayerHPText'); if(bar) bar.style.width = `${percent}%`; if(text) text.innerText = `HP: ${current} / ${max}`; if(bar) { bar.className = `h-full transition-all duration-500 ${percent < 30 ? 'bg-red-600' : (percent < 60 ? 'bg-yellow-500' : 'bg-green-600')}`; } }
function initBattleView() { const u = appState.user; if (u.faction === 'anonymous' && !appState.battleSession.currentSide) { document.getElementById('anonymousEngagePanel').classList.remove('hidden'); document.getElementById('battleControlsBlocker').classList.remove('hidden'); if (!appState.battleSession.viewingTab) appState.battleSession.viewingTab = 'night_heron'; } else { if (!appState.battleSession.currentSide) appState.battleSession.currentSide = u.faction; if (!appState.battleSession.viewingTab) appState.battleSession.viewingTab = appState.battleSession.currentSide; document.getElementById('anonymousEngagePanel').classList.add('hidden'); document.getElementById('battleControlsBlocker').classList.add('hidden'); } updateBattlePlayerStatus(); renderBattleBaseStats(); renderBattleEquipment(); renderBattleConsumables(); renderBattleSkills(); updateBattleTabsUI(); renderBattlefield(); }
function renderBattleBaseStats() { const stats = appState.user.stats; let bonusAtk = 0; let bonusDef = 0; appState.battleSession.equipped.forEach(eid => { if (eid && window.ITEM_DB[eid]) { if (window.ITEM_DB[eid].atk) bonusAtk += window.ITEM_DB[eid].atk; if (window.ITEM_DB[eid].def) bonusDef += window.ITEM_DB[eid].def; } }); const container = document.getElementById('battleBaseStats'); if (container) { container.innerHTML = `<div class="bg-gray-900 border border-gray-700 rounded p-1"><div class="text-[10px] text-green-500">HP</div><div class="text-white font-bold">${stats.hp}</div></div><div class="bg-gray-900 border border-gray-700 rounded p-1"><div class="text-[10px] text-red-500">ATK</div><div class="text-white font-bold">${stats.atk} <span class="text-[9px] text-orange-400">+${bonusAtk}</span></div></div><div class="bg-gray-900 border border-gray-700 rounded p-1"><div class="text-[10px] text-blue-500">DEF</div><div class="text-white font-bold">${stats.def} <span class="text-[9px] text-blue-300">+${bonusDef}</span></div></div>`; } }
function anonymousJoinSide(side) { if (confirm('確定要支援此陣營嗎？本場戰鬥期間無法更換。')) { appState.battleSession.currentSide = side; appState.battleSession.viewingTab = side; initBattleView(); } }
function switchBattleTab(tab) { appState.battleSession.viewingTab = tab; updateBattleTabsUI(); renderBattlefield(); }
function updateBattleTabsUI() { const tHeron = document.getElementById('tabBattleHeron'); const tAssoc = document.getElementById('tabBattleAssoc'); tHeron.className = `battle-tab w-1/2 text-center ${appState.battleSession.viewingTab === 'night_heron' ? 'active' : ''}`; tAssoc.className = `battle-tab w-1/2 text-center ${appState.battleSession.viewingTab === 'association' ? 'active' : ''}`; }
function renderBattlefield() { const viewing = appState.battleSession.viewingTab; const container = document.getElementById('beastContainer'); container.innerHTML = ''; const beasts = appState.activeBattle.beasts[viewing] || []; const canInteract = appState.battleSession.currentSide === viewing; let totalMaxHP = 0; let totalCurrentHP = 0; beasts.forEach(b => { totalMaxHP += b.maxHp; totalCurrentHP += b.hp; }); const totalPercent = totalMaxHP > 0 ? (totalCurrentHP / totalMaxHP) * 100 : 0; const hpBar = document.getElementById('battleTotalHPBar'); const hpText = document.getElementById('battleTotalHPText'); if (hpBar && hpText) { hpBar.style.width = `${totalPercent}%`; hpText.innerText = `${totalCurrentHP.toLocaleString()} / ${totalMaxHP.toLocaleString()} (${totalPercent.toFixed(1)}%)`; } beasts.forEach((b, idx) => { const card = document.createElement('div'); card.className = 'beast-card panel-box p-3 rounded relative cursor-pointer border-gray-700 flex flex-row gap-4 items-center'; if (canInteract) { card.onclick = () => { appState.battleSession.targetIndex = idx; renderBattlefield(); }; if (appState.battleSession.targetIndex === idx) card.classList.add('selected'); } else { card.classList.add('opacity-70'); } card.innerHTML = `<img src="${b.img}" class="w-24 h-24 object-cover rounded border border-gray-600 aspect-square"><div class="flex flex-col"><div class="text-white font-bold text-lg">${b.name}</div><div class="text-xs text-gray-400">ATK: ${b.atkFormula || b.atk}</div><div class="text-xs text-gray-400">HP: ${b.hp} / ${b.maxHp}</div><div class="w-32 h-1 bg-gray-700 mt-2 rounded overflow-hidden"><div class="h-full bg-red-600" style="width: ${(b.hp / b.maxHp) * 100}%"></div></div></div>`; container.appendChild(card); }); const isAnonPreview = appState.user.faction === 'anonymous' && !appState.battleSession.currentSide; const overlay = document.getElementById('battleOverlayMessage'); if (!canInteract && !isAnonPreview) { overlay.classList.remove('hidden'); container.classList.add('opacity-50', 'pointer-events-none'); } else { overlay.classList.add('hidden'); if (!isAnonPreview) container.classList.remove('opacity-50', 'pointer-events-none'); } }
function renderBattleEquipment() { const display = document.getElementById('battleEquipmentDisplay'); display.innerHTML = ''; for (let i = 0; i < 2; i++) { const itemId = appState.battleSession.equipped[i]; const item = itemId ? window.ITEM_DB[itemId] : null; const div = document.createElement('div'); div.className = "bg-gray-800 border border-gray-600 h-16 rounded flex items-center justify-center cursor-pointer hover:border-orange-500 relative"; div.onclick = () => openEquipSelector(i); if (item) { div.innerHTML = `<img src="${item.img}" class="w-full h-full object-cover rounded opacity-50"><span class="absolute text-[10px] font-bold text-white bg-black/50 px-1 rounded">${item.name}</span><span class="absolute bottom-0 right-0 text-[9px] bg-blue-900 px-1 rounded text-white">${item.type === 'weapon' ? 'ATK+' + item.atk : 'DEF+' + item.def}</span>`; } else { div.innerHTML = `<span class="text-gray-500 text-xs">空欄位</span>`; } display.appendChild(div); } }
function openEquipSelector(slotIndex) { const selector = document.getElementById('equipSelector'); const list = document.getElementById('equipList'); list.innerHTML = ''; const gearKeys = Object.keys(appState.user.inventory).filter(id => { const i = window.ITEM_DB[id]; return i && (i.type === 'weapon' || i.type === 'armor') && appState.user.inventory[id] > 0; }); gearKeys.forEach(id => { const isEquipped = appState.battleSession.equipped.includes(id) && appState.battleSession.equipped[slotIndex] !== id; if (isEquipped) return; const item = window.ITEM_DB[id]; const btn = document.createElement('div'); btn.className = "bg-gray-900 border border-gray-600 p-1 text-[10px] text-center cursor-pointer hover:bg-gray-700 truncate"; btn.innerText = item.name; btn.onclick = () => { appState.battleSession.equipped[slotIndex] = id; renderBattleEquipment(); renderBattleBaseStats(); closeEquipSelector(); }; list.appendChild(btn); }); const clearBtn = document.createElement('div'); clearBtn.className = "bg-red-900 border border-red-600 p-1 text-[10px] text-center cursor-pointer hover:bg-red-700"; clearBtn.innerText = "卸下"; clearBtn.onclick = () => { appState.battleSession.equipped[slotIndex] = null; renderBattleEquipment(); renderBattleBaseStats(); closeEquipSelector(); }; list.appendChild(clearBtn); selector.classList.remove('hidden'); }
function closeEquipSelector() { document.getElementById('equipSelector').classList.add('hidden'); }
function renderBattleConsumables() { const container = document.getElementById('battleConsumablesDisplay'); container.innerHTML = ''; const items = Object.keys(appState.user.inventory).filter(id => { return window.ITEM_DB[id].type === 'consumable' && appState.user.inventory[id] > 0; }); items.forEach(id => { const item = window.ITEM_DB[id]; const count = appState.user.inventory[id]; const btn = document.createElement('button'); const onCD = Date.now() < appState.battleSession.cooldownEnd; btn.disabled = onCD; btn.className = `w-full py-2 text-xs border rounded transition-all flex justify-between px-2 items-center relative ${onCD ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-800 border-gray-600 hover:bg-gray-700 text-white'}`; const badgeColor = item.category === 'heal' ? 'text-green-400' : 'text-red-400'; btn.innerHTML = `<span>${item.name}</span><div class="flex items-center gap-2"><span class="text-[9px] border px-1 rounded border-gray-500">x${count}</span><i class="fas fa-flask ${badgeColor}"></i></div>`; btn.onclick = () => performUseItem(id); container.appendChild(btn); }); }
function renderBattleSkills() { const container = document.getElementById('battleSkillButtons'); if (!container) return; container.innerHTML = ''; const u = appState.user; let key = `${u.race}_${u.faction}`; const skill = window.SKILL_DB[key]; if (skill) { const btn = document.createElement('button'); const onCD = Date.now() < appState.battleSession.cooldownEnd; btn.disabled = onCD; btn.className = `col-span-2 w-full py-2 text-xs border border-yellow-600 rounded text-yellow-500 font-bold hover:bg-yellow-900/30 ${onCD ? 'opacity-50 cursor-not-allowed' : ''}`; btn.innerText = `[技能] ${skill.name}`; btn.onclick = () => performSkill(skill); container.appendChild(btn); const desc = document.createElement('div'); desc.className = "col-span-2 text-[9px] text-gray-500 text-center -mt-1"; desc.innerText = skill.desc; container.appendChild(desc); } }
function performUseItem(itemId) { if (appState.battleSession.targetIndex === -1) { showSystemMessage("戰鬥提示", "請先選擇目標！", 'error'); return; } if (Date.now() < appState.battleSession.cooldownEnd) return; const item = window.ITEM_DB[itemId]; appState.user.inventory[itemId]--; addLog(`使用道具: ${item.name} (剩餘: ${appState.user.inventory[itemId]})`, 'text-blue-400'); if (item.category === 'heal') { const heal = item.val; appState.user.currentHp += heal; if (appState.user.currentHp > appState.user.stats.hp) appState.user.currentHp = appState.user.stats.hp; addLog(`回復了 ${heal} 點 HP`, 'text-green-500'); updateBattlePlayerStatus(); } else { addLog(`道具效果發動！造成 ${item.val} 傷害`, 'text-yellow-500'); } triggerGlobalCooldown(); }
function performSkill(skill) { if (Date.now() < appState.battleSession.cooldownEnd) return; addLog(`發動技能: ${skill.name}`, 'text-yellow-400 font-bold'); if (skill.type === 'heal' || skill.type === 'heal_atk') { appState.user.currentHp += skill.val; if (appState.user.currentHp > appState.user.stats.hp) appState.user.currentHp = appState.user.stats.hp; addLog(`技能回復了 ${skill.val} 點 HP`, 'text-green-500'); updateBattlePlayerStatus(); } appState.battleSession.activeBuff = { type: skill.type, val: skill.val, expires: Date.now() + 20000 }; triggerGlobalCooldown(); if (skill.type !== 'invincible') { triggerBeastRetaliation(); } else { addLog("無敵狀態生效！本回合免疫傷害。", 'text-blue-300'); } }
function performAttack() {
    if (appState.battleSession.targetIndex === -1) { 
        showSystemMessage("戰鬥提示", "請先選擇攻擊目標！", 'error'); 
        return; 
    } 
    if (Date.now() < appState.battleSession.cooldownEnd) return; 
    
    let totalAtk = appState.user.stats.atk;
    appState.battleSession.equipped.forEach(eid => { 
        if (eid && window.ITEM_DB[eid] && window.ITEM_DB[eid].atk) {
            totalAtk += window.ITEM_DB[eid].atk; 
        }
    }); 
    
    let mult = 1; 
    const buff = appState.battleSession.activeBuff; 
    if (buff && (buff.type === 'atk_buff' || buff.type === 'heal_atk') && Date.now() < buff.expires) { 
        mult = buff.val; 
        addLog(`技能加成生效！攻擊力 x${mult}`, 'text-yellow-500'); 
    } 
    
    const playerRoll = Math.floor(Math.random() * 10) + 1 + 5; 
    const finalPlayerDmg = Math.floor((totalAtk + playerRoll) * mult); 
    addLog(`發動攻擊！ ${finalPlayerDmg} 傷害`, 'text-orange-400'); 
    
    triggerGlobalCooldown(); 
    triggerBeastRetaliation(); 
}

function triggerBeastRetaliation() {
    setTimeout(() => { 
        const buff = appState.battleSession.activeBuff; 
        if (buff && buff.type === 'invincible' && Date.now() < buff.expires) { 
            addLog(`[回合結算] 災獸攻擊被無敵技能無效化！`, 'text-gray-500'); 
            return; 
        } 
        const tab = appState.battleSession.viewingTab; 
        const beasts = appState.activeBattle.beasts[tab]; 
        if (beasts && beasts.length > 0) { 
            const beast = beasts[0]; 
            const beastRoll = Math.floor(Math.random() * 20) + 1 + 10; 
            let totalDef = appState.user.stats.def; 
            
            appState.battleSession.equipped.forEach(eid => { 
                if (eid && window.ITEM_DB[eid] && window.ITEM_DB[eid].def) {
                    totalDef += window.ITEM_DB[eid].def; 
                }
            }); 
            
            if (buff && buff.type === 'def_buff' && Date.now() < buff.expires) { 
                totalDef *= buff.val; 
                addLog(`技能加成生效！防禦力 x${buff.val}`, 'text-blue-300'); 
            } 
            
            const playerDefRoll = Math.floor(Math.random() * 10) + 1 + 5; 
            const finalDef = totalDef + playerDefRoll; 
            let dmgTaken = Math.max(1, beastRoll - (finalDef * 0.5)); 
            dmgTaken = Math.floor(dmgTaken); 
            
            appState.user.currentHp -= dmgTaken; 
            if (appState.user.currentHp < 0) appState.user.currentHp = 0; 
            updateBattlePlayerStatus(); 
            addLog(`[回合結算] ${beast.name} 反擊！ (獸攻:${beastRoll} vs 防禦:${finalDef})`, 'text-red-400'); 
            addLog(`受到 ${dmgTaken} 點傷害`, 'text-red-500 font-bold'); 
        } 
    }, 1000); 
}

function triggerGlobalCooldown() { 
    appState.battleSession.cooldownEnd = Date.now() + 20000; 
    updateCooldownVisuals(); 
}

function updateCooldownVisuals() { 
    const now = Date.now(); 
    const end = appState.battleSession.cooldownEnd; 
    const btn = document.getElementById('btnAttack'); 
    const bar = document.getElementById('cooldownBar'); 
    
    if (!btn || !bar) return; 
    
    if (now < end) { 
        const remaining = end - now; 
        const percent = (remaining / 20000) * 100; 
        bar.style.width = `${percent}%`; 
        btn.classList.add('opacity-50', 'cursor-not-allowed'); 
        btn.disabled = true; 
        renderBattleConsumables(); 
        renderBattleSkills(); 
    } else { 
        bar.style.width = '0%'; 
        if (btn.disabled) { 
            btn.classList.remove('opacity-50', 'cursor-not-allowed'); 
            btn.disabled = false; 
            renderBattleConsumables(); 
            renderBattleSkills(); 
            addLog("回合冷卻結束，請下達指令。", 'text-gray-500'); 
            appState.battleSession.activeBuff = null; 
        } 
    } 
}

function addLog(msg, colorClass='text-gray-400') { 
    const log = document.getElementById('battleLog'); 
    const entry = document.createElement('div'); 
    entry.className = `mb-1 ${colorClass}`; 
    entry.innerText = `[${new Date().toLocaleTimeString()}] ${msg}`; 
    log.prepend(entry); 
}

function toggleAuthMode(m) { 
    document.getElementById('loginForm').classList.toggle('hidden', m !== 'login'); 
    document.getElementById('registerForm').classList.toggle('hidden', m !== 'register'); 
}

function logout() { 
    location.reload(); 
}

function changeTitle() { 
    appState.user.title = document.getElementById('titleSelector').value; 
    updateUI(); 
}
