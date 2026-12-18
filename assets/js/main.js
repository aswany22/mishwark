/* ============================================================
   مشوارك (Mishwark) - ملف JavaScript الرئيسي
   جميع الوظائف أمامية فقط، لا تعتمد على خلفية أو قاعدة بيانات
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {
  initMobileMenu();
  initFAQ();
  initBackToTop();
  initSmoothScroll();
  initActiveNavLink();
  initDownloadButton();
  initContactForm();
  initLoadingOverlay();
  initWhatsAppFloat();
  initCountdown();
  initFareCalculator();
  initCounters();
  initAdminSettings();
  initLocalVisitorCounter();
});

/* ---- إخفاء شاشة التحميل بعد تحميل الصفحة ---- */
function initLoadingOverlay() {
  const overlay = document.getElementById("loading-overlay");
  if (overlay) {
    window.addEventListener("load", function () {
      setTimeout(function () {
        overlay.style.opacity = "0";
        setTimeout(function () {
          overlay.style.display = "none";
        }, 400);
      }, 500);
    });
  }
}

/* ---- قائمة الجوال المنبثقة ---- */
function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const nav = document.getElementById("nav-links");

  if (!btn || !nav) return;

  btn.addEventListener("click", function () {
    const isOpen = nav.classList.contains("open");
    if (isOpen) {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    } else {
      nav.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    }
  });

  // إغلاق القائمة عند النقر على أي رابط
  const links = nav.querySelectorAll("a");
  links.forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---- الأسئلة الشائعة (أكورديون) ---- */
function initFAQ() {
  const questions = document.querySelectorAll(".faq-question");

  questions.forEach(function (question) {
    question.addEventListener("click", function () {
      const item = this.parentElement;
      const isOpen = item.classList.contains("open");

      // إغلاق جميع العناصر المفتوحة
      document.querySelectorAll(".faq-item").forEach(function (el) {
        el.classList.remove("open");
      });

      // فتح العنصر الحالي إذا كان مغلقاً
      if (!isOpen) {
        item.classList.add("open");
      }
    });
  });
}

/* ---- زر العودة للأعلى ---- */
function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;

  window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  });

  btn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---- تمرير سلس للروابط الداخلية ---- */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach(function (link) {
    link.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector(".header")?.offsetHeight || 70;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: "smooth" });
      }
    });
  });
}

/* ---- تحديد الرابط النشط عند التمرير ---- */
function initActiveNavLink() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-links a");

  if (sections.length === 0 || navLinks.length === 0) return;

  window.addEventListener("scroll", function () {
    let current = "";
    const headerHeight = document.querySelector(".header")?.offsetHeight || 70;

    sections.forEach(function (section) {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop - headerHeight - 50) {
        current = section.getAttribute("id");
      }
    });

    // إن لم يطابق أي قسم رابط قائمة، نحتفظ بالرابط النشط المحدد في الصفحة
    // (يمنع اختفاء تمييز الصفحة الحالية عند التمرير)
    if (!current) return;

    let matched = false;
    navLinks.forEach(function (link) {
      if (link.getAttribute("href") === "#" + current) matched = true;
    });
    if (!matched) return;

    navLinks.forEach(function (link) {
      link.classList.remove("active");
      if (link.getAttribute("href") === "#" + current) {
        link.classList.add("active");
      }
    });
  });
}

/* ---- زر التحميل (مفعل/غير مفعل) ---- */
function initDownloadButton() {
  const btn = document.getElementById("btn-download");
  if (!btn) return;

  btn.addEventListener("click", function (e) {
    e.preventDefault();
    alert(
      "تحميل تطبيق مشوارك سيكون متاحاً قريباً. يرجى العودة لاحقاً لتحميل ملف APK."
    );
  });
}

