// ابتدای فایل script.js
let db;
try {
    const savedData = localStorage.getItem('football_elite_v3');
    db = savedData ? JSON.parse(savedData) : { folders: [], teams: [], playerLogos: {} };
    // اگر دیتابیس ناقص بود، بخش‌های مفقود را بساز
    if (!db.folders) db.folders = [];
    if (!db.teams) db.teams = [];
    if (!db.playerLogos) db.playerLogos = {};
} catch (e) {
    db = { folders: [], teams: [], playerLogos: {} };
}

// بقیه کدها...
let currentFID = null;
let activeTab = 'table';
let myChart = null;


function save() {
    localStorage.setItem('football_elite_v3', JSON.stringify(db));
    renderFolders();
    renderMainContent();
}

function switchTab(tab, e) {
    activeTab = tab;
    // حذف کلاس active از تمام تب‌ها
    document.querySelectorAll('.tab-item').forEach(el => el.classList.remove('active'));
    // اضافه کردن به تب کلیک شده
    if(e) e.target.classList.add('active');
    
    // مخفی کردن تمام محتواها
    document.querySelectorAll('#tab-table, #tab-matches, #tab-analytics, #tab-players, #tab-awards').forEach(el => {
        if(el) el.style.display = 'none';
    });

    // نمایش محتوای تب انتخاب شده
    const target = document.getElementById('tab-' + tab);
    if(target) target.style.display = 'block';

    // اگر تب برنده انتخاب شد، تابع رندر آن را صدا بزن
    if(tab === 'awards' && typeof renderAwardsTab === 'function') {
        renderAwardsTab();
    }

    renderMainContent();
}

function createNewFolder() {
    const name = prompt("نام تورنمنت:");
    if (name) {
        const folder = { id: Date.now(), name, matches: [] };
        db.folders.push(folder);
        save();
        selectFolder(folder.id);
    }
}

function addNewTeam() {
    const name = document.getElementById('newTeamName').value.trim();
    if (name && !db.teams.includes(name)) {
        db.teams.push(name);
        document.getElementById('newTeamName').value = '';
        save();
        updateSelectors();
    }
}

function updateSelectors() {
    const selects = [document.getElementById('tA_select'), document.getElementById('tB_select')];
    selects.forEach(s => {
        if(!s) return;
        s.innerHTML = '<option value="">تیم...</option>' + 
            db.teams.sort().map(t => `<option value="${t}">${t}</option>`).join('');
    });
}

function selectFolder(id) {
    currentFID = id;
    document.getElementById('mainUI').style.display = 'block';
    document.getElementById('globalActions').style.display = 'flex';
    document.getElementById('delFolderBtn').style.display = (id === 'master') ? 'none' : 'block';
    
    if(id !== 'master') {
        document.getElementById('delFolderBtn').onclick = () => {
            if(confirm("حذف شود؟")) {
                db.folders = db.folders.filter(f => f.id !== id);
                selectFolder('master');
                save();
            }
        };
    }
    renderMainContent();
    updateSelectors();
    renderFolders();
}

function addMatch() {
    const tA = document.getElementById('tA_select').value;
    const tB = document.getElementById('tB_select').value;
    const sA = parseInt(document.getElementById('sA').value);
    const sB = parseInt(document.getElementById('sB').value);
    
    if(!tA || !tB || isNaN(sA) || isNaN(sB)) return alert("ورودی ناقص");
    const folder = db.folders.find(x => x.id === currentFID);
    folder.matches.unshift({ id: Date.now(), tA, sA, tB, sB });
    document.getElementById('sA').value = ''; document.getElementById('sB').value = '';
    save();
}

function renderFolders() {
    const list = document.getElementById('folderList');
    list.innerHTML = `<div class="folder-btn ${currentFID === 'master' ? 'active' : ''}" onclick="selectFolder('master')">🏆 کل نتایج</div>`;
    db.folders.forEach(f => {
        list.innerHTML += `<div class="folder-btn ${currentFID === f.id ? 'active' : ''}" onclick="selectFolder(${f.id})">📁 ${f.name}</div>`;
    });
}

