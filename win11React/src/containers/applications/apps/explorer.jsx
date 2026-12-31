import React, { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Icon, Image, ToolBar } from "../../../utils/general";
import { dispatchAction, handleFileOpen } from "../../../actions";
import "./assets/fileexpo.scss";

const hasAndroidFiles = () =>
  typeof window !== "undefined" &&
  window.Android &&
  typeof window.Android.listFiles === "function" &&
  typeof window.Android.getRootPath === "function";

const readAndroidDir = (dirPath) => {
  try {
    const raw = window.Android.listFiles(dirPath);
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item, idx) => {
      const isFolder = Boolean(
        item.isDir ??
          item.isDirectory ??
          (item.type === "folder" || item.type === "dir")
      );
      const name = item.name || String(item.path || "").split("/").pop() || "Item";
      const fullPath =
        item.path || dirPath.replace(/\/+$/, "") + "/" + name;
      return {
        id: fullPath || "android-" + idx,
        name,
        path: fullPath,
        type: isFolder ? "folder" : "file",
        size: item.size || 0,
        info: { icon: isFolder ? "folder" : "file" },
      };
    });
  } catch (err) {
    console.warn("listFiles failed:", err);
    return [];
  }
};

const getParentPath = (path, rootPath) => {
  if (!path || path === rootPath || path === "/") return rootPath;
  const cleaned = path.replace(/\/+$/, "");
  const lastSlash = cleaned.lastIndexOf("/");
  if (lastSlash <= 0) return rootPath;
  const parent = cleaned.slice(0, lastSlash);
  return parent.length < rootPath.length ? rootPath : parent;
};

const NavTitle = (props) => {
  const src = props.icon || "folder";
  const handleNav = (e) => {
    if (props.onSelect) {
      e.stopPropagation();
      props.onSelect();
      return;
    }
    dispatchAction(e);
  };
  return (
    <div className="navtitle flex prtclk" data-action={props.action}
      data-payload={props.payload} onClick={handleNav}>
      <Icon className="mr-1" src={"win/" + src + "-sm"} width={props.isize || 16} />
      <span>{props.title}</span>
    </div>
  );
};

const FolderDrop = ({ dir }) => {
  const files = useSelector((state) => state.files);
  const folder = files.data.getId(dir);
  return (
    <>
      {folder && folder.data && folder.data.map((item, i) => {
        if (item.type !== "folder") return null;
        return (
          <Dropdown key={i} icon={item.info && item.info.icon} title={item.name}
            notoggle={!item.data || item.data.length === 0} dir={item.id} />
        );
      })}
    </>
  );
};

const Dropdown = (props) => {
  const [open, setOpen] = useState(props.isDropped != null);
  const special = useSelector((state) => state.files.data.special);
  const [fid] = useState(() => props.spid ? special[props.spid] : props.dir);
  const toggle = () => setOpen((value) => !value);
  return (
    <div className="dropdownmenu">
      <div className="droptitle">
        {!props.notoggle ? (
          <Icon className="arrUi" fafa={open ? "faChevronDown" : "faChevronRight"}
            width={10} onClick={toggle} pr />
        ) : <Icon className="arrUi opacity-0" fafa="faCircle" width={10} />}
        <NavTitle icon={props.icon} title={props.title} isize={props.isize}
          action={props.action !== "" ? props.action || "FILEDIR" : null}
          payload={fid}
          onSelect={props.onAndroidNav
            ? () => props.onAndroidNav(props.title, props.spid) : null} />
        {props.pinned != null ? <Icon className="pinUi" src="win/pinned" width={16} /> : null}
      </div>
      {!props.notoggle ? (
        <div className="dropcontent">
          {open ? props.children : null}
          {open && fid != null && !props.onAndroidNav ? <FolderDrop dir={fid} /> : null}
        </div>
      ) : null}
    </div>
  );
};