/* ---- نموذج التواصل (يُستخدم فقط إذا لم يكن للنموذج معالج خاص به) ---- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    const status = document.getElementById("contact-status");
    const payload = {
      name: form.querySelector('[name="name"]').value.trim(),
      email: form.querySelector('[name="email"]').value.trim(),
      subject: form.querySelector('[name="subject"]').value.trim(),
      message: form.querySelector('[name="message"]').value.trim()
    };

    btn.textContent = "جاري الإرسال...";
    btn.disabled = true;
    if (status) {
      status.textContent = "جاري إرسال الرسالة بأمان...";
      status.className = "form-note";
    }

    fetch("https://eeqvdaliqpgmceaqocoy.supabase.co/rest/v1/contact_messages", {
      method: "POST",
      headers: {
        apikey: "sb_publishable_H_JT6Wt4FaE4i0XTSStatw_Zss91qKB",
        Authorization: "Bearer sb_publishable_H_JT6Wt4FaE4i0XTSStatw_Zss91qKB",
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(payload)
    }).then(function (response) {
      if (!response.ok) throw new Error("contact submission failed");
      btn.textContent = originalText;
      btn.disabled = false;
      form.reset();
      if (status) {
        status.textContent = "تم إرسال رسالتك بنجاح. سنراجعها ونتواصل معك قريبًا.";
        status.className = "form-note form-success";
      }
    }).catch(function () {
      btn.textContent = originalText;
      btn.disabled = false;
      if (status) {
        status.textContent = "تعذر الإرسال الآن. يرجى المحاولة مرة أخرى أو التواصل معنا عبر واتساب.";
        status.className = "form-note form-error";
      }
    });
  });
}

/* ---- دوات مساعدة يمكن توسعتها مستقبلاً ---- */
// مثال: دالة لجلب بيانات الخدمات من ملف JSON خارجي مستقبلاً
// async function loadServices() {
//   try {
//     const response = await fetch("assets/data/services.json");
//     const services = await response.json();
//     renderServices(services);
//   } catch (error) {
//     console.error("فشل تحميل بيانات الخدمات:", error);
//   }
// }

/* ============================================================
   الإضافات الجديدة: واتساب عائم، عد تنازلي، حاسبة أجرة، عداد أرقام
   ============================================================ */

/* ---- زر الواتساب العائم (يظهر في كل الصفحات) ---- */
function initWhatsAppFloat() {
  if (document.querySelector(".whatsapp-float")) return;

  const a = document.createElement("a");
  a.className = "whatsapp-float";
  a.href = "https://wa.me/201147484312?text=" + encodeURIComponent("مرحباً مشوارك، أريد الاستفسار عن التطبيق.");
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.setAttribute("aria-label", "تواصل معنا عبر واتساب");
  a.title = "تواصل معنا عبر واتساب";
  a.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  document.body.appendChild(a);
}

/* ---- العد التنازلي للإطلاق ---- */
function initCountdown() {
  const el = document.getElementById("countdown");
  if (!el) return;

  const target = new Date(el.getAttribute("data-launch") || "2027-01-01T00:00:00").getTime();

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      el.innerHTML = '<div class="countdown-done">🚀 التطبيق متاح الآن!</div>';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    const s = Math.floor(diff / 1000) % 60;
    const set = function (k, v) {
      const n = el.querySelector('[data-c="' + k + '"]');
      if (n) n.textContent = v < 10 ? "0" + v : String(v);
    };
    set("d", d);
    set("h", h);
    set("m", m);
    set("s", s);
    setTimeout(tick, 1000);
  }
  tick();
}

/* ---- حاسبة الأجرة التقريبية ---- */
function initFareCalculator() {
  const range = document.getElementById("fare-distance");
  const vehicle = document.getElementById("fare-vehicle");
  const label = document.getElementById("fare-distance-label");
  const price = document.getElementById("fare-price");
  if (!range || !vehicle || !price) return;

  function calc() {
    const km = parseFloat(range.value);
    // أسعار تقديرية: (السعر الأساسي + سعر الكيلومتر × المسافة)
    const fares = {
      car:     { base: 15, perKm: 10 },  // سيارة
      private: { base: 10, perKm: 8  },  // ملاكي
      jumbo:   { base: 30, perKm: 15 },  // جامبو
      tuktuk:  { base: 8,  perKm: 5  }   // توك توك
    };
    const f = fares[vehicle.value] || fares.car;
    const total = Math.round(f.base + km * f.perKm);
    if (label) label.textContent = km + " كم";
    price.textContent = total.toLocaleString("en-US") + " ج.م";
  }

  range.addEventListener("input", calc);
  vehicle.addEventListener("change", calc);
  calc();
}

