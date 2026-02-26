/**
 * سیستم مدیریت بازیکنان - نسخه سطری (Row-based) با قابلیت لوگو
 */

document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.innerHTML = `
        #tab-players { display: none; width: 100%; min-height: 400px; padding-bottom: 50px; }
        .player-list-container { display: flex; flex-direction: column; gap: 8px; margin-top: 15px; width: 100%; }
        .player-row { 
            background: #ffffff !important; padding: 12px 15px; border-radius: 12px; 
            border: 1px solid #e5e5ea; display: flex; align-items: center; 
            justify-content: space-between; box-shadow: 0 2px 5px rgba(0,0,0,0.02);
        }
        .player-info { display: flex; align-items: center; gap: 12px; }
        .player-avatar {
            width: 35px; height: 35px; border-radius: 50%; object-fit: cover;
            border: 2px solid #007aff; background: #f0f0f7;
        }
        .player-name-text { font-weight: bold; color: #1c1c1e; font-size: 15px; }
        .player-actions { display: flex; gap: 6px; }
        .btn-sm { padding: 6px 12px; font-size: 11px; border-radius: 8px; cursor: pointer; border: none; font-family: inherit; }
        .btn-view { background: #e1f0ff; color: #007aff; }
        .btn-del { background: #ffe5e5; color: #ff3b30; }

        .add-box {
            background: #fff; padding: 15px; border-radius: 15px; margin-bottom: 15px;
            display: flex; flex-direction: column; gap: 10px; border: 1px solid #ddd;
        }
        .input-group { display: flex; gap: 8px; }
        .input-group input { flex: 1; padding: 10px; border: 1px solid #eee; border-radius: 8px; outline: none; }
        .logo-label {
            background: #f2f2f7; color: #1d1d1f; padding: 10px; border-radius: 8px;
            cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 5px;
        }
    `;
    document.head.appendChild(style);

    const mainUI = document.getElementById('mainUI');
    if (mainUI) {
        const playerSection = document.createElement('div');
        playerSection.id = 'tab-players';
        playerSection.innerHTML = `
            <div class="glass-card" style="background: var(--primary-grad); color: white; padding: 15px; margin-bottom: 15px;">
                <h3 style="margin:0;">مدیریت بازیکنان</h3>
            </div>

            <div class="add-box">
                <div class="input-group">
                    <input type="text" id="pInput" placeholder="نام بازیکن جدید...">
                    <label class="logo-label" for="logoInput">🖼️ لوگو
                        <input type="file" id="logoInput" hidden accept="image/*">
                    </label>
                    <button class="btn btn-primary" onclick="addP()">افزودن</button>
                </div>
                <div id="imgPreview" style="font-size:10px; color:#666; display:none;">تصویر انتخاب شد ✅</div>
            </div>
            
            <div id="pGrid" class="player-list-container"></div>

            <div id="pDetails" class="glass-card" style="display:none; margin-top:20px; border-top: 4px solid #007aff; background:#fff;">
                <div id="pHeader" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img id="pDetailLogo" src="" class="player-avatar" style="width:50px; height:50px;">
                        <h4 id="pTitle" style="margin:0;">سوابق</h4>
                    </div>
                    <button class="btn btn-danger" onclick="this.parentElement.parentElement.style.display='none'">بستن</button>
                </div>
                <div id="pHistory"></div>
            </div>
        `;
        mainUI.appendChild(playerSection);

        // پیش‌نمایش تصویر انتخابی
        document.getElementById('logoInput')?.addEventListener('change', function() {
            if(this.files && this.files[0]) document.getElementById('imgPreview').style.display = 'block';
        });
    }
});

function addP() {
    const inp = document.getElementById('pInput');
    const logoInp = document.getElementById('logoInput');
    const val = inp.value.trim();
    if(!val) return;
    
    if(!db.playerLogos) db.playerLogos = {};
    if(!db.teams) db.teams = [];
    if(db.teams.includes(val)) return alert("تکراری است");

    if (logoInp.files && logoInp.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            db.playerLogos[val] = e.target.result; // ذخیره به صورت Base64
            finishAdd(val);
        };
        reader.readAsDataURL(logoInp.files[0]);
    } else {
        finishAdd(val);
    }

    function finishAdd(name) {
        db.teams.push(name);
        save();
        inp.value = '';
        logoInp.value = '';
        document.getElementById('imgPreview').style.display = 'none';
        renderPlayers();
    }
}

