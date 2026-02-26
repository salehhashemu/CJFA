/**
 * سیستم پشتیبان‌گیری و بازیابی اطلاعات - نسخه اصلاح شده (رفع باگ انصراف)
 */

document.addEventListener('DOMContentLoaded', () => {
    // افزودن استایل‌ها (همان قبلی)
    const style = document.createElement('style');
    style.innerHTML = `
        .backup-modal-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.4); backdrop-filter: blur(8px);
            display: flex; align-items: center; justify-content: center;
            z-index: 20000; opacity: 0; transition: opacity 0.3s ease;
        }
        .backup-modal-card {
            background: rgba(255, 255, 255, 0.9);
            width: 380px; padding: 30px; border-radius: 24px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.2);
            text-align: center; transform: scale(0.9); transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            border: 1px solid rgba(255,255,255,0.3);
        }
        .backup-modal-overlay.active { opacity: 1; }
        .backup-modal-overlay.active .backup-modal-card { transform: scale(1); }
        .modal-icon { font-size: 50px; margin-bottom: 15px; display: block; }
        .modal-title { font-size: 20px; font-weight: 800; color: #1d1d1f; margin-bottom: 10px; }
        .modal-desc { font-size: 14px; color: #666; margin-bottom: 25px; line-height: 1.6; }
        .modal-btns { display: flex; gap: 10px; justify-content: center; }
        .m-btn { 
            padding: 12px 25px; border-radius: 12px; border: none; 
            font-family: Vazirmatn; font-weight: 600; cursor: pointer; transition: 0.2s;
        }
        .m-btn-confirm { background: #007aff; color: white; flex: 2; }
        .m-btn-cancel { background: #e5e5ea; color: #333; flex: 1; }
        .m-btn:hover { opacity: 0.8; transform: translateY(-2px); }
    `;
    document.head.appendChild(style);

    const container = document.createElement('div');
    container.style.cssText = `position: fixed; bottom: 25px; left: 85px; display: flex; gap: 10px; z-index: 10000;`;

    const btnStyle = `
        padding: 12px 20px; border-radius: 15px; border: none; cursor: pointer;
        font-family: Vazirmatn; font-size: 13px; font-weight: 700; color: white;
        display: flex; align-items: center; gap: 8px; transition: 0.3s;
        box-shadow: 0 8px 15px rgba(0,0,0,0.1);
    `;

    container.innerHTML = `
        <button id="btnExport" style="${btnStyle} background: linear-gradient(135deg, #34c759, #28a745);">
            📥 استخراج بکاپ
        </button>
        <button id="btnImport" style="${btnStyle} background: linear-gradient(135deg, #5856d6, #af52de);">
            📤 وارد کردن فایل
        </button>
        <input type="file" id="importFile" accept=".json" style="display: none;">
    `;
    document.body.appendChild(container);

    const fileInput = document.getElementById('importFile');

    document.getElementById('btnExport').addEventListener('click', () => {
        showBeautifulModal(
            "💾 تایید استخراج بکاپ",
            "آیا می‌خواهید از تمامی اطلاعات (لوگوها، نتایج و افتخارات) یک فایل پشتیبان تهیه کنید؟",
            "بله، دانلود شود",
            () => {
                const dataStr = JSON.stringify(db);
                const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
                const link = document.createElement('a');
                link.setAttribute('href', dataUri);
                link.setAttribute('download', `League_Backup_${new Date().toLocaleDateString('fa-IR')}.json`);
                link.click();
            }
        );
    });

    document.getElementById('btnImport').addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        showBeautifulModal(
            "⚠️ هشدار جایگزینی",
            "با وارد کردن این فایل، تمام اطلاعات فعلی شما پاک شده و اطلاعات جدید جایگزین می‌شود. ادامه می‌دهید؟",
            "بله، جایگزین شود",
            () => {
                const reader = new FileReader();
                reader.onload = function(event) {
                    try {
                        const importedDb = JSON.parse(event.target.result);
                        db = importedDb;
                        save();
                        window.location.reload();
                    } catch (err) {
                        alert("فایل نامعتبر است!");
                        fileInput.value = ''; // ریست کردن در صورت خطا
                    }
                };
                reader.readAsText(file);
            },
            "🔴",
            () => { 
                // این بخش وقتی انصراف می‌زنید اجرا می‌شود
                fileInput.value = ''; 
            }
        );
    });
});

function showBeautifulModal(title, desc, confirmText, onConfirm, icon = "📦", onCancel = null) {
    const overlay = document.createElement('div');
    overlay.className = 'backup-modal-overlay';
    
    overlay.innerHTML = `
        <div class="backup-modal-card">
            <span class="modal-icon">${icon}</span>
            <div class="modal-title">${title}</div>
            <div class="modal-desc">${desc}</div>
            <div class="modal-btns">
                <button class="m-btn m-btn-cancel" id="mCancel">انصراف</button>
                <button class="m-btn m-btn-confirm" id="mConfirm">${confirmText}</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    setTimeout(() => overlay.classList.add('active'), 10);

    const close = () => {
        overlay.classList.remove('active');
        setTimeout(() => overlay.remove(), 300);
        if(onCancel) onCancel(); // اجرای تابع ریست کردن اینپوت
    };

    overlay.querySelector('#mConfirm').onclick = () => { onConfirm(); close(); };
    overlay.querySelector('#mCancel').onclick = close;
    overlay.onclick = (e) => { if(e.target === overlay) close(); };
}