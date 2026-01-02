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

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();
const auth = firebase.auth();

// ==========================================
// 2. 核心變數與工具
// ==========================================
let currentTab = 'dashboard';
let currentAdmin = null;

// 編輯器暫存變數 (處理複雜結構用)
let editingId = null;
let tempEffectList = [];
let tempProbList = [];
let currentItemFilter = 'all';
let currentSkillFactionFilter = 'all';

// ID 轉碼工具 (與前端一致)
function encodeEmail(name) {
    try {
        return `u_${btoa(unescape(encodeURIComponent(name)))}@eod.game`;
    } catch (e) {
        return `${name}@eod.game`;
    }
}

// 彈窗工具
function openModal(html) {
    const el = document.getElementById('modalContainer');
    el.innerHTML = `<div class="bg-[#141414] border border-gray-700 rounded p-6 w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto">${html}</div>`;
    el.classList.remove('hidden');
}
function closeModal() { document.getElementById('modalContainer').classList.add('hidden'); }

// ==========================================
// 3. 登入與導航
// ==========================================
document.getElementById('adminLoginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const id = document.getElementById('adminId').value;
    const pass = document.getElementById('adminPass').value;
    const btn = e.target.querySelector('button');
    const orgText = btn.innerText;

    try {
        btn.innerText = "驗證中..."; btn.disabled = true;
        const email = encodeEmail(id);
        
        const cred = await auth.signInWithEmailAndPassword(email, pass);
        const doc = await db.collection('players').doc(cred.user.uid).get();

        if (!doc.exists || !doc.data().isAdmin) {
            await auth.signOut();
            throw new Error("權限不足：非管理員帳號");
        }

        loginSuccess(doc.data().name);

    } catch (err) {
        alert("登入失敗：" + err.message);
    } finally {
        btn.innerText = orgText; btn.disabled = false;
    }
});

function loginSuccess(name) {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appContainer').classList.remove('hidden');
    document.getElementById('appContainer').classList.add('flex');
    document.getElementById('currentAdminName').innerText = name;
    nav('dashboard');
}

function logout() {
    if(confirm("確定登出?")) auth.signOut().then(() => location.reload());
}

async function nav(tab) {
    currentTab = tab;
    document.querySelectorAll('.sidebar-link').forEach(el => {
        el.classList.toggle('active', el.dataset.tab === tab);
    });

    const container = document.getElementById('mainContent');
    container.innerHTML = '<div class="text-center text-gray-500 mt-20"><i class="fas fa-circle-notch fa-spin text-4xl mb-2"></i><br>讀取雲端資料庫...</div>';

    try {
        // 根據分頁讀取資料
        if(tab === 'dashboard') await renderDashboard(container);
        else if(tab === 'users') await renderUsers(container);
        else if(tab === 'war') await renderWar(container);
        else if(tab === 'battles') await renderBattles(container);
        else if(tab === 'missions') await renderMissions(container);
        else if(tab === 'approval') await renderApproval(container);
        else if(tab === 'items') await renderItems(container);
        else if(tab === 'crafting') await renderCrafting(container);
        else if(tab === 'skills') await renderSkills(container);
        else if(tab === 'titles') await renderTitles(container);
        else if(tab === 'rewards') await renderRewards(container);
    } catch (e) {
        console.error(e);
        container.innerHTML = `<div class="text-red-500 text-center mt-20">載入失敗<br>${e.message}</div>`;
    }
}

// ==========================================
// 4. 各功能模組 (CRUD)
// ==========================================