function renderMainContent() {
    document.getElementById('tab-table').style.display = activeTab === 'table' ? 'block' : 'none';
    document.getElementById('tab-matches').style.display = activeTab === 'matches' ? 'block' : 'none';
    document.getElementById('tab-analytics').style.display = activeTab === 'analytics' ? 'block' : 'none';

    // مخفی کردن فرم ثبت بازی در تب لیست بازی‌ها اگر در حالت "کل نتایج" هستیم
    const matchInputBox = document.getElementById('matchInputs');
    if (matchInputBox) {
        matchInputBox.style.display = currentFID === 'master' ? 'none' : 'block';
    }

    let allMatches = [];
    if (currentFID === 'master') {
        document.getElementById('viewTitle').innerText = "گزارش کل تورنمنت‌ها";
        db.folders.forEach(f => f.matches.forEach(m => allMatches.push({...m, fName: f.name})));
    } else {
        const f = db.folders.find(x => x.id === currentFID);
        if(f) {
            document.getElementById('viewTitle').innerText = f.name;
            allMatches = [...f.matches];
        }
    }

    if(activeTab === 'table') renderTableLogic(allMatches);
    else if(activeTab === 'matches') renderMatchLogic(allMatches);
    else if(activeTab === 'analytics') renderAnalyticsLogic(allMatches);

    anime({ targets: '.animate-item', opacity: [0, 1], translateY: [10, 0], delay: anime.stagger(20) });
}

function renderTableLogic(matches) {
    const stats = {};
    matches.forEach(m => {
        [m.tA, m.tB].forEach(t => { if(!stats[t]) stats[t]={n:t, mp:0, w:0, d:0, l:0, gf:0, ga:0, pts:0}; });
        const a = stats[m.tA], b = stats[m.tB];
        a.mp++; b.mp++; a.gf += m.sA; a.ga += m.sB; b.gf += m.sB; b.ga += m.sA;
        if(m.sA > m.sB) { a.w++; a.pts+=3; b.l++; }
        else if(m.sA < m.sB) { b.w++; b.pts+=3; a.l++; }
        else { a.d++; b.d++; a.pts+=1; b.pts+=1; }
    });
    const sorted = Object.values(stats).sort((x,y)=> y.pts - x.pts || (y.gf-y.ga) - (x.gf-x.ga));
    
    document.getElementById('tableBody').innerHTML = sorted.map((s,i)=>{
        // فراخوانی لوگو از دیتابیس مشترک
        const logo = (db.playerLogos && db.playerLogos[s.n]) ? db.playerLogos[s.n] : 'https://via.placeholder.com/50';
        
        return `
        <tr class="animate-item">
            <td><span style="background:#1d1d1f; color:#fff; padding:4px 10px; border-radius:8px;">${i+1}</span></td>
            <td style="text-align:right; font-weight:800; color:var(--primary)">
                <div style="display:flex; align-items:center; gap:15px; justify-content:flex-start;">
                    <img src="${logo}" style="width:45px; height:45px; border-radius:50%; object-fit:cover; display: block;">
                    <span style="font-size: 16px;">${s.n}</span>
                </div>
            </td>
            <td>${s.mp}</td><td>${s.w}</td><td>${s.d}</td><td>${s.l}</td>
            <td>${s.gf}</td><td>${s.ga}</td><td>${s.gf-s.ga}</td>
            <td style="font-weight:900; font-size: 17px;">${s.pts}</td>
        </tr>`;
    }).join('');
}

function renderMatchLogic(matches) {
    let html = "";

    if (currentFID === 'master') {
        // گروه‌بندی بازی‌ها بر اساس نام پوشه
        const grouped = matches.reduce((acc, m) => {
            if (!acc[m.fName]) acc[m.fName] = [];
            acc[m.fName].push(m);
            return acc;
        }, {});

        for (const folderName in grouped) {
            html += `
            <div class="animate-item" style="margin-top: 30px; margin-bottom: 15px;">
                <h3 style="border-right: 4px solid var(--primary); padding-right: 15px; color: #1d1d1f;">📁 تورنمنت: ${folderName}</h3>
            </div>`;
            
            grouped[folderName].forEach(m => {
                html += generateMatchCardHTML(m, true);
            });
        }
    } else {
        // نمایش عادی برای پوشه‌های تکی
        matches.forEach(m => {
            html += generateMatchCardHTML(m, false);
        });
    }
    
    document.getElementById('matchDisplayList').innerHTML = html || '<div class="glass-card">هیچ بازی ثبت نشده است.</div>';
}

