/**
 * سیستم مدیریت عناوین و افتخارات - نسخه PRO 2026
 */

// ۱. تعریف مقادیر وزنی برای مرتب‌سازی (قهرمانی ارزش بیشتری دارد)
const TITLE_WEIGHTS = {
    'champion': 100,      // قهرمانی
    'runner_up': 10,     // نایب قهرمانی
    'third_place': 1     // مقام سوم
};

const TITLE_LABELS = {
    'champion': '🥇 قهرمانی',
    'runner_up': '🥈 نایب قهرمانی',
    'third_place': '🥉 مقام سوم'
};

// ۲. افزودن تب جدید به رابط کاربری
document.addEventListener('DOMContentLoaded', () => {
    const tabsContainer = document.querySelector('.tabs');
    if (tabsContainer) {
        const titleTab = document.createElement('div');
        titleTab.className = 'tab-item';
        titleTab.onclick = (e) => switchTab('titles', e);
        titleTab.innerHTML = `<span class="icon">🎖️</span> تالار افتخارات`;
        tabsContainer.appendChild(titleTab);
    }

    const mainUI = document.getElementById('mainUI');
    if (mainUI) {
        const titleSection = document.createElement('div');
        titleSection.id = 'tab-titles';
        titleSection.style.display = 'none';
        titleSection.innerHTML = `
            <div class="glass-card" style="background: linear-gradient(135deg, #ffcc00, #ff9500); color: white; padding: 15px; margin-bottom: 15px;">
                <h3 style="margin:0;">ثبت و مدیریت عناوین</h3>
            </div>

            <div class="input-box">
                <div class="input-row">
                    <select id="player_select_title"></select>
                    <select id="title_type_select">
                        <option value="champion">قهرمانی</option>
                        <option value="runner_up">نایب قهرمانی</option>
                        <option value="third_place">مقام سوم</option>
                    </select>
                    <button class="btn btn-primary" onclick="assignTitle()">ثبت مقام</button>
                </div>
            </div>
            
            <div class="glass-card">
                <table style="width: 100%;">
                    <thead>
                        <tr>
                            <th>بازیکن</th>
                            <th>افتخارات</th>
                            <th>امتیاز کل</th>
                            <th>عملیات</th>
                        </tr>
                    </thead>
                    <tbody id="titlesTableBody"></tbody>
                </table>
            </div>
        `;
        mainUI.appendChild(titleSection);
    }
});

// ۳. تابع ثبت مقام برای بازیکن
function assignTitle() {
    const playerName = document.getElementById('player_select_title').value;
    const titleType = document.getElementById('title_type_select').value;

    if (!playerName) return alert("ابتدا بازیکن را انتخاب کنید");

    // ایجاد فیلد titles در دیتابیس اگر وجود نداشته باشد
    if (!db.playerTitles) db.playerTitles = {};
    if (!db.playerTitles[playerName]) db.playerTitles[playerName] = [];

    // اضافه کردن عنوان جدید
    db.playerTitles[playerName].push({
        id: Date.now(),
        type: titleType,
        date: new Date().toLocaleDateString('fa-IR')
    });

    save(); // ذخیره در localStorage
    renderTitles();
}

// رندر کردن جدول افتخارات با نمایش عددی (برای جلوگیری از شلوغی)
function renderTitles() {
    const tbody = document.getElementById('titlesTableBody');
    if (!tbody) return;

    // به‌روزرسانی لیست انتخاب بازیکن
    const pSelect = document.getElementById('player_select_title');
    let names = new Set(db.teams || []);
    pSelect.innerHTML = '<option value="">انتخاب بازیکن...</option>' + 
        Array.from(names).sort().map(n => `<option value="${n}">${n}</option>`).join('');

    if (!db.playerTitles) {
        tbody.innerHTML = '<tr><td colspan="4">هیچ مقامی ثبت نشده است.</td></tr>';
        return;
    }

    // آماده‌سازی داده‌ها و محاسبه تعداد هر مقام
    const leaderboard = Object.keys(db.playerTitles).map(name => {
        const titles = db.playerTitles[name];
        
        // شمارش تعداد هر نوع مقام
        const counts = {
            champion: titles.filter(t => t.type === 'champion').length,
            runner_up: titles.filter(t => t.type === 'runner_up').length,
            third_place: titles.filter(t => t.type === 'third_place').length
        };

        // محاسبه امتیاز کل بر اساس وزن‌ها
        let totalScore = (counts.champion * TITLE_WEIGHTS.champion) +
                         (counts.runner_up * TITLE_WEIGHTS.runner_up) +
                         (counts.third_place * TITLE_WEIGHTS.third_place);

        return { name, counts, totalScore };
    });

    // مرتب‌سازی بر اساس امتیاز (بیشترین امتیاز در رده اول)
    leaderboard.sort((a, b) => b.totalScore - a.totalScore);

    // تولید ردیف‌های جدول
    tbody.innerHTML = leaderboard.map(player => `
        <tr class="animate-item" style="opacity:1">
            <td style="font-weight:800; color:var(--primary)">${player.name}</td>
            <td>
                <div style="display: flex; gap: 10px; align-items: center;">
                    ${player.counts.champion > 0 ? 
                        `<span class="badge-title">🥇 <small>×${player.counts.champion}</small></span>` : ''}
                    
                    ${player.counts.runner_up > 0 ? 
                        `<span class="badge-title">🥈 <small>×${player.counts.runner_up}</small></span>` : ''}
                    
                    ${player.counts.third_place > 0 ? 
                        `<span class="badge-title">🥉 <small>×${player.counts.third_place}</small></span>` : ''}
                </div>
            </td>
            <td style="font-weight:900; color:#555;">${player.totalScore}</td>
            <td>
                <button class="btn-sm btn-del" onclick="resetTitles('${player.name}')">حذف</button>
            </td>
        </tr>
    `).join('');
}

function resetTitles(name) {
    if(confirm(`حذف تمام افتخارات ${name}؟`)) {
        delete db.playerTitles[name];
        save();
        renderTitles();
    }
}

// ۵. اصلاح تابع سوئیچ تب برای پشتیبانی از بخش عناوین
const originalSwitchTab = window.switchTab;
window.switchTab = function(t, e) {
    // مخفی کردن تب جدید ما
    const titleTab = document.getElementById('tab-titles');
    if(titleTab) titleTab.style.display = 'none';
    
    // فراخوانی منطق اصلی سوئیچ
    if(typeof originalSwitchTab === 'function') originalSwitchTab(t, e);
    
    if(t === 'titles') {
        document.getElementById('tab-titles').style.display = 'block';
        renderTitles();
    }
};