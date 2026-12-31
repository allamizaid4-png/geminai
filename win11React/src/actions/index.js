import axios from "axios";
import store from "../reducers";
import { dfApps } from "../utils";
import { gene_name } from "../utils/apps";

const removeFromDesktopStorage = (appName) => {
  try {
    const raw = localStorage.getItem("desktop");
    const desk = raw ? JSON.parse(raw) : [...(dfApps.desktop || [])];
    if (Array.isArray(desk)) {
      const updated = desk.filter((name) => name !== appName);
      localStorage.setItem("desktop", JSON.stringify(updated));
    }
  } catch (err) {
    console.warn("Failed updating desktop storage:", err);
  }
};

export const dispatchAction = (event) => {
  const target = event.currentTarget || event.target;
  const action = {
    type: target?.dataset?.action,
    payload: target?.dataset?.payload,
  };

  if (action.type) {
    store.dispatch(action);
  }
};

export const refresh = (pl, menu) => {
  if (menu.menus.desk[0].opts[4].check) {
    store.dispatch({ type: "DESKHIDE" });
    setTimeout(() => store.dispatch({ type: "DESKSHOW" }), 100);
  }
};

export const changeIconSize = (size, menu) => {
  var tmpMenu = { ...menu };
  tmpMenu.menus.desk[0].opts[0].dot = false;
  tmpMenu.menus.desk[0].opts[1].dot = false;
  tmpMenu.menus.desk[0].opts[2].dot = false;
  var isize = 1;

  if (size == "large") {
    tmpMenu.menus.desk[0].opts[0].dot = true;
    isize = 1.5;
  } else if (size == "medium") {
    tmpMenu.menus.desk[0].opts[1].dot = true;
    isize = 1.2;
  } else {
    tmpMenu.menus.desk[0].opts[2].dot = true;
  }

  refresh("", tmpMenu);
  store.dispatch({ type: "DESKSIZE", payload: isize });
  store.dispatch({ type: "MENUCHNG", payload: tmpMenu });
};

export const deskHide = (payload, menu) => {
  var tmpMenu = { ...menu };
  tmpMenu.menus.desk[0].opts[4].check ^= 1;

  store.dispatch({ type: "DESKTOGG" });
  store.dispatch({ type: "MENUCHNG", payload: tmpMenu });
};

export const changeSort = (sort, menu) => {
  var tmpMenu = { ...menu };
  tmpMenu.menus.desk[1].opts[0].dot = false;
  tmpMenu.menus.desk[1].opts[1].dot = false;
  tmpMenu.menus.desk[1].opts[2].dot = false;

  if (sort == "name") {
    tmpMenu.menus.desk[1].opts[0].dot = true;
  } else if (sort == "size") {
    tmpMenu.menus.desk[1].opts[1].dot = true;
  } else {
    tmpMenu.menus.desk[1].opts[2].dot = true;
  }

  refresh("", tmpMenu);
  store.dispatch({ type: "DESKSORT", payload: sort });
  store.dispatch({ type: "MENUCHNG", payload: tmpMenu });
};

export const changeTaskAlign = (align, menu) => {
  var tmpMenu = { ...menu };

  if (tmpMenu.menus.task[0].opts[align == "left" ? 0 : 1].dot) return;

  tmpMenu.menus.task[0].opts[0].dot = false;
  tmpMenu.menus.task[0].opts[1].dot = false;

  if (align == "left") {
    tmpMenu.menus.task[0].opts[0].dot = true;
  } else {
    tmpMenu.menus.task[0].opts[1].dot = true;
  }

  store.dispatch({ type: "TASKTOG" });
  store.dispatch({ type: "MENUCHNG", payload: tmpMenu });
};

const findAppFromMenu = (menu) => {
  const dataset = menu?.dataset || {};
  const attrName = (menu?.attr?.name || "").trim();
  const dataName = (dataset.name || attrName || "").trim();
  const actionType = dataset.action || "";
  const payload = dataset.payload || "";

  const state = store.getState();
  const deskApps = state.desktop?.apps || [];
  const all = [...deskApps, ...Object.values(state.apps || {})];

  // 1) طابق بالاسم المباشر أولاً (الأدق لـ Github و Blue و Recycle Bin)
  if (dataName) {
    const byName = all.find(
      (x) => x && x.name && x.name.toLowerCase() === dataName.toLowerCase()
    );
    if (byName) return byName;
  }

  // 2) طابق بـ action + payload معاً (حتى ما يخلط Github و Buy me a coffee)
  if (actionType && payload) {
    const byBoth = all.find(
      (x) => x && x.action === actionType && x.payload === payload
    );
    if (byBoth) return byBoth;
  }

  // 3) طابق بـ action فقط كخيار أخير
  if (actionType) {
    const byAction = all.find((x) => x && x.action === actionType);
    if (byAction) return byAction;
  }

  return null;
};

