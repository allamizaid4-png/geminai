(function () {
  if (window.Win11ExtrasLoaded) return;
  window.Win11ExtrasLoaded = true;

  const hasBridge = () => typeof window.Android !== "undefined";

  const style = document.createElement("style");
  style.textContent = `
    .w11e-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(120px,1fr)); gap:8px; }
    .w11e-card {
      background:#fff; border:1px solid rgba(0,0,0,0.09); border-radius:8px;
      padding:10px; text-align:center; cursor:pointer; font-size:12px;
      transition:background 0.12s ease; word-break:break-word;
    }
    .w11e-card:hover { background:#eef5fd; border-color:#0078d4; }
    .w11e-row { display:flex; align-items:center; gap:10px; margin-bottom:10px; }
    .w11e-input {
      width:100%; padding:8px 10px; border:1px solid rgba(0,0,0,0.16);
      border-radius:6px; font-size:13px; box-sizing:border-box;
    }
    .w11e-btn {
      padding:7px 12px; border:1px solid rgba(0,0,0,0.12); border-radius:6px;
      background:#fff; color:#1f1f1f; font-size:12px; cursor:pointer;
    }
    .w11e-btn.primary { background:#0078d4; color:#fff; border-color:#0078d4; }
    .w11e-menu {
      position:fixed; min-width:190px; background:rgba(248,250,252,0.96);
      backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px);
      border:1px solid rgba(0,0,0,0.14); border-radius:8px; padding:6px;
      box-shadow:0 12px 32px rgba(0,0,0,0.22); z-index:99990;
      font-family:"Segoe UI",system-ui,sans-serif; font-size:13px;
    }
    .w11e-menu-item {
      padding:8px 12px; border-radius:6px; cursor:pointer; color:#1f1f1f;
    }
    .w11e-menu-item:hover { background:rgba(0,120,212,0.12); }
    .w11e-lock {
      position:fixed; inset:0; z-index:99999; display:flex; flex-direction:column;
      align-items:center; justify-content:center; color:#fff;
      background:linear-gradient(145deg,#071936,#104a8e,#0a2654);
      font-family:"Segoe UI",system-ui,sans-serif; cursor:pointer;
      transition:opacity 0.25s ease;
    }
  `;
  document.head.appendChild(style);

  // 1. لوحة الإعدادات والحساب الحقيقية
  window.openWin11Settings = function () {
    const account = hasBridge() && Android.getPref ? Android.getPref("accountName", "User") : "User";
    const vol = hasBridge() && Android.getVolume ? Android.getVolume() : 50;
    const bat = hasBridge() && Android.getBatteryLevel ? Android.getBatteryLevel() : -1;

    const root = document.createElement("div");
    root.innerHTML = `
      <div class="w11e-row">
        <strong style="min-width:90px">اسم الحساب:</strong>
        <input class="w11e-input" id="w11s-acc" value="${account}" />
        <button class="w11e-btn primary" id="w11s-save">حفظ</button>
      </div>
      <div class="w11e-row">
        <strong style="min-width:90px">البطارية:</strong>
        <span>${bat >= 0 ? bat + "%" : "غير متاح"}</span>
      </div>
      <div class="w11e-row">
        <strong style="min-width:90px">الصوت:</strong>
        <input type="range" min="0" max="100" value="${vol}" id="w11s-vol" style="flex:1" />
      </div>
      <div class="w11e-row">
        <strong style="min-width:90px">السطوع:</strong>
        <input type="range" min="10" max="100" value="80" id="w11s-bri" style="flex:1" />
      </div>
      <div class="w11e-row">
        <strong style="min-width:90px">المؤشر:</strong>
        <button class="w11e-btn" id="w11s-cursor-white">أبيض</button>
        <button class="w11e-btn" id="w11s-cursor-black">أسود</button>
        <button class="w11e-btn" id="w11s-cursor-default">افتراضي</button>
      </div>
      <div class="w11e-grid" style="margin-top:12px">
        <div class="w11e-card" data-s="wifi">📶 Wi-Fi</div>
        <div class="w11e-card" data-s="bluetooth">🔵 البلوتوث</div>
        <div class="w11e-card" data-s="display">🖥️ الشاشة</div>
        <div class="w11e-card" data-s="sound">🔊 الصوت</div>
        <div class="w11e-card" data-s="battery">🔋 البطارية</div>
        <div class="w11e-card" data-s="apps">📦 التطبيقات</div>
        <div class="w11e-card" data-s="storage">💾 التخزين</div>
        <div class="w11e-card" data-s="default">⚙️ إعدادات الجهاز</div>
      </div>
    `;

    root.querySelector("#w11s-save").onclick = () => {
      const val = root.querySelector("#w11s-acc").value.trim() || "User";
      if (hasBridge() && Android.savePref) Android.savePref("accountName", val);
      alert("تم حفظ الحساب: " + val);
    };
    root.querySelector("#w11s-vol").oninput = (e) => {
      if (hasBridge() && Android.setVolume) Android.setVolume(parseInt(e.target.value, 10));
    };
    root.querySelector("#w11s-bri").oninput = (e) => {
      if (hasBridge() && Android.setBrightness) Android.setBrightness(parseInt(e.target.value, 10));
    };
    root.querySelector("#w11s-cursor-white").onclick = () => {
      if (window.setWin11Cursor) window.setWin11Cursor("white");
    };
    root.querySelector("#w11s-cursor-black").onclick = () => {
      if (window.setWin11Cursor) window.setWin11Cursor("black");
    };
    root.querySelector("#w11s-cursor-default").onclick = () => {
      if (window.setWin11Cursor) window.setWin11Cursor("default");
    };
    root.querySelectorAll("[data-s]").forEach((el) => {
      el.onclick = () => {
        if (hasBridge() && Android.openSettings) Android.openSettings(el.dataset.s);
      };
    });

    Win11WM.open({ id: "w11-settings", title: "Settings", width: 560, height: 390, content: root });
  };

  // 2. قائمة تطبيقات التابلت الفعلية مع بحث
  window.openWin11Apps = function () {
    const root = document.createElement("div");
    root.style.cssText = "display:flex;flex-direction:column;height:100%;gap:10px";
    root.innerHTML = `
      <input class="w11e-input" id="w11a-search" placeholder="ابحث عن تطبيق..." />
      <div class="w11e-grid" id="w11a-grid" style="overflow:auto;flex:1"></div>
    `;

    let apps = [];
    try {
      if (hasBridge() && Android.getInstalledApps) apps = JSON.parse(Android.getInstalledApps() || "[]");
    } catch (e) { apps = []; }

    const grid = root.querySelector("#w11a-grid");
    function draw(filter) {
      grid.innerHTML = "";
      const list = apps.filter((a) => !filter || a.name.toLowerCase().includes(filter.toLowerCase()));
      if (!list.length) {
        grid.innerHTML = `<div style="color:#666;padding:16px">لا توجد تطبيقات (يشتغل داخل الـ APK).</div>`;
        return;
      }
      list.forEach((app) => {
        const card = document.createElement("div");
        card.className = "w11e-card";
        card.textContent = app.name;
        card.onclick = () => {
          if (hasBridge() && Android.launchApp) Android.launchApp(app.package);
        };
        grid.appendChild(card);
      });
    }

    root.querySelector("#w11a-search").oninput = (e) => draw(e.target.value);
    draw("");

    Win11WM.open({ id: "w11-apps", title: "All Apps", width: 600, height: 420, content: root });
  };

  // 3. المفكرة الحقيقية (قراءة وحفظ ملفات txt على التابلت)
  window.openWin11Notepad = function () {
    const defaultPath = hasBridge() && Android.getRootPath
      ? Android.getRootPath() + "/Download/note.txt"
      : "/storage/emulated/0/Download/note.txt";

    const root = document.createElement("div");
    root.style.cssText = "display:flex;flex-direction:column;height:100%;gap:8px";
    root.innerHTML = `
      <div class="w11e-row" style="margin:0">
        <input class="w11e-input" id="w11n-path" value="${defaultPath}" style="direction:ltr" />
        <button class="w11e-btn" id="w11n-open">فتح</button>
        <button class="w11e-btn primary" id="w11n-save">حفظ</button>
      </div>
      <textarea id="w11n-text" class="w11e-input" style="flex:1;resize:none" placeholder="اكتب ملاحظاتك هنا..."></textarea>
    `;

    root.querySelector("#w11n-open").onclick = () => {
      const p = root.querySelector("#w11n-path").value.trim();
      if (hasBridge() && Android.readTextFile) {
        root.querySelector("#w11n-text").value = Android.readTextFile(p);
      }
    };
    root.querySelector("#w11n-save").onclick = () => {
      const p = root.querySelector("#w11n-path").value.trim();
      const t = root.querySelector("#w11n-text").value;
      if (hasBridge() && Android.writeTextFile) {
        alert(Android.writeTextFile(p, t) ? "تم الحفظ بنجاح!" : "تعذر الحفظ — تأكد من صلاحية الملفات.");
      }
    };

    Win11WM.open({ id: "w11-notepad", title: "Notepad", width: 580, height: 400, content: root });
  };

  // 4. شاشة القفل (Lock Screen)
  window.showWin11LockScreen = function () {
    const old = document.querySelector(".w11e-lock");
    if (old) old.remove();

    const acc = hasBridge() && Android.getPref ? Android.getPref("accountName", "User") : "User";
    const now = new Date();
    const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const date = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

    const lock = document.createElement("div");
    lock.className = "w11e-lock";
    lock.innerHTML = `
      <div style="font-size:64px;font-weight:300">${time}</div>
      <div style="font-size:18px;opacity:0.9;margin-top:4px">${date}</div>
      <div style="font-size:16px;margin-top:34px;opacity:0.85">مرحباً، ${acc}</div>
      <div style="font-size:12px;margin-top:10px;opacity:0.65">اضغط بأي مكان للدخول</div>
    `;
    lock.onclick = () => {
      lock.style.opacity = "0";
      setTimeout(() => lock.remove(), 260);
    };
    document.body.appendChild(lock);
  };

  // 5. قائمة الكليك يمين / الضغطة المطوّلة على سطح المكتب
  let menuEl = null;
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
  document.addEventListener("click", closeMenu);

  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest(".w11-window")) return;
    e.preventDefault();
    closeMenu();

    menuEl = document.createElement("div");
    menuEl.className = "w11e-menu";
    menuEl.style.left = Math.min(e.clientX, window.innerWidth - 210) + "px";
    menuEl.style.top = Math.min(e.clientY, window.innerHeight - 240) + "px";

    const items = [
      ["📁 مستكشف الملفات", () => window.openWin11Explorer && openWin11Explorer()],
      ["📦 كل التطبيقات", openWin11Apps],
      ["📝 المفكرة (Notepad)", openWin11Notepad],
      ["⚙️ الإعدادات والحساب", openWin11Settings],
      ["🖱️ تبديل لون المؤشر (أبيض/أسود)", () => {
        if (window.toggleWin11Cursor) window.toggleWin11Cursor();
      }],
      ["➕ مجلد جديد", () => {
        const name = prompt("اسم المجلد الجديد (داخل Download):");
        if (name && hasBridge() && Android.createFolder) {
          Android.createFolder(Android.getRootPath() + "/Download/" + name.trim());
        }
      }],
      ["🔒 قفل الشاشة", showWin11LockScreen],
      ["↻ تحديث", () => location.reload()]
    ];

    items.forEach(([label, fn]) => {
      const div = document.createElement("div");
      div.className = "w11e-menu-item";
      div.textContent = label;
      div.onclick = (ev) => { ev.stopPropagation(); closeMenu(); fn(); };
      menuEl.appendChild(div);
    });

    document.body.appendChild(menuEl);
  });
})();
