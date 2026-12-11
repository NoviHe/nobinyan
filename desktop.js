const desktop = document.querySelector("#desktop");
const shortcuts = document.querySelector("#shortcuts");
const launcher = document.querySelector("#launcher");
const launcherItems = document.querySelector("#launcher-items");
const start = document.querySelector("#start");
const tasks = document.querySelector("#tasks");
const clock = document.querySelector("#clock");
const apps = [
  { name: "Notes", title: "Untitled - Notes", icon: "notes", menu: ["File", "Edit", "Search", "Help"], content: "<textarea aria-label='Isi catatan'>Nyan! Selamat datang\n\nCoba geser jendela ini dari bilah judul.\n\nBuka aplikasi lewat ikon desktop atau Start. Jendela yang diminimalkan bisa dibuka lagi dari taskbar.</textarea>" },
  { name: "Files", icon: "files", content: "<h2>Berkas demo</h2><p>Buka catatan atau lihat pengaturan tampilan.</p><button data-open='Notes'>Buka Notes</button> <button data-open='Settings'>Buka Settings</button>" },
  { name: "Settings", icon: "settings", content: "<h2>Warna desktop</h2><label>Pilih warna latar <input type='color' value='#f8e4ed' aria-label='Warna latar desktop'></label>" },
  { name: "About", icon: "about", content: "<h2>Nyan Desktop</h2><p>Desktop kecil bertema kucing. Buka Notes untuk menulis atau Settings untuk mengganti warna latar.</p>" }
];
const profile = {
  name: "My Profile",
  icon: "profile",
  content: `<div class="profile-card">
    <div class="profile-identity">
      <img src="plenger.gif" alt="Kucing plenger" width="72" height="72">
      <div><h2>NoviHe</h2><span>(@herlambang.saja)</span></div>
    </div>
    <ul class="profile-info">
      <li><svg class="profile-icon" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"/></svg><a href="mailto:claywhoami6@gmail.com">claywhoami6@gmail.com</a></li>
      <li><svg class="profile-icon" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"/></svg>/home/earth</li>
      <li><svg class="profile-icon" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0M12 12.75h.008v.008H12v-.008Z"/></svg>vibecoder</li>
    </ul>
    <a class="profile-link" href="https://novihe.my.id">Visit Profile</a>
  </div>`
};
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
    entry.panel.hidden = false;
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

function openApp(app, moveFocus = true) {
  let entry = windows.get(app.name);
  if (!entry) {
    const panel = document.createElement("section");
    const title = app.title ?? app.name;
    panel.className = "window";
    panel.tabIndex = -1;
    panel.setAttribute("aria-label", title);
    const menu = app.menu
      ? `<div class="notes-menu" role="group" aria-label="Notes menu">${app.menu.map(label => `<button type="button" aria-disabled="true" tabindex="-1"><u>${label[0]}</u>${label.slice(1)}</button>`).join("")}</div>`
      : "";
    panel.innerHTML = `<header class="titlebar"><h1><span class="app-icon ${app.icon}" aria-hidden="true"></span>${title}</h1><button aria-label="Minimalkan ${app.name}">−</button><button aria-label="Tutup ${app.name}">×</button></header>${menu}<div class="content">${app.content}</div>`;
    desktop.append(panel);
    const task = document.createElement("button");
    task.textContent = title;
    tasks.append(task);
    entry = { panel, task };
    const bar = panel.querySelector(".titlebar");
    const [min, close] = bar.querySelectorAll("button");
    min.onclick = () => minimize(entry);
    close.onclick = () => {
      panel.remove();
      task.remove();
      windows.delete(app.name);
      activateTop();
      (active?.panel ?? shortcuts.querySelector("button")).focus();
    };
    task.onclick = () => entry === active ? minimize(entry) : openApp(app);
    panel.addEventListener("pointerdown", () => activate(entry));
    bar.addEventListener("pointerdown", event => {
      if (event.button !== 0 || event.target.closest("button")) return;
      const dx = event.clientX - panel.offsetLeft;
      const dy = event.clientY - panel.offsetTop;
      bar.setPointerCapture(event.pointerId);
      bar.onpointermove = move => position(panel, move.clientX - dx, move.clientY - dy);
    });
    bar.addEventListener("lostpointercapture", () => { bar.onpointermove = null; });
    panel.querySelectorAll("[data-open]").forEach(button => {
      button.onclick = () => openApp(apps.find(item => item.name === button.dataset.open));
    });
    panel.querySelector("input[type=color]")?.addEventListener("input", event => {
      document.body.style.setProperty("--wallpaper-tint", event.target.value);
    });
    windows.set(app.name, entry);
    const offset = (windows.size - 1) * 26;
    position(panel, innerWidth <= 620 ? 15 : 130 + offset, innerWidth <= 620 ? 94 : Math.round(desktop.clientHeight * 0.14) + offset);
  }
  activate(entry);
  if (moveFocus) entry.panel.focus();
}

function showMenu(show) {
  launcher.hidden = !show;
  start.setAttribute("aria-expanded", String(show));
}
for (const app of apps) {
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
start.onclick = () => {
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
  for (const { panel } of windows.values()) {
    if (!panel.hidden) position(panel, panel.offsetLeft, panel.offsetTop);
  }
});
function updateClock() {
  clock.textContent = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}
updateClock();
setInterval(updateClock, 1000);
openApp(apps[0], false);
