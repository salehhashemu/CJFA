document.addEventListener('DOMContentLoaded', () => {
    const supportContainer = document.createElement('div');
    supportContainer.id = 'support-widget-pro';
    
    // تنظیم موقعیت دقیق در سمت چپ بالا
    supportContainer.style.position = 'fixed';
    supportContainer.style.top = '25px';
    supportContainer.style.left = '25px'; // تغییر از right به left
    supportContainer.style.right = 'auto'; // اطمینان از عدم تداخل
    supportContainer.style.zIndex = '10005';

    supportContainer.innerHTML = `
        <a href="https://t.me/sqlch" target="_blank" class="tg-anchor">
            <div class="tg-label-box">
                <span class="online-dot"></span>
                <span class="tg-label">پشتیبانی تلگرام</span>
            </div>
        </a>
    `;
    document.body.appendChild(supportContainer);
});