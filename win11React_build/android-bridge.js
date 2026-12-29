(function () {
  if (window.__win11AndroidPanelLoaded) return;
  window.__win11AndroidPanelLoaded = true;

  const style = document.createElement("style");
  style.textContent = `
    #w11-android-launcher{position:fixed;right:18px;bottom:86px;z-index:2147483000;border:1px solid #ffffff55;border-radius:12px;background:#1769aa;color:#fff;padding:10px 14px;font:600 13px Segoe UI,Arial;box-shadow:0 8px 28px #0005;cursor:pointer}
    #w11-android-panel{position:fixed;right:18px;bottom:136px;width:min(420px,calc(100vw - 36px));max-height:min(72vh,620px);z-index:2147483001;background:#f4f6f9;color:#17202a;border:1px solid #ccd3dc;border-radius:14px;box-shadow:0 18px 55px #0006;display:none;overflow:hidden;font:14px Segoe UI,Arial}
    #w11-android-panel.open{display:flex;flex-direction:column}
    #w11-android-panel header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#fff;border-bottom:1px solid #dce1e8;font-weight:700}
    #w11-android-panel button{border:0;border-radius:8px;padding:8px 11px;background:#e5eaf1;color:#17202a;cursor:pointer;font:600 12px Segoe UI,Arial}
    #w11-android-panel button.primary{background:#1769aa;color:white}
    #w11-android-actions{display:flex;gap:8px;flex-wrap:wrap;padding:12px;border-bottom:1px solid #dce1e8}
    #w11-android-apps{overflow:auto;padding:8px 12px}
    .w11-native-app{display:flex;align-items:center;gap:8px;padding:9px 4px;border-bottom:1px solid #e2e6ec}
    .w11-native-app .name{flex:1;min-width:0;overflow-wrap:anywhere}
    .w11-native-app button{padding:7px 9px}
    #w11-native-status{padding:8px 12px;color:#526171;font-size:12px}
  `;
  document.head.appendChild(style);

  const launch = document.createElement("button");
  launch.id = "w11-android-launcher";
  launch.type = "button";
  launch.textContent = "📱 تطبيقات Android";
  const panel = document.createElement("section");
  panel.id = "w11-android-panel";
  panel.innerHTML = '<header><span>إدارة تطبيقات Android</span><button id="w11-native-close" type="button">إغلاق</button></header><div id="w11-android-actions"><button class="primary" id="w11-native-refresh">تحديث القائمة</button><button class="primary" id="w11-native-install">تثبيت APK</button><button id="w11-native-file">اختيار ملف</button></div><div id="w11-android-apps"></div><div id="w11-native-status">جاهز</div>';
  document.body.appendChild(launch);
  document.body.appendChild(panel);

  const status = (message) => { document.getElementById("w11-native-status").textContent = message; };
  const list = document.getElementById("w11-android-apps");

  function refresh() {
    list.replaceChildren();
    if (!window.Android || typeof Android.getInstalledApps !== "function") {
      status("هذه الوظائف متاحة داخل نسخة Android المثبتة، وليست في معاينة المتصفح.");
      return;
    }
    try {
      const apps = JSON.parse(Android.getInstalledApps() || "[]");
      apps.forEach((app) => {
        if (!app || !app.packageName || app.packageName === "com.allami.windows11") return;
        const row = document.createElement("div");
        row.className = "w11-native-app";
        const name = document.createElement("span");
        name.className = "name";
        name.textContent = app.name || app.packageName;
        const open = document.createElement("button");
        open.className = "primary";
        open.textContent = "فتح";
        open.addEventListener("click", () => {
          const ok = Android.launchApp(app.packageName);
          status(ok ? "تم إرسال طلب فتح التطبيق." : "تعذر فتح هذا التطبيق.");
        });
        const remove = document.createElement("button");
        remove.textContent = "إلغاء التثبيت";
        remove.addEventListener("click", () => {
          if (!confirm("هل تريد فتح شاشة Android لإلغاء تثبيت " + (app.name || app.packageName) + "؟")) return;
          const ok = Android.uninstallApp(app.packageName);
          status(ok ? "أكمل الإلغاء من نافذة Android التي ظهرت." : "تعذر فتح شاشة إلغاء التثبيت.");
        });
        row.append(name, open, remove);
        list.appendChild(row);
      });
      status("عدد التطبيقات القابلة للتشغيل: " + apps.length + ". يتطلب الحذف موافقة Android.");
    } catch (e) {
      status("تعذر قراءة قائمة التطبيقات: " + e.message);
    }
  }

  launch.addEventListener("click", () => {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) refresh();
  });
  document.getElementById("w11-native-close").addEventListener("click", () => panel.classList.remove("open"));
  document.getElementById("w11-native-refresh").addEventListener("click", refresh);
  document.getElementById("w11-native-install").addEventListener("click", () => {
    if (!window.Android) return status("هذه الميزة تعمل داخل تطبيق Android فقط.");
    Android.openInstallSettings();
    status("إذا فتحت إعدادات السماح بالتثبيت، فعّل الإذن ثم اضغط تثبيت APK مرة أخرى.");
  });
  document.getElementById("w11-native-file").addEventListener("click", () => {
    if (!window.Android) return status("هذه الميزة تعمل داخل تطبيق Android فقط.");
    Android.pickFile();
    status("اختر ملفاً من نافذة Android.");
  });
  window.onAndroidFilePicked = function (uri) {
    status("تم اختيار الملف: " + uri);
  };
})();