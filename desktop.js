const desktop = document.querySelector("#desktop");
const shortcuts = document.querySelector("#shortcuts");
const launcher = document.querySelector("#launcher");
const start = document.querySelector("#start");
const tasks = document.querySelector("#tasks");
const clock = document.querySelector("#clock");
const apps = [
  { name: "Catatan", icon: "▤", content: "<h2>Nyan! Selamat datang</h2><textarea aria-label='Isi catatan'>Coba geser jendela ini dari bilah judul.\n\nBuka aplikasi lewat ikon desktop atau Start. Jendela yang diminimalkan bisa dibuka lagi dari taskbar.</textarea>" },
  { name: "Berkas", icon: "▱", content: "<h2>Berkas demo</h2><p>Buka catatan atau lihat pengaturan tampilan.</p><button data-open='Catatan'>Buka Catatan</button> <button data-open='Pengaturan'>Buka Pengaturan</button>" },
  { name: "Pengaturan", icon: "⚙", content: "<h2>Warna desktop</h2><label>Pilih warna latar <input type='color' value='#f8e4ed' aria-label='Warna latar desktop'></label>" },
  { name: "Tentang", icon: "ⓘ", content: "<h2>Nyan Desktop</h2><p>Desktop kecil bertema kucing. Buka Catatan untuk menulis atau Pengaturan untuk mengganti warna latar.</p>" }
];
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
    panel.className = "window";
    panel.tabIndex = -1;
    panel.setAttribute("aria-label", app.name);
    panel.innerHTML = `<header class="titlebar"><h1>${app.icon} ${app.name}</h1><button aria-label="Minimalkan ${app.name}">−</button><button aria-label="Tutup ${app.name}">×</button></header><div class="content">${app.content}</div>`;
    desktop.append(panel);
    const task = document.createElement("button");
    task.textContent = app.name;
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
      document.body.style.background = event.target.value;
    });
    windows.set(app.name, entry);
    const offset = (windows.size - 1) * 26;
    position(panel, innerWidth <= 620 ? 15 : 130 + offset, innerWidth <= 620 ? 94 : 65 + offset);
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
  shortcut.innerHTML = `<span class="glyph" aria-hidden="true">${app.icon}</span><span>${app.name}</span>`;
  shortcut.onclick = () => openApp(app);
  shortcuts.append(shortcut);

  const menuButton = document.createElement("button");
  menuButton.textContent = app.name;
  menuButton.onclick = () => { showMenu(false); openApp(app); };
  launcher.append(menuButton);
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

