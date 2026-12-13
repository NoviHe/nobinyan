import { notes } from "./apps/notes.js";
import { files } from "./apps/files.js";
import { calculator } from "./apps/calculator.js";
import { stopwatch } from "./apps/stopwatch.js";
import { terminal } from "./apps/terminal.js";
import { paint } from "./apps/paint.js";
import { mediaPlayer } from "./apps/media-player.js";
import { recycleBin } from "./apps/recycle-bin.js";
import { createRunDialog } from "./apps/run-dialog.js";
import { pixelPuzzle } from "./apps/pixel-puzzle.js";
import { findFiles } from "./apps/find-files.js";
import { imageViewer } from "./apps/image-viewer.js";
import { dialUp } from "./apps/dial-up.js";
import { mountDesktopPet } from "./apps/desktop-pet.js";
import { desktopSound } from "./apps/desktop-sound.js";
import { stickyNotes } from "./apps/sticky-notes.js";
import { games } from "./apps/games.js";
import { guestbook } from "./apps/guestbook.js";
import { profile } from "./apps/profile.js";
import { settings } from "./apps/settings.js";
import { about } from "./apps/about.js";
import { isNyanfoxRoute, nyanfox, openNyanfoxPath, syncNyanfox } from "./apps/nyanfox.js";
import { trackVisit } from "./apps/api.js";
import { applyDesktopAppearance, desktopOptions, setWindowPosition, windowPosition } from "./apps/desktop-preferences.js";

const desktop = document.querySelector("#desktop");
const shortcuts = document.querySelector("#shortcuts");
const launcher = document.querySelector("#launcher");
const launcherItems = document.querySelector("#launcher-items");
const start = document.querySelector("#start");
const tasks = document.querySelector("#tasks");
const clock = document.querySelector("#clock");
const apps = [notes, files, settings, about, nyanfox, recycleBin, stopwatch, paint];
const windows = new Map();
let stack = 0;
let active;

function activate(entry) {
  active = entry;
  for (const item of windows.values()) {
    item.panel.classList.toggle("active", item === entry);
    item.task.setAttribute("aria-pressed", String(item === entry));
  }
  if (entry) {
    entry.app.activate?.(entry);
    entry.panel.hidden = false;
    if (!entry.app.maximized && !entry.panel.style.left) placeWindow(entry);
    entry.panel.style.zIndex = ++stack;
  }
}

function activateTop() {
  const visible = [...windows.values()].filter(item => !item.panel.hidden);
  activate(visible.sort((a, b) => Number(b.panel.style.zIndex) - Number(a.panel.style.zIndex))[0]);
}

function minimize(entry) {
  entry.panel.hidden = true;
  activateTop();
  entry.task.focus();
}

function position(panel, x, y) {
  panel.style.left = Math.max(0, Math.min(x, desktop.clientWidth - panel.offsetWidth)) + "px";
  panel.style.top = Math.max(0, Math.min(y, desktop.clientHeight - panel.offsetHeight)) + "px";
}

function placeWindow({ panel, app }, restore = true) {
  const saved = restore ? windowPosition(app.id ?? app.name) : null;
  const offset = [...windows.keys()].indexOf(app.id ?? app.name) * 26;
  const x = innerWidth <= 620 ? 70 : 130 + offset;
  const y = innerWidth <= 620 ? 12 : Math.round(desktop.clientHeight * 0.14) + offset;
  position(panel, saved?.x ?? x, saved?.y ?? y);
}

function openApp(app, moveFocus = true) {
  const key = app.id ?? app.name;
  let entry = windows.get(key);
  if (!entry) {
    if (moveFocus && desktopOptions().sounds) desktopSound();
    const panel = document.createElement("section");
    const title = app.title ?? app.name;
    panel.className = "window";
    panel.tabIndex = -1;
    panel.setAttribute("aria-label", title);
    const menu = app.menu ?? "";
    const content = app.framed === false ? app.content : `<div class="window-surface">${app.content}</div>`;
    panel.innerHTML = `<header class="titlebar"><h1><span class="app-icon ${app.icon}" aria-hidden="true"></span><span class="window-title">${title}</span></h1><button aria-label="Minimalkan ${app.name}">−</button><button aria-label="Tutup ${app.name}">×</button></header>${menu}<div class="content">${content}</div>`;
    if (app.windowClass) panel.classList.add(app.windowClass);
    if (app.maximized) panel.classList.add("window-maximized");
    desktop.append(panel);
    const task = document.createElement("button");
    task.textContent = title;
    tasks.append(task);
    entry = { panel, task, app };
    app.mount?.(entry, openApp);
    const bar = panel.querySelector(".titlebar");
    const [min, close] = bar.querySelectorAll("button");
    min.onclick = () => minimize(entry);
    close.onclick = () => {
      if (entry.beforeClose?.() === false) return;
      app.unmount?.(entry);
      panel.remove();
      task.remove();
      windows.delete(key);
      activateTop();
      (active?.panel ?? shortcuts.querySelector("button")).focus();
    };
    task.onclick = () => entry === active ? minimize(entry) : openApp(app);
    panel.addEventListener("pointerdown", () => activate(entry));
    bar.addEventListener("pointerdown", event => {
      if (app.maximized || event.button !== 0 || event.target.closest("button")) return;
      const startX = panel.offsetLeft;
      const startY = panel.offsetTop;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      bar.setPointerCapture(event.pointerId);
      bar.onpointermove = move => {
        if (move.pointerId === event.pointerId) position(panel, move.clientX - dx, move.clientY - dy);
      };
      bar.addEventListener("lostpointercapture", () => {
        bar.onpointermove = null;
        if (panel.offsetLeft !== startX || panel.offsetTop !== startY) {
          setWindowPosition(key, panel.offsetLeft, panel.offsetTop);
        }
      }, { once: true });
    });
    windows.set(key, entry);
  }
  activate(entry);
  if (moveFocus) (entry.panel.querySelector("[data-initial-focus]") ?? entry.panel).focus();
  return entry;
}

