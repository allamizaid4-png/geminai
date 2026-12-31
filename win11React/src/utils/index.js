import icons from "./apps";

const readList = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

var { taskbar, desktop, pinned, recent } = {
  taskbar: readList("taskbar", [
    "Settings",
    "File Explorer",
    "Browser",
    "Store",
    "Spotify",
  ]),
  desktop: readList("desktop", [
    "Blue",
    "Unescape",
    "Recycle Bin",
    "File Explorer",
    "Store",
    "Browser",
    "Github",
    "Spotify",
    "Buy me a coffee",
  ]),
  pinned: readList("pinned", [
    "Browser",
    "Get Started",
    "Task Manager",
    "Mail",
    "Settings",
    "Store",
    "Unescape",
    "Buy me a coffee",
    "Notepad",
    "Whiteboard",
    "Calculator",
    "Spotify",
    "Twitter",
    "File Explorer",
    "Terminal",
    "Github",
    "Discord",
    "Camera",
  ]),
  recent: readList("recent", [
    "Mail",
    "Twitter",
    "Terminal",
    "Github",
    "File Explorer",
    "Spotify",
    "Edge",
  ]),
};

const sortBySavedOrder = (list) => (a, b) => {
  const aIndex = list.indexOf(a.name);
  const bIndex = list.indexOf(b.name);
  return aIndex - bIndex;
};

export const taskApps = icons.filter((x) => taskbar.includes(x.name));

export const desktopApps = icons
  .filter((x) => desktop.includes(x.name))
  .sort(sortBySavedOrder(desktop));

export const pinnedApps = icons
  .filter((x) => pinned.includes(x.name))
  .sort(sortBySavedOrder(pinned));

export const recentApps = icons
  .filter((x) => recent.includes(x.name))
  .sort(sortBySavedOrder(recent));

export const allApps = icons.filter((app) => {
  return app.type === "app";
});

export const dfApps = {
  taskbar,
  desktop,
  pinned,
  recent,
};
