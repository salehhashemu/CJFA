/**
 * Ultimate League Pro 2026 - Tournament Editor Extension
 * قابلیت ویرایش نام و مدیریت سال برگزاری
 */

document.addEventListener('DOMContentLoaded', () => {
    // ۱. تزریق استایل‌های مورد نیاز برای مودال ویرایش
    const style = document.createElement('style');
    style.innerHTML = `
        .edit-modal {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.6); backdrop-filter: blur(5px);
            display: none; justify-content: center; align-items: center; z-index: 1000;
        }
        .modal-content {
            background: #fff; padding: 30px; border-radius: 25px; width: 400px;
            box-shadow: 0 20px 50px rgba(0,0,0,0.2);
        }
        .edit-group { margin-bottom: 20px; }
        .edit-group label { display: block; margin-bottom: 8px; font-weight: bold; font-size: 13px; color: #666; }
        .folder-btn .edit-icon { 
            opacity: 0; transition: 0.3s; padding: 5px; border-radius: 8px; background: rgba(255,255,255,0.2);
        }
        .folder-btn:hover .edit-icon { opacity: 1; }
        .year-badge { 
            font-size: 10px; background: rgba(0,0,0,0.05); padding: 2px 8px; border-radius: 5px; margin-right: 5px;
        }
    `;
    document.head.appendChild(style);

    // ۲. ایجاد مودال در صفحه
    const modal = document.createElement('div');
    modal.className = 'edit-modal';
    modal.id = 'editModal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3 style="margin-top:0;">ویرایش اطلاعات تورنمنت</h3>
            <div class="edit-group">
                <label>نام تورنمنت</label>
                <input type="text" id="editFolderName" placeholder="مثلاً: لیگ برتر">
            </div>
            <div class="edit-group">
                <label>سال برگزاری</label>
                <input type="text" id="editFolderYear" placeholder="مثلاً: 1402 یا 2026">
            </div>
            <div style="display:flex; gap:10px;">
                <button class="btn btn-primary" style="flex:2; justify-content:center;" onclick="saveFolderEdits()">ذخیره تغییرات</button>
                <button class="btn btn-danger" style="flex:1; justify-content:center;" onclick="closeEditModal()">لغو</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // ۳. اصلاح تابع نمایش پوشه‌ها برای اضافه کردن دکمه ویرایش
    const originalRenderFolders = window.renderFolders;
    window.renderFolders = function() {
        const list = document.getElementById('folderList');
        if (!list) return;
        
        list.innerHTML = `<div class="folder-btn ${currentFID === 'master' ? 'active' : ''}" onclick="selectFolder('master')">🏆 کل نتایج</div>`;
        
        db.folders.forEach(f => {
            const yearTag = f.year ? `<span class="year-badge">${f.year}</span>` : '';
            const activeClass = currentFID === f.id ? 'active' : '';
            
            const item = document.createElement('div');
            item.className = `folder-btn ${activeClass}`;
            item.onclick = (e) => {
                if(!e.target.classList.contains('edit-icon')) selectFolder(f.id);
            };
            
            item.innerHTML = `
                <div style="display:flex; align-items:center;">
                    <span>📁 ${f.name}</span>
                    ${yearTag}
                </div>
                <span class="edit-icon" onclick="openEditModal(${f.id})">✏️</span>
            `;
            list.appendChild(item);
        });
    };

    // رندر مجدد برای اعمال تغییرات بصری
    renderFolders();
});

let editingId = null;

function openEditModal(id) {
    editingId = id;
    const folder = db.folders.find(f => f.id === id);
    if (folder) {
        document.getElementById('editFolderName').value = folder.name;
        document.getElementById('editFolderYear').value = folder.year || '';
        document.getElementById('editModal').style.display = 'flex';
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    editingId = null;
}

function saveFolderEdits() {
    const newName = document.getElementById('editFolderName').value.trim();
    const newYear = document.getElementById('editFolderYear').value.trim();
    
    if (!newName) return alert("نام نمی‌تواند خالی باشد");

    const folderIndex = db.folders.findIndex(f => f.id === editingId);
    if (folderIndex !== -1) {
        db.folders[folderIndex].name = newName;
        db.folders[folderIndex].year = newYear;
        save(); // تابع save اصلی در script.js
        closeEditModal();
        
        // آپدیت عنوان صفحه اگر در همان پوشه هستیم
        if(currentFID === editingId) {
            document.getElementById('viewTitle').innerText = newName;
        }
    }
}