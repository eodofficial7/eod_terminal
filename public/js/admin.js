// ==========================================
// Firebase 設定區 (Admin)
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

// 初始化
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore(); // 後台直接取得 db 實例
// ==========================================


const DB = {
    missionCategories: [
        { id: 'main_normal', name: '主線 - 一般' },
        { id: 'main_premium', name: '主線 - 精緻' },
        { id: 'side_normal', name: '支線 - 一般' },
        { id: 'side_premium', name: '支線 - 精緻' }
    ],
    users: [
        { id: 'u1', name: 'Kael', faction: 'night_heron', race: 'human', honor: 1200, money: 5000, banned: false, activated: true, role: 'user', characterUrl: 'https://img.example.com/c1.jpg', plurkUrl: 'https://plurk.com/u/kael', submissionCount: 5, battleCount: 3, registeredAt: '2055-09-01', participatedSeasons: ['S13'] },
        { id: 'u2', name: 'Nova', faction: 'association', race: 'esper', honor: 850, money: 2000, banned: false, activated: true, role: 'user', characterUrl: 'https://img.example.com/c2.jpg', plurkUrl: 'https://plurk.com/u/nova', submissionCount: 2, battleCount: 1, registeredAt: '2055-10-05', participatedSeasons: [] },
        { id: 'u3', name: 'Newbie01', faction: 'anonymous', race: 'human', honor: 0, money: 0, banned: false, activated: false, role: 'user', characterUrl: 'https://img.example.com/pending.jpg', plurkUrl: 'https://plurk.com/u/newbie', submissionCount: 0, battleCount: 0, registeredAt: '2055-10-12', participatedSeasons: [] },
        { id: 'u4', name: 'Rogue', faction: 'night_heron', race: 'corrupted', honor: 1500, money: 300, banned: false, activated: true, role: 'user', characterUrl: '#', plurkUrl: '#', submissionCount: 0, battleCount: 10, registeredAt: '2055-08-15', participatedSeasons: ['S13'] }
    ],
    missions: [
        { id: 1, title: '初入荒漠', category: 'main_normal', needsApproval: false, oneTime: true, money: 1000, honor: 50, item: 'c1', titleReward: 't1' },
        { id: 2, title: '深淵凝視', category: 'main_premium', needsApproval: true, oneTime: true, money: 3000, honor: 150, item: 'i1', titleReward: null }
    ],
    pendingSubmissions: [
        { id: 'sub_1', userId: 'u2', userName: 'Nova', missionId: 2, missionTitle: '深淵凝視', url: 'https://plurk.com/p/xxx', status: 'pending', submittedAt: '2055-10-12 14:00' }
    ],
    items: [
        { id: 'w1', name: '鏽蝕鐵劍', type: 'weapon', atk: 10, atkMult: 1, diceVal: '1D3', price: 100, faction: 'all', race: 'all', inShop: true },
        { id: 'a1', name: '防彈背心', type: 'armor', def: 15, defMult: 1, diceVal: '', price: 300, faction: 'all', race: 'human', inShop: true },
        { id: 'w3', name: '電漿切割刃', type: 'weapon', atk: 60, atkMult: 1.2, diceVal: '1D6', price: 2000, faction: 'association', race: 'all', inShop: true },
        { 
            id: 'c1', name: '急救噴霧', type: 'battle', price: 50, faction: 'all', race: 'all', inShop: true, duration: 0,
            effects: [{ type: 'heal', val: 50 }]
        },
        { 
            id: 'b1', name: '手榴彈', type: 'battle', price: 150, faction: 'all', race: 'all', inShop: true, duration: 0,
            effects: [{ type: 'dmg', val: 100 }]
        },
        { 
            id: 'b2', name: '戰鬥興奮劑', type: 'battle', price: 500, faction: 'all', race: 'all', inShop: true, duration: 3,
            effects: [{ type: 'atk_buff', val: 1.5 }, { type: 'self_dmg', val: 10 }]
        },
        {
            id: 'b3', name: '不穩定的炸藥', type: 'battle', price: 200, faction: 'anonymous', race: 'all', inShop: true, duration: 0,
            effects: [
                { type: 'prob_dmg', probList: [{prob: 70, val: 0}, {prob: 30, val: 200}] }
            ]
        }
    ],
    recipes: [
        { id: 'r1', item1: 'w1', item2: 'm1', result: 'w3' }
    ],
    skills: [
        { 
            id: 's1', race: 'human', faction: 'night_heron', name: '戰術指揮', cd: 20, 
            effects: [{ type: 'atk_buff', val: 1.5 }] 
        },
        { 
            id: 's2', race: 'human', faction: 'association', name: '精準射擊', cd: 20, 
            effects: [{ type: 'atk_buff', val: 2.0 }] 
        },
        { 
            id: 's3', race: 'esper', faction: 'night_heron', name: '暗影護盾', cd: 25, 
            effects: [{ type: 'def_buff', val: 2.0 }] 
        },
        {
            id: 's4', race: 'corrupted', faction: 'night_heron', name: '嗜血本能', cd: 30,
            effects: [{ type: 'heal', val: 50 }, { type: 'atk_buff', val: 1.2 }]
        }
    ],
    war: {
        season: 'S14',
        // 假資料：設定較高的分數以便測試重置後的視覺差異
        baseScores: { night_heron: 12500, association: 11800 },
        scores: { night_heron: 18750, association: 14160 },
        history: [
            { season: 'S13', winner: 'night_heron', finalScore: '15200 vs 11000' },
            { season: 'S12', winner: 'association', finalScore: '9800 vs 12500' }
        ]
    },
    battles: [
        {
            id: 'b_curr',
            name: '第14次防衛戰 - 廢棄工業區',
            status: 'active',
            createdAt: '2055-10-10',
            beasts: {
                night_heron: [
                    { id: 'm1', name: '輻射巨蠍', img: 'https://placehold.co/100x100/331111/aa3333?text=SCORPION', hp: 20000, maxHp: 20000, atkStr: '50+1D10' },
                    { id: 'm3', name: '沙漠蠕蟲', img: 'https://placehold.co/100x100/553311/dd8833?text=WORM', hp: 15000, maxHp: 15000, atkStr: '40+1D8' }
                ],
                association: [
                    { id: 'm2', name: '暴走機甲', img: 'https://placehold.co/100x100/111133/3333aa?text=MECH', hp: 30000, maxHp: 30000, atkStr: '70+1D20' }
                ]
            }
        },
        {
            id: 'b_old_1',
            name: '第13次防衛戰 - 沙漠邊境',
            status: 'ended',
            createdAt: '2055-09-01',
            beasts: { night_heron: [], association: [] } 
        },
        {
            id: 'b_old_2',
            name: '第12次防衛戰 - 舊城廢墟',
            status: 'ended',
            createdAt: '2055-08-15',
            beasts: { night_heron: [], association: [] } 
        }
    ],
    titles: [
        { id: 't1', name: '新人特工', conditionObj: { type: 'mission_count', val: 1 } },
        { id: 't2', name: '傳說級創作者', conditionObj: { type: 'manual_only' } },
        { id: 't3', name: '深淵行者', conditionObj: { type: 'manual_only' } }
    ]
};

// --- 0. AUTHENTICATION ---
document.getElementById('adminLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('adminId').value;
    const pass = document.getElementById('adminPass').value;
    if(id === 'root' && pass === 'admin123') {
        loginSuccess(id);
    } else {
        alert('驗證失敗：帳號或密鑰錯誤');
    }
});

function loginSuccess(adminName) {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appContainer').classList.remove('hidden');
    document.getElementById('appContainer').classList.add('flex');
    document.getElementById('currentAdminName').innerText = adminName;
    nav('dashboard');
}

function logout() {
    if(confirm('確定要登出管理系統嗎？')) location.reload();
}

// --- 2. CORE NAVIGATION LOGIC ---
let currentTab = 'dashboard';
let editingItemId = null;
let editingRecipeId = null;
let editingSkillId = null;
let editingTitleId = null;

let tempEffectList = []; 
let tempProbList = []; 
let currentItemFilter = 'all';
let currentSkillFactionFilter = 'all';

