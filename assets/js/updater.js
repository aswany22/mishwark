/* ============================================================
   مشوارك (Mishwark) - ملف التحقق من تحديث التطبيق
   هذا الملف يتحقق من وجود إصدار جديد للتطبيق من خلال ملف version.json
   كل الوظائف أمامية فقط، لا تعتمد على خلفية أو قاعدة بيانات
   ============================================================ */

// الإصدار الحالي للتطبيق (يجب تحديثه عند كل إصدار جديد)
const CURRENT_APP_VERSION = "1.0.0";

// رابط ملف الإصدار على الاستضافة المجانية (Cloudflare Pages أو GitHub Pages)
// يرجى استبدال هذا بالرابط الحقيقي بعد رفع الموقع
const VERSION_FILE_URL = "https://eeqvdaliqpgmceaqocoy.supabase.co/storage/v1/object/public/app-releases/latest.json";

// إشعار التحديث shown once per session
let updateShown = false;

/* ---- دالة التحقق من التحديث ---- */
async function checkForAppUpdate() {
  // تجنب إظهار الإشعار أكثر من مرة في الجلسة الواحدة
  if (updateShown) return;

  try {
    let response = await fetch(VERSION_FILE_URL, { cache: "no-cache" });
    if (!response.ok) response = await fetch("assets/data/version.json", { cache: "no-cache" });
    if (!response.ok) return;
    const data = await response.json();
    renderUpdatePage(data);

    // مقارنة الإصدارات
    if (data.version && data.version !== CURRENT_APP_VERSION) {
      showUpdateNotification(data);
      updateShown = true;
    }
  } catch (error) {
    // في حالة عدم وجود إنترنت أو خطأ، لا نظهر أي رسالة للمستخدم
    console.error("فشل التحقق من تحديث التطبيق:", error);
  }
}

function renderUpdatePage(data) {
  const version = document.getElementById("app-version");
  const status = document.getElementById("update-status");
  const button = document.getElementById("btn-update");
  if (version) version.textContent = data.version || "غير متوفر";
  if (status) status.textContent = data.releaseNotes || "يوجد إصدار متاح للتحميل.";
  if (button && data.downloadUrl) {
    button.disabled = false;
    button.className = "btn-download";
    button.textContent = "📥 تحميل التحديث";
    button.onclick = function () { window.location.href = data.downloadUrl; };
  }
}

/* ---- عرض إشعار التحديث ---- */
function showUpdateNotification(data) {
  // إزالة أي إشعار موجود سابقاً
  const existing = document.querySelector(".update-notification");
  if (existing) existing.remove();

  const notification = document.createElement("div");
  notification.className = "update-notification";
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    z-index: 10000;
    max-width: 380px;
    background: var(--primary-color);
    color: var(--bg-white);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    font-family: inherit;
    animation: slideIn 0.4s ease forwards;
  `;

  notification.innerHTML = `
    <div style="padding: 18px 20px;">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
        <span style="font-size: 1.5rem;">🔄</span>
        <strong style="font-size: 1.1rem;">تحديث جديد متاح!</strong>
      </div>
      <p style="font-size: 0.9rem; margin: 0 0 14px; opacity: 0.9; line-height: 1.5;">
        الإصدار الجديد: <strong>${data.version}</strong><br>
        ${data.releaseNotes || "هناك إصدار جديد من تطبيق مشوارك متاح للتحميل."}
      </div>
      <div style="display: flex; gap: 10px;">
        <button onclick="openUpdatePage()" style="flex: 1; background: var(--secondary-color); color: var(--primary-dark); border: none; padding: 10px 16px; border-radius: var(--radius-md); font-weight: 800; cursor: pointer; font-size: 0.95rem;">
          تحديث الآن
        </button>
        <button onclick="this.closest('.update-notification').remove()" style="flex: 1; background: transparent; color: var(--bg-white); border: 1px solid rgba(255,255,255,0.4); padding: 10px 16px; border-radius: var(--radius-md); font-weight: 700; cursor: pointer; font-size: 0.9rem;">
          تجاهل
        </button>
      </div>
      <div style="margin-top: 10px; text-align: center;">
        <button onclick="this.closest('.update-notification').remove()" style="background: none; border: none; color: rgba(255,255,255,0.6); font-size: 0.8rem; cursor: pointer; padding: 4px;">
          عدم الإظهار مرة أخرى في هذه الجلسة
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(notification);
}

/* ---- فتح صفحة التحديث ---- */
function openUpdatePage() {
  window.location.href = "update.html";
}

/* ---- تشغيل الفحص عند تحميل الصفحة ---- */
document.addEventListener("DOMContentLoaded", function () {
  // تأخير بسيط لضمان تحميل CSS أولاً
  setTimeout(checkForAppUpdate, 1000);
});

/* ---- حركة ظهور الإشعار ---- */
const style = document.createElement("style");
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
`;
document.head.appendChild(style);
