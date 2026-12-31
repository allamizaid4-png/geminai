const rawWps = parseInt(localStorage.getItem("wps"), 10);
const initialWps =
  !Number.isNaN(rawWps) && rawWps >= 0 ? rawWps : 0;
const locked = localStorage.getItem("locked");
const savedWall = localStorage.getItem("win11_saved_wall");

const walls = [
  "default/img0.jpg",
  "dark/img0.jpg",
  "ThemeA/img0.jpg",
  "ThemeA/img1.jpg",
  "ThemeA/img2.jpg",
  "ThemeA/img3.jpg",
  "ThemeB/img0.jpg",
  "ThemeB/img1.jpg",
  "ThemeB/img2.jpg",
  "ThemeB/img3.jpg",
  "ThemeC/img0.jpg",
  "ThemeC/img1.jpg",
  "ThemeC/img2.jpg",
  "ThemeC/img3.jpg",
  "ThemeD/img0.jpg",
  "ThemeD/img1.jpg",
  "ThemeD/img2.jpg",
  "ThemeD/img3.jpg",
];

const themes = ["default", "dark", "ThemeA", "ThemeB", "ThemeD", "ThemeC"];

const safeInitialWps = walls[initialWps] ? initialWps : 0;
const initialSrc =
  savedWall && (walls.includes(savedWall) || savedWall.startsWith("data:"))
    ? savedWall
    : walls[safeInitialWps];

const defState = {
  themes: themes,
  wps: safeInitialWps,
  src: initialSrc,
  locked: !(locked == "false"),
  booted: false || import.meta.env.MODE == "development",
  act: "",
  dir: 0,
};

const wallReducer = (state = defState, action) => {
  switch (action.type) {
    case "WALLUNLOCK":
      localStorage.setItem("locked", "false");
      return {
        ...state,
        locked: false,
        dir: 0,
      };

    case "WALLNEXT": {
      const currentIdx = Number.isInteger(state.wps)
        ? state.wps
        : walls.indexOf(state.src);
      const safeCurrent = currentIdx >= 0 ? currentIdx : 0;
      const twps = (safeCurrent + 1) % walls.length;
      const nextSrc = walls[twps];
      localStorage.setItem("wps", String(twps));
      localStorage.setItem("win11_saved_wall", nextSrc);
      return {
        ...state,
        wps: twps,
        src: nextSrc,
      };
    }

    case "WALLALOCK":
      return {
        ...state,
        locked: true,
        dir: -1,
      };

    case "WALLBOOTED":
      return {
        ...state,
        booted: true,
        dir: 0,
        act: "",
      };

    case "WALLRESTART":
      return {
        ...state,
        booted: false,
        dir: -1,
        locked: true,
        act: "restart",
      };

    case "WALLSHUTDN":
      return {
        ...state,
        booted: false,
        dir: -1,
        locked: true,
        act: "shutdn",
      };

    case "WALLSET": {
      const payload = action.payload;
      let nextWps = state.wps;
      let nextSrc = state.src;

      if (typeof payload === "number" || /^\\d+$/.test(String(payload))) {
        const parsed = parseInt(payload, 10);
        nextWps = walls[parsed] ? parsed : 0;
        nextSrc = walls[nextWps];
      } else if (typeof payload === "string" && payload.trim()) {
        const idx = walls.findIndex((item) => item === payload);
        if (idx >= 0) {
          nextWps = idx;
          nextSrc = walls[idx];
        } else {
          nextWps = 0;
          nextSrc = payload;
        }
      }

      localStorage.setItem("wps", String(nextWps));
      localStorage.setItem("win11_saved_wall", nextSrc);

      return {
        ...state,
        wps: nextWps,
        src: nextSrc,
      };
    }

    default:
      return state;
  }
};

export default wallReducer;