// >> DASHBOARD
async function renderDashboard(c) {
    const userSnap = await db.collection('players').get(); // 建議未來改用 aggregation queries
    const subSnap = await db.collection('submissions').where('status', '==', 'pending').get();
    
    let heron = 0, assoc = 0;
    const warDoc = await db.collection('system').doc('war').get();
    if(warDoc.exists) {
        heron = warDoc.data().scores?.night_heron || 0;
        assoc = warDoc.data().scores?.association || 0;
    }

    c.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">系統總覽</h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div class="panel-box p-4 border-l-4 border-blue-500">
                <div class="text-gray-400 text-xs">總玩家數</div>
                <div class="text-2xl font-bold text-white">${userSnap.size}</div>
            </div>
            <div class="panel-box p-4 border-l-4 border-yellow-500">
                <div class="text-gray-400 text-xs">待審核任務</div>
                <div class="text-2xl font-bold text-white">${subSnap.size}</div>
            </div>
            <div class="panel-box p-4 border-l-4 border-red-500">
                <div class="text-gray-400 text-xs">夜鷺積分</div>
                <div class="text-2xl font-bold text-white">${heron}</div>
            </div>
            <div class="panel-box p-4 border-l-4 border-green-500">
                <div class="text-gray-400 text-xs">協會積分</div>
                <div class="text-2xl font-bold text-white">${assoc}</div>
            </div>
        </div>
        <div class="text-center text-xs text-gray-600">Database Connected</div>
    `;
}

// >> USERS
// 全域變數，用來暫存讀取到的玩家列表，方便搜尋過濾
let cachedUsers = [];

async function renderUsers(c) {
    const snap = await db.collection('players').orderBy('createdAt', 'desc').limit(100).get();
    cachedUsers = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    c.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">玩家管理</h2>
            <div class="text-xs text-gray-500">顯示最新 100 筆</div>
        </div>
        <div class="panel-box overflow-hidden overflow-x-auto">
            <table class="w-full text-left">
                <thead>
                    <tr class="border-b border-gray-800 text-gray-500 text-xs uppercase">
                        <th class="p-3">玩家</th>
                        <th class="p-3">資料</th>
                        <th class="p-3">狀態</th>
                        <th class="p-3 text-right">權限操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${cachedUsers.map(u => {
                        // 狀態判斷邏輯
                        let statusBadge = '';
                        let actionBtn = '';

                        if (!u.activated) {
                            // 狀態 1: 待審核
                            statusBadge = '<span class="text-yellow-500 animate-pulse">● 待審核</span>';
                            actionBtn = `<button class="btn-user-action bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-500" data-id="${u.id}" data-type="activate">✅ 啟用帳號</button>`;
                        } else if (u.banned) {
                            // 狀態 2: 已停用
                            statusBadge = '<span class="text-red-500">● 已停用</span>';
                            actionBtn = `<button class="btn-user-action bg-gray-700 text-gray-300 px-3 py-1 rounded text-xs hover:bg-gray-600" data-id="${u.id}" data-type="unban">🔓 解除停用</button>`;
                        } else {
                            // 狀態 3: 正常
                            statusBadge = '<span class="text-green-500">● 正常</span>';
                            actionBtn = `<button class="btn-user-action bg-red-900/50 text-red-400 border border-red-900 px-3 py-1 rounded text-xs hover:bg-red-900 hover:text-white" data-id="${u.id}" data-type="ban">🚫 停用帳號</button>`;
                        }

                        return `
                        <tr class="border-b border-gray-800 hover:bg-gray-900/50">
                            <td class="p-3">
                                <div class="font-bold text-white">${u.name}</div>
                                <div class="text-[10px] text-gray-500">${u.id}</div>
                            </td>
                            <td class="p-3 text-xs">
                                <div class="flex gap-2">
                                    <span class="bg-gray-800 px-1 rounded">${u.faction || '-'}</span>
                                    <span class="bg-gray-800 px-1 rounded">${u.race || '-'}</span>
                                </div>
                                <div class="mt-1">
                                    ${u.plurkUrl ? `<a href="${u.plurkUrl}" target="_blank" class="text-orange-400 hover:underline">Plurk</a>` : ''}
                                    ${u.characterUrl ? ` | <a href="${u.characterUrl}" target="_blank" class="text-blue-400 hover:underline">角色卡</a>` : ''}
                                </div>
                            </td>
                            <td class="p-3 text-xs">${statusBadge}</td>
                            <td class="p-3 text-right">${actionBtn}</td>
                        </tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// [邏輯] 切換篩選狀態
window.setUserFilter = (status) => {
    userFilterStatus = status;
    updateFilterButtons();
    applyUserFilter();
};

// [UI] 更新按鈕樣式 (Highlight 當前選中的)
function updateFilterButtons() {
    const filters = ['all', 'pending', 'active', 'banned'];
    filters.forEach(f => {
        const btn = document.getElementById(`filter-${f}`);
        if(f === userFilterStatus) {
            btn.classList.add('border-white', 'bg-gray-700');
        } else {
            btn.classList.remove('border-white', 'bg-gray-700');
        }
    });
}

// [邏輯] 執行篩選並重新產生表格 HTML
window.applyUserFilter = () => {
    const search = document.getElementById('userSearchInput').value.toLowerCase();
    const tbody = document.getElementById('userTableBody');
    
    // 過濾資料
    const filtered = cachedUsers.filter(u => {
        // 1. 狀態篩選
        if (userFilterStatus === 'pending' && (u.activated || u.banned)) return false;
        if (userFilterStatus === 'active' && (!u.activated || u.banned)) return false;
        if (userFilterStatus === 'banned' && !u.banned) return false;
        
        // 2. 關鍵字搜尋 (ID 或 名稱)
        if (search && !u.name.toLowerCase().includes(search) && !u.id.toLowerCase().includes(search)) return false;
        
        return true;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-gray-500">無符合條件的玩家</td></tr>`;
        return;
    }

    // 產生表格 HTML
    tbody.innerHTML = filtered.map(u => `
        <tr class="border-b border-gray-800 hover:bg-gray-900/50 transition-colors group">
            <td class="p-3">
                <div class="flex items-center gap-3">
                    <img src="${u.avatar}" class="w-10 h-10 rounded object-cover bg-black border border-gray-700" onerror="this.src='https://placehold.co/100?text=?'">
                    <div>
                        <div class="font-bold text-white flex items-center gap-2">
                            ${u.name}
                            ${u.isAdmin ? '<span class="text-[10px] bg-purple-900 text-purple-200 px-1 rounded">ADMIN</span>' : ''}
                        </div>
                        <div class="text-[10px] text-gray-500 font-mono">${u.id.substring(0, 8)}...</div>
                    </div>
                </div>
            </td>

            <td class="p-3">
                <div class="flex flex-col gap-1 text-xs">
                    ${u.characterUrl && u.characterUrl !== '#' ? `<a href="${u.characterUrl}" target="_blank" class="text-blue-400 hover:text-blue-300 flex items-center gap-1"><i class="fas fa-file-alt"></i> 角色卡</a>` : '<span class="text-gray-600">無角色卡</span>'}
                    ${u.plurkUrl && u.plurkUrl !== '#' ? `<a href="${u.plurkUrl}" target="_blank" class="text-orange-400 hover:text-orange-300 flex items-center gap-1"><i class="fas fa-external-link-alt"></i> Plurk</a>` : '<span class="text-gray-600">無 Plurk</span>'}
                </div>
            </td>

            <td class="p-3">
                <div class="text-xs space-y-1">
                    <div class="flex items-center gap-2">
                        <span class="w-8 text-gray-500">陣營</span>
                        <select class="user-quick-update bg-gray-800 border border-gray-700 rounded px-1 py-0.5 text-gray-300" data-id="${u.id}" data-field="faction">
                            <option value="night_heron" ${u.faction==='night_heron'?'selected':''}>夜鷺</option>
                            <option value="association" ${u.faction==='association'?'selected':''}>協會</option>
                            <option value="anonymous" ${u.faction==='anonymous'?'selected':''}>流浪者</option>
                        </select>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="w-8 text-gray-500">種族</span>
                        <select class="user-quick-update bg-gray-800 border border-gray-700 rounded px-1 py-0.5 text-gray-300" data-id="${u.id}" data-field="race">
                            <option value="human" ${u.race==='human'?'selected':''}>人類</option>
                            <option value="esper" ${u.race==='esper'?'selected':''}>超能者</option>
                            <option value="corrupted" ${u.race==='corrupted'?'selected':''}>侵蝕者</option>
                        </select>
                    </div>
                </div>
            </td>

            <td class="p-3 text-xs">
                ${u.banned ? '<span class="text-red-500 font-bold"><i class="fas fa-ban"></i> 已停用</span>' : (u.activated ? '<span class="text-green-500 font-bold"><i class="fas fa-check"></i> 正常</span>' : '<span class="text-yellow-500 font-bold animate-pulse"><i class="fas fa-clock"></i> 待審核</span>')}
            </td>

            <td class="p-3 text-right">
                <div class="flex justify-end gap-2">
                    ${!u.activated ? 
                        // 改用 class="btn-user-activate"
                        `<button class="btn-user-activate btn-action bg-green-600 text-white hover:bg-green-500 shadow-lg shadow-green-900/50" data-id="${u.id}">
                            <i class="fas fa-user-check"></i> 啟用
                        </button>` : ''}
                    
                    ${u.banned ? 
                        // 改用 class="btn-user-ban" data-action="unlock"
                        `<button class="btn-user-ban btn-action bg-gray-700 text-gray-300 hover:bg-gray-600" data-id="${u.id}" data-action="unlock">
                            <i class="fas fa-unlock"></i> 解鎖
                        </button>` : 
                        // 改用 class="btn-user-ban" data-action="ban"
                        `<button class="btn-user-ban btn-action bg-red-900/30 text-red-400 border border-red-900 hover:bg-red-900 hover:text-white" data-id="${u.id}" data-action="ban">
                            <i class="fas fa-ban"></i> 停用
                        </button>`
                    }
                </div>
            </td>
        </tr>
    `).join('');
};

// [功能] 快速更新陣營/種族 (直接寫入 DB)
window.quickUpdateUser = async (uid, field, value) => {
    try {
        await db.collection('players').doc(uid).update({ [field]: value });
        // 更新快取，避免畫面跳掉
        const target = cachedUsers.find(u => u.id === uid);
        if(target) target[field] = value;
        // 可選：跳個小提示 (Toast)
    } catch(e) {
        alert("更新失敗：" + e.message);
    }
};

// [功能] 啟用玩家 (審核通過)
window.activateUser = async (uid) => {
    if(!confirm("確定要啟用此玩家帳號嗎？\n玩家將可以登入遊戲。")) return;
    
    try {
        await db.collection('players').doc(uid).update({ activated: true });
        // 成功後重新整理
        nav('users');
    } catch(e) {
        alert("啟用失敗：" + e.message);
    }
};

// [功能] 停用/解鎖玩家
window.toggleBan = async (uid, shouldBan) => {
    const action = shouldBan ? "停用" : "解鎖";
    if(!confirm(`確定要${action}此玩家帳號嗎？\n${shouldBan ? "玩家將無法登入。" : "玩家將恢復登入權限。"}`)) return;

    try {
        await db.collection('players').doc(uid).update({ banned: shouldBan });
        // 如果是停用，通常也要順便把 activated 設為 true 避免邏輯衝突，但這裡保持 banned 為最高優先級
        nav('users');
    } catch(e) {
        alert(`${action}失敗：` + e.message);
    }
// ... (保留前方的 Firebase 初始化與登入邏輯)

// >> USERS (玩家管理模組)
let cachedUsers = [];
let userFilterStatus = 'all';

async function renderUsers(c) {
    // 讀取最新 100 筆玩家資料
    const snap = await db.collection('players').orderBy('createdAt', 'desc').limit(100).get();
    cachedUsers = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    c.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">玩家管理</h2>
            <div class="flex gap-2">
                <input type="text" id="userSearchInput" placeholder="搜尋玩家名稱..." class="input-dark text-xs w-48" oninput="applyUserFilter()">
                <select id="userFilterSelect" class="input-dark text-xs" onchange="applyUserFilter()">
                    <option value="all">全部狀態</option>
                    <option value="pending">待審核</option>
                    <option value="active">正常</option>
                    <option value="banned">已停用</option>
                </select>
            </div>
        </div>
        <div class="panel-box overflow-hidden overflow-x-auto">
            <table class="w-full text-left">
                <thead>
                    <tr class="border-b border-gray-800 text-gray-500 text-xs uppercase">
                        <th class="p-3">玩家</th>
                        <th class="p-3">資料</th>
                        <th class="p-3">狀態</th>
                        <th class="p-3 text-right">操作</th>
                    </tr>
                </thead>
                <tbody id="userTableBody">
                    <!-- 由 applyUserFilter 填入內容 -->
                </tbody>
            </table>
        </div>
    `;
    applyUserFilter();
}

window.applyUserFilter = () => {
    const search = document.getElementById('userSearchInput').value.toLowerCase();
    const filter = document.getElementById('userFilterSelect').value;
    const tbody = document.getElementById('userTableBody');
    
    const filtered = cachedUsers.filter(u => {
        // 狀態篩選
        if (filter === 'pending' && u.activated) return false;
        if (filter === 'active' && (!u.activated || u.banned)) return false;
        if (filter === 'banned' && !u.banned) return false;
        
        // 搜尋篩選
        if (search && !u.name.toLowerCase().includes(search)) return false;
        
        return true;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-8 text-center text-gray-500">無符合條件的玩家</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(u => {
        let statusBadge = '';
        let actionBtn = '';

        if (!u.activated) {
            statusBadge = '<span class="text-yellow-500 animate-pulse font-bold">● 待審核</span>';
            actionBtn = `<button class="btn-user-action bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-500" data-id="${u.id}" data-type="activate">✅ 啟用帳號</button>`;
        } else if (u.banned) {
            statusBadge = '<span class="text-red-500 font-bold">● 已停用</span>';
            actionBtn = `<button class="btn-user-action bg-gray-700 text-gray-300 px-3 py-1 rounded text-xs hover:bg-gray-600" data-id="${u.id}" data-type="unban">🔓 解除停用</button>`;
        } else {
            statusBadge = '<span class="text-green-500 font-bold">● 正常</span>';
            actionBtn = `<button class="btn-user-action bg-red-900/50 text-red-400 border border-red-900 px-3 py-1 rounded text-xs hover:bg-red-900 hover:text-white" data-id="${u.id}" data-type="ban">🚫 停用帳號</button>`;
        }

        return `
        <tr class="border-b border-gray-800 hover:bg-gray-900/50">
            <td class="p-3">
                <div class="flex items-center gap-3">
                    <img src="${u.avatar}" class="w-8 h-8 rounded-full border border-gray-700 bg-black">
                    <div>
                        <div class="font-bold text-white text-sm">${u.name}</div>
                        <div class="text-[10px] text-gray-500">${u.id.substring(0,8)}...</div>
                    </div>
                </div>
            </td>
            <td class="p-3 text-xs">
                <div class="text-gray-400">${u.faction || '未定'} / ${u.race || '未定'}</div>
                <div class="mt-1">
                    ${u.plurkUrl ? `<a href="${u.plurkUrl}" target="_blank" class="text-orange-400 hover:underline">Plurk</a>` : ''}
                    ${u.characterUrl ? ` | <a href="${u.characterUrl}" target="_blank" class="text-blue-400 hover:underline">角色卡</a>` : ''}
                </div>
            </td>
            <td class="p-3 text-xs">${statusBadge}</td>
            <td class="p-3 text-right">${actionBtn}</td>
        </tr>`;
    }).join('');
};

// 統一的玩家操作監聽器 (置於檔案末尾或初始化區)
document.addEventListener('click', async function(e) {
    const btn = e.target.closest('.btn-user-action');
    if (!btn) return;

    const uid = btn.dataset.id;
    const type = btn.dataset.type;
    let confirmMsg = "確定要執行此操作嗎？";
    let updateData = {};

    if (type === 'activate') {
        confirmMsg = "確定要「啟用」此玩家帳號嗎？\n啟用後玩家即可登入遊戲。";
        updateData = { activated: true };
    } else if (type === 'ban') {
        confirmMsg = "確定要「停用」此玩家帳號嗎？";
        updateData = { banned: true };
    } else if (type === 'unban') {
        confirmMsg = "確定要「解除停用」此玩家帳號嗎？";
        updateData = { banned: false };
    }

    if (!confirm(confirmMsg)) return;

    try {
        btn.disabled = true;
        btn.innerText = "處理中...";
        await db.collection('players').doc(uid).update(updateData);
        
        // 為了更好的體驗，直接更新快取並重新渲染，不一定要 nav('users') 重新抓整份
        const idx = cachedUsers.findIndex(u => u.id === uid);
        if (idx !== -1) cachedUsers[idx] = { ...cachedUsers[idx], ...updateData };
        
        applyUserFilter();
        alert("操作成功！");
    } catch (err) {
        console.error("玩家操作失敗:", err);
        alert("操作失敗: " + err.message);
    } finally {
        btn.disabled = false;
    }
});

// ... (後續保留其他功能如 Items, Battles 等)
};

// >> ITEMS (複雜結構)
async function renderItems(c) {
    let query = db.collection('items');
    if(currentItemFilter !== 'all') query = query.where('faction', 'in', ['all', currentItemFilter]);
    
    const snap = await query.get();
    const items = snap.docs.map(d => ({id: d.id, ...d.data()}));

    c.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">道具資料庫</h2>
            <div class="flex gap-2">
                <select onchange="currentItemFilter=this.value;nav('items')" class="input-dark w-32 text-xs">
                    <option value="all" ${currentItemFilter==='all'?'selected':''}>全部</option>
                    <option value="night_heron" ${currentItemFilter==='night_heron'?'selected':''}>夜鷺</option>
                    <option value="association" ${currentItemFilter==='association'?'selected':''}>協會</option>
                </select>
                <button onclick="openItemModal('create')" class="btn-action btn-primary">+ 新增</button>
            </div>
        </div>
        <div class="panel-box overflow-hidden">
            <table>
                <thead><tr><th>名稱</th><th>類型</th><th>數值/效果</th><th>價格</th><th>操作</th></tr></thead>
                <tbody>
                    ${items.map(i => {
                        let stats = '-';
                        if(i.type==='weapon') stats = `ATK:${i.atk} (x${i.atkMult})`;
                        else if(i.type==='armor') stats = `DEF:${i.def} (x${i.defMult})`;
                        else if(i.type==='battle') stats = `${i.effects?.length||0}種效果`;
                        return `<tr>
                            <td><div class="font-bold text-white">${i.name}</div><div class="text-xs text-gray-500">${i.id}</div></td>
                            <td>${i.type}</td>
                            <td class="text-xs text-gray-400">${stats}</td>
                            <td class="text-yellow-500">$${i.price}</td>
                            <td>
                                <button onclick="deleteDoc('items','${i.id}')" class="text-red-500"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

window.openItemModal = (mode, itemId) => {
    tempEffectList = []; editingId = null;
    let i = { type: 'weapon', price: 100, faction: 'all', race: 'all', inShop: true };
    const newId = 'i_' + Date.now();

    openModal(`
        <h3 class="text-xl font-bold mb-4">新增道具</h3>
        <div class="grid grid-cols-2 gap-4 text-xs">
            <div><label>ID</label><input type="text" id="niId" class="input-dark" value="${newId}"></div>
            <div><label>名稱</label><input type="text" id="niName" class="input-dark"></div>
            <div><label>類型</label><select id="niType" class="input-dark" onchange="toggleItemInputs()">
                <option value="weapon">武器</option><option value="armor">防具</option><option value="battle">戰鬥道具</option><option value="material">素材</option>
            </select></div>
            <div><label>價格</label><input type="number" id="niPrice" class="input-dark" value="100"></div>
            
            <div id="combatStats" class="col-span-2 border border-gray-700 p-2 rounded">
                <div class="font-bold mb-2 text-orange-500">數值設定</div>
                <div class="grid grid-cols-2 gap-2">
                    <div><label>基礎值</label><input type="number" id="niBaseVal" class="input-dark" value="0"></div>
                    <div><label>倍率</label><input type="number" step="0.1" id="niMult" class="input-dark" value="1.0"></div>
                    <div class="col-span-2"><label>浮動值 (如 1D3)</label><input type="text" id="niDiceVal" class="input-dark"></div>
                </div>
            </div>

            <div id="battleStats" class="col-span-2 border border-gray-700 p-2 rounded hidden">
                <div class="font-bold mb-2 text-red-500">戰鬥效果</div>
                <div class="mb-2"><label>持續回合</label><input type="number" id="niDuration" class="input-dark" value="0"></div>
                <div id="effectListDisplay" class="bg-black p-2 rounded mb-2 min-h-[30px]"></div>
                <div class="bg-gray-800 p-2 rounded flex gap-2">
                    <select id="newEffType" class="input-dark w-1/3"><option value="heal">回復</option><option value="dmg">傷害</option><option value="atk_buff">攻Buff</option><option value="def_buff">防Buff</option></select>
                    <input type="number" id="newEffVal" class="input-dark w-1/3" placeholder="值">
                    <button onclick="addEffectToTemp()" class="btn-action bg-gray-600 text-white">加入</button>
                </div>
            </div>

            <div><label>陣營</label><select id="niFaction" class="input-dark"><option value="all">不限</option><option value="night_heron">夜鷺</option><option value="association">協會</option></select></div>
            <div><label>種族</label><select id="niRace" class="input-dark"><option value="all">不限</option><option value="human">人類</option><option value="esper">超能者</option></select></div>
            <div class="col-span-2"><label><input type="checkbox" id="niShop" checked> 上架</label></div>
        </div>
        <div class="flex justify-end mt-4"><button onclick="saveItem()" class="btn-action btn-primary">儲存</button></div>
    `);
};

window.toggleItemInputs = () => {
    const type = document.getElementById('niType').value;
    document.getElementById('combatStats').classList.toggle('hidden', !['weapon','armor'].includes(type));
    document.getElementById('battleStats').classList.toggle('hidden', type !== 'battle');
};

window.addEffectToTemp = () => {
    const type = document.getElementById('newEffType').value;
    const val = parseFloat(document.getElementById('newEffVal').value);
    if(isNaN(val)) return;
    tempEffectList.push({type, val});
    renderEffectList();
};

window.renderEffectList = () => {
    const el = document.getElementById('effectListDisplay');
    el.innerHTML = tempEffectList.map((e,i) => `<span class="bg-gray-700 px-1 rounded text-[10px] mr-1">${e.type}:${e.val} <span onclick="tempEffectList.splice(${i},1);renderEffectList()" class="cursor-pointer text-red-400">x</span></span>`).join('');
};

window.saveItem = async () => {
    const id = document.getElementById('niId').value;
    if(!id) return alert("ID 為必填");
    
    const type = document.getElementById('niType').value;
    const item = {
        name: document.getElementById('niName').value,
        type: type,
        price: parseInt(document.getElementById('niPrice').value),
        faction: document.getElementById('niFaction').value,
        race: document.getElementById('niRace').value,
        inShop: document.getElementById('niShop').checked
    };

    if(['weapon','armor'].includes(type)) {
        const base = parseInt(document.getElementById('niBaseVal').value);
        const mult = parseFloat(document.getElementById('niMult').value);
        item.diceVal = document.getElementById('niDiceVal').value;
        if(type==='weapon') { item.atk = base; item.atkMult = mult; }
        else { item.def = base; item.defMult = mult; }
    } else if(type === 'battle') {
        item.duration = parseInt(document.getElementById('niDuration').value);
        item.effects = [...tempEffectList];
    }

    await db.collection('items').doc(id).set(item);
    closeModal();
    nav('items');
};


// >> BATTLES
async function renderBattles(c) {
    const snap = await db.collection('battles').orderBy('createdAt', 'desc').get();
    const battles = snap.docs.map(d => ({id: d.id, ...d.data()}));
    const active = battles.find(b => b.status === 'active');

    let activeHtml = active ? `
        <div class="panel-box p-6 mb-6 border-l-4 border-green-500">
            <div class="flex justify-between items-start">
                <div>
                    <h3 class="text-xl font-bold text-white">${active.name}</h3>
                    <div class="text-xs text-gray-400 mt-1">ID: ${active.id}</div>
                </div>
                <button onclick="closeBattle('${active.id}')" class="btn-action btn-danger">結束戰役</button>
            </div>
            <div class="grid grid-cols-2 gap-4 mt-4">
                <div class="bg-red-900/20 p-2 rounded border border-red-900">
                    <div class="flex justify-between mb-2"><span class="text-red-500">夜鷺災獸</span> <button onclick="addBeast('${active.id}','night_heron')" class="text-xs bg-red-900 px-2 rounded">+</button></div>
                    ${(active.beasts?.night_heron||[]).map((b,i)=>`<div class="text-xs flex justify-between bg-black p-1 mb-1 rounded"><span>${b.name}</span><span onclick="removeBeast('${active.id}','night_heron',${i})" class="cursor-pointer text-red-500">x</span></div>`).join('')}
                </div>
                <div class="bg-blue-900/20 p-2 rounded border border-blue-900">
                    <div class="flex justify-between mb-2"><span class="text-blue-500">協會災獸</span> <button onclick="addBeast('${active.id}','association')" class="text-xs bg-blue-900 px-2 rounded">+</button></div>
                    ${(active.beasts?.association||[]).map((b,i)=>`<div class="text-xs flex justify-between bg-black p-1 mb-1 rounded"><span>${b.name}</span><span onclick="removeBeast('${active.id}','association',${i})" class="cursor-pointer text-red-500">x</span></div>`).join('')}
                </div>
            </div>
        </div>
    ` : `<div class="panel-box p-10 text-center mb-6"><button onclick="createBattle()" class="btn-action bg-orange-600 px-6 py-2">開啟新戰場</button></div>`;

    c.innerHTML = `<h2 class="text-2xl font-bold mb-6 text-white">共鬥戰場</h2>${activeHtml}`;
}

window.createBattle = () => {
    const name = prompt("戰場名稱：");
    if(!name) return;
    const id = 'b_' + Date.now();
    // 關閉舊的
    db.collection('battles').where('status','==','active').get().then(s => s.forEach(d => d.ref.update({status:'ended'})));
    
    db.collection('battles').doc(id).set({
        name, status: 'active', createdAt: new Date().toISOString(),
        beasts: { night_heron: [], association: [] }
    }).then(() => nav('battles'));
};

window.closeBattle = async (id) => {
    if(confirm("結束?")) {
        await db.collection('battles').doc(id).update({status: 'ended'});
        nav('battles');
    }
};

window.addBeast = (bid, faction) => {
    const name = prompt("災獸名稱:");
    const hp = parseInt(prompt("HP:", "10000"));
    const atkStr = prompt("攻擊公式 (如 50+1d10):", "50+1d10");
    if(!name) return;
    
    // Firestore array update 需要先讀再寫 (因為是巢狀物件)
    db.collection('battles').doc(bid).get().then(doc => {
        const data = doc.data();
        const beast = { id: 'm_'+Date.now(), name, hp, maxHp: hp, atkStr, img: 'https://placehold.co/100?text=Beast' };
        data.beasts[faction].push(beast);
        doc.ref.update({beasts: data.beasts}).then(() => nav('battles'));
    });
};

window.removeBeast = (bid, faction, idx) => {
    if(!confirm("移除?")) return;
    db.collection('battles').doc(bid).get().then(doc => {
        const data = doc.data();
        data.beasts[faction].splice(idx, 1);
        doc.ref.update({beasts: data.beasts}).then(() => nav('battles'));
    });
};


// >> MISSIONS
async function renderMissions(c) {
    const snap = await db.collection('missions').get();
    const missions = snap.docs.map(d => ({id: d.id, ...d.data()}));

    c.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">任務列表</h2>
            <button onclick="openMissionModal()" class="btn-action btn-primary">+ 新增</button>
        </div>
        <div class="panel-box overflow-hidden">
            <table>
                <thead><tr><th>標題</th><th>類別</th><th>獎勵</th><th>操作</th></tr></thead>
                <tbody>
                    ${missions.map(m => `<tr><td>${m.title}</td><td>${m.category}</td><td class="text-yellow-500">$${m.money} H${m.honor}</td><td><button onclick="deleteDoc('missions','${m.id}')" class="text-red-500"><i class="fas fa-trash"></i></button></td></tr>`).join('')}
                </tbody>
            </table>
        </div>
    `;
}

window.openMissionModal = () => {
    openModal(`
        <h3 class="text-xl font-bold mb-4">新增任務</h3>
        <div class="grid grid-cols-2 gap-4 text-xs">
            <div class="col-span-2"><label>標題</label><input type="text" id="nmTitle" class="input-dark"></div>
            <div><label>ID (數字)</label><input type="number" id="nmId" class="input-dark" value="${Date.now()}"></div>
            <div><label>類別</label><select id="nmCat" class="input-dark"><option value="main_normal">主線-一般</option><option value="side_normal">支線-一般</option></select></div>
            <div class="col-span-2"><label>描述</label><textarea id="nmDesc" class="input-dark h-20"></textarea></div>
            <div><label>金錢</label><input type="number" id="nmMoney" class="input-dark" value="100"></div>
            <div><label>榮譽</label><input type="number" id="nmHonor" class="input-dark" value="10"></div>
            <div><label>道具ID</label><input type="text" id="nmItem" class="input-dark"></div>
            <div><label><input type="checkbox" id="nmOneTime"> 單次</label></div>
        </div>
        <div class="mt-4 text-right"><button onclick="saveMission()" class="btn-action btn-primary">建立</button></div>
    `);
};

window.saveMission = async () => {
    const id = document.getElementById('nmId').value;
    const data = {
        id: parseInt(id),
        title: document.getElementById('nmTitle').value,
        category: document.getElementById('nmCat').value,
        desc: document.getElementById('nmDesc').value,
        money: parseInt(document.getElementById('nmMoney').value),
        honor: parseInt(document.getElementById('nmHonor').value),
        item: document.getElementById('nmItem').value,
        oneTime: document.getElementById('nmOneTime').checked,
        needsApproval: false
    };
    await db.collection('missions').doc(id).set(data);
    closeModal(); nav('missions');
};


// >> APPROVAL
async function renderApproval(c) {
    const snap = await db.collection('submissions').where('status','==','pending').get();
    if(snap.empty) return c.innerHTML = `<h2 class="text-2xl font-bold mb-6 text-white">審核</h2><div class="text-gray-500 text-center mt-10">無待審核項目</div>`;
    
    const subs = snap.docs.map(d => ({id: d.id, ...d.data()}));
    c.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">審核 (${subs.length})</h2>
        <div class="grid gap-4">
            ${subs.map(s => `
                <div class="panel-box p-4 flex justify-between items-start">
                    <div>
                        <div class="text-orange-500 font-bold">${s.missionTitle}</div>
                        <div class="text-xs text-gray-400">玩家: ${s.userName}</div>
                        <a href="${s.url}" target="_blank" class="text-blue-400 text-xs hover:underline">查看連結</a>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="approveSub('${s.id}')" class="btn-action bg-green-600 text-white">通過</button>
                        <button onclick="rejectSub('${s.id}')" class="btn-action bg-red-600 text-white">駁回</button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

window.approveSub = async (sid) => {
    // 1. 讀取 submission
    const subRef = db.collection('submissions').doc(sid);
    const subDoc = await subRef.get();
    const sub = subDoc.data();
    
    // 2. 發放獎勵
    const pRef = db.collection('players').doc(sub.userId);
    await db.runTransaction(async (t) => {
        const pDoc = await t.get(pRef);
        if(!pDoc.exists) return;
        
        // 讀取任務資料以確認獎勵 (這裡簡化，直接信任 submission 裡的 snapshot 或是重讀 missions)
        const missionDoc = await db.collection('missions').doc(String(sub.missionId)).get();
        const m = missionDoc.data();

        const pData = pDoc.data();
        const newMoney = (pData.money || 0) + (m.money || 0);
        const newHonor = (pData.honor || 0) + (m.honor || 0);
        // Add completed
        let completed = pData.completedMissions || [];
        if(!Array.isArray(completed)) completed = []; // Fix legacy
        completed.push(m.id);

        t.update(pRef, { money: newMoney, honor: newHonor, completedMissions: completed });
        t.update(subRef, { status: 'approved', reviewedAt: new Date().toISOString() });
    });
    
    nav('approval');
};

window.rejectSub = async (sid) => {
    await db.collection('submissions').doc(sid).update({ status: 'rejected' });
    nav('approval');
};


// >> WAR, CRAFTING, SKILLS, TITLES, REWARDS
// 這些功能結構類似，這裡實作關鍵的 War 和 Rewards，其他與 Items 類似

async function renderWar(c) {
    const doc = await db.collection('system').doc('war').get();
    const data = doc.exists ? doc.data() : { season: 'S1', scores: { night_heron: 0, association: 0 } };

    c.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">戰局</h2>
        <div class="panel-box p-6">
            <h3 class="text-orange-500 text-xl mb-4">賽季: ${data.season}</h3>
            <div class="grid grid-cols-2 gap-4">
                <div><label class="text-xs">夜鷺積分</label><input type="number" id="wScoreH" class="input-dark" value="${data.scores?.night_heron||0}"></div>
                <div><label class="text-xs">協會積分</label><input type="number" id="wScoreA" class="input-dark" value="${data.scores?.association||0}"></div>
            </div>
            <button onclick="updateWarScore()" class="btn-action btn-primary w-full mt-4">更新積分</button>
            <hr class="border-gray-800 my-4">
            <button onclick="endSeason('${data.season}')" class="btn-action btn-danger w-full">結算賽季</button>
        </div>
    `;
}

window.updateWarScore = async () => {
    const h = parseInt(document.getElementById('wScoreH').value);
    const a = parseInt(document.getElementById('wScoreA').value);
    await db.collection('system').doc('war').set({ scores: { night_heron: h, association: a } }, { merge: true });
    alert("Updated");
};

window.endSeason = async (curr) => {
    if(!confirm("結算?")) return;
    const next = "S" + (parseInt(curr.substring(1)) + 1);
    await db.collection('system').doc('war').update({ season: next, scores: { night_heron: 0, association: 0 } });
    nav('war');
};

// >> REWARDS (Mass Update)
async function renderRewards(c) {
    const items = (await db.collection('items').get()).docs.map(d=>d.data());
    
    c.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 text-white">發放獎勵</h2>
        <div class="grid grid-cols-2 gap-6">
            <div class="panel-box p-6">
                <h3 class="font-bold text-orange-500 mb-4">條件</h3>
                <div class="space-y-2 text-xs">
                    <div><label>陣營</label><select id="rfFaction" class="input-dark"><option value="all">全體</option><option value="night_heron">夜鷺</option><option value="association">協會</option></select></div>
                </div>
                <button onclick="filterRewardUsers()" class="btn-action bg-blue-900 w-full mt-4">篩選</button>
                <div id="rwResult" class="text-xs text-gray-500 mt-2">...</div>
            </div>
            <div class="panel-box p-6">
                <h3 class="font-bold text-green-500 mb-4">內容</h3>
                <div class="space-y-2 text-xs">
                    <div><label>金錢</label><input type="number" id="rwMoney" class="input-dark" value="0"></div>
                    <div><label>物品</label><select id="rwItem" class="input-dark"><option value="">無</option>${items.map(i=>`<option value="${i.id}">${i.name}</option>`).join('')}</select></div>
                    <button onclick="sendRewards()" class="btn-action btn-primary w-full mt-4">發送</button>
                </div>
            </div>
        </div>
    `;
}

let targetUsers = [];
window.filterRewardUsers = async () => {
    const faction = document.getElementById('rfFaction').value;
    let q = db.collection('players');
    if(faction !== 'all') q = q.where('faction', '==', faction);
    
    const snap = await q.get();
    targetUsers = snap.docs.map(d => d.id);
    document.getElementById('rwResult').innerText = `選中 ${targetUsers.length} 人`;
};

window.sendRewards = async () => {
    if(!targetUsers.length) return alert("無對象");
    if(!confirm(`發送給 ${targetUsers.length} 人?`)) return;
    
    const money = parseInt(document.getElementById('rwMoney').value);
    const item = document.getElementById('rwItem').value;
    
    const batch = db.batch();
    targetUsers.forEach(uid => {
        const ref = db.collection('players').doc(uid);
        const update = {};
        if(money) update.money = firebase.firestore.FieldValue.increment(money);
        if(item) update[`inventory.${item}`] = firebase.firestore.FieldValue.increment(1);
        batch.update(ref, update);
    });
    
    await batch.commit();
    alert("發送完成");
};

// 通用刪除
window.deleteDoc = async (col, id) => {
    if(confirm("刪除?")) {
        await db.collection(col).doc(id).delete();
        nav(col === 'submissions' ? 'approval' : col); // special case redirect
    }
};
// >> CRAFTING (合成配方)
async function renderCrafting(c) {
    // 1. 同時抓取配方與道具 (為了顯示名稱而不是 ID)
    const [recipeSnap, itemSnap] = await Promise.all([
        db.collection('recipes').get(),
        db.collection('items').get()
    ]);
    
    const recipes = recipeSnap.docs.map(d => ({id: d.id, ...d.data()}));
    const items = itemSnap.docs.map(d => ({id: d.id, ...d.data()}));
    
    // 建立 ID -> Name 的對照表
    const nameMap = {};
    items.forEach(i => nameMap[i.id] = i.name);
    const getName = (id) => nameMap[id] || id;

    // 將 items 存為全域變數供 Modal 使用
    window.cachedItems = items;

    c.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">配方管理</h2>
            <button onclick="openRecipeModal('create')" class="btn-action btn-primary">+ 新增配方</button>
        </div>
        <div class="panel-box overflow-hidden">
            <table>
                <thead><tr><th>素材 A</th><th>素材 B</th><th>合成結果</th><th>操作</th></tr></thead>
                <tbody>
                    ${recipes.map(r => `
                        <tr>
                            <td class="text-gray-400">${getName(r.item1)}</td>
                            <td class="text-gray-400">${getName(r.item2)}</td>
                            <td class="text-orange-500 font-bold">${getName(r.result)} <span class="text-xs text-gray-600">(${r.result})</span></td>
                            <td>
                                <button onclick="deleteDoc('recipes','${r.id}')" class="text-red-500"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

window.openRecipeModal = () => {
    // 產生道具下拉選單 HTML
    const options = window.cachedItems.map(i => `<option value="${i.id}">[${i.type}] ${i.name}</option>`).join('');
    
    openModal(`
        <h3 class="text-xl font-bold mb-4">新增合成配方</h3>
        <div class="space-y-4 text-xs">
            <div>
                <label>素材 1</label>
                <select id="nrItem1" class="input-dark">${options}</select>
            </div>
            <div class="text-center text-gray-500">+</div>
            <div>
                <label>素材 2</label>
                <select id="nrItem2" class="input-dark">${options}</select>
            </div>
            <div class="text-center text-orange-500"><i class="fas fa-arrow-down"></i></div>
            <div>
                <label>合成結果</label>
                <select id="nrResult" class="input-dark">${options}</select>
            </div>
        </div>
        <div class="mt-6 text-right">
            <button onclick="saveRecipe()" class="btn-action btn-primary">儲存配方</button>
        </div>
    `);
};

window.saveRecipe = async () => {
    const id = 'r_' + Date.now();
    const data = {
        item1: document.getElementById('nrItem1').value,
        item2: document.getElementById('nrItem2').value,
        result: document.getElementById('nrResult').value
    };
    
    if(data.item1 === data.item2) return alert("素材不能相同");
    
    await db.collection('recipes').doc(id).set(data);
    closeModal();
    nav('crafting');
};


// >> SKILLS (技能管理)
async function renderSkills(c) {
    const snap = await db.collection('skills').get();
    const skills = snap.docs.map(d => ({id: d.id, ...d.data()}));

    // 格式化效果文字
    const fmtEff = (effs) => {
        if(!effs) return '-';
        return effs.map(e => {
            if(e.type==='prob_dmg') return `機率傷[${e.probList.length}組]`;
            return `${e.type}:${e.val}`;
        }).join(', ');
    };

    c.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">技能平衡</h2>
            <button onclick="openSkillModal()" class="btn-action btn-primary">+ 新增技能</button>
        </div>
        <div class="panel-box overflow-hidden">
            <table>
                <thead><tr><th>名稱</th><th>綁定 (陣營/種族)</th><th>CD</th><th>效果</th><th>操作</th></tr></thead>
                <tbody>
                    ${skills.map(s => `
                        <tr>
                            <td class="font-bold text-white">${s.name}</td>
                            <td class="text-xs text-gray-400">${s.faction} / ${s.race}</td>
                            <td class="text-mono">${s.cd}s</td>
                            <td class="text-xs text-blue-300">${fmtEff(s.effects)}</td>
                            <td><button onclick="deleteDoc('skills','${s.id}')" class="text-red-500"><i class="fas fa-trash"></i></button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

window.openSkillModal = () => {
    tempEffectList = []; // 重置效果暫存
    
    openModal(`
        <h3 class="text-xl font-bold mb-4">新增技能</h3>
        <div class="grid grid-cols-2 gap-4 text-xs">
            <div><label>技能名稱</label><input type="text" id="nsName" class="input-dark"></div>
            <div><label>冷卻時間 (秒)</label><input type="number" id="nsCD" class="input-dark" value="20"></div>
            
            <div>
                <label>綁定陣營</label>
                <select id="nsFaction" class="input-dark">
                    <option value="night_heron">夜鷺</option>
                    <option value="association">協會</option>
                    <option value="anonymous">流浪者</option>
                </select>
            </div>
            <div>
                <label>綁定種族</label>
                <select id="nsRace" class="input-dark">
                    <option value="human">人類</option>
                    <option value="esper">超能者</option>
                    <option value="corrupted">侵蝕者</option>
                </select>
            </div>

            <div class="col-span-2 border border-gray-700 p-2 rounded">
                <div class="font-bold mb-2 text-blue-400">技能效果組合</div>
                <div id="effectListDisplay" class="bg-black p-2 rounded mb-2 min-h-[30px] flex flex-wrap"></div>
                
                <div class="bg-gray-800 p-2 rounded flex gap-2">
                    <select id="newEffType" class="input-dark w-1/3">
                        <option value="atk_buff">攻擊倍率UP</option>
                        <option value="def_buff">防禦倍率UP</option>
                        <option value="heal">立即恢復</option>
                        <option value="invincible">無敵回合</option>
                        <option value="heal_atk">吸血攻擊</option>
                    </select>
                    <input type="number" step="0.1" id="newEffVal" class="input-dark w-1/3" placeholder="數值">
                    <button onclick="addEffectToTemp()" class="btn-action bg-gray-600 text-white">加入</button>
                </div>
            </div>
        </div>
        <div class="mt-4 text-right">
            <button onclick="saveSkill()" class="btn-action btn-primary">建立技能</button>
        </div>
    `);
    renderEffectList(); // 確保初始顯示為空
};

window.saveSkill = async () => {
    const id = 's_' + Date.now();
    const data = {
        name: document.getElementById('nsName').value,
        cd: parseInt(document.getElementById('nsCD').value),
        faction: document.getElementById('nsFaction').value,
        race: document.getElementById('nsRace').value,
        effects: [...tempEffectList] // 複製暫存陣列
    };
    
    if(!data.name) return alert("名稱必填");
    
    await db.collection('skills').doc(id).set(data);
    closeModal();
    nav('skills');
};


// >> TITLES (稱號管理)
async function renderTitles(c) {
    // 這裡原本有誤植多餘代碼，已修正
    const [titleSnap, itemSnap] = await Promise.all([
        db.collection('titles').get(),
        db.collection('items').get()
    ]);
    
    const titles = titleSnap.docs.map(d => ({id: d.id, ...d.data()}));
    
    // 建立道具 ID -> Name 對照表
    const itemMap = {};
    itemSnap.forEach(d => itemMap[d.id] = d.data().name);

    // 翻譯條件文字
    const fmtCond = (c) => {
        if(!c) return '無條件';
        const txt = {
            mission_count: `繳交任務 >= ${c.val} 篇`,
            honor: `榮譽 >= ${c.val}`,
            money: `金錢 >= ${c.val}`,
            battle_count: `共鬥 >= ${c.val} 場`,
            item_use: `使用 [${itemMap[c.itemId]||c.itemId}] >= ${c.val} 次`,
            has_item: `持有 [${itemMap[c.itemId]||c.itemId}]`,
            manual_only: `限手動發放`
        };
        return txt[c.type] || c.type;
    };

    // 儲存 items 供 modal 用
    window.cachedItemsForTitle = itemSnap.docs.map(d => ({id: d.id, name: d.data().name, type: d.data().type}));

    c.innerHTML = `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">稱號設定</h2>
            <button onclick="openTitleModal()" class="btn-action btn-primary">+ 新增稱號</button>
        </div>
        <div class="panel-box overflow-hidden">
            <table>
                <thead><tr><th>稱號名稱</th><th>獲取條件</th><th>操作</th></tr></thead>
                <tbody>
                    ${titles.map(t => `
                        <tr>
                            <td class="text-orange-400 font-bold">[ ${t.name} ]</td>
                            <td class="text-xs text-gray-400 font-mono">${fmtCond(t.conditionObj)}</td>
                            <td><button onclick="deleteDoc('titles','${t.id}')" class="text-red-500"><i class="fas fa-trash"></i></button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

window.openTitleModal = () => {
    // 預備道具選項
    const itemOpts = window.cachedItemsForTitle.map(i => `<option value="${i.id}">[${i.type}] ${i.name}</option>`).join('');

    openModal(`
        <h3 class="text-xl font-bold mb-4">新增稱號</h3>
        <div class="space-y-4 text-xs">
            <div><label>稱號名稱</label><input type="text" id="ntName" class="input-dark"></div>
            
            <div>
                <label>觸發條件類型</label>
                <select id="ntType" class="input-dark" onchange="toggleTitleInputs()">
                    <option value="manual_only">僅限手動發放</option>
                    <option value="mission_count">任務數量達標</option>
                    <option value="honor">榮譽點數達標</option>
                    <option value="money">持有金錢達標</option>
                    <option value="battle_count">共鬥次數達標</option>
                    <option value="item_use">使用道具次數</option>
                    <option value="has_item">獲得特定道具</option>
                </select>
            </div>

            <div id="grpVal" class="hidden">
                <label>目標數值 (次數/金額)</label>
                <input type="number" id="ntVal" class="input-dark" value="1">
            </div>
            
            <div id="grpItem" class="hidden">
                <label>指定道具</label>
                <select id="ntItemId" class="input-dark">${itemOptions}</select>
            </div>

            <button onclick="saveTitle()" class="btn-action btn-primary w-full mt-4">儲存設定</button>
        </div>
    `);
    // 為了使用 itemOptions 變數，重新生成一次
    const sel = document.getElementById('ntItemId');
    if(sel) sel.innerHTML = window.cachedItemsForTitle.map(i => `<option value="${i.id}">[${i.type}] ${i.name}</option>`).join('');
};

window.toggleTitleInputs = () => {
    const type = document.getElementById('ntType').value;
    const grpVal = document.getElementById('grpVal');
    const grpItem = document.getElementById('grpItem');
    
    grpVal.classList.add('hidden');
    grpItem.classList.add('hidden');

    if(['mission_count','honor','money','battle_count','item_use'].includes(type)) {
        grpVal.classList.remove('hidden');
    }
    if(['item_use','has_item'].includes(type)) {
        grpItem.classList.remove('hidden');
    }
};

window.saveTitle = async () => {
    const id = 't_' + Date.now();
    const type = document.getElementById('ntType').value;
    const data = {
        name: document.getElementById('ntName').value,
        conditionObj: { type: type }
    };
    
    if(['mission_count','honor','money','battle_count','item_use'].includes(type)) {
        data.conditionObj.val = parseInt(document.getElementById('ntVal').value);
    }
    if(['item_use','has_item'].includes(type)) {
        data.conditionObj.itemId = document.getElementById('ntItemId').value;
    }

    if(!data.name) return alert("名稱必填");

    await db.collection('titles').doc(id).set(data);
    closeModal();
    nav('titles');
};

window.activateUser = async function(uid) {
    console.log("嘗試啟用玩家:", uid); // 除錯訊息
    if(!confirm("確定要啟用此玩家帳號嗎？\n玩家將可以登入遊戲。")) return;
    
    try {
        await db.collection('players').doc(uid).update({ activated: true });
        // 重新讀取列表以更新畫面
        nav('users');
        alert("啟用成功！");
    } catch(e) {
        console.error(e);
        alert("啟用失敗：" + e.message);
    }
};

// 2. 停用/解鎖玩家
window.toggleBan = async function(uid, shouldBan) {
    const action = shouldBan ? "停用" : "解鎖";
    console.log(`嘗試${action}玩家:`, uid); // 除錯訊息

    if(!confirm(`確定要${action}此玩家帳號嗎？`)) return;

    try {
        await db.collection('players').doc(uid).update({ banned: shouldBan });
        nav('users');
    } catch(e) {
        console.error(e);
        alert(`${action}失敗：` + e.message);
    }
};

// 3. 快速更新陣營/種族
window.quickUpdateUser = async function(uid, field, value) {
    console.log("更新玩家資料:", uid, field, value); // 除錯訊息
    try {
        await db.collection('players').doc(uid).update({ [field]: value });
    } catch(e) {
        console.error(e);
        alert("更新失敗：" + e.message);
    }
};

document.addEventListener('click', async function(e) {
    
    // A. 處理「啟用」按鈕
    const activateBtn = e.target.closest('.btn-user-activate');
    if (activateBtn) {
        const uid = activateBtn.dataset.id;
        console.log("偵測到啟用點擊:", uid);
        
        if(!confirm("確定要啟用此玩家帳號嗎？")) return;
        
        try {
            await db.collection('players').doc(uid).update({ activated: true });
            nav('users'); // 重新整理列表
            alert("啟用成功！");
        } catch(err) {
            alert("錯誤: " + err.message);
        }
        return;
    }

    // B. 處理「停用/解鎖」按鈕
    const banBtn = e.target.closest('.btn-user-ban');
    if (banBtn) {
        const uid = banBtn.dataset.id;
        const action = banBtn.dataset.action; // 'ban' or 'unlock'
        const isBan = action === 'ban';
        
        if(!confirm(`確定要${isBan ? '停用' : '解鎖'}此帳號嗎？`)) return;

        try {
            await db.collection('players').doc(uid).update({ banned: isBan });
            nav('users');
            alert(isBan ? "已停用" : "已解鎖");
        } catch(err) {
            alert("錯誤: " + err.message);
        }
        return;
    }
});

// 2. 監聽所有「變更」事件 (處理下拉選單)
document.addEventListener('change', async function(e) {
    
    // C. 處理「快速更新」下拉選單
    if (e.target.classList.contains('user-quick-update')) {
        const uid = e.target.dataset.id;
        const field = e.target.dataset.field; // 'race' or 'faction'
        const value = e.target.value;
        
        console.log(`快速更新: ${uid} -> ${field} = ${value}`);
        
        try {
            await db.collection('players').doc(uid).update({ [field]: value });
            // 更新本地快取，避免搜尋時資料跳回舊的
            const target = cachedUsers.find(u => u.id === uid);
            if(target) target[field] = value;
            
            // 可以在這裡加個小提示 (Toast)，目前先安靜更新
        } catch(err) {
            alert("更新失敗: " + err.message);
            nav('users'); // 失敗就重整回原樣
        }
    }
});

document.addEventListener('click', async function(e) {
    // 檢查是否點擊了「玩家操作按鈕」
    const btn = e.target.closest('.btn-user-action');
    if (!btn) return;

    // 取得按鈕上的資料
    const uid = btn.dataset.id;
    const type = btn.dataset.type; // activate, ban, unban

    console.log(`執行操作: ${type} 對象: ${uid}`);

    if (!confirm("確定要執行此操作嗎？")) return;

    try {
        if (type === 'activate') {
            await db.collection('players').doc(uid).update({ activated: true });
            alert("✅ 帳號已啟用");
        } 
        else if (type === 'ban') {
            await db.collection('players').doc(uid).update({ banned: true });
            alert("🚫 帳號已停用");
        } 
        else if (type === 'unban') {
            await db.collection('players').doc(uid).update({ banned: false });
            alert("🔓 帳號已解鎖");
        }
        
        // 操作成功後，重新讀取列表
        nav('users');

    } catch (err) {
        console.error(err);
        alert("❌ 操作失敗: " + err.message);
    }
});