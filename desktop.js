const desktop = document.querySelector("#desktop");
const shortcuts = document.querySelector("#shortcuts");
const launcher = document.querySelector("#launcher");
const launcherItems = document.querySelector("#launcher-items");
const start = document.querySelector("#start");
const tasks = document.querySelector("#tasks");
const clock = document.querySelector("#clock");
const apps = [
  { name: "Notes", title: "Untitled - Notes", icon: "notes", menu: ["File", "Edit", "Search", "Help"], content: "<textarea aria-label='Isi catatan' maxlength='500'>Nyan! Selamat datang di Nyandows98.\n\nAku NoviHe. Ini desktop kecilku di internet. Kalau baru mampir, buka Start → My Profile untuk kenalan, atau tulis sesuatu di Notes ini.</textarea>" },
  { name: "Files", icon: "files", content: "" },
  { name: "Settings", icon: "settings", content: "<h2>Warna desktop</h2><label>Pilih warna latar <input type='color' value='#f8e4ed' aria-label='Warna latar desktop'></label><div class='settings-note-limit'><label><input type='checkbox' id='notes-limit' checked aria-describedby='notes-limit-description'> Batas Notes</label><p id='notes-limit-description'>1 catatan baru dan 2 edit per 3 jam di browser ini.</p></div>" },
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
const notesDevelopment = ["localhost", "127.0.0.1"].includes(location.hostname);
const notesLimitKey = "nyandows98.notes-limit";

function notesLimitEnabled() {
  try {
    return localStorage.getItem(notesLimitKey) !== "off";
  } catch {
    return true;
  }
}

async function requestNotes(input) {
  const options = input
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }
    : { cache: "no-store" };
  const response = await fetch("/api/notes", options);
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("API Notes tidak tersedia di server ini.");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Layanan catatan sedang tidak tersedia.");
  return data;
}
function showNote(entry, note) {
  const { panel, task } = entry;
  const title = note?.name ?? apps[0].title;
  panel.dataset.noteId = note?.id ?? "";
  const editor = panel.querySelector("textarea");
  editor.value = note?.text ?? "";
  editor.readOnly = note?.editable === false;
  panel.querySelector(".notes-dropdown button:last-child").disabled = editor.readOnly;
  panel.querySelector(".note-status").textContent = "";
  panel.querySelector(".window-title").textContent = title;
  panel.setAttribute("aria-label", title);
  task.textContent = title;
}
function setupNotes(panel) {
  const editor = panel.querySelector("textarea");
  const file = panel.querySelector(".notes-file");
  const [newNote, save] = file.querySelectorAll("button");
  const status = document.createElement("p");
  status.className = "note-status";
  status.setAttribute("role", "status");
  editor.after(status);
  panel.dataset.noteId = "";
  newNote.onclick = () => {
    panel.dataset.noteId = "";
    file.open = false;
    showNote(windows.get("Notes"), null);
    editor.focus();
  };
  save.onclick = async () => {
    file.open = false;
    file.querySelector("summary").focus();
    if (!editor.value.trim()) {
      status.textContent = "Tulis sesuatu sebelum menyimpan.";
      return;
    }
    if (editor.readOnly || save.disabled) return;
    save.disabled = true;
    const noteId = panel.dataset.noteId;
    const text = editor.value;
    try {
      const result = await requestNotes({
        action: noteId ? "edit" : "create",
        id: noteId,
        text,
        unlimited: notesDevelopment && !notesLimitEnabled()
      });
      if (panel.isConnected && panel.dataset.noteId === noteId && editor.value === text) {
        showNote(windows.get("Notes"), result.note);
        status.textContent = result.unchanged ? "Tidak ada perubahan untuk disimpan." : "Disimpan di Files → Notes.";
      }
      window.dispatchEvent(new Event("nyan-notes-saved"));
    } catch (error) {
      status.textContent = error.message;
    } finally {
      save.disabled = editor.readOnly;
    }
  };
  panel.addEventListener("focusout", event => {
    if (file.open && !file.contains(event.relatedTarget)) file.open = false;
  });
  file.addEventListener("keydown", event => {
    if (event.key === "Escape" && file.open) {
      file.open = false;
      file.querySelector("summary").focus();
    }
  });
}