function renderPlayers() {
    const container = document.getElementById('pGrid');
    if (!container) return;

    let names = new Set(db.teams || []);
    db.folders.forEach(f => f.matches.forEach(m => { names.add(m.tA); names.add(m.tB); }));
    const list = Array.from(names).sort();

    if(list.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:20px; color:#999;">لیست بازیکنان خالی است.</div>`;
        return;
    }

    container.innerHTML = list.map((name, i) => {
        const logo = (db.playerLogos && db.playerLogos[name]) ? db.playerLogos[name] : 'https://via.placeholder.com/45';
        return `
        <div class="player-row">
            <div class="player-info">
                <div class="player-avatar-container">
                    <img src="${logo}" class="player-avatar" id="img-${i}">
                    <label>
                        <span class="btn-edit-logo">✏️</span>
                        <input type="file" hidden accept="image/*" onchange="updatePlayerLogo('${name}', this)">
                    </label>
                </div>
                <div class="player-name-text" style="margin-right: 10px;">${name}</div>
            </div>
            <div class="player-actions">
                <button class="btn-sm btn-view" onclick="showPH('${name}')">سوابق</button>
                <button class="btn-sm btn-del" onclick="delP('${name}')">حذف</button>
            </div>
        </div>
    `}).join('');
}

function delP(name) {
    if(confirm(`آیا از حذف "${name}" و تمامی سوابق او مطمئن هستید؟`)) {
        db.teams = (db.teams || []).filter(t => t !== name);
        if(db.playerLogos) delete db.playerLogos[name];
        db.folders.forEach(f => {
            f.matches = f.matches.filter(m => m.tA !== name && m.tB !== name);
        });
        save();
        renderPlayers();
    }
}