function nav(tab) {
    currentTab = tab;
    document.querySelectorAll('.sidebar-link').forEach(el => {
        el.classList.remove('active');
        if(el.dataset.tab === tab) el.classList.add('active');
    });
    renderContent();
}

function renderContent() {
    const container = document.getElementById('mainContent');
    container.innerHTML = ''; 

    switch(currentTab) {
        case 'dashboard': renderDashboard(container); break;
        case 'users': renderUsers(container); break;
        case 'war': renderWar(container); break;
        case 'battles': renderBattles(container); break; 
        case 'missions': renderMissions(container); break;
        case 'approval': renderApproval(container); break;
        case 'items': renderItems(container); break;
        case 'crafting': renderCrafting(container); break;
        case 'skills': renderSkills(container); break;
        case 'titles': renderTitles(container); break;
        case 'rewards': renderRewards(container); break;
    }
}

// --- 3. MODULE RENDERERS ---

// >> Dashboard (No Change)
function renderDashboard(container) {
    container.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">系統總覽</h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div class="panel-box p-4 border-l-4 border-blue-500">
                <div class="text-gray-400 text-xs">總玩家數</div>
                <div class="text-2xl font-bold text-white">${DB.users.length}</div>
            </div>
            <div class="panel-box p-4 border-l-4 border-yellow-500">
                <div class="text-gray-400 text-xs">待審核任務</div>
                <div class="text-2xl font-bold text-white">${DB.pendingSubmissions.length}</div>
            </div>
            <div class="panel-box p-4 border-l-4 border-red-500">
                <div class="text-gray-400 text-xs">夜鷺積分 (S14)</div>
                <div class="text-2xl font-bold text-white">${DB.war.scores.night_heron}</div>
            </div>
            <div class="panel-box p-4 border-l-4 border-green-500">
                <div class="text-gray-400 text-xs">協會積分 (S14)</div>
                <div class="text-2xl font-bold text-white">${DB.war.scores.association}</div>
            </div>
        </div>
    `;
}

// >> Users (No Change)
function renderUsers(container) {
    let html = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">玩家管理</h2>
            <input type="text" placeholder="搜尋 ID 或 暱稱..." class="input-dark w-64" oninput="filterUsers(this.value)">
        </div>
        <div class="mb-4 flex gap-2">
            <button onclick="filterUsersStatus('all')" class="text-xs px-3 py-1 bg-gray-800 rounded hover:bg-gray-700">全部</button>
            <button onclick="filterUsersStatus('pending')" class="text-xs px-3 py-1 bg-yellow-900 text-yellow-500 rounded hover:bg-yellow-800">待啟用</button>
            <button onclick="filterUsersStatus('active')" class="text-xs px-3 py-1 bg-green-900 text-green-500 rounded hover:bg-green-800">已啟用</button>
        </div>
        <div class="panel-box overflow-hidden">
            <table>
                <thead>
                    <tr><th>ID / 暱稱</th><th>角色資料</th><th>陣營 / 種族</th><th>帳號狀態</th><th>操作</th></tr>
                </thead>
                <tbody id="userTableBody">
                    ${DB.users.map(u => `
                        <tr data-status="${u.activated ? 'active' : 'pending'}">
                            <td><div class="font-mono text-xs text-gray-500">${u.id}</div><div class="font-bold text-white">${u.name}</div></td>
                            <td><div class="flex flex-col gap-1 text-xs"><a href="${u.characterUrl}" target="_blank" class="text-blue-400 hover:underline">角色卡</a><a href="${u.plurkUrl}" target="_blank" class="text-orange-400 hover:underline">Plurk</a></div></td>
                            <td><span class="px-2 py-0.5 rounded text-xs ${u.faction==='night_heron'?'bg-red-900 text-red-200':(u.faction==='association'?'bg-blue-900 text-blue-200':'bg-yellow-900 text-yellow-200')}">${u.faction}</span><div class="text-xs text-gray-500 mt-1">${u.race}</div></td>
                            <td>${u.banned ? '<span class="text-red-500">已封鎖</span>' : (u.activated ? '<span class="text-green-500">已啟用</span>' : '<span class="text-yellow-500 animate-pulse">待啟用</span>')}</td>
                            <td>
                                ${!u.activated ? `<button onclick="activateUser('${u.id}')" class="btn-action bg-green-600 text-white mr-2">啟用</button>` : `<button onclick="editUser('${u.id}')" class="text-blue-400 hover:text-white mr-2"><i class="fas fa-edit"></i></button>`}
                                <button onclick="toggleBan('${u.id}')" class="${u.banned?'text-green-400':'text-red-400'} hover:text-white"><i class="fas ${u.banned?'fa-unlock':'fa-ban'}"></i></button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>`;
    container.innerHTML = html;
}
function filterUsers(query) { const term = query.toLowerCase(); document.querySelectorAll('#userTableBody tr').forEach(row => { row.style.display = row.innerText.toLowerCase().includes(term) ? '' : 'none'; }); }
function filterUsersStatus(status) { document.querySelectorAll('#userTableBody tr').forEach(row => { row.style.display = (status === 'all' || row.dataset.status === status) ? '' : 'none'; }); }
function activateUser(uid) { const u = DB.users.find(x => x.id === uid); if(confirm(`啟用 ${u.name}?`)) { u.activated = true; if(u.money===0) u.money=1000; renderContent(); } }
function toggleBan(uid) { const u = DB.users.find(x => x.id === uid); if(u) { u.banned = !u.banned; renderContent(); } }
function editUser(uid) { alert('Edit User (Implement Modal)'); } 

// >> Battles (Updated v2.3 - Manual Create/End)
function renderBattles(container) {
    const activeBattle = DB.battles.find(b => b.status === 'active');
    let activeHtml = '';
    
    if (activeBattle) {
        activeHtml = `
            <div class="panel-box p-6 mb-6 border-l-4 border-orange-500">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-xl font-bold text-white">${activeBattle.name}</h3>
                        <div class="text-xs text-green-500 animate-pulse">● 作戰進行中</div>
                    </div>
                    <button onclick="endBattle('${activeBattle.id}')" class="btn-action btn-danger">結束本場戰役 (存入紀錄)</button>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Night Heron -->
                    <div class="bg-red-900/10 border border-red-900 p-4 rounded">
                        <div class="flex justify-between items-center mb-4 border-b border-red-900 pb-2">
                            <h4 class="text-red-500 font-bold">夜鷺戰線</h4>
                            <button onclick="addBeast('${activeBattle.id}', 'night_heron')" class="text-xs bg-red-900 text-white px-2 py-1 rounded">+ 新增災獸</button>
                        </div>
                        <div class="space-y-2">
                            ${activeBattle.beasts.night_heron.map((b, idx) => `
                                <div class="beast-card">
                                    <img src="${b.img}" class="w-10 h-10 object-cover rounded bg-black">
                                    <div class="flex-1">
                                        <div class="text-sm font-bold text-white">${b.name}</div>
                                        <div class="text-[10px] text-gray-400">HP: ${b.hp} | ATK: ${b.atkStr}</div>
                                    </div>
                                    <button onclick="removeBeast('${activeBattle.id}', 'night_heron', ${idx})" class="text-red-500 hover:text-white"><i class="fas fa-trash"></i></button>
                                </div>
                            `).join('') || '<div class="text-gray-600 text-xs italic text-center">無災獸配置</div>'}
                        </div>
                    </div>

                    <!-- Association -->
                    <div class="bg-blue-900/10 border border-blue-900 p-4 rounded">
                        <div class="flex justify-between items-center mb-4 border-b border-blue-900 pb-2">
                            <h4 class="text-blue-500 font-bold">協會戰線</h4>
                            <button onclick="addBeast('${activeBattle.id}', 'association')" class="text-xs bg-blue-900 text-white px-2 py-1 rounded">+ 新增災獸</button>
                        </div>
                        <div class="space-y-2">
                            ${activeBattle.beasts.association.map((b, idx) => `
                                <div class="beast-card">
                                    <img src="${b.img}" class="w-10 h-10 object-cover rounded bg-black">
                                    <div class="flex-1">
                                        <div class="text-sm font-bold text-white">${b.name}</div>
                                        <div class="text-[10px] text-gray-400">HP: ${b.hp} | ATK: ${b.atkStr}</div>
                                    </div>
                                    <button onclick="removeBeast('${activeBattle.id}', 'association', ${idx})" class="text-red-500 hover:text-white"><i class="fas fa-trash"></i></button>
                                </div>
                            `).join('') || '<div class="text-gray-600 text-xs italic text-center">無災獸配置</div>'}
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        activeHtml = `
            <div class="panel-box p-10 mb-6 text-center border-l-4 border-gray-600">
                <div class="text-gray-500 text-lg mb-4">目前沒有活躍的戰場</div>
                <button onclick="createBattle()" class="btn-action bg-orange-600 text-white text-lg py-3 px-8 shadow-lg hover:scale-105 transition-transform"><i class="fas fa-plus-circle"></i> 開啟新戰場</button>
            </div>
        `;
    }

    // History Log
    const historyHtml = DB.battles.filter(b => b.status === 'ended').map(b => `
        <div class="border-b border-gray-800 py-2 flex justify-between items-center">
            <div>
                <div class="text-sm text-gray-300">${b.name}</div>
                <div class="text-[10px] text-gray-600">Created: ${b.createdAt}</div>
            </div>
            <span class="text-xs text-gray-500 bg-gray-900 px-2 py-1 rounded">已結束</span>
        </div>
    `).join('');

    container.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">共鬥戰場設定</h2>
        ${activeHtml}
        <div class="panel-box p-6">
            <h3 class="font-bold text-gray-400 mb-4 border-b border-gray-700 pb-2">戰場歷史紀錄 (LOG)</h3>
            <div class="max-h-60 overflow-y-auto pr-2">
                ${historyHtml || '<div class="text-gray-600 text-sm">無歷史紀錄</div>'}
            </div>
        </div>
    `;
}

function createBattle() {
    openModal(`
        <h3 class="text-xl font-bold mb-4">開啟新戰場</h3>
        <div class="space-y-4">
            <div>
                <label class="text-xs text-gray-500">戰場名稱</label>
                <input type="text" id="newBattleName" class="input-dark" placeholder="例如: 第15次防衛戰 - 核心區域">
            </div>
            <p class="text-xs text-yellow-500"><i class="fas fa-info-circle"></i> 系統將自動建立新的戰役資料。</p>
            <div class="flex justify-end gap-2 mt-4">
                <button onclick="closeModal()" class="px-4 py-2 text-gray-400 hover:text-white">取消</button>
                <button onclick="saveNewBattle()" class="btn-action btn-primary">確認開啟</button>
            </div>
        </div>
    `);
}

function saveNewBattle() {
    const name = document.getElementById('newBattleName').value;
    if(!name) return alert("請輸入戰場名稱");
    
    // Force end any existing active battles
    DB.battles.forEach(b => { if(b.status === 'active') b.status = 'ended'; });

    const newBattle = {
        id: 'b_' + Date.now(),
        name: name,
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0],
        beasts: { night_heron: [], association: [] }
    };
    DB.battles.unshift(newBattle);
    closeModal();
    renderContent();
    alert("新戰場已開啟！請繼續配置災獸。");
}

function endBattle(bid) {
    if(confirm("確定要結束這場戰役嗎？\n結束後將移入歷史紀錄，前台將無法繼續攻擊。")) {
        const b = DB.battles.find(x => x.id === bid);
        if(b) b.status = 'ended';
        renderContent();
    }
}

function addBeast(bid, faction) {
    openModal(`
        <h3 class="text-xl font-bold mb-4">新增災獸 - ${faction === 'night_heron' ? '夜鷺' : '協會'}</h3>
        <div class="space-y-3">
            <div><label class="text-xs text-gray-500">災獸名稱</label><input type="text" id="nbName" class="input-dark"></div>
            <div><label class="text-xs text-gray-500">圖片網址</label><input type="text" id="nbImg" class="input-dark" placeholder="https://..."></div>
            <div class="grid grid-cols-2 gap-4">
                <div><label class="text-xs text-gray-500">HP</label><input type="number" id="nbHP" class="input-dark" value="10000"></div>
                <div><label class="text-xs text-gray-500">攻擊字串 (例如 50+1D10)</label><input type="text" id="nbAtk" class="input-dark" value="50+1D10"></div>
            </div>
            <input type="hidden" id="nbFaction" value="${faction}">
            <input type="hidden" id="nbBid" value="${bid}">
            <div class="flex justify-end gap-2 mt-4">
                <button onclick="closeModal()" class="px-4 py-2 text-gray-400 hover:text-white">取消</button>
                <button onclick="saveNewBeast()" class="btn-action btn-primary">新增</button>
            </div>
        </div>
    `);
}

function saveNewBeast() {
    const bid = document.getElementById('nbBid').value;
    const faction = document.getElementById('nbFaction').value;
    const name = document.getElementById('nbName').value;
    const img = document.getElementById('nbImg').value;
    const hp = parseInt(document.getElementById('nbHP').value);
    const atkStr = document.getElementById('nbAtk').value;

    if(!name || !img || !atkStr) return alert("請填寫完整資訊");

    const battle = DB.battles.find(b => b.id === bid);
    if(battle) {
        battle.beasts[faction].push({
            id: 'm_' + Date.now(),
            name, img, hp, maxHp: hp, atkStr
        });
        closeModal();
        renderContent();
    }
}

function removeBeast(bid, faction, idx) {
    if(confirm("確定移除這隻災獸嗎？")) {
        const battle = DB.battles.find(b => b.id === bid);
        if(battle) {
            battle.beasts[faction].splice(idx, 1);
            renderContent();
        }
    }
}

// >> War (Updated v2.3 - Reset Logic)
function renderWar(container) {
    // Calculate current scores
    const activeHeron = DB.users.filter(u => u.faction === 'night_heron' && u.submissionCount > 0).length;
    const activeAssoc = DB.users.filter(u => u.faction === 'association' && u.submissionCount > 0).length;
    const totalActive = activeHeron + activeAssoc;
    const multHeron = activeHeron > 0 ? (totalActive / activeHeron) : 1;
    const multAssoc = activeAssoc > 0 ? (totalActive / activeAssoc) : 1;
    const weightedScoreHeron = Math.floor(DB.war.baseScores.night_heron * multHeron);
    const weightedScoreAssoc = Math.floor(DB.war.baseScores.association * multAssoc);
    
    // Update display scores
    DB.war.scores.night_heron = weightedScoreHeron;
    DB.war.scores.association = weightedScoreAssoc;

    container.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">戰局與賽季管理</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div class="panel-box p-6">
                <h3 class="text-orange-500 font-bold mb-4">當前賽季: ${DB.war.season}</h3>
                <div class="flex justify-between items-center mb-1"><span>夜鷺積分</span><span class="text-red-500 font-bold text-xl">${DB.war.scores.night_heron.toLocaleString()}</span></div>
                <div class="w-full bg-gray-800 h-2 rounded mb-4 overflow-hidden"><div class="bg-red-600 h-full" style="width: ${(DB.war.scores.night_heron / (DB.war.scores.night_heron + DB.war.scores.association))*100}%"></div></div>
                <div class="flex justify-between items-center mb-1"><span>協會積分</span><span class="text-blue-500 font-bold text-xl">${DB.war.scores.association.toLocaleString()}</span></div>
                <div class="w-full bg-gray-800 h-2 rounded mb-6 overflow-hidden"><div class="bg-blue-600 h-full" style="width: ${(DB.war.scores.association / (DB.war.scores.night_heron + DB.war.scores.association))*100}%"></div></div>
                <button onclick="resetSeason()" class="btn-action btn-danger w-full py-3">結算並重置賽季分數</button>
            </div>
            <div class="panel-box p-6">
                <h3 class="text-gray-400 font-bold mb-4">歷史戰局紀錄</h3>
                <div class="space-y-2 max-h-60 overflow-y-auto">
                    ${DB.war.history.map(h => `<div class="border border-gray-700 p-2 rounded flex justify-between items-center"><span class="font-mono text-gray-500">${h.season}</span><span class="${h.winner==='night_heron'?'text-red-500':'text-blue-500'} font-bold">勝者: ${h.winner==='night_heron'?'夜鷺':'協會'}</span><span class="text-xs text-gray-400">${h.finalScore}</span></div>`).join('')}
                </div>
            </div>
        </div>
    `;
}

