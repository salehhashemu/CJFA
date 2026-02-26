/**
 * Ultimate League Pro 2026 - HALL OF RECORDS (v8.0)
 * سیستم نهایی رکوردهای تاریخی، دوره‌ای و کالبدشکافی توالی زمانی
 */

(function() {
    function injectRecordsTab() {
        const tabsContainer = document.querySelector('.tabs');
        if (tabsContainer && !document.getElementById('btn-nav-records')) {
            const btn = document.createElement('div');
            btn.className = 'tab-item'; btn.id = 'btn-nav-records';
            btn.innerHTML = '🎖️ تالار رکوردها';
            btn.onclick = (e) => window.switchTab('records', e);
            tabsContainer.appendChild(btn);
        }
    }

    const originalSwitch = window.switchTab;
    window.switchTab = function(tab, e) {
        const allTabs = ['table', 'matches', 'analytics', 'players', 'records', 'ai', 'oracle', 'predictor', 'super'];
        allTabs.forEach(t => {
            const el = document.getElementById('tab-' + t);
            if (el) el.style.display = 'none';
        });

        if (tab === 'records') {
            if (!document.getElementById('tab-records')) createRecordsHTML();
            document.getElementById('tab-records').style.display = 'block';
            document.querySelectorAll('.tab-item').forEach(el => el.classList.remove('active'));
            if(e) e.currentTarget.classList.add('active');
            calculateAndRenderRecords();
        } else {
            if (typeof originalSwitch === 'function') originalSwitch(tab, e);
        }
    };

    function createRecordsHTML() {
        const mainUI = document.getElementById('mainUI');
        if (!mainUI) return;
        const section = document.createElement('div');
        section.id = 'tab-records';
        section.style.display = 'none';
        section.innerHTML = `
            <div class="glass-card" style="background: linear-gradient(135deg, #1a1a1c, #434343); color: #fff; padding: 25px; margin-bottom: 25px; border-radius: 20px; text-align:center;">
                <h2 style="margin:0; font-size:24px;">🏆 تالار افتخارات ابدی</h2>
                <p style="margin:10px 0 0; opacity: 0.7; font-size:12px;">تحلیل کل تاریخچه بازی‌ها و تورنمنت‌ها با منطق ریورس</p>
            </div>
            <div id="recordsGrid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;"></div>
        `;
        mainUI.appendChild(section);
    }

    function calculateAndRenderRecords() {
        if (!db || !db.folders || db.folders.length === 0) return;

        const sortedFolders = [...db.folders].sort((a, b) => (parseInt(a.year) || 0) - (parseInt(b.year) || 0));
        
        let teamMatchesMap = {}; 
        let globalStats = {};    
        let folderPerformances = []; 

        sortedFolders.forEach(f => {
            let folderStats = {};
            if (f.matches && f.matches.length > 0) {
                // منطق ریورس برای توالی زمانی (دست‌نخورده طبق درخواست شما)
                const chronologicalInFolder = [...f.matches].reverse();
                
                chronologicalInFolder.forEach(m => {
                    // ۱. شکست‌ناپذیری
                    if(!teamMatchesMap[m.tA]) teamMatchesMap[m.tA] = [];
                    if(!teamMatchesMap[m.tB]) teamMatchesMap[m.tB] = [];
                    teamMatchesMap[m.tA].push({ isUnbeaten: m.sA >= m.sB, score: `${m.sA}-${m.sB}`, opponent: m.tB, folder: f.name });
                    teamMatchesMap[m.tB].push({ isUnbeaten: m.sB >= m.sA, score: `${m.sB}-${m.sA}`, opponent: m.tA, folder: f.name });

                    // ۲. آمار کلی تاریخ و تک‌جام
                    [ {t:m.tA, gf:m.sA, ga:m.sB}, {t:m.tB, gf:m.sB, ga:m.sA} ].forEach(side => {
                        if(!globalStats[side.t]) globalStats[side.t] = { name: side.t, gf:0, ga:0, w:0, l:0, matches:0 };
                        globalStats[side.t].gf += side.gf;
                        globalStats[side.t].ga += side.ga;
                        globalStats[side.t].matches++;
                        if(side.gf > side.ga) globalStats[side.t].w++;
                        if(side.gf < side.ga) globalStats[side.t].l++;

                        if(!folderStats[side.t]) folderStats[side.t] = { name: side.t, gf:0, ga:0, w:0, l:0, matches:0, folderName: f.name };
                        folderStats[side.t].gf += side.gf;
                        folderStats[side.t].ga += side.ga;
                        folderStats[side.t].matches++;
                        if(side.gf > side.ga) folderStats[side.t].w++;
                        if(side.gf < side.ga) folderStats[side.t].l++;
                    });
                });
            }
            Object.values(folderStats).forEach(s => folderPerformances.push(s));
        });

        // محاسبه بهترین Streak
        let bestStreak = { name: '---', count: 0, matches: [], killerMatch: null };
        for (let team in teamMatchesMap) {
            let curM = []; let maxC = 0; let maxM = []; let kil = null;
            teamMatchesMap[team].forEach(m => {
                if (m.isUnbeaten) { curM.push(m); } 
                else { if (curM.length >= maxC) { maxC = curM.length; maxM = [...curM]; kil = m; } curM = []; }
            });
            if (curM.length >= maxC) { maxC = curM.length; maxM = [...curM]; kil = null; }
            if (maxC > bestStreak.count) bestStreak = { name: team, count: maxC, matches: maxM, killerMatch: kil };
        }

        const allMatches = sortedFolders.flatMap(f => f.matches.map(m => ({...m, fName: f.name})));
        
        // رکوردهای مسابقه‌ای
        const maxTotalGoals = allMatches.sort((a,b) => (b.sA + b.sB) - (a.sA + a.sB))[0]; // پرگل‌ترین بازی
        const biggestGoalDiff = allMatches.sort((a,b) => Math.abs(b.sA - b.sB) - Math.abs(a.sA - a.sB))[0]; // قاطع‌ترین برد
        const maxIndividualWin = allMatches.sort((a,b) => Math.max(b.sA, b.sB) - Math.max(a.sA, a.sB))[0]; // بیشترین گل یک نفر در بازی

        // رکوردهای کل تاریخ (All-Time)
        const allStatsArr = Object.values(globalStats);
        const mostWinsEver = allStatsArr.sort((a,b) => b.w - a.w)[0];
        const fewestLossEver = allStatsArr.filter(s => s.matches >= 5).sort((a,b) => a.l - b.l)[0];
        const bestDefEver = allStatsArr.filter(s => s.matches >= 5).sort((a,b) => a.ga - b.ga)[0];

        // رکوردهای درون جام (Best in a Tournament)
        const bestAttackTour = folderPerformances.sort((a,b) => b.gf - a.gf)[0];
        const bestDefTour = folderPerformances.filter(s => s.matches >= 3).sort((a,b) => a.ga - b.ga)[0];
        const mostWinsTour = folderPerformances.sort((a,b) => b.w - a.w)[0];
        const fewestLossTour = folderPerformances.filter(s => s.matches >= 3).sort((a,b) => a.l - b.l)[0];

        const grid = document.getElementById('recordsGrid');
        grid.innerHTML = "";

        // ۱. کارت ویژه شکست‌ناپذیری (بدون تغییر)
        const streakCard = `
            <div class="glass-card" style="grid-column: 1 / -1; background:#fff; border-right: 8px solid #5856d6; padding: 25px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <div style="font-size:11px; color:#8e8e93; font-weight:bold;">LONGEST UNBEATEN STREAK</div>
                        <div style="font-size:26px; font-weight:900; color:#1d1d1f; margin:5px 0;">${bestStreak.name}</div>
                        <div style="color:#5856d6; font-weight:bold;">${bestStreak.count} بازی پیاپی بدون شکست</div>
                    </div>
                    <div style="font-size:40px;">♾️</div>
                </div>
                <div style="margin-top:10px; font-size:12px; color:${bestStreak.killerMatch ? '#ff3b30' : '#34c759'}; font-weight:bold;">
                    ${bestStreak.killerMatch ? `❌ سقوط در برابر ${bestStreak.killerMatch.opponent} (${bestStreak.killerMatch.score})` : '✅ هنوز شکست نخورده است'}
                </div>
            </div>`;

        // ۲. آرایه تمام رکوردها برای رندر خودکار
        const cards = [
            { t: "پرگل‌ترین بازی تاریخ", v: `${maxTotalGoals.tA} ${maxTotalGoals.sA} - ${maxTotalGoals.sB} ${maxTotalGoals.tB}`, s: `مجموع ${maxTotalGoals.sA + maxTotalGoals.sB} گل در یک مسابقه`, i: "⚽", c: "#34c759" },
            { t: "قاطع‌ترین پیروزی (اختلاف گل)", v: biggestGoalDiff.sA > biggestGoalDiff.sB ? biggestGoalDiff.tA : biggestGoalDiff.tB, s: `برد با تفاضل ${Math.abs(biggestGoalDiff.sA-biggestGoalDiff.sB)} گل (${biggestGoalDiff.sA}-${biggestGoalDiff.sB})`, i: "🥊", c: "#ff2d55" },
            { t: "بیشترین گل یک تیم در بازی", v: maxIndividualWin.sA > maxIndividualWin.sB ? maxIndividualWin.tA : maxIndividualWin.tB, s: `ثبت ${Math.max(maxIndividualWin.sA, maxIndividualWin.sB)} گل در یک مسابقه`, i: "🚀", c: "#ff9500" },
            { t: "بیشترین پیروزی در کل تاریخ", v: mostWinsEver.name, s: `${mostWinsEver.w} برد در کل ادوار مسابقات`, i: "👑", c: "#ffcc00" },
            { t: "کمترین شکست در کل تاریخ", v: fewestLossEver.name, s: `فقط ${fewestLossEver.l} باخت در ${fewestLossEver.matches} بازی مسکونی`, i: "💎", c: "#007aff" },
            { t: "کمترین گل خورده در کل تاریخ", v: bestDefEver.name, s: `${bestDefEver.ga} گل خورده (میانگین ${(bestDefEver.ga/bestDefEver.matches).toFixed(1)} در هر بازی)`, i: "🔒", c: "#5856d6" },
            { t: "بیشترین گل زده (در یک جام)", v: bestAttackTour.name, s: `${bestAttackTour.gf} گل در تورنمنت ${bestAttackTour.folderName}`, i: "🔥", c: "#ff3b30" },
            { t: "کمترین گل خورده (در یک جام)", v: bestDefTour.name, s: `${bestDefTour.ga} گل خورده در جام ${bestDefTour.folderName}`, i: "🧤", c: "#34c759" },
            { t: "بیشترین پیروزی (در یک جام)", v: mostWinsTour.name, s: `${mostWinsTour.w} برد در جام ${mostWinsTour.folderName}`, i: "🥇", c: "#af52de" },
            { t: "کمترین شکست (در یک جام)", v: fewestLossTour.name, s: `${fewestLossTour.l} باخت در جام ${fewestLossTour.folderName}`, i: "🛡️", c: "#00c7be" }
        ];

        grid.innerHTML = streakCard + cards.map(c => `
            <div class="glass-card" style="background:#fff; border-right: 5px solid ${c.c}; padding: 18px;">
                <div style="display:flex; align-items:center; gap:12px;">
                    <div style="background:${c.c}15; width:50px; height:50px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:24px;">${c.i}</div>
                    <div>
                        <div style="font-size:10px; color:#8e8e93; font-weight:bold; text-transform:uppercase;">${c.t}</div>
                        <div style="font-size:15px; font-weight:900; color:#1d1d1f; margin:2px 0;">${c.v}</div>
                        <div style="font-size:11px; color:${c.c}; font-weight:bold;">${c.s}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    setTimeout(injectRecordsTab, 1000);
})();