/* ---- عداد الأرقام المتحرك ---- */
function initCounters() {
  const nums = document.querySelectorAll(".stat-number[data-count]");
  if (nums.length === 0 || typeof IntersectionObserver === "undefined") return;

  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute("data-count"), 10) || 0;
      const suffix = el.getAttribute("data-suffix") || "";
      const step = Math.max(1, Math.ceil(target / 60));
      let cur = 0;
      const timer = setInterval(function () {
        cur += step;
        if (cur >= target) {
          cur = target;
          clearInterval(timer);
        }
        el.textContent = cur.toLocaleString("en-US") + suffix;
      }, 25);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });

  nums.forEach(function (n) { io.observe(n); });
}

/* ---- إعدادات المدير والعداد المحلي ---- */
function initAdminSettings() {
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem("mishwark_settings") || "{}"); } catch (_) {}
  if (settings.title) document.title = settings.title;
  const heroTitle = document.querySelector(".hero-content h1");
  const heroSubtitle = document.querySelector(".hero-content p");
  if (heroTitle && settings.heroTitle) heroTitle.textContent = settings.heroTitle;
  if (heroSubtitle && settings.heroSubtitle) heroSubtitle.textContent = settings.heroSubtitle;
  const countdown = document.getElementById("countdown");
  if (countdown && settings.launch) countdown.setAttribute("data-launch", settings.launch);
}

function initLocalVisitorCounter() {
  const counters = document.querySelectorAll(".visitor-counter");
  const headerCounter = document.getElementById("header-visitor-counter");
  if (!counters.length && !headerCounter) return;
  let data;
  try { data = JSON.parse(localStorage.getItem("mishwark_visitors") || "null"); } catch (_) { data = null; }
  if (!data || typeof data.count !== "number") data = { count: 0, generation: 1 };
  const visitKey = "mishwark_seen_" + data.generation;
  function render(count, global) {
    const label = global ? "عدد الزيارات العام:" : "عدد الزيارات المحلي:";
    const note = global ? "يظهر لجميع الزوار" : "وضع احتياطي محفوظ على هذا المتصفح";
    counters.forEach(function (counter) {
      counter.innerHTML = '<span class="visitor-counter-label">' + label + '</span><strong class="visitor-counter-value">' + Number(count).toLocaleString("en-US") + '</strong><small>' + note + '</small>';
    });
    if (headerCounter) headerCounter.textContent = "الزيارات: " + Number(count).toLocaleString("en-US");
  }
  render(data.count, false);
  if (sessionStorage.getItem(visitKey)) return;
  fetch("https://eeqvdaliqpgmceaqocoy.supabase.co/rest/v1/rpc/increment_site_visit", {
    method: "POST",
    headers: {
      apikey: "sb_publishable_H_JT6Wt4FaE4i0XTSStatw_Zss91qKB",
      Authorization: "Bearer sb_publishable_H_JT6Wt4FaE4i0XTSStatw_Zss91qKB",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ p_site: "home" })
  }).then(function (response) {
    if (!response.ok) throw new Error("counter failed");
    return response.json();
  }).then(function (count) {
    data.count = Number(count);
    localStorage.setItem("mishwark_visitors", JSON.stringify(data));
    sessionStorage.setItem(visitKey, "1");
    render(data.count, true);
  }).catch(function () {
    data.count += 1;
    localStorage.setItem("mishwark_visitors", JSON.stringify(data));
    sessionStorage.setItem(visitKey, "1");
    render(data.count, false);
  });
}
