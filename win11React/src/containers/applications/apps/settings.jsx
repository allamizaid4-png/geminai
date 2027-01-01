import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { changeTheme } from "../../../actions";
import { Image, ToolBar } from "../../../utils/general";
import LangSwitch from "./assets/Langswitch";
import "./assets/settings.scss";
import data from "./assets/settingsData.json";

const openAndroidSettings = (intentAction) => {
  try {
    if (
      typeof window !== "undefined" &&
      window.Android &&
      typeof window.Android.openSettings === "function"
    ) {
      window.Android.openSettings(intentAction);
      return true;
    }
  } catch (err) {
    console.warn("openSettings failed:", err);
  }
  return false;
};

export const Settings = () => {
  const wnapp = useSelector((state) => state.apps.settings);
  const theme = useSelector((state) => state.setting.person.theme);
  const reduxUserName = useSelector((state) => state.setting.person.name);
  const dispatch = useDispatch();
  const wall = useSelector((state) => state.wallpaper);

  const [page, setPage] = useState("System");
  const [nav, setNav] = useState("");
  const [updating, setUpdating] = useState(false);
  const [upmodalOpen, setUpmodalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [deviceName, setDeviceName] = useState(() => {
    try {
      return localStorage.getItem("win11_device_name") || "Liber-V";
    } catch {
      return "Liber-V";
    }
  });
  const [customUserName, setCustomUserName] = useState(() => {
    try {
      return localStorage.getItem("win11_user_name") || "";
    } catch {
      return "";
    }
  });
  const [userAvatar, setUserAvatar] = useState(() => {
    try {
      return (
        localStorage.getItem("win11_user_avatar") ||
        "img/settings/defAccount.webp"
      );
    } catch {
      return "img/settings/defAccount.webp";
    }
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (dataUrl) {
        setUserAvatar(dataUrl);
        try {
          localStorage.setItem("win11_user_avatar", dataUrl);
        } catch {}
        showToast("Account picture updated");
      }
    };
    reader.readAsDataURL(file);
  };

  const [toast, setToast] = useState("");

  const userName = customUserName || reduxUserName;

  const themechecker = {
    default: "light",
    dark: "dark",
    ThemeA: "dark",
    ThemeB: "dark",
    ThemeD: "light",
    ThemeC: "light",
  };

  const showToast = (msg) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      const savedWall = localStorage.getItem("win11_saved_wall");
      if (savedWall && savedWall !== wall.src) {
        const savedTheme = themechecker[savedWall.split("/")[0]];
        if (savedTheme && savedTheme !== theme) {
          changeTheme();
        }
        dispatch({
          type: "WALLSET",
          payload: savedWall,
        });
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleWallAndTheme = (e) => {
    const payload =
      e.currentTarget?.dataset?.payload || e.target?.dataset?.payload;
    if (!payload) return;

    const theme_nxt = themechecker[payload.split("/")[0]];
    if (theme_nxt && theme_nxt !== theme) {
      changeTheme();
    }

    dispatch({
      type: "WALLSET",
      payload: payload,
    });

    try {
      localStorage.setItem("win11_saved_wall", payload);
    } catch {}
    showToast("Theme & wallpaper updated");
  };

  const handleRenameDevice = () => {
    const next = window.prompt("Enter a new device name:", deviceName);
    if (next && next.trim()) {
      const trimmed = next.trim();
      setDeviceName(trimmed);
      try {
        localStorage.setItem("win11_device_name", trimmed);
      } catch {}
      showToast(`Device renamed to ${trimmed}`);
    }
  };

  const handleRenameAccount = () => {
    const next = window.prompt("Enter your account name:", userName);
    if (next && next.trim()) {
      const trimmed = next.trim();
      setCustomUserName(trimmed);
      dispatch({
        type: "STNGSETV",
        payload: { path: "person.name", value: trimmed },
      });
      try {
        localStorage.setItem("win11_user_name", trimmed);
      } catch {}
      showToast(`Account name updated to ${trimmed}`);
    }
  };

  const findPageKey = (keywords) => {
    const keys = Object.keys(data);
    return keys.find((k) =>
      keywords.some((kw) => k.toLowerCase().includes(kw))
    );
  };

  const handleTileClick = (item) => {
    const label = `${item.name || ""} ${item.desc || ""}`.toLowerCase();

    let intent = null;
    if (label.includes("wi-fi") || label.includes("wifi")) {
      intent = "android.settings.WIFI_SETTINGS";
    } else if (label.includes("bluetooth")) {
      intent = "android.settings.BLUETOOTH_SETTINGS";
    } else if (
      label.includes("network") ||
      label.includes("internet") ||
      label.includes("vpn") ||
      label.includes("airplane") ||
      label.includes("hotspot") ||
      label.includes("proxy") ||
      label.includes("ethernet")
    ) {
      intent = "android.settings.WIRELESS_SETTINGS";
    } else if (
      label.includes("display") ||
      label.includes("brightness") ||
      label.includes("night light")
    ) {
      intent = "android.settings.DISPLAY_SETTINGS";
    } else if (
      label.includes("sound") ||
      label.includes("volume") ||
      label.includes("audio")
    ) {
      intent = "android.settings.SOUND_SETTINGS";
    } else if (
      label.includes("notification") ||
      label.includes("focus assist") ||
      label.includes("do not disturb")
    ) {
      intent = "android.settings.NOTIFICATION_SETTINGS";
    } else if (label.includes("power") || label.includes("battery")) {
      intent = "android.settings.BATTERY_SAVER_SETTINGS";
    } else if (label.includes("storage")) {
      intent = "android.settings.INTERNAL_STORAGE_SETTINGS";
    } else if (
      label.includes("installed apps") ||
      label.includes("default apps") ||
      label.includes("apps & features") ||
      label.includes("startup")
    ) {
      intent = "android.settings.APPLICATION_SETTINGS";
    } else if (label.includes("date") || label.includes("time")) {
      intent = "android.settings.DATE_SETTINGS";
    } else if (
      label.includes("language") ||
      label.includes("region") ||
      label.includes("typing")
    ) {
      intent = "android.settings.LOCALE_SETTINGS";
    } else if (label.includes("accessibility")) {
      intent = "android.settings.ACCESSIBILITY_SETTINGS";
    } else if (
      label.includes("privacy") ||
      label.includes("security") ||
      label.includes("sign-in") ||
      label.includes("password")
    ) {
      intent = "android.settings.SECURITY_SETTINGS";
    } else if (label.includes("about")) {
      intent = "android.settings.DEVICE_INFO_SETTINGS";
    }

    if (intent && openAndroidSettings(intent)) {
      return;
    }

    if (
      label.includes("background") ||
      label.includes("theme") ||
      label.includes("color") ||
      label.includes("lock screen")
    ) {
      const target = findPageKey(["personal"]);
      if (target) {
        setPage(target);
        return;
      }
    }
    if (label.includes("update")) {
      const target = findPageKey(["update"]);
      if (target) {
        setPage(target);
        return;
      }
    }
    if (label.includes("account") || label.includes("your info")) {
      const target = findPageKey(["account"]);
      if (target) {
        setPage(target);
        return;
      }
    }
    if (
      label.includes("network") ||
      label.includes("wi-fi") ||
      label.includes("wifi")
    ) {
      const target = findPageKey(["network"]);
      if (target) {
        setPage(target);
        return;
      }
    }

    if (!openAndroidSettings("android.settings.SETTINGS")) {
      showToast(`${item.name} opened`);
    }
  };

  const q = searchQuery.trim().toLowerCase();

  return (
    <div
      className="settingsApp floatTab dpShad"
      data-size={wnapp.size}
      data-max={wnapp.max}
      style={{
        ...(wnapp.size == "cstm" ? wnapp.dim : null),
        zIndex: wnapp.z,
      }}
      data-hide={wnapp.hide}
      id={wnapp.icon + "App"}
    >
      <ToolBar
        app={wnapp.action}
        icon={wnapp.icon}
        size={wnapp.size}
        name="Settings"
      />

      <div className="windowScreen flex flex-col" data-dock="true">
        <div className="restWindow flex-grow flex flex-col relative">
          <nav className={nav}>
            <div className="nav_top">
              <div
                className="account"
                onClick={() => {
                  setPage("Accounts");
                  setNav("");
                }}
                style={{ cursor: "pointer" }}
              >
                <img
                  src={userAvatar}
                  alt=""
                  height={60}
                  width={60}
                />
                <div>
                  <p>{userName}</p>
                  <p>Local Account</p>
                </div>
              </div>

              <input
                type="text"
                className="search"
                placeholder="Find a setting "
                name="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="nav_bottom win11Scroll">
              {Object.keys(data).map((e) => (
                <div
                  key={e}
                  className={`navLink ${e === page ? "selected" : ""}`}
                  onClick={() => {
                    setPage(e);
                    setSearchQuery("");
                    setNav("");
                  }}
                >
                  <img
                    src={`img/settings/${e}.webp`}
                    alt=""
                    height={16}
                    width={16}
                  />
                  {e}
                </div>
              ))}
              <div className="marker"></div>
            </div>
          </nav>

          {Object.keys(data).map(
            (e) =>
              page === e && (
                <main key={e}>
                  <h1>{e}</h1>
                  <div className="tilesCont win11Scroll">
                    {data[e]
                      .filter((item) => {
                        if (!q) return true;
                        const text = `${item.name || ""} ${
                          item.desc || ""
                        }`.toLowerCase();
                        return text.includes(q);
                      })
                      .map((item, i) => {
                        switch (item.type) {
                          case "sysTop":
                            return (
                              <div key={i} className={item.type}>
                                <div className="left">
                                  <img
                                    src={`img/wallpaper/${wall.src}`}
                                    alt=""
                                    className="device_img"
                                  />
                                  <div className="column_device">
                                    <p className="device_name">{deviceName}</p>
                                    <p className="device_model">NS14A8</p>
                                    <p
                                      className="device_rename"
                                      onClick={handleRenameDevice}
                                      style={{ cursor: "pointer" }}
                                    >
                                      Rename
                                    </p>
                                  </div>
                                </div>
                                <div className="right">
                                  <div
                                    className="column"
                                    onClick={() =>
                                      handleTileClick({
                                        name: "Microsoft 365",
                                        desc: "View benefits",
                                      })
                                    }
                                    style={{ cursor: "pointer" }}
                                  >
                                    <img
                                      src="https://upload.wikimedia.org/wikipedia/commons/2/25/Microsoft_icon.svg"
                                      height={20}
                                      alt=""
                                    />
                                    <p>
                                      Microsoft 365
                                      <br />
                                      <span className="column_lower">
                                        View benefits
                                      </span>
                                    </p>
                                  </div>
                                  <div
                                    className="column"
                                    onClick={() => setPage("Windows Update")}
                                    style={{ cursor: "pointer" }}
                                  >
                                    <img
                                      src="img/settings/Windows Update.webp"
                                      alt=""
                                      height={20}
                                    />
                                    <p>
                                      Windows Update
                                      <br />
                                      <span className="column_lower">
                                        You're up to date
                                      </span>
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );

                          case "netTop":
                            return (
                              <div key={i} className="netTop">
                                <div
                                  onClick={() =>
                                    openAndroidSettings(
                                      "android.settings.WIFI_SETTINGS"
                                    )
                                  }
                                  style={{ cursor: "pointer" }}
                                >
                                  <img
                                    src="img/settings/wifi.png"
                                    alt=""
                                    height={100}
                                  />
                                  <div>
                                    <h2 className="font-medium text-lg">
                                      WiFi
                                    </h2>
                                    <p>Connected, secured</p>
                                  </div>
                                </div>
                                <div
                                  className="box"
                                  onClick={() =>
                                    openAndroidSettings(
                                      "android.settings.WIFI_SETTINGS"
                                    )
                                  }
                                  style={{ cursor: "pointer" }}
                                >
                                  <span className="settingsIcon"></span>
                                  <div>
                                    <h3>Properties</h3>
                                    <p>Public network 5 Ghz</p>
                                  </div>
                                </div>
                                <div
                                  className="box"
                                  onClick={() =>
                                    openAndroidSettings(
                                      "android.settings.DATA_USAGE_SETTINGS"
                                    )
                                  }
                                  style={{ cursor: "pointer" }}
                                >
                                  <span className="settingsIcon"></span>
                                  <div>
                                    <h3>Data Usage</h3>
                                    <p>
                                      {Math.round(Math.random() * 100)}GB, last
                                      30 days
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );

                          case "personaliseTop":
                            return (
                              <div key={i} className="personaliseTop">
                                <img
                                  className="mainImg"
                                  src={`img/wallpaper/${wall.src}`}
                                  alt=""
                                />
                                <div>
                                  <h3>Select a theme to apply</h3>
                                  <div className="bgBox">
                                    {wall.themes.map((th, idx) => (
                                      <Image
                                        key={idx}
                                        className={
                                          wall.src.includes(th)
                                            ? "selected"
                                            : ""
                                        }
                                        src={`img/wallpaper/${th}/img0.jpg`}
                                        ext
                                        onClick={handleWallAndTheme}
                                        click="WALLSET"
                                        payload={`${th}/img0.jpg`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );

                          case "accountsTop":
                            return (
                              <div
                                key={i}
                                className="accountsTop"
                                onClick={handleRenameAccount}
                                style={{ cursor: "pointer" }}
                                title="Click to rename account"
                              >
                                <label
                                  style={{ cursor: "pointer", display: "inline-block" }}
                                  title="Change account picture"
                                >
                                  <img
                                    src={userAvatar}
                                    alt=""
                                    width={90}
                                  />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleAvatarChange}
                                    style={{ display: "none" }}
                                  />
                                </label>
                                <div>
                                  <p>{userName.toUpperCase()}</p>
                                  <p>Local Account</p>
                                  <p>Administrator</p>
                                </div>
                              </div>
                            );

                          case "timeTop":
                            return (
                              <div key={i} className="timeTop">
                                <h1>
                                  {new Date().toLocaleTimeString("en-US", {
                                    hour: "numeric",
                                    minute: "numeric",
                                    hour12: true,
                                  })}
                                </h1>
                              </div>
                            );

                          case "langSwitcher":
                            return (
                              <div key={i} className="tile langSwitcherTile">
                                <span className="settingsIcon"></span>
                                <div className="tile_content">
                                  <p>Windows display language</p>
                                  <p className="tile_desc">
                                    Windows features like Settings and File
                                    Explorer will appear in this language
                                  </p>
                                </div>
                                <LangSwitch />
                              </div>
                            );

                          case "updateTop":
                            return (
                              <div key={i} className="updateTop">
                                <div className="left">
                                  <img
                                    src="img/settings/update.png"
                                    width={90}
                                    alt=""
                                  />
                                  <div>
                                    <h2>You're up to date</h2>
                                    <p>Last checked: Today</p>
                                  </div>
                                </div>
                                <div className="right">
                                  <div
                                    className="btn"
                                    onClick={() => {
                                      setUpdating(true);
                                      setTimeout(() => {
                                        setUpdating(false);
                                        setUpmodalOpen(true);
                                      }, Math.random() * 2000);
                                    }}
                                  >
                                    {updating
                                      ? "Checking for updates..."
                                      : "Check for updates"}
                                  </div>
                                </div>
                              </div>
                            );

                          case "subHeading":
                          case "spacer":
                            return (
                              <div key={i} className={item.type}>
                                {item.name}
                              </div>
                            );

                          case "tile":
                          case "tile square":
                          case "tile thin-blue":
                            return (
                              <div
                                key={`${item.name}-${i}`}
                                className={item.type}
                                onClick={() => handleTileClick(item)}
                                style={{ cursor: "pointer" }}
                              >
                                <span className="settingsIcon">
                                  {item.icon}
                                </span>
                                <div>
                                  <p>{item.name}</p>
                                  <p className="tile_desc">{item.desc}</p>
                                </div>
                              </div>
                            );

                          default:
                            return null;
                        }
                      })}
                  </div>
                </main>
              )
          )}

          {toast && (
            <div
              className="absolute bottom-4 left-[50%] z-50 rounded text-sm"
              style={{
                transform: "translateX(-50%)",
                background: "var(--clrPrm)",
                color: "var(--alt-txt)",
                padding: "8px 16px",
                pointerEvents: "none",
              }}
            >
              {toast}
            </div>
          )}

          {upmodalOpen && (
            <>
              <div className="absolute z-30 bg-black bg-opacity-60 h-full w-full top-0 left-0"></div>

              <div
                className="absolute top-[50%] left-[50%] z-50 rounded"
                style={{
                  transform: `translateX(-50%) translateY(-50%)`,
                  background: `var(--wintheme)`,
                  padding: `1.5rem`,
                }}
              >
                <h1
                  style={{ marginBottom: `10px` }}
                  className="text-2xl font-semibold"
                >
                  Restart required
                </h1>
                <p>
                  Some changes will not take effect until you restart your
                  device.
                </p>

                <div className="flex" style={{ marginTop: `14px` }}>
                  <button
                    style={{
                      padding: "10px",
                      backgroundColor: "var(--clrPrm)",
                      color: "var(--alt-txt)",
                      marginRight: "10px",
                    }}
                    onClick={() => {
                      window.location.reload();
                    }}
                    className="flex-1 rounded border-none hover:opacity-95"
                  >
                    Restart now
                  </button>

                  <button
                    style={{
                      padding: "10px",
                      color: "var(--sat-txt)",
                    }}
                    className="flex-1 rounded border"
                    onClick={() => setUpmodalOpen(false)}
                  >
                    Restart later
                  </button>
                </div>
              </div>
            </>
          )}

          <div
            className="navMenuBtn"
            onClick={() => setNav(nav ? "" : "open")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 48 48"
              width={24}
              height={24}
            >
              <path d="M5.5 9a1.5 1.5 0 1 0 0 3h37a1.5 1.5 0 1 0 0-3h-37zm0 13.5a1.5 1.5 0 1 0 0 3h37a1.5 1.5 0 1 0 0-3h-37zm0 13.5a1.5 1.5 0 1 0 0 3h37a1.5 1.5 0 1 0 0-3h-37z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
