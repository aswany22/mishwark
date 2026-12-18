(function () {
  "use strict";
  const K = { settings: "mishwark_settings", visitors: "mishwark_visitors", comments: "mishwark_comments" };
  const SUPABASE_URL = "https://eeqvdaliqpgmceaqocoy.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_H_JT6Wt4FaE4i0XTSStatw_Zss91qKB";
  const ADMIN_EMAIL = "aswanylove@gmail.com";
  const RELEASE_BUCKET = "app-releases";
  const RELEASE_BASE_URL = SUPABASE_URL + "/storage/v1/object/public/" + RELEASE_BUCKET + "/";
  const authClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const $ = (id) => document.getElementById(id);
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const show = (id, visible) => $(id).classList.toggle("admin-hidden", !visible);
  const message = (id, text, error) => { const el = $(id); el.textContent = text; el.classList.toggle("admin-error", !!error); };
  const defaults = { title: "مشوارك | تطبيق للنقل الذكي في مصر", heroTitle: "مشوارك أسهل مع تطبيق مشوارك", heroSubtitle: "تنقل أسهل وأسرع مع خيارات متنوعة تناسب احتياجاتك.", launch: "2027-01-01T00:00" };

  async function login() {
    const email = $("admin-email").value.trim().toLowerCase(), password = $("admin-password").value;
    if (!email || !password) return message("login-msg", "أدخل البريد الإلكتروني وكلمة المرور.", true);
    if (email !== ADMIN_EMAIL) return message("login-msg", "لا يملك هذا البريد صلاحية إدارة الموقع.", true);
    const { error } = await authClient.auth.signInWithPassword({ email, password });
    if (error) return message("login-msg", "بيانات الدخول غير صحيحة أو الحساب غير مفعّل.", true);
    openDashboard();
  }
  function openDashboard() { show("login-card", false); show("dashboard", true); loadSettings(); loadVisitors(); renderComments(); loadMessages(); }
  function loadSettings() { const s = { ...defaults, ...read(K.settings, {}) }; $("setting-title").value = s.title; $("setting-hero-title").value = s.heroTitle; $("setting-hero-subtitle").value = s.heroSubtitle; $("setting-launch").value = s.launch; }
  function saveSettings() { write(K.settings, { title: $("setting-title").value.trim() || defaults.title, heroTitle: $("setting-hero-title").value.trim() || defaults.heroTitle, heroSubtitle: $("setting-hero-subtitle").value.trim() || defaults.heroSubtitle, launch: $("setting-launch").value || defaults.launch }); message("settings-msg", "تم حفظ الإعدادات لهذا المتصفح."); }
  function loadVisitors() { const data = read(K.visitors, { count: 0, generation: 1 }); $("visitor-total").textContent = Number(data.count || 0).toLocaleString("en-US"); }
  function resetVisitors() { write(K.visitors, { count: 0, generation: Date.now() }); loadVisitors(); message("visitor-msg", "تم تصفير العداد وإنشاء جيل جديد."); }
  async function loadMessages() {
    const list = $("messages-list");
    if (!list) return;
    message("messages-msg", "جاري تحميل الرسائل...");
    const { data, error } = await authClient.from("contact_messages").select("id,name,email,subject,message,status,created_at").order("created_at", { ascending: false });
    if (error) { message("messages-msg", "تعذر تحميل الرسائل: " + error.message, true); return; }
    list.innerHTML = data.length ? data.map((item) => `<li class="admin-item"><b>${escapeHtml(item.subject)}</b><br><strong>${escapeHtml(item.name)}</strong> — <a href="mailto:${encodeURIComponent(item.email)}">${escapeHtml(item.email)}</a><br>${escapeHtml(item.message)}<br><small>${new Date(item.created_at).toLocaleString("ar-EG")} — الحالة: ${escapeHtml(item.status)}</small><div class="admin-actions"><button class="admin-btn secondary" data-message-status="${item.id}" data-status="${item.status === "new" ? "read" : "new"}">${item.status === "new" ? "تحديد كمقروء" : "إعادة كجديد"}</button></div></li>`).join("") : "<li class=admin-item>لا توجد رسائل حتى الآن.</li>";
    message("messages-msg", "تم تحميل " + data.length + " رسالة.");
  }
  async function updateMessageStatus(id, status) {
    const { error } = await authClient.from("contact_messages").update({ status }).eq("id", id);
    if (error) return message("messages-msg", "تعذر تحديث حالة الرسالة.", true);
    loadMessages();
  }
  async function uploadRelease() {
    const version = $("release-version").value.trim(), notes = $("release-notes").value.trim(), file = $("release-apk").files[0];
    if (!/^\d+(\.\d+){1,3}$/.test(version)) return message("release-msg", "أدخل رقم إصدار صحيحًا مثل 1.0.1.", true);
    if (!file || !file.name.toLowerCase().endsWith(".apk")) return message("release-msg", "اختر ملف APK صالحًا.", true);
    const path = "releases/" + version + "/" + file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    message("release-msg", "جاري رفع ملف التحديث...");
    const { error: uploadError } = await authClient.storage.from(RELEASE_BUCKET).upload(path, file, { contentType: "application/vnd.android.package-archive", upsert: true, cacheControl: "3600" });
    if (uploadError) return message("release-msg", "فشل الرفع: " + uploadError.message, true);
    const downloadUrl = RELEASE_BASE_URL + path.split("/").map(encodeURIComponent).join("/");
    const manifest = new Blob([JSON.stringify({ version, downloadUrl, releaseNotes: notes, forceUpdate: false, publishedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const { error: manifestError } = await authClient.storage.from(RELEASE_BUCKET).upload("latest.json", manifest, { contentType: "application/json", upsert: true, cacheControl: "60" });
    if (manifestError) return message("release-msg", "تم رفع APK لكن فشل تحديث بيانات الإصدار: " + manifestError.message, true);
    message("release-msg", "تم نشر الإصدار " + version + " بنجاح.");
  }
  function renderComments() { const list = $("comments-list"), comments = read(K.comments, []); list.innerHTML = comments.length ? comments.map((c, i) => `<li class="admin-item"><b>${escapeHtml(c.name)}</b><br>${escapeHtml(c.text)}<br><small>${c.approved ? "معتمد" : "بانتظار الموافقة"} — ${new Date(c.createdAt).toLocaleString("ar-EG")}</small><div class="admin-actions"><button class="admin-btn secondary" data-approve="${i}">${c.approved ? "إلغاء الاعتماد" : "اعتماد"}</button><button class="admin-btn danger" data-delete="${i}">حذف</button></div></li>`).join("") : "<li class=admin-item>لا توجد تعليقات.</li>"; }
  function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c])); }
  $("login-btn").addEventListener("click", login); $("logout-btn").addEventListener("click", async () => { await authClient.auth.signOut(); location.reload(); }); $("save-settings").addEventListener("click", saveSettings); $("reset-visitors").addEventListener("click", resetVisitors); $("upload-release").addEventListener("click", uploadRelease); $("refresh-messages").addEventListener("click", loadMessages);
  $("add-comment").addEventListener("click", () => { const name = $("comment-name").value.trim(), text = $("comment-text").value.trim(); if (!name || !text) return; const comments = read(K.comments, []); comments.unshift({ name, text, approved: false, createdAt: Date.now() }); write(K.comments, comments); $("comment-name").value = ""; $("comment-text").value = ""; renderComments(); });
  $("comments-list").addEventListener("click", (event) => { const approve = event.target.dataset.approve, del = event.target.dataset.delete, comments = read(K.comments, []); if (approve !== undefined) comments[approve].approved = !comments[approve].approved; if (del !== undefined) comments.splice(del, 1); write(K.comments, comments); renderComments(); });
  $("messages-list").addEventListener("click", (event) => { const id = event.target.dataset.messageStatus, status = event.target.dataset.status; if (id && status) updateMessageStatus(id, status); });
  authClient.auth.getSession().then(({ data }) => { if (data.session && data.session.user.email.toLowerCase() === ADMIN_EMAIL) openDashboard(); });
})();