export const performApp = (act, menu) => {
  var data = {
    type: menu?.dataset?.action,
    payload: menu?.dataset?.payload,
  };

  if (act == "open") {
    if (data.type) store.dispatch(data);
  } else if (act == "delshort") {
    var app = findAppFromMenu(menu);
    if (app) {
      removeFromDesktopStorage(app.name);
      store.dispatch({ type: "DESKREM", payload: app.name });
    }
  }
};

export const delApp = (act, menu) => {
  if (act == "delete") {
    var app = findAppFromMenu(menu);

    if (app) {
      if (app.action && app.action !== "EXTERNAL") {
        store.dispatch({ type: app.action, payload: "close" });
      }

      if (app.pwa === true) {
        store.dispatch({ type: "DELAPP", payload: app.icon });

        try {
          var installed = localStorage.getItem("installed");
          installed = installed ? JSON.parse(installed) : [];
          installed = installed.filter((x) => x.icon !== app.icon);
          localStorage.setItem("installed", JSON.stringify(installed));
        } catch (err) {
          console.warn("Failed updating installed apps:", err);
        }
      }

      removeFromDesktopStorage(app.name);
      store.dispatch({ type: "DESKREM", payload: app.name });
    }
  }
};

export const installApp = (data) => {
  var app = { ...data, type: "app", pwa: true };

  var installed = localStorage.getItem("installed");
  if (!installed) installed = "[]";

  try {
    installed = JSON.parse(installed);
  } catch {
    installed = [];
  }
  installed.push(app);
  localStorage.setItem("installed", JSON.stringify(installed));

  var desk = localStorage.getItem("desktop");
  if (!desk) desk = [...dfApps.desktop];
  else {
    try {
      desk = JSON.parse(desk);
    } catch {
      desk = [...dfApps.desktop];
    }
  }

  if (!desk.includes(app.name)) {
    desk.push(app.name);
  }
  localStorage.setItem("desktop", JSON.stringify(desk));

  app.action = gene_name();
  store.dispatch({ type: "ADDAPP", payload: app });
  store.dispatch({ type: "DESKADD", payload: app });
  store.dispatch({ type: "WNSTORE", payload: "mnmz" });
};

export const getTreeValue = (obj, path) => {
  if (path == null) return false;

  var tdir = { ...obj };
  path = path.split(".");

  for (var i = 0; i < path.length; i++) {
    tdir = tdir[path[i]];
  }

  return tdir;
};

export const changeTheme = () => {
  var thm = store.getState().setting.person.theme;
  thm = thm == "light" ? "dark" : "light";

  var icon = thm == "light" ? "sun" : "moon";

  document.body.dataset.theme = thm;
  store.dispatch({ type: "STNGTHEME", payload: thm });
  store.dispatch({ type: "PANETHEM", payload: icon });
  store.dispatch({ type: "WALLSET", payload: thm == "light" ? 0 : 1 });
};

const loadWidget = async () => {
  var tmpWdgt = {
    ...store.getState().widpane,
  };

  var date = new Date();
  var month = date.getMonth() + 1;
  var day = date.getDate();

  var wikiurl = "https://en.wikipedia.org/api/rest_v1/feed/onthisday/events";

  await axios
    .get(`${wikiurl}/${month}/${day}`)
    .then((res) => res.data)
    .then((data) => {
      if (data?.events?.length) {
        var event = data.events[Math.floor(Math.random() * data.events.length)];
        date.setFullYear(event.year);

        tmpWdgt.data.date = date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });

        tmpWdgt.data.event = event;
      }
    })
    .catch(() => {});

  await axios
    .get("https://github.win11react.com/api-cache/news.json")
    .then((res) => res.data)
    .then((data) => {
      var newsList = [];

      if (data?.articles) {
        data["articles"].forEach((e) => {
          e.title = e["title"].split(`-`).slice(0, -1).join(`-`).trim();
          newsList.push(e);
        });
      }

      tmpWdgt.data.news = newsList;
    })
    .catch(() => {});

  store.dispatch({
    type: "WIDGREST",
    payload: tmpWdgt,
  });
};

export const loadSettings = () => {
  var sett = localStorage.getItem("setting") || "{}";
  try {
    sett = JSON.parse(sett);
  } catch {
    sett = {};
  }

  if (sett.person == null) {
    sett = JSON.parse(JSON.stringify(store.getState().setting));

    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      sett.person.theme = "dark";
    }
  }

  if (sett.person.theme != "light") changeTheme();

  store.dispatch({ type: "SETTLOAD", payload: sett });

  if (import.meta.env.MODE != "development") {
    loadWidget();
  }
};

export const handleFileOpen = (id) => {
  const item = store.getState().files.data.getId(id);

  if (item != null) {
    if (item.type == "folder") {
      store.dispatch({ type: "FILEDIR", payload: item.id });
    }
  }
};

export const flightMode = () => {
  store.dispatch({ type: "TOGGAIRPLNMD", payload: "" });
};
