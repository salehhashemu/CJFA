/**
 * Ultimate League Pro 2026 - OVERDRIVE EDITION 🌌
 * پیشرفته‌ترین نسخه تحلیل داده: مجهز به سیستم پیش‌بینی کامبک و پتانسیل قهرمانی
 */

(function() {
    function injectPredictorTab() {
        const tabsContainer = document.querySelector('.tabs');
        if (tabsContainer && !document.getElementById('btn-nav-predictor')) {
            const btn = document.createElement('div');
            btn.className = 'tab-item';
            btn.id = 'btn-nav-predictor';
            btn.innerHTML = 'آنالیز نهایی 🌌';
            btn.onclick = (e) => switchTab('predictor', e);
            tabsContainer.appendChild(btn);
        }
    }

    const originalRender = window.renderMainContent;
    window.renderMainContent = function() {
        if (typeof originalRender === 'function') originalRender();
        let predSection = document.getElementById('tab-predictor');
        if (activeTab === 'predictor') {
            if (!predSection) predSection = createPredictorHTML();
            predSection.style.display = 'block';
            updatePredictorSelects();
        } else if (predSection) {
            predSection.style.display = 'none';
        }
    };

    function createPredictorHTML() {
        const mainUI = document.getElementById('mainUI');
        const section = document.createElement('div');
        section.id = 'tab-predictor';
        section.innerHTML = `
            <div class="glass-card" style="background: linear-gradient(135deg, #000428, #004e92); color: white; padding: 40px; border-radius: 30px; margin-bottom: 25px; text-align: center; border: 1px solid rgba(255,255,255,0.1);">
                <h2 style="margin:0; font-weight: 900; letter-spacing: 2px; text-transform: uppercase;">تحلیل کوانتومی OVERDRIVE ⚡</h2>
                <p style="font-size:12px; opacity:0.8; margin-top:10px;">مدل‌سازی احتمالات بازگشت (Comeback) و قدرت ذهنی تیم‌ها</p>
            </div>

            <div class="input-box" style="display:flex; flex-direction:column; align-items:center; gap:25px; padding:40px; border-radius:30px; background: rgba(255,255,255,0.9);">
                <div style="display:flex; gap:20px; width:100%; align-items:center; justify-content:center;">
                    <select id="pre_tA" class="glass-select" style="flex:1; height:60px; font-weight:900; font-size:18px; text-align:center; border: 2px solid #004e92;"></select>
                    <div style="font-size:24px; font-weight:900; color:#004e92; text-shadow: 0 0 10px rgba(0,0,0,0.1);">VS</div>
                    <select id="pre_tB" class="glass-select" style="flex:1; height:60px; font-weight:900; font-size:18px; text-align:center; border: 2px solid #004e92;"></select>
                </div>
                <button class="btn btn-primary" onclick="runOverdriveAnalysis()" style="width:300px; height:65px; font-size:18px; font-weight:900; justify-content:center; background: linear-gradient(to right, #000428, #004e92); border-radius:50px; box-shadow: 0 15px 30px rgba(0,78,146,0.4);">شروع تحلیل فوق‌پیشرفته</button>
            </div>

            <div id="p_results_area" style="display:none; margin-top:30px; animation: slideUp 0.6s ease-out;">
                <div class="glass-card" style="margin-bottom:25px; padding:35px; background:#fff; border-radius:25px; box-shadow: 0 10px 40px rgba(0,0,0,0.05);">
                    <div style="text-align:center; font-size:14px; font-weight:bold; margin-bottom:20px; color:#1a2a6c;">شانس پیروزی نهایی (بر اساس مدل Resilience)</div>
                    <div style="height:50px; background:#f1f5f9; border-radius:20px; overflow:hidden; display:flex; box-shadow: inset 0 2px 10px rgba(0,0,0,0.1);">
                        <div id="bar_A" style="height:100%; background:linear-gradient(to right, #12c2e9, #c471ed); transition:2s cubic-bezier(0.17, 0.67, 0.83, 0.67); display:flex; align-items:center; justify-content:center; color:white; font-size:16px; font-weight:900;"></div>
                        <div id="bar_draw" style="height:100%; background:#e0e0e0; transition:2s; display:flex; align-items:center; justify-content:center; color:#666; font-size:14px; font-weight:900;"></div>
                        <div id="bar_B" style="height:100%; background:linear-gradient(to right, #f64f59, #c471ed); transition:2s; display:flex; align-items:center; justify-content:center; color:white; font-size:16px; font-weight:900;"></div>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:25px;">
                    <div class="glass-card" style="text-align:center; padding:45px; background:#fff; position:relative;">
                        <div style="font-size:13px; color:#999; font-weight:bold; text-transform:uppercase;">نتیجه محتمل اسکوربورد</div>
                        <div id="v_score" style="font-size:85px; font-weight:900; letter-spacing:10px; color:#000428; margin:15px 0;">0 - 0</div>
                        <div id="v_tag" style="position:absolute; top:20px; right:20px; background:#ffde00; font-size:10px; padding:4px 10px; border-radius:50px; font-weight:900;">PRECISION MODE</div>
                    </div>
                    <div class="glass-card" style="padding:30px; background:#000428; color:#fff; border:none; border-radius:25px;">
                        <div style="font-weight:900; font-size:16px; margin-bottom:15px; color:#00d2ff;">گزارش استراتژیک هوش مصنوعی:</div>
                        <div id="v_report" style="font-size:13px; line-height:2.4; color:#d1d1d1;"></div>
                    </div>
                </div>
            </div>
        `;
        mainUI.appendChild(section);
        return section;
    }

    window.runOverdriveAnalysis = function() {
        const tA = document.getElementById('pre_tA').value;
        const tB = document.getElementById('pre_tB').value;
        if (!tA || !tB || tA === tB) return;

        const sA = getOverdriveStats(tA);
        const sB = getOverdriveStats(tB);

        // هسته مرکزی تحلیل: ترکیب قدرت، ریسک و پتانسیل کامبک
        let xGA = sA.power * sB.risk * sA.comeback;
        let xGB = sB.power * sA.risk * sB.comeback;

        // تزریق "جسارت" برای فرار از مساوی‌های آماری
        const diff = Math.abs(xGA - xGB);
        if (diff < 0.4) {
            // در رقابت‌های نزدیک، تیم با پتانسیل کامبک بالاتر، برتری می‌گیرد
            if (sA.comeback > sB.comeback) xGA += 0.2; else xGB += 0.2;
        }

        let sim = { a: 0, d: 0, b: 0 };
        for(let i=0; i<100000; i++) {
            const rA = poissonSim(xGA * 1.05); // نوسان طبیعی فوتبال
            const rB = poissonSim(xGB * 1.05);
            if(rA > rB) sim.a++; else if(rA === rB) sim.d++; else sim.b++;
        }

        const total = 100000;
        const pA = (sim.a/total*100), pD = (sim.d/total*100), pB = (sim.b/total*100);

        document.getElementById('p_results_area').style.display = 'block';
        document.getElementById('bar_A').style.width = pA + '%'; document.getElementById('bar_A').innerText = pA > 10 ? Math.round(pA) + '%' : '';
        document.getElementById('bar_draw').style.width = pD + '%'; document.getElementById('bar_draw').innerText = pD > 10 ? Math.round(pD) + '%' : '';
        document.getElementById('bar_B').style.width = pB + '%'; document.getElementById('bar_B').innerText = pB > 10 ? Math.round(pB) + '%' : '';

        document.getElementById('v_score').innerText = `${Math.round(xGA)} - ${Math.round(xGB)}`;
        
        const winner = pA > pB ? tA : tB;
        const comebackMsg = Math.max(sA.comeback, sB.comeback) > 1.05 ? "⚠️ احتمال بازگشت غیرمنتظره (کامبک) بسیار بالاست." : "بازی طبق روال منطقی پیش خواهد رفت.";

        document.getElementById('v_report').innerHTML = `
            • شاخص تاب‌آوری ${tA}: <b>${sA.comeback.toFixed(2)}</b><br>
            • شاخص تاب‌آوری ${tB}: <b>${sB.comeback.toFixed(2)}</b><br>
            • تحلیل وضعیت: ${comebackMsg}<br>
            • <b>پیش‌بینی نهایی:</b> با در نظر گرفتن متغیرهای "فینال"، تیم <b>${winner}</b> شانس قاطع‌تری برای غلبه بر جریان بازی دارد.
        `;
    };

    function getOverdriveStats(team) {
        let matches = [];
        db.folders.forEach(f => {
            f.matches.forEach(m => {
                if(m.tA === team || m.tB === team) {
                    const isA = m.tA === team;
                    const myG = isA ? m.sA : m.sB;
                    const oppG = isA ? m.sB : m.sA;
                    // فیلتر هوشمند شایستگی (شامل وزن‌دهی به بازی‌های پر گل)
                    const merit = (myG > oppG) ? 1.1 : (myG === oppG ? 0.6 : 0.05);
                    matches.push({ g: myG * merit, og: oppG, win: myG > oppG });
                }
            });
        });

        if (matches.length === 0) return { power: 1.0, risk: 1.1, count: 0, comeback: 1.0 };

        // محاسبه ضریب کامبک: تیمی که در بازی‌های سخت (گل خورده زیاد) باز هم گل زده است
        const hardGames = matches.filter(m => m.og >= 2);
        const comebackPotential = hardGames.length > 0 ? 1 + (hardGames.reduce((a,b)=>a+b.g, 0) / (hardGames.length * 5)) : 1.0;

        const avgG = matches.reduce((a,b)=>a+b.g, 0) / matches.length;
        const avgOG = matches.reduce((a,b)=>a+b.og, 0) / matches.length;

        return { 
            power: avgG, 
            risk: avgOG / 1.6, 
            count: matches.length, 
            comeback: Math.min(1.3, comebackPotential) // سقف ۳۰ درصد برتری ذهنی
        };
    }

    function poissonSim(lambda) {
        let L = Math.exp(-lambda), p = 1.0, k = 0;
        do { k++; p *= Math.random(); } while (p > L);
        return k - 1;
    }

    function updatePredictorSelects() {
        const s1 = document.getElementById('pre_tA'), s2 = document.getElementById('pre_tB');
        if (!s1 || !s2) return;
        const opt = '<option value="">انتخاب تیم...</option>' + db.teams.sort().map(t=>`<option value="${t}">${t}</option>`).join('');
        const v1 = s1.value, v2 = s2.value;
        s1.innerHTML = opt; s2.innerHTML = opt;
        s1.value = v1; s2.value = v2;
    }

    setTimeout(injectPredictorTab, 300);
})();