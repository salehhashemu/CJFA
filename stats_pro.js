(function() {
    function injectSuperTab() {
    const tabs = document.querySelector('.tabs');
    const existingBtn = document.getElementById('btn-nav-super');

    // اگر در حالت "کل نتایج" هستیم، دکمه را اگر وجود دارد حذف کن
    if (currentFID === 'master') {
        if (existingBtn) {
            existingBtn.remove();
            // اگر کاربر در همین لحظه داخل تب سوپر بود، او را به تب جدول برگردان
            if (activeTab === 'super') {
                window.switchTab('table');
            }
        }
        return; // خروج از تابع
    }

    // اگر در یک پوشه خاص هستیم و دکمه هنوز ساخته نشده، آن را بساز
    if (tabs && !existingBtn) {
        const btn = document.createElement('div');
        btn.className = 'tab-item'; 
        btn.id = 'btn-nav-super';
        btn.innerHTML = 'سوپر گرافیک 💎';
        btn.onclick = (e) => window.switchTab('super', e);
        tabs.appendChild(btn);
    }
}

    const originalST = window.switchTab;
    window.switchTab = function(t, e) {
        if (t === 'super') {
            document.querySelectorAll('[id^="tab-"]').forEach(d => d.style.display = 'none');
            if (!document.getElementById('tab-super')) createLayout();
            document.getElementById('tab-super').style.display = 'block';
            document.querySelectorAll('.tab-item').forEach(b => b.classList.remove('active'));
            if(e) e.target.classList.add('active');
            renderEngine();
        } else if (typeof originalST === 'function') originalST(t, e);
    };

    function createLayout() {
        const main = document.getElementById('mainUI');
        const div = document.createElement('div');
        div.id = 'tab-super';
        div.className = 'super-dashboard-v21';
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
                <h2 style="font-weight:900; margin:0; font-size:24px; color:#1d1d1f;">تحلیل پیشرفته عملکرد</h2>
                <select id="teamSelector" onchange="renderEngine()" style="padding:10px 20px; border-radius:12px; border:none; box-shadow:0 4px 12px rgba(0,0,0,0.08); font-weight:800;"></select>
            </div>
            
            <div id="finalStatsCard"></div>

            <div id="chartsGrid" class="charts-grid"></div>
        `;
        main.appendChild(div);
    }

    window.renderEngine = function() {
        const folder = db.folders.find(f => f.id === currentFID);
        if(!folder) return;

        const teams = [...new Set(folder.matches.flatMap(m => [m.tA, m.tB]))];
        const picker = document.getElementById('teamSelector');
        const sel = picker.value || teams[0];
        picker.innerHTML = teams.map(t => `<option value="${t}" ${t===sel?'selected':''}>${t}</option>`).join('');

        if(!sel) return;

        // استخراج و محاسبه آمار کل (Final Data)
        let teamMatches = folder.matches.filter(m => m.tA === sel || m.tB === sel).map((m, i) => {
            const isA = m.tA === sel;
            return {
                id: i + 1,
                opp: isA ? m.tB : m.tA,
                myS: parseInt(isA ? m.sA : m.sB),
                opS: parseInt(isA ? m.sB : m.sA)
            };
        });

        const totalGF = teamMatches.reduce((s, m) => s + m.myS, 0);
        const totalGA = teamMatches.reduce((s, m) => s + m.opS, 0);
        const totalDiff = totalGF - totalGA;
        const totalWins = teamMatches.filter(m => m.myS > m.opS).length;
        const totalWR = teamMatches.length > 0 ? ((totalWins / teamMatches.length) * 100).toFixed(1) : 0;

       

        // منطق ریورز برای نمودارها و جدول
        let revMatches = [...teamMatches].reverse();
        let stats = { gf:[], ga:[], diffT:[], wrT:[], history:[], out:[0,0,0] };
        let rWins = 0, rDiff = 0;

        revMatches.forEach((m, i) => {
            const count = i + 1;
            rDiff += (m.myS - m.opS);
            if(m.myS > m.opS) { rWins++; stats.out[0]++; }
            else if(m.myS < m.opS) stats.out[2]++; else stats.out[1]++;

            stats.gf.push(m.myS);
            stats.ga.push(m.opS);
            stats.diffT.push(rDiff);
            stats.wrT.push(((rWins / count) * 100).toFixed(0));
            stats.history.push({
                idx: count,
                opp: m.opp,
                score: `${m.myS}-${m.opS}`,
                res: m.myS > m.opS ? 'برد' : m.myS < m.opS ? 'باخت' : 'مساوی',
                color: m.myS > m.opS ? '#34c759' : m.myS < m.opS ? '#ff3b30' : '#8e8e93'
            });
        });

        const labels = stats.history.map(h => `بازی ${h.idx}`);

        // رندر شبکه نمودارها و جدول مسابقات
        document.getElementById('chartsGrid').innerHTML = `
            <div class="chart-card span-4"><span class="chart-label">📈 روند گلزنی (معکوس)</span><div style="height:150px;"><canvas id="cGf"></canvas></div></div>
            <div class="chart-card span-4"><span class="chart-label">🟣 پایداری نرخ برد</span><div style="height:150px;"><canvas id="cWr"></canvas></div></div>
            <div class="chart-card span-4"><span class="chart-label">📊 توزیع نتایج کل</span><div style="height:150px;"><canvas id="cBar"></canvas></div></div>
            <div class="chart-card span-6"><span class="chart-label">⚖️ نوسان تفاضل تجمعی (از انتها)</span><div style="height:180px;"><canvas id="cDiff"></canvas></div></div>
            <div class="chart-card span-6"><span class="chart-label">🛡️ هجومی و دفاعی</span><div style="height:180px;"><canvas id="cGfGa"></canvas></div></div>
            <div class="chart-card span-12">
                <span class="chart-label">🕒 تاریخچه مسابقات (۱ = جدیدترین)</span>
                <table class="history-table">
                    ${stats.history.map(h => `
                        <tr class="history-row">
                            <td style="width:50px;"><span class="index-badge">${h.idx}</span></td>
                            <td style="font-weight:800;">${sel} vs ${h.opp}</td>
                            <td style="text-align:center;"><span class="score-pill">${h.score}</span></td>
                            <td style="font-weight:900; color:${h.color}; text-align:left;">${h.res}</td>
                        </tr>
                    `).join('')}
                </table>
            </div>
        `;

        renderCharts(stats, labels);
    };

    function renderCharts(d, labels) {
        const opt = { maintainAspectRatio: false, plugins: { legend: { display: false } } };
        
        new Chart(document.getElementById('cGf'), {
            type: 'line', data: { labels, datasets: [{ data: d.gf, borderColor: '#007aff', backgroundColor: 'rgba(0,122,255,0.1)', fill: true, tension: 0.4 }] },
            options: opt
        });
        new Chart(document.getElementById('cWr'), {
            type: 'line', data: { labels, datasets: [{ data: d.wrT, borderColor: '#bf5af2', tension: 0.3, pointRadius: 4 }] },
            options: opt
        });
        new Chart(document.getElementById('cDiff'), {
            type: 'line', data: { labels, datasets: [{ data: d.diffT, borderColor: '#34c759', backgroundColor: 'rgba(52,199,89,0.1)', fill: true, tension: 0.3 }] },
            options: opt
        });
        // پیدا کنید cBar بخش مربوط به 
new Chart(document.getElementById('cBar'), {
    type: 'bar', 
    data: { 
        labels: ['برد', 'مساوی', 'باخت'], 
        datasets: [{ 
            data: d.out, 
            backgroundColor: ['#34c759', '#ffcc00', '#ff3b30'], 
            borderRadius: 8, // گرد کردن لبه‌های ستون
            borderSkipped: false,
            barPercentage: 0.5, // تنظیم عرض ستون (0.5 یعنی 50 درصد فضای اختصاصی)
            categoryPercentage: 0.5 // فاصله بین دسته‌بندی‌ها
        }] 
    },
    options: {
        maintainAspectRatio: false,
        plugins: { 
            legend: { display: false } 
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { display: false }, // حذف خطوط شبکه برای تمیزی بیشتر
                ticks: { display: false } // مخفی کردن اعداد محور ایگرگ
            },
            x: {
                grid: { display: false },
                ticks: {
                    font: { family: 'Vazirmatn', size: 11, weight: 'bold' }
                }
            }
        }
    }
});
        new Chart(document.getElementById('cGfGa'), {
            type: 'bar', data: { labels, datasets: [{ label: 'زده', data: d.gf, backgroundColor: '#007aff' }, { label: 'خورده', data: d.ga, backgroundColor: '#ff3b30' }] },
            options: { maintainAspectRatio: false }
        });
    }

    setInterval(injectSuperTab, 1000);
})();