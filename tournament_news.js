// مدیریت حافظه پیام‌ها
// مدیریت حافظه پیام‌ها
if (!db.messages) db.messages = { master: [] };

function renderNewsTicker() {
    let ticker = document.getElementById('newsTicker');
    const activeID = currentFID || 'master';
    const messages = db.messages[activeID] || [];

    if (messages.length === 0) {
        if (ticker) ticker.style.display = 'none';
        return;
    }

    if (!ticker) {
        ticker = document.createElement('div');
        ticker.id = 'newsTicker';
        document.body.appendChild(ticker);
    }

    ticker.style.display = 'flex';

    const itemsHtml = messages.map(m => {
        // تبدیل کد مدیریت به عبارت فارسی و نمایش نام بقیه کاربران
        const displayName = (m.author === "sare942759274435849") ? "مدیر کل" : m.author;
        return `
            <div class="ticker-item">
                <div class="ticker-bullet"></div>
                <span class="ticker-text">
                    <strong style="color:var(--primary);">${displayName}:</strong> ${m.text}
                </span>
            </div>
        `;
    }).join('');

    let longContent = "";
    for(let i = 0; i < 10; i++) { longContent += itemsHtml; }
    ticker.innerHTML = `<div id="tickerWrapper">${longContent}</div>`;
}

// --- این بخش برای حل مشکل نمایش اولیه است ---
// اجرای رندر بلافاصله بعد از لود شدن اسکریپت
setTimeout(renderNewsTicker, 500); 

// هماهنگی با تغییر پوشه‌ها در فایل script.js
const originalRenderMain = renderMainContent;
renderMainContent = function() {
    if (typeof originalRenderMain === 'function') originalRenderMain();
    renderNewsTicker();
};

