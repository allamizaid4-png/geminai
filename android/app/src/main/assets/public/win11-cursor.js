(function () {
  function makeSvg(fill, stroke) {
    const arrow = encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path d="M4 2.5 L4 19.5 L8.6 15.2 L11.7 21.5 L14.2 20.3 L11.1 14.1 L17.5 14.1 Z"
              fill="${fill}" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round"/>
      </svg>
    `);
    const hand = encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path d="M9 3.5 C9 2.7 9.7 2 10.5 2 C11.3 2 12 2.7 12 3.5 V10 H13.2 C14 10 14.7 10.6 14.7 11.4 V12 H15.8 C16.6 12 17.3 12.6 17.3 13.4 V14 H18 C18.8 14 19.5 14.7 19.5 15.5 V18 C19.5 20.5 17.5 22 14.8 22 H11.5 C9.4 22 7.8 20.8 6.8 19 L4.5 14.8 C4.1 14.1 4.4 13.2 5.1 12.8 C5.8 12.4 6.7 12.6 7.1 13.3 L9 16 V3.5 Z"
              fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      </svg>
    `);
    return { arrow, hand };
  }

  const styleEl = document.createElement("style");
  styleEl.id = "w11-cursor-style";
  document.head.appendChild(styleEl);

  function applyCursor(mode) {
    const chosen = mode === "black" || mode === "default" ? mode : "white";
    localStorage.setItem("w11_cursor_mode", chosen);

    if (chosen === "default") {
      styleEl.textContent = "";
      return;
    }

    const { arrow, hand } =
      chosen === "black"
        ? makeSvg("#111111", "#FFFFFF")
        : makeSvg("#FFFFFF", "#1A1A1A");

    styleEl.textContent = `
      html, body, * {
        cursor: url("data:image/svg+xml,${arrow}") 3 2, default;
      }
      a, button, [role="button"], .w11-btn, .w11x-btn, .w11x-row, .w11e-card, .w11e-menu-item, .w11e-btn, input[type="range"] {
        cursor: url("data:image/svg+xml,${hand}") 9 2, pointer !important;
      }
      input[type="text"], textarea {
        cursor: text !important;
      }
    `;
  }

  window.setWin11Cursor = applyCursor;
  window.getWin11Cursor = () => localStorage.getItem("w11_cursor_mode") || "white";
  window.toggleWin11Cursor = () => {
    const next = window.getWin11Cursor() === "white" ? "black" : "white";
    applyCursor(next);
    return next;
  };

  // تطبيق المؤشر المحفوظ أول ما يفتح التطبيق
  applyCursor(window.getWin11Cursor());
})();