// تابع کمکی برای تولید کد HTML کارت بازی
function generateMatchCardHTML(m, isMaster) {
    // استخراج لوگوها از دیتابیس
    const logoA = (db.playerLogos && db.playerLogos[m.tA]) ? db.playerLogos[m.tA] : 'https://via.placeholder.com/40';
    const logoB = (db.playerLogos && db.playerLogos[m.tB]) ? db.playerLogos[m.tB] : 'https://via.placeholder.com/40';

    return `
    <div class="match-card animate-item" style="display: flex; align-items: center; justify-content:建设; gap: 10px;">
        <div style="width:35%; display: flex; align-items: center; justify-content: flex-end; gap: 10px;">
            <span style="font-weight:800; text-align: right;">${m.tA}</span>
            <img src="${logoA}" style="width:35px; height:35px; border-radius:50%; object-fit:cover;">
        </div>

        <div class="score-pill" style="white-space: nowrap;">${m.sA} - ${m.sB}</div>

        <div style="width:35%; display: flex; align-items: center; justify-content: flex-start; gap: 10px;">
            <img src="${logoB}" style="width:35px; height:35px; border-radius:50%; object-fit:cover;">
            <span style="font-weight:800; text-align: left;">${m.tB}</span>
        </div>

        ${!isMaster ? `<button class="btn-danger btn" style="padding:5px 10px; margin-right: auto;" onclick="deleteMatch(${m.id})">حذف</button>` : ''}
    </div>`;
}