function activate(entry) {
  active = entry;
  for (const item of windows.values()) {
    item.panel.classList.toggle("active", item === entry);
    item.task.setAttribute("aria-pressed", String(item === entry));
  }
  if (entry) {
    const notesLimit = entry.panel.querySelector("#notes-limit");
    if (notesLimit) notesLimit.checked = notesLimitEnabled();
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

function renderFiles(content) {
  const gallery = document.createElement("div");
  gallery.className = "files-grid";
  const detail = document.createElement("article");
  detail.className = "project-detail";
  detail.hidden = true;
  const root = document.createElement("div");
  root.className = "files-grid";
  root.innerHTML = '<button type="button" class="project-folder"><span class="folder-preview folder-category" aria-hidden="true"><span class="app-icon files"></span></span>Projects</button><button type="button" class="project-folder"><span class="folder-preview folder-category" aria-hidden="true"><span class="app-icon notes"></span></span>Notes</button>';
  const [projectsFolder, notesFolder] = root.querySelectorAll("button");
  const toolbar = document.createElement("div");
  toolbar.className = "files-toolbar";
  toolbar.innerHTML = '<button type="button">← Files</button>';
  toolbar.hidden = true;
  const notesView = document.createElement("section");
  notesView.className = "project-detail saved-notes";
  notesView.hidden = true;
  gallery.hidden = true;
  content.append(root, toolbar, gallery, notesView, detail);

  function showSection(section, focusTarget) {
    root.hidden = section !== root;
    gallery.hidden = section !== gallery;
    notesView.hidden = section !== notesView;
    detail.hidden = true;
    toolbar.hidden = section === root;
    content.scrollTop = 0;
    focusTarget.focus({ preventScroll: true });
  }

  let notesRequest = 0;
  let notesLoading = false;
  let renderedNotes;
  async function refreshNotes({ background = false } = {}) {
    if (background && notesLoading) return;
    const request = ++notesRequest;
    notesLoading = true;
    let notes;
    try {
      ({ notes } = await requestNotes());
    } catch (error) {
      if (request !== notesRequest || renderedNotes !== undefined) return;
      const message = document.createElement("p");
      message.setAttribute("role", "status");
      message.textContent = error.message;
      notesView.replaceChildren(message);
      return;
    } finally {
      if (request === notesRequest) notesLoading = false;
    }
    if (request !== notesRequest || !content.isConnected) return;
    const snapshot = JSON.stringify(notes);
    if (snapshot === renderedNotes) return;
    renderedNotes = snapshot;

    const focusedButton = notesView.contains(document.activeElement) ? document.activeElement : null;
    const focusedNote = focusedButton?.closest(".saved-note-row")?.dataset.noteId;
    const focusedAction = focusedButton?.classList.contains("saved-note-remove")
      ? ".saved-note-remove"
      : ".saved-note-file";
    notesView.replaceChildren();
    if (!notes.length) {
      const message = document.createElement("p");
      message.textContent = "Belum ada catatan. Simpan dari Notes → File → Save.";
      notesView.append(message);
      return;
    }
    let nextFocus;
    for (const note of notes) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "saved-note-file";
      const icon = document.createElement("span");
      icon.className = "app-icon notes";
      icon.setAttribute("aria-hidden", "true");
      item.append(icon, document.createTextNode(note.name));
      item.onclick = () => {
        showNote(openApp(apps[0]), note);
      };
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "saved-note-remove";
      remove.textContent = "Hapus";
      remove.setAttribute("aria-label", "Hapus " + note.name);
      remove.onclick = async () => {
        remove.disabled = true;
        try {
          await requestNotes({ action: "delete", id: note.id });
          await refreshNotes();
          (notesView.querySelector(".saved-note-file") ?? rootBack).focus();
        } catch (failure) {
          let error = notesView.querySelector(".note-delete-error");
          if (!error) {
            error = document.createElement("p");
            error.className = "note-delete-error";
            error.setAttribute("role", "status");
            notesView.prepend(error);
          }
          error.textContent = failure.message;
          remove.disabled = false;
        }
      };
      const row = document.createElement("div");
      row.className = "saved-note-row";
      row.dataset.noteId = note.id;
      row.append(item);
      if (note.editable) row.append(remove);
      notesView.append(row);
      if (note.id === focusedNote) nextFocus = row.querySelector(focusedAction);
    }
    if (focusedButton) (nextFocus ?? rootBack).focus({ preventScroll: true });
  }

  const rootBack = toolbar.querySelector("button");
  let loadingProjects = false;
  let projectsLoaded = false;
  projectsFolder.onclick = async () => {
    showSection(gallery, rootBack);
    if (loadingProjects || projectsLoaded) return;
    loadingProjects = true;
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.textContent = "Memuat proyek…";
    gallery.replaceChildren(message);
    try {
      const response = await fetch("projects.json");
      if (!response.ok) throw new Error("Projects request failed");
      const projects = await response.json();
      if (!Array.isArray(projects)) throw new Error("Invalid project list");
      gallery.replaceChildren();
      renderProjects(projects);
      projectsLoaded = true;
    } catch {
      message.textContent = "Proyek gagal dimuat. Kembali ke Files lalu buka Projects lagi untuk mencoba ulang.";
      gallery.replaceChildren(message);
    } finally {
      loadingProjects = false;
    }
  };
  notesFolder.onclick = () => {
    refreshNotes();
    showSection(notesView, rootBack);
  };
  rootBack.onclick = () => showSection(root, notesView.hidden ? projectsFolder : notesFolder);
  content.refreshSavedNotes = options => {
    if (!notesView.hidden) return refreshNotes(options);
  };
  function renderProjects(projects) {
    for (const project of projects) {
      const folder = document.createElement("button");
      folder.type = "button";
      folder.className = "project-folder";
      folder.innerHTML = '<span class="folder-preview"><img alt="" loading="lazy"></span><span class="folder-name"></span>';
      folder.querySelector("img").src = project.image;
      folder.querySelector(".folder-name").textContent = project.name;
      folder.onclick = () => {
        const previousScroll = content.scrollTop;
        detail.innerHTML = '<button class="projects-back" type="button">← Kembali ke folder</button><h2></h2><img class="project-cover"><p></p><ul class="project-tech" aria-label="Teknologi"></ul><a class="project-repo" hidden>Lihat repositori GitHub</a>';
        detail.querySelector("h2").textContent = project.name;
        const cover = detail.querySelector("img");
        cover.src = project.image;
        cover.alt = "Tangkapan layar " + project.name;
        detail.querySelector("p").textContent = project.description;
        const tech = detail.querySelector("ul");
        for (const name of project.tech) {
          const tag = document.createElement("li");
          tag.textContent = name;
          tech.append(tag);
        }
        const repository = detail.querySelector("a");
        if (project.repository) {
          repository.href = project.repository;
          repository.hidden = false;
        }
        const back = detail.querySelector("button");
        back.onclick = () => {
          detail.hidden = true;
          gallery.hidden = false;
          toolbar.hidden = false;
          folder.focus({ preventScroll: true });
          content.scrollTop = previousScroll;
        };
        gallery.hidden = true;
        toolbar.hidden = true;
        detail.hidden = false;
        content.scrollTop = 0;
        back.focus({ preventScroll: true });
      };
      gallery.append(folder);
    }
  }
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
      ? `<div class="notes-menu" role="group" aria-label="Notes menu">${app.menu.map(label => label === "File" ? `<details class="notes-file"><summary><u>F</u>ile</summary><div class="notes-dropdown"><button type="button">New</button><button type="button">Save</button></div></details>` : `<button type="button" aria-disabled="true" tabindex="-1"><u>${label[0]}</u>${label.slice(1)}</button>`).join("")}</div>`
      : "";
    panel.innerHTML = `<header class="titlebar"><h1><span class="app-icon ${app.icon}" aria-hidden="true"></span><span class="window-title">${title}</span></h1><button aria-label="Minimalkan ${app.name}">−</button><button aria-label="Tutup ${app.name}">×</button></header>${menu}<div class="content">${app.content}</div>`;
    if (app.name === "Files") {
      panel.classList.add("files-window");
      renderFiles(panel.querySelector(".content"));
    }
    if (app.name === "Notes") setupNotes(panel);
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
    const notesLimit = panel.querySelector("#notes-limit");
    if (notesLimit && !notesDevelopment) notesLimit.closest(".settings-note-limit").hidden = true;
    if (notesLimit && notesDevelopment) {
      notesLimit.checked = notesLimitEnabled();
      notesLimit.onchange = () => {
        try {
          localStorage.setItem(notesLimitKey, notesLimit.checked ? "on" : "off");
        } catch {
          notesLimit.checked = notesLimitEnabled();
          alert("Pengaturan gagal disimpan di browser ini.");
        }
      };
    }
    windows.set(app.name, entry);
    const offset = (windows.size - 1) * 26;
    position(panel, innerWidth <= 620 ? 15 : 130 + offset, innerWidth <= 620 ? 94 : Math.round(desktop.clientHeight * 0.14) + offset);
  }
  activate(entry);
  if (moveFocus) entry.panel.focus();
  return entry;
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
function refreshOpenNotes(options) {
  const panel = windows.get("Files")?.panel;
  if (panel && !panel.hidden && !document.hidden) {
    panel.querySelector(".content").refreshSavedNotes(options);
  }
}
window.addEventListener("nyan-notes-saved", () => refreshOpenNotes());
document.addEventListener("visibilitychange", () => refreshOpenNotes({ background: true }));
setInterval(() => refreshOpenNotes({ background: true }), 15000);
openApp(apps[0], false);