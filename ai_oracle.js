/**
 * Ultimate League Pro 2026 - PREMIUM CHAMPION ORACLE
 * رابط کاربری مدرن با کارت‌های تعاملی برای انتخاب تیم‌ها
 */

(function() {
    function injectOracleTab() {
        const tabsContainer = document.querySelector('.tabs');
        if (tabsContainer && !document.getElementById('btn-nav-oracle')) {
            const btn = document.createElement('div');
            btn.className = 'tab-item';
            btn.id = 'btn-nav-oracle';
            btn.innerHTML = 'پیش‌گوی قهرمانی 🔮';
            btn.onclick = (e) => switchTab('oracle', e);
            tabsContainer.appendChild(btn);
        }
    }

    const originalSwitch = window.switchTab;
    window.switchTab = function(tab, e) {
        if (tab === 'oracle') {
            document.querySelectorAll('[id^="tab-"]').forEach(el => el.style.display = 'none');
            if (!document.getElementById('tab-oracle')) createOracleHTML();
            document.getElementById('tab-oracle').style.display = 'block';
            document.querySelectorAll('.tab-item').forEach(el => el.classList.remove('active'));
            if(e) e.target.classList.add('active');
            renderTeamGrid(); 
        } else {
            if (document.getElementById('tab-oracle')) document.getElementById('tab-oracle').style.display = 'none';
            if (typeof originalSwitch === 'function') originalSwitch(tab, e);
        }
    };

    function createOracleHTML() {
        const mainUI = document.getElementById('mainUI');
        const section = document.createElement('div');
        section.id = 'tab-oracle';
        section.innerHTML = `
            <style>
                .oracle-header {
                    background: linear-gradient(135deg, #0f172a, #1e293b);
                    color: #fff; padding: 40px 20px; border-radius: 30px;
                    text-align: center; margin-bottom: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                }
                .team-grid {
                    display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
                    gap: 15px; margin-bottom: 30px; padding: 5px;
                }
                .team-card {
                    background: #fff; border: 2px solid #f1f5f9; border-radius: 20px;
                    padding: 20px 10px; text-align: center; cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative; user-select: none;
                }
                .team-card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
                .team-card.selected {
                    background: #6366f1; border-color: #6366f1; color: #fff;
                    transform: scale(1.05); box-shadow: 0 10px 25px rgba(99, 102, 241, 0.4);
                }
                .team-card input { display: none; }
                .team-card .check-badge {
                    position: absolute; top: 10px; right: 10px;
                    width: 20px; height: 20px; background: rgba(255,255,255,0.2);
                    border-radius: 50%; display: flex; align-items: center; justify-content: center;
                    font-size: 10px; opacity: 0;
                }
                .team-card.selected .check-badge { opacity: 1; background: #fff; color: #6366f1; }
                
                .predict-btn {
                    width: 100%; height: 65px; border-radius: 20px; border: none;
                    background: #0f172a; color: #fff; font-size: 18px; font-weight: 900;
                    cursor: pointer; transition: 0.3s; box-shadow: 0 15px 30px rgba(15, 23, 42, 0.2);
                }
                .predict-btn:hover { background: #1e293b; transform: translateY(-2px); }
                .predict-btn:active { transform: scale(0.98); }
            </style>

            <div class="oracle-header">
                <h2 style="margin:0; font-size:28px;">CHAMPION ORACLE 🔮</h2>
                <p style="opacity:0.7; font-size:14px; margin-top:8px;">تیم‌های حاضر در رقابت را انتخاب کنید</p>
            </div>

            <div id="selection_view">
                <div class="team-grid" id="oracle_team_grid"></div>
                <button class="predict-btn" onclick="runCustomSimulation()">شبیه‌سازی و محاسبه قهرمان</button>
            </div>

            <div id="oracle_loader" style="display:none; text-align:center; padding:60px;">
                <div class="oracle-pulse"></div>
                <p style="margin-top:25px; font-weight:bold; color:#1e293b; font-size:16px;">واحد پردازش در حال بررسی احتمالات...</p>
            </div>

            <div id="oracle_results" style="display:none;">
                <div id="winner_podium"></div>
                <div class="glass-card" style="background:#fff; padding:30px; border-radius:25px; margin-top:20px;">
                    <h4 style="margin:0 0 20px 0; color:#1e293b;">توزیع شانس سایر مدعیان:</h4>
                    <div id="other_contenders"></div>
                </div>
                <button class="btn" onclick="renderTeamGrid()" style="width:100%; margin-top:20px; height:50px; border-radius:15px;">← انتخاب دوباره تیم‌ها</button>
            </div>
        `;
        mainUI.appendChild(section);
    }

    window.renderTeamGrid = function() {
        document.getElementById('selection_view').style.display = 'block';
        document.getElementById('oracle_results').style.display = 'none';
        
        let allTeams = new Set(db.teams || []);
        db.folders.forEach(f => f.matches.forEach(m => { allTeams.add(m.tA); allTeams.add(m.tB); }));
        
        const grid = document.getElementById('oracle_team_grid');
        grid.innerHTML = Array.from(allTeams).sort().map(team => `
            <div class="team-card" onclick="toggleTeam(this)">
                <input type="checkbox" name="oracle_teams" value="${team}">
                <div class="check-badge">✓</div>
                <div style="font-size: 24px; margin-bottom: 10px;">🛡️</div>
                <div style="font-weight: bold; font-size: 14px;">${team}</div>
            </div>
        `).join('');
    };

    window.toggleTeam = function(card) {
        const checkbox = card.querySelector('input');
        checkbox.checked = !checkbox.checked;
        card.classList.toggle('selected', checkbox.checked);
        
        // افکت لرزش ملایم هنگام انتخاب
        if(checkbox.checked) {
            card.style.transform = "scale(0.95)";
            setTimeout(() => card.style.transform = "", 100);
        }
    };

    window.runCustomSimulation = function() {
        const selected = Array.from(document.querySelectorAll('input[name="oracle_teams"]:checked')).map(el => el.value);
        if (selected.length < 2) return alert("لطفاً حداقل ۲ تیم را انتخاب کنید.");

        document.getElementById('selection_view').style.display = 'none';
        document.getElementById('oracle_loader').style.display = 'block';

        setTimeout(() => {
            let rankings = selected.map(t => {
                const s = getAdvancedStats(t);
                const luck = Math.random() * 20; 
                const score = (s.avgG * 30) + (s.winRate * 0.7) + luck;
                return { name: t, score, avgG: s.avgG, winRate: s.winRate };
            });

            rankings.sort((a, b) => b.score - a.score);
            const totalScore = rankings.reduce((s, r) => s + r.score, 0);
            rankings.forEach(r => r.probability = ((r.score / totalScore) * 100).toFixed(1));

            showResults(rankings);
            document.getElementById('oracle_loader').style.display = 'none';
            document.getElementById('oracle_results').style.display = 'block';
        }, 2000);
    };

    function getAdvancedStats(name) {
        let gf = 0, ms = 0, ws = 0;
        db.folders.forEach(f => f.matches.forEach(m => {
            if (m.tA === name || m.tB === name) {
                ms++;
                const isA = m.tA === name;
                if ((isA ? m.sA : m.sB) > (isA ? m.sB : m.sA)) ws++;
                gf += (isA ? m.sA : m.sB);
            }
        }));
        return { avgG: ms > 0 ? gf / ms : 0, winRate: ms > 0 ? (ws / ms) * 100 : 0 };
    }

    function showResults(rankings) {
        const win = rankings[0];
        document.getElementById('winner_podium').innerHTML = `
            <div class="glass-card" style="background:#fff; padding:40px; border-radius:30px; text-align:center; border:3px solid #fbbf24; position:relative;">
                <div style="font-size:70px; margin-bottom:15px; filter: drop-shadow(0 10px 15px rgba(251,191,36,0.4));">🏆</div>
                <h1 style="margin:0; color:#0f172a; font-size:35px; font-weight:900;">${win.name}</h1>
                <div style="display:inline-block; background:#fef3c7; color:#92400e; padding:8px 20px; border-radius:12px; font-weight:bold; margin-top:10px;">
                    شانس قهرمانی: ${win.probability}%
                </div>
                <p style="margin-top:20px; color:#64748b; font-size:14px; line-height:1.7;">
                    مدل پیش‌بینی بر اساس میانگین **${win.avgG.toFixed(2)} گل زده** و تحلیل بازی‌های حساس، برتری این تیم را در سناریوهای احتمالی تایید می‌کند.
                </p>
            </div>
        `;

        document.getElementById('other_contenders').innerHTML = rankings.slice(1, 6).map(r => `
            <div style="display:flex; align-items:center; margin-bottom:18px;">
                <span style="width:110px; font-weight:bold; font-size:13px; color:#1e293b;">${r.name}</span>
                <div style="flex:1; height:10px; background:#f1f5f9; border-radius:10px; margin:0 15px; overflow:hidden;">
                    <div style="width:${r.probability}%; height:100%; background:linear-gradient(90deg, #6366f1, #a855f7); border-radius:10px;"></div>
                </div>
                <span style="width:45px; font-weight:bold; color:#6366f1; font-size:12px;">${r.probability}%</span>
            </div>
        `).join('');
    }

    setTimeout(injectOracleTab, 600);
})();