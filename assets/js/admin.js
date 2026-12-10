(function () {
  "use strict";
  const K = { settings: "mishwark_settings", visitors: "mishwark_visitors", comments: "mishwark_comments" };
  const SUPABASE_URL = "https://eeqvdaliqpgmceaqocoy.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_H_JT6Wt4FaE4i0XTSStatw_Zss91qKB";
  const ADMIN_EMAIL = "aswanylove@gmail.com";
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
  function openDashboard() { show("login-card", false); show("dashboard", true); loadSettings(); loadVisitors(); renderComments(); }
  function loadSettings() { const s = { ...defaults, ...read(K.settings, {}) }; $("setting-title").value = s.title; $("setting-hero-title").value = s.heroTitle; $("setting-hero-subtitle").value = s.heroSubtitle; $("setting-launch").value = s.launch; }
  function saveSettings() { write(K.settings, { title: $("setting-title").value.trim() || defaults.title, heroTitle: $("setting-hero-title").value.trim() || defaults.heroTitle, heroSubtitle: $("setting-hero-subtitle").value.trim() || defaults.heroSubtitle, launch: $("setting-launch").value || defaults.launch }); message("settings-msg", "تم حفظ الإعدادات لهذا المتصفح."); }
  function loadVisitors() { const data = read(K.visitors, { count: 0, generation: 1 }); $("visitor-total").textContent = Number(data.count || 0).toLocaleString("en-US"); }
  function resetVisitors() { write(K.visitors, { count: 0, generation: Date.now() }); loadVisitors(); message("visitor-msg", "تم تصفير العداد وإنشاء جيل جديد."); }
  function renderComments() { const list = $("comments-list"), comments = read(K.comments, []); list.innerHTML = comments.length ? comments.map((c, i) => `<li class="admin-item"><b>${escapeHtml(c.name)}</b><br>${escapeHtml(c.text)}<br><small>${c.approved ? "معتمد" : "بانتظار الموافقة"} — ${new Date(c.createdAt).toLocaleString("ar-EG")}</small><div class="admin-actions"><button class="admin-btn secondary" data-approve="${i}">${c.approved ? "إلغاء الاعتماد" : "اعتماد"}</button><button class="admin-btn danger" data-delete="${i}">حذف</button></div></li>`).join("") : "<li class=admin-item>لا توجد تعليقات.</li>"; }
  function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c])); }
  $("login-btn").addEventListener("click", login); $("logout-btn").addEventListener("click", async () => { await authClient.auth.signOut(); location.reload(); }); $("save-settings").addEventListener("click", saveSettings); $("reset-visitors").addEventListener("click", resetVisitors);
  $("add-comment").addEventListener("click", () => { const name = $("comment-name").value.trim(), text = $("comment-text").value.trim(); if (!name || !text) return; const comments = read(K.comments, []); comments.unshift({ name, text, approved: false, createdAt: Date.now() }); write(K.comments, comments); $("comment-name").value = ""; $("comment-text").value = ""; renderComments(); });
  $("comments-list").addEventListener("click", (event) => { const approve = event.target.dataset.approve, del = event.target.dataset.delete, comments = read(K.comments, []); if (approve !== undefined) comments[approve].approved = !comments[approve].approved; if (del !== undefined) comments.splice(del, 1); write(K.comments, comments); renderComments(); });
  authClient.auth.getSession().then(({ data }) => { if (data.session && data.session.user.email.toLowerCase() === ADMIN_EMAIL) openDashboard(); });
})();