function resetSeason() {
    if(!confirm("確定要結算當前賽季並歸零「陣營積分」嗎？")) return;
    const scoreH = DB.war.scores.night_heron;
    const scoreA = DB.war.scores.association;
    const winner = scoreH > scoreA ? 'night_heron' : (scoreA > scoreH ? 'association' : 'draw');
    
    DB.war.history.unshift({ 
        season: DB.war.season, 
        winner: winner, 
        finalScore: `${scoreH.toLocaleString()} vs ${scoreA.toLocaleString()}` 
    });
    
    // Increment Season ID
    const currentNum = parseInt(DB.war.season.substring(1));
    DB.war.season = "S" + (currentNum + 1);
    
    // Reset Base Scores (which resets weighted scores next render)
    DB.war.baseScores = { night_heron: 0, association: 0 }; 
    
    renderContent();
    alert("賽季積分已重置歸零！進入新賽季。");
}

// >> Missions (Restored)
function renderMissions(container) {
    container.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">任務系統列表</h2>
            <div class="flex gap-2">
                <button onclick="manageCategories()" class="btn-action bg-gray-700 text-white">管理分類</button>
                <button onclick="createMission()" class="btn-action btn-primary">+ 新增任務</button>
            </div>
        </div>
        <div class="panel-box">
            <table>
                <thead><tr><th>ID</th><th>標題/類別</th><th>設定</th><th>獎勵</th><th>操作</th></tr></thead>
                <tbody>
                    ${DB.missions.map(m => {
                        const catName = DB.missionCategories.find(c => c.id === m.category)?.name || m.category;
                        const titleRewardName = m.titleReward ? (DB.titles.find(t => t.id === m.titleReward)?.name || m.titleReward) : '-';
                        return `<tr><td class="text-gray-500">${m.id}</td><td><div class="font-bold text-white">${m.title}</div><div class="text-xs text-gray-400">${catName}</div></td><td class="text-xs"><div>審核: ${m.needsApproval?'是':'否'}</div></td><td class="text-yellow-500 font-mono text-xs">$${m.money} / H${m.honor} <br> <span class="text-gray-400"><i class="fas fa-box"></i> ${m.item||'-'}</span> / <span class="text-purple-400"><i class="fas fa-tag"></i> ${titleRewardName}</span></td><td><button class="text-blue-400 mr-2"><i class="fas fa-edit"></i></button><button class="text-red-400"><i class="fas fa-trash"></i></button></td></tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}
function manageCategories() {
    const list = DB.missionCategories.map((c,i) => `<div class="flex justify-between bg-gray-900 p-2 mb-1 text-xs"><span>${c.name}</span><button onclick="DB.missionCategories.splice(${i},1);closeModal();manageCategories();renderContent()" class="text-red-500">x</button></div>`).join('');
    openModal(`<h3 class="text-xl font-bold mb-4">管理分類</h3><div class="mb-4">${list}</div><div class="flex gap-2"><input id="ncId" placeholder="ID" class="input-dark w-1/3"><input id="ncName" placeholder="名稱" class="input-dark"><button onclick="DB.missionCategories.push({id:document.getElementById('ncId').value,name:document.getElementById('ncName').value});closeModal();manageCategories();renderContent()" class="btn-action bg-blue-900 text-white">新增</button></div><div class="mt-2 text-right"><button onclick="closeModal()" class="text-gray-500">關閉</button></div>`);
}
function createMission() {
     const catOptions = DB.missionCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
     const titleOptions = `<option value="">-- 無 --</option>` + DB.titles.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
     openModal(`
        <h3 class="text-xl font-bold mb-4">新增任務</h3>
        <div class="grid grid-cols-2 gap-4">
            <div class="col-span-2"><label class="text-xs text-gray-500">任務標題</label><input type="text" id="newMissionTitle" class="input-dark" placeholder="輸入任務名稱"></div>
            <div><label class="text-xs text-gray-500">類別</label><select id="newMissionCat" class="input-dark">${catOptions}</select></div>
            <div class="flex flex-col justify-center gap-2 pt-4"><label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="newMissionApproval"> 需要管理員審核</label><label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="newMissionOneTime"> 單次限定</label></div>
            <div class="col-span-2"><label class="text-xs text-gray-500">內容描述</label><textarea class="input-dark h-20"></textarea></div>
            <div class="col-span-2 border-t border-gray-800 pt-2 mt-2 font-bold text-gray-400">獎勵設定</div>
            <div><label class="text-xs text-gray-500">金錢</label><input type="number" id="newMissionMoney" class="input-dark" value="0"></div>
            <div><label class="text-xs text-gray-500">榮譽</label><input type="number" id="newMissionHonor" class="input-dark" value="0"></div>
            <div><label class="text-xs text-gray-500">道具ID</label><input type="text" id="newMissionItem" class="input-dark" placeholder="例如: w1"></div>
            <div><label class="text-xs text-gray-500">稱號</label><select id="newMissionTitleReward" class="input-dark">${titleOptions}</select></div>
        </div>
        <div class="flex justify-end gap-2 mt-6"><button onclick="closeModal()" class="btn-action bg-gray-700 text-white">取消</button><button onclick="saveNewMission()" class="btn-action btn-primary">確認上架</button></div>
    `);
}
function saveNewMission() { closeModal(); renderContent(); alert("任務已建立"); }

// >> Approval (Restored)
function renderApproval(container) {
     container.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">任務回報審核隊列</h2>
        <div class="grid gap-4">
            ${DB.pendingSubmissions.length === 0 ? '<div class="text-gray-500 text-center py-10">目前沒有待審核的回報</div>' : ''}
            ${DB.pendingSubmissions.map(sub => {
                const mission = DB.missions.find(m => m.id === sub.missionId);
                const catName = mission ? (DB.missionCategories.find(c => c.id === mission.category)?.name || mission.category) : '未知';
                return `
                <div class="panel-box p-4 flex justify-between items-start" id="sub_${sub.id}">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="text-orange-500 font-bold">${sub.missionTitle}</span>
                            <span class="text-[10px] border border-gray-600 px-1 rounded text-gray-400">${catName}</span>
                        </div>
                        <div class="text-xs text-gray-300 mb-1">by ${sub.userName} (${sub.userId})</div>
                        <a href="${sub.url}" target="_blank" class="text-blue-400 hover:underline text-sm"><i class="fas fa-external-link-alt"></i> 查看創作連結</a>
                    </div>
                    <div class="flex gap-2"><button onclick="approveSub('${sub.id}')" class="btn-action btn-success">通過</button><button onclick="rejectSub('${sub.id}')" class="btn-action btn-danger">駁回</button></div>
                </div>`;
            }).join('')}
        </div>
    `;
}

// >> Items (Updated v2.0 - Delete feature)
function renderItems(container) {
    const itemsToRender = DB.items.filter(i => currentItemFilter === 'all' || i.faction === currentItemFilter);
    
    container.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">道具資料庫</h2>
            <div class="flex gap-2">
                <select onchange="currentItemFilter=this.value;renderContent()" class="input-dark w-32 text-xs">
                    <option value="all" ${currentItemFilter==='all'?'selected':''}>全部陣營</option>
                    <option value="night_heron" ${currentItemFilter==='night_heron'?'selected':''}>夜鷺</option>
                    <option value="association" ${currentItemFilter==='association'?'selected':''}>協會</option>
                    <option value="anonymous" ${currentItemFilter==='anonymous'?'selected':''}>流浪者</option>
                </select>
                <button onclick="openItemModal('create')" class="btn-action btn-primary">+ 新增道具</button>
            </div>
        </div>
        <div class="panel-box overflow-hidden">
            <table>
                <thead>
                    <tr><th>ID / 名稱</th><th>類型</th><th>詳細數值</th><th>限制</th><th>操作</th></tr>
                </thead>
                <tbody>
                    ${itemsToRender.map(i => {
                        let stats = '';
                        if(i.type==='weapon') stats = `ATK:${i.atk} | x${i.atkMult} | 浮動:${i.diceVal || '-'}`;
                        else if(i.type==='armor') stats = `DEF:${i.def} | x${i.defMult} | 浮動:${i.diceVal || '-'}`;
                        else if(i.type==='battle') stats = `回合:${i.duration || 0} | 效果數:${i.effects?.length || 0}`;
                        return `<tr><td class="text-xs"><div class="text-gray-500">${i.id}</div><div class="text-white font-bold">${i.name}</div></td><td><span class="border px-1 rounded text-xs border-gray-600">${i.type}</span></td><td class="text-xs text-gray-400 font-mono">${stats}</td><td class="text-xs text-gray-500">${i.faction} / ${i.race}</td><td><button onclick="openItemModal('edit', '${i.id}')" class="text-blue-400 mr-2"><i class="fas fa-edit"></i></button><button onclick="deleteItem('${i.id}')" class="text-red-400"><i class="fas fa-trash"></i></button></td></tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function deleteItem(itemId) {
    if(confirm('確定要刪除此道具嗎？此操作無法復原。')) {
        const idx = DB.items.findIndex(x => x.id === itemId);
        if(idx > -1) { DB.items.splice(idx, 1); renderContent(); }
    }
}

// Item Modal (Full)
function openItemModal(mode, itemId) {
    tempEffectList = []; editingItemId = mode === 'edit' ? itemId : null;
    let i = {};
    if(mode === 'edit') {
        i = DB.items.find(x => x.id === itemId);
        if(i.effects) tempEffectList = JSON.parse(JSON.stringify(i.effects)); 
    } else {
        i = { type: 'weapon', price: 100, faction: 'all', race: 'all', inShop: true };
    }

    openModal(`
        <h3 class="text-xl font-bold mb-4">${mode==='edit'?'編輯道具':'新增道具'} v1.8</h3>
        <div class="grid grid-cols-2 gap-4 text-xs max-h-[80vh] overflow-y-auto pr-2">
            <div class="col-span-2"><label>名稱</label><input type="text" id="niName" class="input-dark" value="${i.name || ''}"></div>
            <div><label>類型</label><select id="niType" class="input-dark" onchange="toggleItemInputs()">
                <option value="weapon" ${i.type==='weapon'?'selected':''}>武器</option>
                <option value="armor" ${i.type==='armor'?'selected':''}>防具</option>
                <option value="battle" ${i.type==='battle'?'selected':''}>戰鬥/消耗道具</option>
                <option value="material" ${i.type==='material'?'selected':''}>素材</option>
            </select></div>
            <div><label>價格</label><input type="number" id="niPrice" class="input-dark" value="${i.price}"></div>
            
            <div class="col-span-2 border border-gray-700 p-2 rounded ${['weapon','armor'].includes(i.type)?'':'hidden'}" id="combatStats">
                <div class="font-bold mb-2 text-orange-500">裝備數值設定</div>
                <div class="grid grid-cols-2 gap-2">
                    <div><label>基礎數值</label><input type="number" id="niBaseVal" class="input-dark" value="${i.atk || i.def || 0}"></div>
                    <div><label>倍率</label><input type="number" step="0.1" id="niMult" class="input-dark" value="${i.atkMult || i.defMult || 1.0}"></div>
                    <div class="col-span-2"><label>浮動值 (例如 1D3)</label><input type="text" id="niDiceVal" class="input-dark" value="${i.diceVal || ''}"></div>
                </div>
            </div>

            <div id="battleStats" class="col-span-2 border border-gray-700 p-2 rounded ${i.type==='battle'?'':'hidden'}">
                <div class="font-bold mb-2 text-red-500">戰鬥道具設定 (複合效果)</div>
                <div class="mb-2"><label>持續回合</label><input type="number" id="niDuration" class="input-dark" value="${i.duration || 0}"></div>
                
                <label>效果清單</label>
                <div id="effectListDisplay" class="bg-black p-2 rounded border border-gray-800 text-gray-400 mb-2 min-h-[30px] text-[10px]"></div>
                
                <div class="bg-gray-800 p-2 rounded">
                    <div class="text-[10px] text-gray-400 mb-1">新增效果</div>
                    <div class="flex gap-2 mb-2">
                        <select id="newEffType" class="input-dark w-1/3" onchange="toggleEffInput()">
                            <option value="dmg">直接傷害</option>
                            <option value="heal">恢復 HP</option>
                            <option value="atk_buff">攻擊倍率 UP</option>
                            <option value="def_buff">防禦倍率 UP</option>
                            <option value="self_dmg">扣除自身 HP</option>
                            <option value="prob_dmg">機率傷害</option>
                        </select>
                        <input type="number" step="0.1" id="newEffVal" placeholder="數值" class="input-dark w-1/3">
                        <button onclick="addEffectToTemp()" class="btn-action bg-gray-600 text-white">加入</button>
                    </div>
                    
                    <div id="probEditor" class="hidden border-t border-gray-600 pt-2">
                        <div class="text-[10px] text-gray-400">機率表設定 (新增效果前配置)</div>
                        <div id="tempProbDisplay" class="text-[9px] text-orange-300 mb-1"></div>
                        <div class="flex gap-1">
                            <input type="number" id="prRate" placeholder="%" class="input-dark w-12 text-[10px]">
                            <input type="number" id="prVal" placeholder="傷" class="input-dark w-12 text-[10px]">
                            <button onclick="addToTempProb()" class="text-xs bg-gray-700 px-2 py-1 rounded">+</button>
                        </div>
                    </div>
                </div>
            </div>

            <div><label>陣營限制</label><select id="niFaction" class="input-dark"><option value="all" ${i.faction==='all'?'selected':''}>不限</option><option value="night_heron" ${i.faction==='night_heron'?'selected':''}>夜鷺</option><option value="association" ${i.faction==='association'?'selected':''}>協會</option><option value="anonymous" ${i.faction==='anonymous'?'selected':''}>流浪者</option></select></div>
            <div><label>種族限制</label><select id="niRace" class="input-dark"><option value="all" ${i.race==='all'?'selected':''}>不限</option><option value="human" ${i.race==='human'?'selected':''}>人類</option><option value="esper" ${i.race==='esper'?'selected':''}>超能者</option><option value="corrupted" ${i.race==='corrupted'?'selected':''}>侵蝕者</option></select></div>
            <div class="col-span-2 pt-2"><label><input type="checkbox" id="niShop" ${i.inShop?'checked':''}> 上架至商店</label></div>
        </div>
        <div class="flex justify-end gap-2 mt-4"><button onclick="closeModal()" class="btn-action bg-gray-700 text-white">取消</button><button onclick="saveItem()" class="btn-action btn-primary">儲存</button></div>
    `);
    if(i.type === 'battle') renderEffectList();
}

// --- Effect List Logic ---
function toggleEffInput() {
    const type = document.getElementById('newEffType').value;
    const valInput = document.getElementById('newEffVal');
    const probEditor = document.getElementById('probEditor');
    tempProbList = []; document.getElementById('tempProbDisplay').innerHTML = '';
    if(type === 'prob_dmg') { valInput.classList.add('hidden'); probEditor.classList.remove('hidden'); } else { valInput.classList.remove('hidden'); probEditor.classList.add('hidden'); }
}
function addToTempProb() {
    const r = parseInt(document.getElementById('prRate').value); const v = parseInt(document.getElementById('prVal').value);
    if(!r || isNaN(v)) return;
    tempProbList.push({prob: r, val: v});
    document.getElementById('tempProbDisplay').innerHTML = tempProbList.map(p => `${p.prob}%->${p.val}`).join(', ');
    document.getElementById('prRate').value = ''; document.getElementById('prVal').value = '';
}
function addEffectToTemp() {
    const type = document.getElementById('newEffType').value;
    let effect = { type: type };
    if(type === 'prob_dmg') {
        if(tempProbList.length === 0) return alert('請至少新增一組機率');
        effect.probList = [...tempProbList]; tempProbList = []; document.getElementById('tempProbDisplay').innerHTML = '';
    } else {
        const val = parseFloat(document.getElementById('newEffVal').value);
        if(isNaN(val)) return alert('請輸入數值');
        effect.val = val;
    }
    tempEffectList.push(effect); renderEffectList(); document.getElementById('newEffVal').value = '';
}
function renderEffectList() {
    const el = document.getElementById('effectListDisplay'); if(!el) return;
    if(tempEffectList.length === 0) { el.innerHTML = '<span class="text-gray-600">無效果</span>'; return; }
    const typeName = { dmg:'傷害', heal:'回復HP', atk_buff:'攻倍', def_buff:'防倍', self_dmg:'自損', prob_dmg:'機率傷' };
    el.innerHTML = tempEffectList.map((e, i) => {
        let desc = `${typeName[e.type]}: ${e.val}`;
        if(e.type === 'prob_dmg') desc = `機率傷: [${e.probList.map(p=>`${p.prob}%>${p.val}`).join('/')}]`;
        return `<div class="flex justify-between items-center bg-gray-900 px-2 py-1 mb-1 rounded"><span>${desc}</span><button onclick="removeTempEffect(${i})" class="text-red-500">x</button></div>`;
    }).join('');
}
function removeTempEffect(idx) { tempEffectList.splice(idx, 1); renderEffectList(); }
window.toggleItemInputs = function() {
    const type = document.getElementById('niType').value;
    document.getElementById('combatStats').classList.add('hidden');
    document.getElementById('battleStats').classList.add('hidden');
    if(['weapon','armor'].includes(type)) document.getElementById('combatStats').classList.remove('hidden');
    else if (type === 'battle') { document.getElementById('battleStats').classList.remove('hidden'); renderEffectList(); }
}
function saveItem() {
    const type = document.getElementById('niType').value;
    const newItem = {
        id: editingItemId || ('i_' + Date.now()), name: document.getElementById('niName').value,
        type: type, price: parseInt(document.getElementById('niPrice').value),
        faction: document.getElementById('niFaction').value, race: document.getElementById('niRace').value,
        inShop: document.getElementById('niShop').checked
    };
    if(['weapon','armor'].includes(type)) {
        newItem.atk = parseInt(document.getElementById('niBaseVal').value); newItem.atkMult = parseFloat(document.getElementById('niMult').value); newItem.diceVal = document.getElementById('niDiceVal').value;
        if(type === 'armor') { newItem.def = newItem.atk; delete newItem.atk; newItem.defMult = newItem.atkMult; delete newItem.atkMult; }
    } else if (type === 'battle') {
        newItem.duration = parseInt(document.getElementById('niDuration').value) || 0; newItem.effects = [...tempEffectList];
    }
    if(editingItemId) { const idx = DB.items.findIndex(x => x.id === editingItemId); if(idx > -1) DB.items[idx] = newItem; } else { DB.items.push(newItem); }
    closeModal(); renderContent(); alert("道具已儲存");
}

// >> Crafting (Full)
function renderCrafting(container) {
    container.innerHTML = `
         <div class="flex justify-between items-center mb-6"><h2 class="text-2xl font-bold text-white">裝備合成配方管理</h2><button class="btn-action btn-primary" onclick="openRecipeModal('create')">+ 新增配方</button></div>
         <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${DB.recipes.map((r, idx) => `<div class="panel-box p-4 flex justify-between items-center"><div class="flex items-center gap-3 text-sm"><div class="bg-gray-800 px-2 py-1 rounded border border-gray-600">${getItemIdName(r.item1)}</div><i class="fas fa-plus text-gray-500"></i><div class="bg-gray-800 px-2 py-1 rounded border border-gray-600">${getItemIdName(r.item2)}</div><i class="fas fa-arrow-right text-orange-500"></i><div class="bg-gray-900 px-2 py-1 rounded border border-orange-500 text-orange-500 font-bold">${getItemIdName(r.result)}</div></div><div><button onclick="openRecipeModal('edit', '${r.id}')" class="text-blue-400 mr-2"><i class="fas fa-edit"></i></button><button onclick="DB.recipes.splice(${idx},1);renderContent()" class="text-red-500"><i class="fas fa-trash"></i></button></div></div>`).join('')}</div>
    `;
}
function getItemIdName(id) { return DB.items.find(i=>i.id===id)?.name || id; }
function openRecipeModal(mode, rid) {
    editingRecipeId = mode === 'edit' ? rid : null;
    let r = { item1: '', item2: '', result: '' };
    if(mode === 'edit') r = DB.recipes.find(x => x.id === rid);
    const getSelect = (id, val) => `<select id="${id}" class="input-dark">${DB.items.map(i => `<option value="${i.id}" ${i.id===val?'selected':''}>${i.name}</option>`).join('')}</select>`;
    openModal(`
        <h3 class="text-xl font-bold mb-4">${mode==='edit'?'編輯':'新增'}配方</h3>
        <div class="space-y-4">
            <div><label class="text-xs text-gray-500">素材 1</label>${getSelect('rItem1', r.item1)}</div>
            <div><label class="text-xs text-gray-500">素材 2</label>${getSelect('rItem2', r.item2)}</div>
            <div class="text-center text-orange-500"><i class="fas fa-arrow-down"></i></div>
            <div><label class="text-xs text-gray-500">合成結果</label>${getSelect('rResult', r.result)}</div>
            <button onclick="saveRecipe()" class="btn-action btn-primary w-full mt-4">儲存配方</button>
        </div>
    `);
}
function saveRecipe() {
    const newR = { id: editingRecipeId || ('r_'+Date.now()), item1: document.getElementById('rItem1').value, item2: document.getElementById('rItem2').value, result: document.getElementById('rResult').value };
    if(editingRecipeId) { const idx = DB.recipes.findIndex(x => x.id === editingRecipeId); if(idx > -1) DB.recipes[idx] = newR; } else { DB.recipes.push(newR); }
    closeModal(); renderContent();
}

// >> Skills (Full)
function renderSkills(container) {
    const skillsToRender = DB.skills.filter(s => currentSkillFactionFilter === 'all' || s.faction === currentSkillFactionFilter);
    const getEffectText = (effs) => {
        if(!effs || effs.length === 0) return '無';
        const typeMap = { dmg:'傷害', heal:'回復', atk_buff:'攻倍', def_buff:'防倍', self_dmg:'自損', prob_dmg:'機率傷' };
        return effs.map(e => { if(e.type === 'prob_dmg') return `機率傷[${e.probList.length}項]`; return `${typeMap[e.type]}:${e.val}`; }).join(', ');
    };
    container.innerHTML = `
        <div class="flex justify-between items-center mb-6"><h2 class="text-2xl font-bold text-white">技能平衡調整</h2><div class="flex gap-2"><select onchange="currentSkillFactionFilter=this.value;renderContent()" class="input-dark w-32 text-xs"><option value="all">全部</option><option value="night_heron">夜鷺</option><option value="association">協會</option></select><button onclick="openSkillModal('create')" class="btn-action btn-primary">+ 新增技能</button></div></div>
        <div class="panel-box p-4"><table class="w-full"><thead><tr><th>綁定對象</th><th>名稱</th><th>CD</th><th>效果詳情</th><th>操作</th></tr></thead><tbody>${skillsToRender.map((s, idx) => `<tr><td class="text-xs text-gray-500">${s.race}/${s.faction}</td><td class="font-bold text-white">${s.name}</td><td>${s.cd}s</td><td class="text-xs text-gray-400 font-mono">${getEffectText(s.effects)}</td><td><button onclick="openSkillModal('edit','${s.id}')" class="text-blue-400 mr-2"><i class="fas fa-edit"></i></button><button onclick="DB.skills.splice(${idx},1);renderContent()" class="text-red-500"><i class="fas fa-trash"></i></button></td></tr>`).join('')}</tbody></table></div>
    `;
}
function openSkillModal(mode, skillId) {
    editingSkillId = mode === 'edit' ? skillId : null; tempEffectList = []; tempProbList = [];
    let s = {}; if(mode === 'edit') { s = DB.skills.find(x => x.id === skillId); if(s.effects) tempEffectList = JSON.parse(JSON.stringify(s.effects)); } else { s = { race: 'human', faction: 'night_heron', cd: 20 }; }
    openModal(`
        <h3 class="text-xl font-bold mb-4">${mode==='edit'?'編輯':'新增'}技能</h3>
        <div class="grid grid-cols-2 gap-4 text-xs">
            <div><label>名稱</label><input type="text" id="skName" class="input-dark" value="${s.name||''}"></div>
            <div><label>冷卻 (秒)</label><input type="number" id="skCD" class="input-dark" value="${s.cd}"></div>
            <div><label>綁定種族</label><select id="skRace" class="input-dark"><option value="human" ${s.race==='human'?'selected':''}>人類</option><option value="esper" ${s.race==='esper'?'selected':''}>超能者</option><option value="corrupted" ${s.race==='corrupted'?'selected':''}>侵蝕者</option></select></div>
            <div><label>綁定陣營</label><select id="skFaction" class="input-dark"><option value="night_heron" ${s.faction==='night_heron'?'selected':''}>夜鷺</option><option value="association" ${s.faction==='association'?'selected':''}>協會</option><option value="anonymous" ${s.faction==='anonymous'?'selected':''}>流浪者</option></select></div>
            <div class="col-span-2 border border-gray-700 p-2 rounded">
                <div class="font-bold mb-2 text-blue-400">效果設定 (複合效果)</div>
                <label>效果清單</label>
                <div id="effectListDisplay" class="bg-black p-2 rounded border border-gray-800 text-gray-400 mb-2 min-h-[30px] text-[10px]"></div>
                <div class="bg-gray-800 p-2 rounded">
                    <div class="text-[10px] text-gray-400 mb-1">新增效果</div>
                    <div class="flex gap-2 mb-2">
                        <select id="newEffType" class="input-dark w-1/3" onchange="toggleEffInput()"><option value="dmg">直接傷害</option><option value="heal">恢復 HP</option><option value="atk_buff">攻擊倍率 UP</option><option value="def_buff">防禦倍率 UP</option><option value="self_dmg">扣除自身 HP</option><option value="prob_dmg">機率傷害</option></select>
                        <input type="number" step="0.1" id="newEffVal" placeholder="數值" class="input-dark w-1/3">
                        <button onclick="addEffectToTemp()" class="btn-action bg-gray-600 text-white">加入</button>
                    </div>
                    <div id="probEditor" class="hidden border-t border-gray-600 pt-2">
                        <div class="text-[10px] text-gray-400">機率表設定</div><div id="tempProbDisplay" class="text-[9px] text-orange-300 mb-1"></div>
                        <div class="flex gap-1"><input type="number" id="prRate" placeholder="%" class="input-dark w-12 text-[10px]"><input type="number" id="prVal" placeholder="傷" class="input-dark w-12 text-[10px]"><button onclick="addToTempProb()" class="text-xs bg-gray-700 px-2 py-1 rounded">+</button></div>
                    </div>
                </div>
            </div>
        </div>
        <div class="flex justify-end gap-2 mt-4"><button onclick="closeModal()" class="btn-action bg-gray-700 text-white">取消</button><button onclick="saveSkill()" class="btn-action btn-primary">儲存</button></div>
    `);
    renderEffectList();
}
function saveSkill() {
    const newSkill = { id: editingSkillId || ('s_' + Date.now()), name: document.getElementById('skName').value, cd: parseInt(document.getElementById('skCD').value), race: document.getElementById('skRace').value, faction: document.getElementById('skFaction').value, effects: [...tempEffectList] };
    if(editingSkillId) { const idx = DB.skills.findIndex(x => x.id === editingSkillId); if(idx > -1) DB.skills[idx] = newSkill; } else { DB.skills.push(newSkill); }
    closeModal(); renderContent();
}

// >> Titles (Full)
function renderTitles(container) { 
     const getConditionText = (c) => {
         if(!c) return '無條件';
         const map = { 'mission_count': `繳交任務 >= ${c.val} 篇`, 'honor': `榮譽點 >= ${c.val}`, 'item_use': `使用道具[${c.itemId}] >= ${c.val} 次`, 'item_fail': `道具[${c.itemId}]失效(0傷) >= ${c.val} 次`, 'battle_count': `共鬥場次 >= ${c.val}`, 'battle_ko': `戰敗 >= ${c.val} 次`, 'money': `持有金錢 >= ${c.val}`, 'has_item': `獲得裝備[${c.itemId}]` };
         return map[c.type] || c.type;
     };
     container.innerHTML = `<div class="flex justify-between items-center mb-6"><h2 class="text-2xl font-bold text-white">稱號系統配置</h2><button onclick="openTitleModal('create')" class="btn-action btn-primary">+ 新增稱號</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${DB.titles.map((t, idx) => `<div class="panel-box p-4 flex justify-between items-center"><div><div class="text-orange-400 font-bold text-lg mb-1">[ ${t.name} ]</div><div class="text-xs text-gray-500 font-mono">觸發: ${getConditionText(t.conditionObj)}</div></div><div class="flex gap-2"><button onclick="openTitleModal('edit', '${t.id}')" class="text-gray-400 hover:text-white"><i class="fas fa-edit"></i></button><button onclick="DB.titles.splice(${idx},1);renderContent()" class="text-red-500 hover:text-white"><i class="fas fa-trash"></i></button></div></div>`).join('')}</div>`;
}
function openTitleModal(mode, titleId) {
    editingTitleId = mode === 'edit' ? titleId : null;
    let t = {}; if(mode === 'edit') { t = DB.titles.find(x => x.id === titleId); if(!t.conditionObj) t.conditionObj = { type: 'manual_only' }; } else { t = { name: '', conditionObj: { type: 'mission_count', val: 1 } }; }
    const c = t.conditionObj;
    const battleItems = DB.items.filter(i => i.type === 'battle').map(i => `<option value="${i.id}" ${c.itemId===i.id?'selected':''}>${i.name}</option>`).join('');
    const equipItems = DB.items.filter(i => ['weapon','armor'].includes(i.type)).map(i => `<option value="${i.id}" ${c.itemId===i.id?'selected':''}>${i.name}</option>`).join('');
    openModal(`
        <h3 class="text-xl font-bold mb-4">${mode==='edit'?'編輯':'新增'}稱號</h3>
        <div class="space-y-4 text-xs">
            <div><label>稱號名稱</label><input type="text" id="ttName" class="input-dark" value="${t.name}"></div>
            <div><label>觸發條件</label><select id="ttType" class="input-dark" onchange="toggleTitleInputs()"><option value="mission_count" ${c.type==='mission_count'?'selected':''}>繳交任務篇數</option><option value="honor" ${c.type==='honor'?'selected':''}>榮譽點數</option><option value="money" ${c.type==='money'?'selected':''}>持有金錢</option><option value="battle_count" ${c.type==='battle_count'?'selected':''}>共鬥參與次數</option><option value="battle_ko" ${c.type==='battle_ko'?'selected':''}>共鬥戰敗次數</option><option value="item_use" ${c.type==='item_use'?'selected':''}>使用特定道具次數</option><option value="item_fail" ${c.type==='item_fail'?'selected':''}>特定道具失效(0傷)次數</option><option value="has_item" ${c.type==='has_item'?'selected':''}>獲得特定裝備</option><option value="manual_only" ${c.type==='manual_only'?'selected':''}>僅限手動發放</option></select></div>
            <div id="ttValGroup" class="hidden"><label>目標數值</label><input type="number" id="ttVal" class="input-dark" value="${c.val||0}"></div>
            <div id="ttItemSelectGroup" class="hidden"><label>指定戰鬥道具</label><select id="ttBattleItemId" class="input-dark">${battleItems}</select></div>
            <div id="ttEquipSelectGroup" class="hidden"><label>指定裝備</label><select id="ttEquipItemId" class="input-dark">${equipItems}</select></div>
            <button onclick="saveTitle()" class="btn-action btn-primary w-full mt-4">儲存設定</button>
        </div>
    `);
    toggleTitleInputs(); 
}
window.toggleTitleInputs = function() {
    const type = document.getElementById('ttType').value;
    const valGroup = document.getElementById('ttValGroup'); const itemGroup = document.getElementById('ttItemSelectGroup'); const equipGroup = document.getElementById('ttEquipSelectGroup');
    valGroup.classList.add('hidden'); itemGroup.classList.add('hidden'); equipGroup.classList.add('hidden');
    if(['mission_count', 'honor', 'money', 'battle_count', 'battle_ko'].includes(type)) valGroup.classList.remove('hidden');
    else if (['item_use', 'item_fail'].includes(type)) { valGroup.classList.remove('hidden'); itemGroup.classList.remove('hidden'); }
    else if (['has_item'].includes(type)) equipGroup.classList.remove('hidden');
}
function saveTitle() {
    const type = document.getElementById('ttType').value; const newTitle = { id: editingTitleId || ('t_' + Date.now()), name: document.getElementById('ttName').value, conditionObj: { type: type } };
    if(['mission_count', 'honor', 'money', 'battle_count', 'battle_ko', 'item_use', 'item_fail'].includes(type)) newTitle.conditionObj.val = parseInt(document.getElementById('ttVal').value) || 0;
    if(['item_use', 'item_fail'].includes(type)) newTitle.conditionObj.itemId = document.getElementById('ttBattleItemId').value;
    else if (['has_item'].includes(type)) newTitle.conditionObj.itemId = document.getElementById('ttEquipItemId').value;
    if(editingTitleId) { const idx = DB.titles.findIndex(x => x.id === editingTitleId); if(idx > -1) DB.titles[idx] = newTitle; } else { DB.titles.push(newTitle); }
    closeModal(); renderContent();
}

// >> Rewards (Updated v2.2 - Date UI)
function renderRewards(container) {
    const seasons = ['S13', 'S14'];
    const seasonOptions = seasons.map(s => `<option value="${s}">${s}</option>`).join('');
    const itemOptions = `<option value="">-- 無 --</option>` + DB.items.map(i => `<option value="${i.id}">[${i.type}] ${i.name}</option>`).join('');
    const titleOptions = `<option value="">-- 無 --</option>` + DB.titles.map(t => `<option value="${t.id}">${t.name}</option>`).join('');

    container.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">特殊獎勵發放台 (GM Tool) v2.2</h2>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="panel-box p-6 lg:col-span-2">
                <h3 class="font-bold border-b border-gray-700 pb-2 mb-4 text-orange-500">1. 複合篩選條件</h3>
                <div class="grid grid-cols-3 gap-4 text-xs mb-4">
                    <div><label>陣營</label><select id="rfFaction" class="input-dark"><option value="all">不限</option><option value="night_heron">夜鷺</option><option value="association">協會</option><option value="anonymous">流浪者</option></select></div>
                    <div><label>種族</label><select id="rfRace" class="input-dark"><option value="all">不限</option><option value="human">純人類</option><option value="esper">超能者</option><option value="corrupted">侵蝕者</option></select></div>
                    <div>
                        <label class="block mb-1">註冊日期範圍</label>
                        <div class="flex flex-col gap-1">
                            <input type="date" id="rfDateStart" class="input-dark p-1">
                            <input type="date" id="rfDateEnd" class="input-dark p-1">
                        </div>
                    </div>
                    <div><label>創作篇數 >=</label><input type="number" id="rfSubCount" class="input-dark" placeholder="0"></div>
                    <div><label>共鬥次數 >=</label><input type="number" id="rfBattleCount" class="input-dark" placeholder="0"></div>
                    <div><label>榮譽點數 >=</label><input type="number" id="rfHonor" class="input-dark" placeholder="0"></div>
                    <div><label>持有金錢 >=</label><input type="number" id="rfMoney" class="input-dark" placeholder="0"></div>
                    <div><label>曾參加賽季</label><select id="rfSeasonPart" class="input-dark"><option value="">無</option>${seasonOptions}</select></div>
                    <div><label>賽季 MVP</label><select id="rfSeasonMVP" class="input-dark"><option value="">無</option>${seasonOptions}</select></div>
                </div>
                <button onclick="applyRewardFilters()" class="btn-action bg-blue-900 text-blue-200 w-full mb-4">執行篩選</button>
                <div class="bg-gray-900 h-40 overflow-y-auto border border-gray-700 p-2 rounded"><div class="text-xs text-gray-500 mb-2 flex justify-between"><span>篩選結果預覽:</span> <span id="rfResultCount">0 人</span></div><div id="rewardUserList" class="space-y-1 text-xs text-gray-400">請執行篩選...</div></div>
            </div>
            <div class="panel-box p-6">
                <h3 class="font-bold border-b border-gray-700 pb-2 mb-4 text-green-500">2. 設定獎勵內容</h3>
                <div class="space-y-4 text-xs">
                    <div class="grid grid-cols-2 gap-4"><div><label>發放金錢</label><input type="number" id="rwMoney" class="input-dark" value="0"></div><div><label>發放榮譽</label><input type="number" id="rwHonor" class="input-dark" value="0"></div></div>
                    <div><label>發放物品</label><select id="rwItem" class="input-dark">${itemOptions}</select></div>
                    <div><label>授予稱號</label><select id="rwTitle" class="input-dark">${titleOptions}</select></div>
                    <div><label>信件內容</label><textarea id="rwMsg" class="input-dark h-20" placeholder="恭喜你獲得活動獎勵..."></textarea></div>
                    <button onclick="sendRewards()" class="btn-action bg-orange-600 text-white w-full py-3 font-bold mt-2">確認發送全體</button>
                </div>
            </div>
        </div>
    `;
}

let filteredUsersForReward = [];
function applyRewardFilters() {
    const fFaction = document.getElementById('rfFaction').value; const fRace = document.getElementById('rfRace').value;
    const fDateStart = document.getElementById('rfDateStart').value; const fDateEnd = document.getElementById('rfDateEnd').value;
    const fSubCount = parseInt(document.getElementById('rfSubCount').value)||0; const fBattleCount = parseInt(document.getElementById('rfBattleCount').value)||0;
    const fHonor = parseInt(document.getElementById('rfHonor').value)||0; const fMoney = parseInt(document.getElementById('rfMoney').value)||0;
    const fSeasonPart = document.getElementById('rfSeasonPart').value; const fSeasonMVP = document.getElementById('rfSeasonMVP').value;

    filteredUsersForReward = DB.users.filter(u => {
        if(fFaction !== 'all' && u.faction !== fFaction) return false;
        if(fRace !== 'all' && u.race !== fRace) return false;
        if(fDateStart && u.registeredAt < fDateStart) return false;
        if(fDateEnd && u.registeredAt > fDateEnd) return false;
        if(u.submissionCount < fSubCount) return false;
        if((u.battleCount||0) < fBattleCount) return false;
        if(u.honor < fHonor) return false;
        if(u.money < fMoney) return false;
        if(fSeasonPart && (!u.participatedSeasons || !u.participatedSeasons.includes(fSeasonPart))) return false;
        if(fSeasonMVP && u.id !== 'u4') return false; 
        return true;
    });
    const listEl = document.getElementById('rewardUserList');
    document.getElementById('rfResultCount').innerText = `${filteredUsersForReward.length} 人`;
    if(filteredUsersForReward.length === 0) listEl.innerHTML = '<div class="text-center py-4">無符合條件的玩家</div>';
    else listEl.innerHTML = filteredUsersForReward.map(u => `<div>- ${u.name} (${u.faction}) <span class="text-gray-500">[${u.registeredAt}]</span></div>`).join('');
}
function sendRewards() {
    if(filteredUsersForReward.length === 0) return alert('請先篩選出目標玩家');
    if(!confirm(`確定要發送獎勵給這 ${filteredUsersForReward.length} 位玩家嗎？`)) return;
    const money = parseInt(document.getElementById('rwMoney').value); const honor = parseInt(document.getElementById('rwHonor').value);
    filteredUsersForReward.forEach(u => { u.money += money; u.honor += honor; });
    alert('發送成功！'); renderContent();
}

// --- 4. UTILITIES ---
function openModal(content) { const el = document.getElementById('modalContainer'); el.innerHTML = `<div class="bg-[#141414] border border-gray-700 rounded p-6 w-full max-w-lg shadow-2xl relative">${content}</div>`; el.classList.remove('hidden'); }
function closeModal() { document.getElementById('modalContainer').classList.add('hidden'); }
function approveSub(sid) { document.getElementById('sub_'+sid).remove(); alert("審核通過"); }
function rejectSub(sid) { if(prompt("駁回原因")) { document.getElementById('sub_'+sid).remove(); alert("已駁回"); } }