function renderAnalyticsLogic(matches) {
    if (matches.length === 0) {
        document.getElementById('tab-analytics').innerHTML = '<div class="glass-card">دیتایی برای محاسبات سنگین موجود نیست.</div>';
        return;
    }

    const teamStats = {};
    let leagueTotalGoals = 0;
    let highScoringGames = 0;
    let draws = 0;
    let totalWins = 0;
    let totalCleanSheets = 0;

    let chartData = [];
    if (currentFID === 'master') {
        const folderGoals = {};
        db.folders.forEach(f => {
            const revMatches = [...f.matches].reverse();
            revMatches.forEach((m, idx) => {
                folderGoals[idx] = (folderGoals[idx] || 0) + (m.sA + m.sB);
            });
        });
        chartData = Object.values(folderGoals);
    } else {
        chartData = [...matches].reverse().map(m => m.sA + m.sB);
    }

    matches.forEach(m => {
        const goalSum = m.sA + m.sB;
        leagueTotalGoals += goalSum;
        if (goalSum > 3.5) highScoringGames++;
        if (m.sA === m.sB) draws++; else totalWins++;
        if (m.sA === 0) totalCleanSheets++;
        if (m.sB === 0) totalCleanSheets++;

        [ {t:m.tA, g:m.sA, oppG:m.sB}, {t:m.tB, g:m.sB, oppG:m.sA} ].forEach(side => {
            if (!teamStats[side.t]) {
                teamStats[side.t] = { 
                    name: side.t, gf: 0, ga: 0, pts: 0, games: 0, 
                    cleanSheets: 0, scoringMatches: 0 
                };
            }
            const s = teamStats[side.t];
            s.games++;
            s.gf += side.g;
            s.ga += side.oppG;
            if (side.g > 0) s.scoringMatches++;
            if (side.oppG === 0) s.cleanSheets++;
            
            if (side.g > side.oppG) s.pts += 3;
            else if (side.g === side.oppG) s.pts += 1;
        });
    });

    const teams = Object.values(teamStats).sort((a, b) => b.pts - a.pts);
    const avgGoals = (leagueTotalGoals / matches.length).toFixed(2);
    const attractionIndex = ((avgGoals / 2.5) * 100).toFixed(1);

    let html = `
        <div class="glass-card animate-item" style="background: #fff; border-right: 6px solid #5856d6;">
            <h3 style="margin-top:0; color:#5856d6;">📊 خلاصه وضعیت آماری لیگ</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 15px;">
                <div style="text-align: center; border-left: 1px solid #eee;">
                    <div style="font-size: 11px; color: #86868b;">تعداد کل بازی‌ها</div>
                    <div style="font-size: 22px; font-weight: 900;">${matches.length}</div>
                </div>
                <div style="text-align: center; border-left: 1px solid #eee;">
                    <div style="font-size: 11px; color: #86868b;">تعداد کل بردها</div>
                    <div style="font-size: 22px; font-weight: 900; color: #34c759;">${totalWins}</div>
                </div>
                <div style="text-align: center; border-left: 1px solid #eee;">
                    <div style="font-size: 11px; color: #86868b;">مجموع گل‌های زده</div>
                    <div style="font-size: 22px; font-weight: 900; color: #ff3b30;">${leagueTotalGoals}</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 11px; color: #86868b;">مجموع کلین‌شیت‌ها</div>
                    <div style="font-size: 22px; font-weight: 900; color: #5856d6;">${totalCleanSheets}</div>
                </div>
            </div>
        </div>

        <div class="glass-card animate-item" style="background: var(--primary-grad); color: white;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h2 style="margin:0">آنالیز تخصصی لیگ 2026</h2>
                    <p style="margin:5px 0 0; opacity:0.8;">گزارش مبتنی بر داده‌های هوش مصنوعی</p>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 45px; font-weight: 900;">${attractionIndex}%</div>
                    <small>شاخص جذابیت</small>
                </div>
            </div>
        </div>

        <div id="anaStatsGrid" class="animate-item">
            <div class="stat-card">
                <div style="color:var(--primary); font-size:12px;">میانگین گل / بازی</div>
                <div style="font-size:24px; font-weight:900;">${avgGoals}</div>
            </div>
            <div class="stat-card" style="border-color: #34c759;">
                <div style="color:#34c759; font-size:12px;">مجموع کلین‌شیت</div>
                <div style="font-size:24px; font-weight:900;">${totalCleanSheets}</div>
            </div>
            <div class="stat-card" style="border-color: #ff3b30;">
                <div style="color:#ff3b30; font-size:12px;">بازی‌های پرگل (+۴)</div>
                <div style="font-size:24px; font-weight:900;">${highScoringGames}</div>
            </div>
            <div class="stat-card" style="border-color: #ffcc00;">
                <div style="color:#ffcc00; font-size:12px;">تساوی‌ها</div>
                <div style="font-size:24px; font-weight:900;">${draws}</div>
            </div>
        </div>

        <div class="glass-card animate-item">
            <h3 style="margin-top:0;">📈 نوسان گلزنی مسابقات ${currentFID === 'master' ? '(تجمیعی تمام لیگ‌ها)' : '(روند زمانی)'}</h3>
            <canvas id="lineTrendChart" style="max-height: 200px;"></canvas>
        </div>

        <div class="glass-card animate-item">
            <h3 style="margin-top:0; color: #ff3b30;">🔥 خطرناک‌ترین خطوط حمله (تحلیل عددی)</h3>
            <div style="display: flex; flex-direction: column; gap: 12px;">
                ${teams.sort((a,b) => (b.gf/b.games) - (a.gf/a.games)).slice(0,3).map((t, i) => {
                    const avg = t.games > 0 ? (t.gf/t.games).toFixed(1) : 0;
                    const efficiency = t.games > 0 ? ((t.scoringMatches/t.games)*100).toFixed(0) : 0;
                    return `
                    <div style="background:#fff; padding:15px; border-radius:16px; border:1px solid #ffebeb; display:flex; flex-direction:column; gap:8px;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <span style="font-weight:900; font-size:16px; color:#ff3b30;">${i+1}. ${t.name}</span>
                            <span style="background:#ff3b30; color:white; padding:4px 12px; border-radius:10px; font-weight:900;">${avg} گل/بازی</span>
                        </div>
                        <div style="font-size:13px; line-height:1.6; color:#4b4b4b;">
                            <b>علت رتبه:</b> این تیم با ثبت مجموع <b>${t.gf} گل</b> در <b>${t.games} بازی</b>، نرخ بهره‌وری تهاجمی خود را به <b>${avg}</b> رسانده است. 
                            همچنین در <b>${efficiency}%</b> مسابقات خود موفق به گشودن دروازه رقیب شده که نشان‌دهنده تداوم قدرت حمله است.
                        </div>
                    </div>`;
                }).join('')}
            </div>
        </div>

        <div class="glass-card animate-item">
            <h3 style="margin-top:0;">🛡️ دیوار دفاعی (رتبه‌بندی Clean Sheets)</h3>
            <table style="width:100%; border-collapse: collapse;">
                <thead>
                    <tr style="font-size:12px; color:#86868b; text-align:right; border-bottom:1px solid #eee;">
                        <th style="padding:10px;">تیم</th>
                        <th style="padding:10px; text-align:center;">بازی</th>
                        <th style="padding:10px; text-align:center;">کلین‌شیت</th>
                        <th style="padding:10px;">پایداری دفاعی</th>
                    </tr>
                </thead>
                <tbody>
                    ${teams.sort((a,b) => b.cleanSheets - a.cleanSheets || a.ga - b.ga).map(t => {
                        const csRate = t.games > 0 ? (t.cleanSheets / t.games) * 100 : 0;
                        return `
                        <tr style="border-bottom:1px solid #f5f5f7;">
                            <td style="padding:12px; font-weight:700;">${t.name}</td>
                            <td style="padding:12px; text-align:center;">${t.games}</td>
                            <td style="padding:12px; text-align:center;">
                                <span style="background:#34c759; color:white; padding:2px 10px; border-radius:8px; font-weight:900;">${t.cleanSheets}</span>
                            </td>
                            <td style="padding:12px; width:40%;">
                                <div style="display:flex; align-items:center; gap:8px;">
                                    <div style="flex:1; background:#eee; height:6px; border-radius:10px;">
                                        <div style="background:#34c759; height:100%; border-radius:10px; width:${csRate}%"></div>
                                    </div>
                                    <span style="font-size:11px; font-weight:700;">${csRate.toFixed(0)}%</span>
                                </div>
                            </td>
                        </tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>

        <div class="glass-card animate-item">
            <h3 style="margin-top:0;">📋 ماتریس استراتژیک قدرت تیم‌ها</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px;">
                ${teams.map(t => {
                    const atk = t.games > 0 ? (t.gf / t.games).toFixed(1) : 0;
                    const def = t.games > 0 ? (t.ga / t.games).toFixed(1) : 0;
                    let status, color;
                    if (atk >= 2 && def <= 1) { status = "غول لیگ (سلطه کامل)"; color = "#34c759"; }
                    else if (atk >= 2 && def > 1) { status = "تهاجمی ریسکی"; color = "#007aff"; }
                    else if (atk < 2 && def <= 1) { status = "تدافعی مستحکم"; color = "#5856d6"; }
                    else { status = "نیاز به بازنگری"; color = "#ff9500"; }

                    return `
                    <div style="background:#fff; padding:15px; border-radius:16px; border-right: 4px solid ${color}; box-shadow: 0 4px 10px rgba(0,0,0,0.02);">
                        <div style="font-weight:800; font-size:14px;">${t.name}</div>
                        <div style="color:${color}; font-size:11px; margin-bottom:8px; font-weight:700;">${status}</div>
                        <div style="display:flex; justify-content:space-between; font-size:11px; opacity:0.8;">
                            <span>قدرت حمله: ${atk}</span>
                            <span>نفوذپذیری: ${def}</span>
                        </div>
                    </div>`;
                }).join('')}
            </div>
        </div>
    `;

    document.getElementById('tab-analytics').innerHTML = html;

    setTimeout(() => {
        const ctx = document.getElementById('lineTrendChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartData.map((_, i) => `بازی ${i + 1}`),
                datasets: [{
                    label: 'مجموع گل',
                    data: chartData,
                    borderColor: '#007aff',
                    backgroundColor: 'rgba(0, 122, 255, 0.05)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { 
                    y: { beginAtZero: true, grid: { color: '#f0f0f2' } },
                    x: { ticks: { font: { size: 10 } } }
                }
            }
        });
    }, 100);
}

function deleteMatch(mId) {
    const f = db.folders.find(x => x.id === currentFID);
    f.matches = f.matches.filter(m => m.id !== mId);
    save();
}

function takeScreenshot() {
    html2canvas(document.getElementById('captureArea')).then(canvas => {
        const link = document.createElement('a');
        link.download = 'league-report.png';
        link.href = canvas.toDataURL();
        link.click();
    });
}

if(db.folders.length > 0) selectFolder('master'); else renderFolders();

const tabsContainer = document.querySelector('.tabs');
let isDown = false;
let startX;
let scrollLeft;

tabsContainer.addEventListener('mousedown', (e) => {
    isDown = true;
    tabsContainer.classList.add('active-dragging');
    startX = e.pageX - tabsContainer.offsetLeft;
    scrollLeft = tabsContainer.scrollLeft;
});

tabsContainer.addEventListener('mouseleave', () => {
    isDown = false;
    tabsContainer.classList.remove('active-dragging');
});

tabsContainer.addEventListener('mouseup', () => {
    isDown = false;
    tabsContainer.classList.remove('active-dragging');
});

tabsContainer.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - tabsContainer.offsetLeft;
    const walk = (x - startX) * 2; // ضریب سرعت حرکت
    tabsContainer.scrollLeft = scrollLeft - walk;
});