function showMenu(show) {
  launcher.hidden = !show;
  if (!show) {
    programsPinned = false;
    showPrograms(false);
  }
  start.setAttribute("aria-expanded", String(show));
}
const spotlight = document.createElement("button");
spotlight.className = "shortcut";
spotlight.innerHTML = '<span class="glyph" aria-hidden="true"><span class="spotlight-star">★</span></span><span>Proyek Unggulan</span>';
spotlight.title = "Buka proyek Skoola";
spotlight.onclick = () => openNyanfoxPath(openApp, "/projects/skoola");
shortcuts.append(spotlight);

for (const app of [recycleBin, ...apps.filter(app => app !== recycleBin)]) {
  const shortcut = document.createElement("button");
  shortcut.className = "shortcut";
  shortcut.innerHTML = `<span class="glyph" aria-hidden="true"><span class="app-icon ${app.icon}"></span></span><span>${app.name}</span>`;
  shortcut.onclick = () => openApp(app);
  shortcuts.append(shortcut);
}
for (const app of [...apps, profile]) {
  const item = document.createElement("li");
  if (app === profile) item.className = "launcher-profile";
  const menuButton = document.createElement("button");
  menuButton.innerHTML = `<span class="app-icon ${app.icon}" aria-hidden="true"></span><span>${app.name}</span>`;
  menuButton.onclick = () => { showMenu(false); openApp(app); };
  item.append(menuButton);
  launcherItems.append(item);
}
const programs = document.createElement("li");
programs.className = "launcher-programs";
programs.innerHTML = `<button type="button" aria-controls="programs-submenu" aria-expanded="false"><span class="app-icon files" aria-hidden="true"></span>Programs<span class="programs-arrow" aria-hidden="true">▸</span></button>
  <ul id="programs-submenu" hidden></ul>`;
launcherItems.insertBefore(programs, launcherItems.querySelector(".launcher-profile"));
const programsButton = programs.querySelector("button");
const programsSubmenu = programs.querySelector("ul");
let programsPinned = false;

function showPrograms(show) {
  if (show) programsSubmenu.style.setProperty("--submenu-space", `${Math.max(34, programs.getBoundingClientRect().bottom - 8)}px`);
  programsSubmenu.hidden = !show;
  programsButton.setAttribute("aria-expanded", String(show));
}

programs.onpointerenter = event => { if (event.pointerType === "mouse") showPrograms(true); };
programs.onpointerleave = event => {
  if (event.pointerType === "mouse" && !programsPinned && !programsSubmenu.contains(document.activeElement)) showPrograms(false);
};
programsButton.onclick = () => {
  programsPinned = !programsPinned;
  showPrograms(programsPinned);
};
for (const app of [calculator, terminal, paint, mediaPlayer, pixelPuzzle, findFiles, imageViewer, dialUp, stickyNotes, games, guestbook]) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.innerHTML = `<span class="app-icon ${app.icon}" aria-hidden="true"></span>${app.name}`;
  button.onclick = () => { showMenu(false); openApp(app); };
  item.append(button);
  programsSubmenu.append(item);
}

const openRun = createRunDialog(openApp, start);
const runItem = document.createElement("li");
runItem.innerHTML = '<button type="button"><span class="app-icon terminal" aria-hidden="true"></span>Run…</button>';
runItem.querySelector("button").onclick = () => { showMenu(false); openRun(); };
programs.after(runItem);

start.onclick = () => {
  if (desktopOptions().sounds) desktopSound([480]);
  showMenu(launcher.hidden);
  if (!launcher.hidden) launcher.querySelector("button").focus();
};
document.addEventListener("pointerdown", event => {
  if (!event.target.closest("#launcher, #start")) showMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !launcher.hidden) {
    showMenu(false);
    start.focus();
  }
});
window.addEventListener("resize", () => {
  for (const { panel, app } of windows.values()) {
    if (!panel.hidden && !app.maximized) position(panel, panel.offsetLeft, panel.offsetTop);
  }
});
window.addEventListener("nyan-desktop-reset", () => {
  for (const entry of windows.values()) {
    if (entry.app.maximized) continue;
    if (entry.panel.hidden) {
      entry.panel.style.left = "";
      entry.panel.style.top = "";
    } else {
      placeWindow(entry, false);
    }
  }
});
function updateClock() {
  clock.textContent = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit", minute: "2-digit", second: desktopOptions().seconds ? "2-digit" : undefined
  });
}
updateClock();
window.addEventListener("nyan-desktop-options", updateClock);
setInterval(updateClock, 1000);
function refreshOpenNotes(options) {
  const panel = windows.get("Files")?.panel;
  if (panel && !panel.hidden && !document.hidden) {
    panel.querySelector(".content").refreshSavedNotes(options);
  }
}
window.addEventListener("nyan-notes-saved", () => refreshOpenNotes());
document.addEventListener("visibilitychange", () => refreshOpenNotes({ background: true }));
setInterval(() => refreshOpenNotes({ background: true }), 15000);
applyDesktopAppearance();
mountDesktopPet(desktop);
if (isNyanfoxRoute()) openApp(nyanfox, false);
else openApp(notes, false);
document.body.classList.add("desktop-ready");
trackVisit();
window.addEventListener("popstate", () => {
  const browser = windows.get("Nyanfox");
  if (isNyanfoxRoute()) openApp(nyanfox, false);
  else if (browser) syncNyanfox(browser);
  trackVisit();
});