function postTournamentMessage() {
    const activeID = currentFID || 'master';
    const title = activeID === 'master' ? 'مدیریت اخبار کل' : 'اخبار تورنمنت';

    const modal = document.createElement('div');
    modal.className = 'custom-modal';
    modal.id = 'newsModal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:25px;">
                <h3 style="margin:0;">${title}</h3>
                <button onclick="closeNewsModal()" style="background:none; border:none; font-size:20px; cursor:pointer; color:#888;">✕</button>
            </div>
            
            <div class="input-group" style="display:flex; flex-direction:column; gap:10px;">
                <input type="text" id="authorNameInput" placeholder="نام شما (نویسنده)..." style="width:100%;">
                <div style="display:flex; gap:5px;">
                    <input type="text" id="newMsgInput" placeholder="متن اعلان را بنویسید..." style="flex:1;" onkeypress="if(event.key==='Enter') saveNewMessage()">
                    <button onclick="saveNewMessage()" class="btn-add">ثبت</button>
                </div>
            </div>
            
            <button id="syncNewsBtn" onclick="syncNewsProcess()" style="width:100%; margin-top:10px; padding:12px; background:#007aff; color:white; border:none; border-radius:8px; font-family:inherit; cursor:pointer; font-weight:bold;">
                🚀 انتشار آنی برای همه کاربران
            </button>

            <div class="message-list" id="modalMsgList">${renderListItems(activeID)}</div>
        </div>
    `;
    document.body.appendChild(modal);
}

async function syncNewsProcess() {
    const btn = document.getElementById('syncNewsBtn');
    if(!btn) return;

    btn.innerText = "⏳ در حال استخراج و ارسال فقط اعلان‌ها...";
    btn.style.background = "#ff9500"; // نارنجی در حال پردازش

    // فراخوانی تابع جدید که فقط پیام‌ها را دستکاری می‌کند
    const success = await uploadOnlyNews();
    
    if(success) {
        btn.innerText = "✅ اعلان‌ها با موفقیت در کلود ادغام شدند";
        btn.style.background = "#34c759";
        
        // بروزرسانی تیکر برای خود کاربر بلافاصله
        renderNewsTicker();

        // بازگشت به حالت عادی بعد از ۳ ثانیه
        setTimeout(() => {
            btn.innerText = "🚀 انتشار آنی برای همه کاربران";
            btn.style.background = "#007aff";
        }, 3000);
    } else {
        btn.innerText = "❌ خطا در همگام‌سازی اعلان‌ها";
        btn.style.background = "#ff3b30";
    }
}

function renderListItems(fID) {
    const msgs = db.messages[fID] || [];
    // گرفتن نام کاربر فعلی از مرورگر
    const currentUser = (localStorage.getItem('current_league_user') || "").trim();
    const isSuperAdmin = (currentUser === "sare942759274435849");

    if (msgs.length === 0) return '<p style="text-align:center; margin-top:20px; font-size:12px; color:#999;">هنوز اعلانی ثبت نشده است</p>';
    
    return msgs.map(m => {
        // مقایسه نام نویسنده پیام با نام کاربر فعلی مرورگر
        const canDelete = isSuperAdmin || (m.author.trim() === currentUser);
        const displayName = (m.author === "sare942759274435849") ? "مدیر کل" : m.author;
        
        return `
        <div class="modal-msg-item">
            <div style="display:flex; flex-direction:column; gap:2px;">
                <span style="font-size:10px; color:var(--primary); font-weight:bold;">نویسنده: ${displayName}</span>
                <span style="font-weight:600; color:#444; font-size:13px;">${m.text}</span>
            </div>
            ${canDelete ? `<button onclick="deleteAndSyncNews('${fID}', ${m.id})" class="btn-mini-del">حذف</button>` : ''}
        </div>`;
    }).reverse().join('');
}

function saveNewMessage() {
    const inputMsg = document.getElementById('newMsgInput');
    const inputName = document.getElementById('authorNameInput');
    const activeID = currentFID || 'master';

    const messageText = inputMsg.value.trim();
    const authorName = inputName.value.trim();

    // بررسی پر بودن هر دو فیلد
    if (!authorName) {
        alert("لطفاً ابتدا نام خود را وارد کنید.");
        inputName.focus();
        return;
    }
    if (!messageText) {
        alert("متن اعلان نمی‌تواند خالی باشد.");
        inputMsg.focus();
        return;
    }

    if (!db.messages[activeID]) db.messages[activeID] = [];
    
    // ۱. اضافه کردن به دیتابیس محلی
    db.messages[activeID].push({ 
        id: Date.now(), 
        text: messageText,
        author: authorName 
    });
    
    // ۲. ذخیره در localStorage
    save(); 
    
    // ۳. بروزرسانی لیست در مودال و تیکر بالای صفحه
    document.getElementById('modalMsgList').innerHTML = renderListItems(activeID);
    inputMsg.value = ''; // پاک کردن باکس متن برای پیام بعدی
    renderNewsTicker();

    // ۴. شروع خودکار فرآیند انتشار در دیتابیس آنلاین (بدون نیاز به کلیک دوم)
    syncNewsProcess();
}

function deleteNewsMessage(fID, msgId) {
    db.messages[fID] = db.messages[fID].filter(m => m.id !== msgId);
    save();
    document.getElementById('modalMsgList').innerHTML = renderListItems(fID);
    renderNewsTicker();
}

function closeNewsModal() {
    document.getElementById('newsModal').remove();
}

// هماهنگی با رندر اصلی پروژه
const originalRenderFunc = renderMainContent;
renderMainContent = function() {
    originalRenderFunc();
    renderNewsTicker();
};

async function deleteAndSyncNews(fID, msgId) {
    if(!confirm("آیا از حذف این اعلان مطمئن هستید؟")) return;

    // ۱. حذف از دیتابیس محلی
    db.messages[fID] = db.messages[fID].filter(m => m.id !== msgId);
    save(); // ذخیره در localStorage محلی

    // ۲. بروزرسانی محیط کاربری (UI)
    document.getElementById('modalMsgList').innerHTML = renderListItems(fID);
    renderNewsTicker();

    // ۳. همگام‌سازی خودکار با کلود (فقط بخش اعلان‌ها)
    const success = await uploadOnlyNews();
    if(success) {
        console.log("اعلان با موفقیت از سرور حذف شد.");
    } else {
        alert("خطا در حذف از سرور. ممکن است در دستگاه‌های دیگر باقی بماند.");
    }
}