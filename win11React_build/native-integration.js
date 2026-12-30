(function () {
  "use strict";

  const nativeBridge = () => window.WindowsNative;
  const addNativeLink = (container, label, section) => {
    if (!container || container.querySelector('[data-windows-native="' + section + '"]')) return;
    const item = document.createElement("div");
    item.className = "navLink";
    item.textContent = label;
    item.setAttribute("data-windows-native", section);
    item.style.cursor = "pointer";
    item.addEventListener("click", () => {
      const bridge = nativeBridge();
      if (bridge) bridge.openAndroidSettings(section);
      else window.alert("وظائف Android غير متاحة حالياً. أعد فتح التطبيق.");
    });
    container.appendChild(item);
  };

  function enhanceSettings() {
    const nav = document.querySelector(".settingsApp .nav_bottom");
    if (nav) {
      addNativeLink(nav, "Android device settings", "app");
      addNativeLink(nav, "Wi-Fi settings", "wifi");
      addNativeLink(nav, "Bluetooth settings", "bluetooth");
      addNativeLink(nav, "Display settings", "display");
      addNativeLink(nav, "Installed Android apps", "apps");
    }

    const account = document.querySelector(".settingsApp .accountsTop");
    if (account && !account.querySelector("[data-windows-account-edit]")) {
      const button = document.createElement("button");
      button.textContent = "Rename local account";
      button.setAttribute("data-windows-account-edit", "true");
      button.style.cssText = "margin:12px 0;padding:9px 14px;border:1px solid var(--clrPrm);border-radius:6px;background:var(--clrPrm);color:var(--alt-txt);cursor:pointer;";
      button.addEventListener("click", () => {
        try {
          const settings = JSON.parse(localStorage.getItem("setting") || "{}");
          settings.person = settings.person || {};
          const current = settings.person.name || "User";
          const next = window.prompt("Enter a new local profile name:", current);
          if (next && next.trim()) {
            settings.person.name = next.trim().slice(0, 40);
            localStorage.setItem("setting", JSON.stringify(settings));
            window.location.reload();
          }
        } catch (error) {
          window.alert("تعذر تحديث اسم الحساب المحلي.");
        }
      });
      account.appendChild(button);
    }
  }

  function enhanceExplorer() {
    const bar = document.querySelector(".msfiles .sec1");
    if (!bar || bar.querySelector("[data-windows-real-files]")) return;
    const button = document.createElement("button");
    button.textContent = "Open Android files";
    button.setAttribute("data-windows-real-files", "true");
    button.style.cssText = "flex:0 0 auto;max-width:145px;margin:3px 6px;padding:7px 10px;border:1px solid var(--clrPrm);border-radius:6px;background:var(--clrPrm);color:var(--alt-txt);font-size:12px;white-space:nowrap;cursor:pointer;";
    button.addEventListener("click", () => {
      const bridge = nativeBridge();
      if (bridge) bridge.openFilePicker();
      else window.alert("وظائف الملفات غير متاحة حالياً. أعد فتح التطبيق.");
    });
    bar.appendChild(button);
  }

  window.onWindowsNativeFilePicked = function (file) {
    if (!file || !file.name) return;
    const bridge = nativeBridge();
    if (!bridge) {
      window.alert("تعذر الاتصال بخدمات Android.");
      return;
    }
    const isApk = String(file.name).toLowerCase().endsWith(".apk");
    if (isApk) {
      if (window.confirm("Selected APK: " + file.name + "\n\nPress OK to continue to Android's installer. Android will ask you to confirm installation.")) {
        bridge.installSelectedApk();
      }
    } else if (window.confirm("Selected file: " + file.name + "\n\nOpen it with an Android app?")) {
      bridge.openSelectedFile();
    }
  };

  function applyEnhancements() {
    enhanceSettings();
    enhanceExplorer();
  }

  applyEnhancements();
  const observer = new MutationObserver(applyEnhancements);
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