function showPH(name) {
    const box = document.getElementById('pDetails');
    const hist = document.getElementById('pHistory');
    const detailLogo = document.getElementById('pDetailLogo');
    
    document.getElementById('pTitle').innerText = `آنالیز: ${name}`;
    detailLogo.src = (db.playerLogos && db.playerLogos[name]) ? db.playerLogos[name] : 'https://via.placeholder.com/40';
    
    let matches = [];
    db.folders.forEach(f => {
        f.matches.forEach(m => {
            if(m.tA === name || m.tB === name) {
                matches.push({ ...m, fName: f.name, fYear: parseInt(f.year) || 0, timestamp: m.id });
            }
        });
    });

    matches.sort((a, b) => (a.fYear !== b.fYear) ? a.fYear - b.fYear : a.timestamp - b.timestamp);

    if(matches.length === 0) {
        hist.innerHTML = `<div style="text-align:center; padding:40px; color:#8e8e93;">دیتایی یافت نشد.</div>`;
        box.style.display = 'block';
        return;
    }

    let gScored = 0, gConceded = 0, wins = 0, draws = 0, losses = 0;
    let winRateEvolution = []; 
    let gdEvolution = [];
    let runningWins = 0, runningGD = 0;

    matches.forEach((m, index) => {
        const isTeamA = m.tA === name;
        const myS = isTeamA ? m.sA : m.sB;
        const oppS = isTeamA ? m.sB : m.sA;
        gScored += myS; gConceded += oppS; runningGD += (myS - oppS);
        if(myS > oppS) { wins++; runningWins++; }
        else if(myS === oppS) { draws++; }
        else { losses++; }
        winRateEvolution.push(((runningWins / (index + 1)) * 100).toFixed(1));
        gdEvolution.push(runningGD);
    });

    const totalMatches = matches.length;
    const avgGoals = (gScored / totalMatches).toFixed(2);
    const winRate = ((wins / totalMatches) * 100).toFixed(1);

    let html = `
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px;">
            <div class="stat-card" style="border-bottom-color: #34c759;">
                <div style="font-size: 10px; color: #8e8e93;">برد/مساوی/باخت</div>
                <div style="font-size: 16px; font-weight: 900;">${wins}/${draws}/${losses}</div>
            </div>
            <div class="stat-card" style="border-bottom-color: #007aff;">
                <div style="font-size: 10px; color: #8e8e93;">گل زده/خورده</div>
                <div style="font-size: 16px; font-weight: 900;">${gScored}/${gConceded}</div>
            </div>
            <div class="stat-card" style="border-bottom-color: ${gScored-gConceded >=0 ? '#34c759':'#ff3b30'};">
                <div style="font-size: 10px; color: #8e8e93;">تفاضل کل</div>
                <div style="font-size: 20px; font-weight: 900;">${gScored-gConceded > 0 ? '+' : ''}${gScored-gConceded}</div>
            </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
             <div style="background: #fff; padding: 15px; border-radius: 20px; text-align: center; border: 1px solid #e5e5ea;">
                <div style="font-size: 10px; color: #8e8e93;">میانگین گل</div>
                <div style="font-size: 20px; font-weight: 900; color: #1d1d1f;">${avgGoals}</div>
            </div>
            <div style="background: linear-gradient(135deg, #5856d6, #af52de); color: white; padding: 15px; border-radius: 20px; text-align: center;">
                <div style="font-size: 10px; opacity: 0.8;">درصد کل برد</div>
                <div style="font-size: 20px; font-weight: 900;">${winRate}%</div>
            </div>
        </div>
        <div style="background: #fff; padding: 15px; border-radius: 20px; margin-bottom: 15px; border: 1px solid #e5e5ea;">
            <div style="font-size: 11px; font-weight: bold; margin-bottom: 10px;">📈 روند تغییر نرخ پیروزی</div>
            <div style="height: 180px;"><canvas id="winRateChart"></canvas></div>
        </div>
        <div style="background: #fff; padding: 15px; border-radius: 20px; margin-bottom: 20px; border: 1px solid #e5e5ea;">
            <div style="font-size: 11px; font-weight: bold; margin-bottom: 10px;">⚽ نوسان تفاضل گل (لحظه‌ای)</div>
            <div style="height: 180px;"><canvas id="gdChart"></canvas></div>
        </div>
    `;

    const displayMatches = [...matches].reverse();
    html += displayMatches.map(m => {
        const isTeamA = m.tA === name;
        const myS = isTeamA ? m.sA : m.sB;
        const oppS = isTeamA ? m.sB : m.sA;
        const oppName = isTeamA ? m.tB : m.tA;
        const oppLogo = (db.playerLogos && db.playerLogos[oppName]) ? db.playerLogos[oppName] : 'https://via.placeholder.com/30';
        const statusColor = myS > oppS ? '#34c759' : (myS === oppS ? '#ffcc00' : '#ff3b30');
        return `
            <div style="background: #fff; border-radius: 12px; padding: 10px 15px; margin-bottom: 8px; border: 1px solid #f2f2f7; display: flex; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="width: 8px; height: 8px; border-radius: 50%; background: ${statusColor};"></div>
                    <div>
                        <div style="font-size: 9px; color: #8e8e93;">${m.fYear} | ${m.fName}</div>
                        <div style="display:flex; align-items:center; gap:5px; font-size: 12px; font-weight: bold;">
                            مقابل 
                            <img src="${oppLogo}" style="width:18px; height:18px; border-radius:50%;">
                            ${oppName}
                        </div>
                    </div>
                </div>
                <div style="font-weight: 900; font-size: 14px;">${myS} - ${oppS}</div>
            </div>
        `;
    }).join('');

    hist.innerHTML = html;
    box.style.display = 'block';
    box.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
        new Chart(document.getElementById('winRateChart'), {
            type: 'line',
            data: {
                labels: matches.map((_, i) => i + 1),
                datasets: [{
                    data: winRateEvolution, borderColor: '#5856d6',
                    backgroundColor: 'rgba(88, 86, 214, 0.05)',
                    fill: true, tension: 0.4, pointRadius: 2
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });

        new Chart(document.getElementById('gdChart'), {
            type: 'line',
            data: {
                labels: matches.map((_, i) => i + 1),
                datasets: [{
                    label: 'GD', data: gdEvolution,
                    borderColor: (ctx) => (ctx.raw || 0) >= 0 ? '#34c759' : '#ff3b30',
                    segment: {
                        borderColor: ctx => ctx.p1.parsed.y >= 0 ? '#34c759' : '#ff3b30',
                    },
                    fill: { target: 'origin', above: 'rgba(52, 199, 89, 0.1)', below: 'rgba(255, 59, 48, 0.1)' },
                    tension: 0.3, pointRadius: 4
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
    }, 150);
}

// همان سیستم سوئیچ تب قبلی
const oldST = window.switchTab;
window.switchTab = function(t, e) {
    document.querySelectorAll('#tab-table, #tab-matches, #tab-analytics, #tab-players').forEach(el => el.style.display = 'none');
    const target = document.getElementById('tab-' + t);
    if(target) target.style.display = 'block';
    document.querySelectorAll('.tab-item').forEach(i => i.classList.remove('active'));
    if(e && e.target) e.target.classList.add('active');
    if(t === 'players') renderPlayers();
    else if(typeof oldST === 'function') oldST(t, e);
};

function updatePlayerLogo(playerName, input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            if(!db.playerLogos) db.playerLogos = {};
            db.playerLogos[playerName] = e.target.result;
            save(); 
            renderPlayers(); // رندر مجدد لیست برای اعمال تغییر
            
            // اگر باکس سوابق باز است، تصویر آن را هم عوض کن
            const detailLogo = document.getElementById('pDetailLogo');
            if(detailLogo && document.getElementById('pTitle').innerText.includes(playerName)) {
                detailLogo.src = e.target.result;
            }
        };
        reader.readAsDataURL(input.files[0]);
    }
}