export const Explorer = () => {
  const wnapp = useSelector((state) => state.apps.explorer);
  const files = useSelector((state) => state.files);
  const fdata = files.data.getId(files.cdir);
  const dispatch = useDispatch();

  const [androidMode] = useState(() => Boolean(hasAndroidFiles()));
  const [rootPath] = useState(() => {
    try {
      return hasAndroidFiles() ? window.Android.getRootPath() || "/sdcard" : "";
    } catch {
      return "/sdcard";
    }
  });
  const [androidDir, setAndroidDir] = useState(() => rootPath);
  const [androidHist, setAndroidHist] = useState(() => rootPath ? [rootPath] : []);
  const [androidHid, setAndroidHid] = useState(0);
  const [androidItems, setAndroidItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [cpath, setPath] = useState(androidMode ? rootPath : files.cpath);
  const [searchtxt, setShText] = useState("");

  const refreshAndroidDir = useCallback((dir) => {
    if (dir) setAndroidItems(readAndroidDir(dir));
  }, []);

  useEffect(() => {
    if (androidMode && androidDir) {
      refreshAndroidDir(androidDir);
      setPath(androidDir);
      setShText("");
      setSelected(null);
    }
  }, [androidMode, androidDir, refreshAndroidDir]);

  useEffect(() => {
    if (!androidMode) {
      setPath(files.cpath);
      setShText("");
      setSelected(null);
    }
  }, [androidMode, files.cpath]);

  const navigateAndroid = (targetPath) => {
    if (!targetPath) return;
    const nextHist = androidHist.slice(0, androidHid + 1);
    if (nextHist[nextHist.length - 1] !== targetPath) nextHist.push(targetPath);
    setAndroidHist(nextHist);
    setAndroidHid(nextHist.length - 1);
    setAndroidDir(targetPath);
  };

  const handleAndroidPrev = () => {
    if (androidHid > 0) {
      const nextIdx = androidHid - 1;
      setAndroidHid(nextIdx);
      setAndroidDir(androidHist[nextIdx]);
    }
  };

  const handleAndroidNext = () => {
    if (androidHid + 1 < androidHist.length) {
      const nextIdx = androidHid + 1;
      setAndroidHid(nextIdx);
      setAndroidDir(androidHist[nextIdx]);
    }
  };

  const handleAndroidUp = () => {
    const parent = getParentPath(androidDir, rootPath);
    if (parent !== androidDir) navigateAndroid(parent);
  };

  const handleAndroidSidebarNav = (title, spid) => {
    if (!androidMode) return;
    const map = {
      "%downloads%": rootPath + "/Download",
      "%documents%": rootPath + "/Documents",
      "%pictures%": rootPath + "/Pictures",
      "%music%": rootPath + "/Music",
      "%videos%": rootPath + "/Movies",
      "%desktop%": rootPath + "/Desktop",
      "%user%": rootPath,
      "%cdrive%": rootPath,
      "%ddrive%": rootPath,
      "%onedrive%": rootPath,
      "%github%": rootPath + "/Documents",
    };
    navigateAndroid(map[spid] || rootPath);
  };

  const handleChange = (e) => setPath(e.target.value);
  const handleSearchChange = (e) => setShText(e.target.value);
  const handleEnter = (e) => {
    if (e.key === "Enter") {
      if (androidMode) navigateAndroid(cpath.trim() || rootPath);
      else dispatch({ type: "FILEPATH", payload: cpath });
    }
  };

  const handleNewFolder = () => {
    if (!androidMode || typeof window.Android.createFolder !== "function") return;
    const name = window.prompt("New folder name:");
    if (!name || !name.trim()) return;
    try {
      window.Android.createFolder(androidDir, name.trim());
      refreshAndroidDir(androidDir);
    } catch (err) {
      console.warn("createFolder failed:", err);
    }
  };

  const handleRenameSelected = () => {
    if (!androidMode || !selected || typeof window.Android.renameFile !== "function") return;
    const item = androidItems.find((x) => x.id === selected);
    if (!item) return;
    const nextName = window.prompt("Rename to:", item.name);
    if (!nextName || !nextName.trim() || nextName.trim() === item.name) return;
    try {
      window.Android.renameFile(item.path, nextName.trim());
      refreshAndroidDir(androidDir);
      setSelected(null);
    } catch (err) {
      console.warn("renameFile failed:", err);
    }
  };

  const handleDeleteSelected = () => {
    if (!androidMode || !selected || typeof window.Android.deleteFile !== "function") return;
    const item = androidItems.find((x) => x.id === selected);
    if (!item) return;
    if (!window.confirm('Delete "' + item.name + '"?')) return;
    try {
      window.Android.deleteFile(item.path);
      setSelected(null);
      refreshAndroidDir(androidDir);
    } catch (err) {
      console.warn("deleteFile failed:", err);
    }
  };

  const rawItems = androidMode ? androidItems : (fdata && fdata.data) || [];
  const sortedItems = [...rawItems].sort((a, b) => {
    if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
    const cmp = (a.name || "").localeCompare(b.name || "");
    return sortAsc ? cmp : -cmp;
  });

  const DirCont = () => {
    if (androidMode) {
      const rel = androidDir.startsWith(rootPath) ? androidDir.slice(rootPath.length) : androidDir;
      const parts = rel.split("/").filter(Boolean);
      const crumbs = [
        { label: "This PC", path: rootPath },
        ...parts.map((part, idx) => ({
          label: part,
          path: rootPath.replace(/\/+$/, "") + "/" + parts.slice(0, idx + 1).join("/"),
        })),
      ];
      return (
        <div className="dirfbox h-full flex">
          <div className="dirCont flex items-center">
            <Icon className="pr-1 pb-px" src="win/folder-sm" width={16} />
            <Icon className="dirchev" fafa="faChevronRight" width={8} />
          </div>
          {crumbs.map((c, idx) => (
            <div key={idx} className="dirCont flex items-center">
              <div className="dncont" onClick={() => navigateAndroid(c.path)} tabIndex="-1">{c.label}</div>
              <Icon className="dirchev" fafa="faChevronRight" width={8} />
            </div>
          ))}
        </div>
      );
    }

    const arr = [];
    let curr = fdata;
    let index = 0;
    while (curr) {
      arr.push(
        <div key={index++} className="dirCont flex items-center">
          <div className="dncont" onClick={dispatchAction} tabIndex="-1"
            data-action="FILEDIR" data-payload={curr.id}>{curr.name}</div>
          <Icon className="dirchev" fafa="faChevronRight" width={8} />
        </div>
      );
      curr = curr.host;
    }
    arr.push(
      <div key={index++} className="dirCont flex items-center">
        <div className="dncont" tabIndex="-1">This PC</div>
        <Icon className="dirchev" fafa="faChevronRight" width={8} />
      </div>
    );
    arr.push(
      <div key={index++} className="dirCont flex items-center">
        <Icon className="pr-1 pb-px" src={"win/" + ((fdata && fdata.info && fdata.info.icon) || "folder") + "-sm"} width={16} />
        <Icon className="dirchev" fafa="faChevronRight" width={8} />
      </div>
    );
    return <div key={index} className="dirfbox h-full flex">{arr.reverse()}</div>;
  };

  return (
    <div className="msfiles floatTab dpShad" data-size={wnapp.size} data-max={wnapp.max}
      style={{ ...(wnapp.size === "cstm" ? wnapp.dim : null), zIndex: wnapp.z }}
      data-hide={wnapp.hide} id={wnapp.icon + "App"}>
      <ToolBar app={wnapp.action} icon={wnapp.icon} size={wnapp.size} name="File Explorer" />
      <div className="windowScreen flex flex-col">
        <Ribbon onNewFolder={handleNewFolder} onRename={handleRenameSelected}
          onDelete={handleDeleteSelected} onToggleSort={() => setSortAsc((prev) => !prev)}
          androidMode={androidMode} />
        <div className="restWindow flex-grow flex flex-col">
          <div className="sec1">
            <Icon className={"navIcon hvtheme" + ((androidMode ? androidHid === 0 : files.hid === 0) ? " disableIt" : "")}
              fafa="faArrowLeft" width={14} onClick={androidMode ? handleAndroidPrev : undefined}
              click={androidMode ? undefined : "FILEPREV"} pr />
            <Icon className={"navIcon hvtheme" + ((androidMode ? androidHid + 1 >= androidHist.length : files.hid + 1 === files.hist.length) ? " disableIt" : "")}
              fafa="faArrowRight" width={14} onClick={androidMode ? handleAndroidNext : undefined}
              click={androidMode ? undefined : "FILENEXT"} pr />
            <Icon className="navIcon hvtheme" fafa="faArrowUp" width={14}
              onClick={androidMode ? handleAndroidUp : undefined}
              click={androidMode ? undefined : "FILEBACK"} pr />
            <div className="path-bar noscroll" tabIndex="-1">
              <input className="path-field" type="text" value={cpath} onChange={handleChange} onKeyDown={handleEnter} />
              <DirCont />
            </div>
            <div className="srchbar">
              <Icon className="searchIcon" src="search" width={12} />
              <input type="text" onChange={handleSearchChange} value={searchtxt} placeholder="Search" />
            </div>
          </div>
          <div className="sec2">
            <NavPane onAndroidNav={androidMode ? handleAndroidSidebarNav : null} />
            <ContentArea items={sortedItems} searchtxt={searchtxt} selected={selected}
              setSelected={setSelected} androidMode={androidMode}
              onOpenAndroidFolder={navigateAndroid}
              onBack={androidMode ? handleAndroidPrev : null} />
          </div>
          <div className="sec3">
            <div className="item-count text-xs">{sortedItems.length} items</div>
            <div className="view-opts flex">
              <Icon className="viewicon hvtheme p-1" click="FILEVIEW" payload="5"
                open={files.view == 5} src="win/viewinfo" width={16} />
              <Icon className="viewicon hvtheme p-1" click="FILEVIEW" payload="1"
                open={files.view == 1} src="win/viewlarge" width={16} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ContentArea = ({ items, searchtxt, selected, setSelected, androidMode, onOpenAndroidFolder, onBack }) => {
  const dispatch = useDispatch();
  const q = searchtxt.trim().toLowerCase();

  const openItem = (item) => {
    if (!item) return;
    if (androidMode) {
      if (item.type === "folder") onOpenAndroidFolder(item.path);
    } else {
      handleFileOpen(item.id);
    }
  };

  const handleClick = (e, item) => {
    e.stopPropagation();
    const id = e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id || item.id;
    if (selected === id && item.type === "folder") {
      openItem(item);
      return;
    }
    setSelected(id);
  };

  const handleDouble = (e, item) => {
    e.stopPropagation();
    openItem(item);
  };

  const visibleItems = items.filter((item) =>
    !q ? true : (item.name || "").toLowerCase().includes(q)
  );

  return (
    <div className="contentarea" onClick={() => setSelected(null)}
      onKeyDown={(e) => {
        if (e.key === "Backspace") {
          if (onBack) onBack();
          else dispatch({ type: "FILEPREV" });
        }
      }} tabIndex="-1">
      <div className="contentwrap win11Scroll">
        <div className="gridshow" data-size="lg">
          {visibleItems.map((item, i) => (
            <div key={item.id || i}
              className="conticon hvtheme flex flex-col items-center prtclk"
              data-id={item.id} data-focus={selected == item.id}
              onClick={(e) => handleClick(e, item)}
              onDoubleClick={(e) => handleDouble(e, item)}>
              <Image src={"icon/win/" + ((item.info && item.info.icon) || (item.type === "folder" ? "folder" : "file"))} />
              <span>{item.name}</span>
            </div>
          ))}
        </div>
        {visibleItems.length === 0 ? <span className="text-xs mx-auto">This folder is empty.</span> : null}
      </div>
    </div>
  );
};

const NavPane = ({ onAndroidNav }) => (
  <div className="navpane win11Scroll">
    <div className="extcont">
      <Dropdown icon="star" title="Quick access" action="" isDropped>
        <Dropdown icon="down" title="Downloads" spid="%downloads%" onAndroidNav={onAndroidNav} notoggle pinned />
        <Dropdown icon="user" title="Blue" spid="%user%" onAndroidNav={onAndroidNav} notoggle pinned />
        <Dropdown icon="docs" title="Documents" spid="%documents%" onAndroidNav={onAndroidNav} notoggle pinned />
        <Dropdown title="Github" spid="%github%" onAndroidNav={onAndroidNav} notoggle />
        <Dropdown icon="pics" title="Pictures" spid="%pictures%" onAndroidNav={onAndroidNav} notoggle />
      </Dropdown>
      <Dropdown icon="onedrive" title="OneDrive" spid="%onedrive%" onAndroidNav={onAndroidNav} />
      <Dropdown icon="thispc" title="This PC" action="" isDropped>
        <Dropdown icon="desk" title="Desktop" spid="%desktop%" onAndroidNav={onAndroidNav} />
        <Dropdown icon="docs" title="Documents" spid="%documents%" onAndroidNav={onAndroidNav} />
        <Dropdown icon="down" title="Downloads" spid="%downloads%" onAndroidNav={onAndroidNav} />
        <Dropdown icon="music" title="Music" spid="%music%" onAndroidNav={onAndroidNav} />
        <Dropdown icon="pics" title="Pictures" spid="%pictures%" onAndroidNav={onAndroidNav} />
        <Dropdown icon="vid" title="Videos" spid="%videos%" onAndroidNav={onAndroidNav} />
        <Dropdown icon="disc" title="OS (C:)" spid="%cdrive%" onAndroidNav={onAndroidNav} />
        <Dropdown icon="disk" title="Blue (D:)" spid="%ddrive%" onAndroidNav={onAndroidNav} />
      </Dropdown>
    </div>
  </div>
);

const Ribbon = ({ onNewFolder, onRename, onDelete, onToggleSort, androidMode }) => (
  <div className="msribbon flex">
    <div className="ribsec">
      <div className="drdwcont flex" onClick={androidMode ? onNewFolder : undefined}
        style={androidMode ? { cursor: "pointer" } : undefined}>
        <Icon src="new" ui width={18} margin="0 6px" /><span>New</span>
      </div>
    </div>
    <div className="ribsec">
      <Icon src="cut" ui width={18} margin="0 6px" />
      <Icon src="copy" ui width={18} margin="0 6px" />
      <Icon src="paste" ui width={18} margin="0 6px" />
      <Icon src="rename" ui width={18} margin="0 6px" onClick={androidMode ? onRename : undefined} />
      <Icon src="share" ui width={18} margin="0 6px" onClick={androidMode ? onDelete : undefined} />
    </div>
    <div className="ribsec">
      <div className="drdwcont flex" onClick={onToggleSort} style={{ cursor: "pointer" }}>
        <Icon src="sort" ui width={18} margin="0 6px" /><span>Sort</span>
      </div>
      <div className="drdwcont flex"><Icon src="view" ui width={18} margin="0 6px" /><span>View</span></div>
    </div>
  </div>
);
