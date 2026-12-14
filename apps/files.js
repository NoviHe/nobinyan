import { loadProjects } from "./projects-data.js";
import { notes as notesApp, showNote } from "./notes.js";
import { requestNotes } from "./notes-api.js";
import { renderJokeCollection } from "./collection.js";
import { imageViewer } from "./image-viewer.js";

export const files = {
  name: "Files",
  icon: "files",
  content: "",
  framed: false,
  windowClass: "files-window",
  mount: ({ panel }, openApp) => renderFiles(panel.querySelector(".content"), openApp)
};

function renderFiles(content, openApp) {
  const gallery = document.createElement("div");
  gallery.className = "files-grid";
  const detail = document.createElement("article");
  detail.className = "project-detail";
  detail.hidden = true;
  const root = document.createElement("div");
  root.className = "files-grid files-root";
  root.innerHTML = '<button type="button" class="project-folder"><span class="folder-preview folder-category" aria-hidden="true"><span class="app-icon files"></span></span>Projects</button><button type="button" class="project-folder"><span class="folder-preview folder-category" aria-hidden="true"><span class="app-icon notes"></span></span>Notes</button><button type="button" class="project-folder"><span class="folder-preview folder-category" aria-hidden="true"><span class="app-icon files"></span></span>Full Colection</button>';
  const [projectsFolder, notesFolder, collectionFolder] = root.querySelectorAll("button");
  const toolbar = document.createElement("div");
  toolbar.className = "files-toolbar";
  toolbar.innerHTML = `<button type="button">← Files</button>
    <button type="button" class="projects-back" hidden>← Kembali ke folder</button>
    <button type="button" class="notes-refresh" aria-label="Muat ulang Notes" title="Muat ulang Notes" hidden>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20 4v5h-5M20 9a8 8 0 1 0 0 6"/>
      </svg>
    </button>`;
  toolbar.hidden = true;
  const notesView = document.createElement("section");
  notesView.className = "project-detail saved-notes";
  notesView.hidden = true;
  gallery.hidden = true;
  const collection = renderJokeCollection(openApp);
  content.append(root, toolbar, gallery, notesView, collection, detail);

  function showSection(section, focusTarget) {
    root.hidden = section !== root;
    gallery.hidden = section !== gallery;
    notesView.hidden = section !== notesView;
    collection.hidden = section !== collection;
    detail.hidden = true;
    toolbar.hidden = section === root;
    notesRefresh.hidden = section !== notesView;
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
    notesRefresh.disabled = true;
    if (renderedNotes === undefined) notesStatus("Memuat catatan…");
    let notes, offline;
    try {
      ({ notes, offline } = await requestNotes());
    } catch (error) {
      if (request === notesRequest && (renderedNotes === undefined || !background)) {
        notesStatus(error.message, renderedNotes !== undefined);
      }
      return;
    } finally {
      if (request === notesRequest) {
        notesLoading = false;
        notesRefresh.disabled = false;
      }
    }
    if (request !== notesRequest || !content.isConnected) return;
    notesView.querySelector(".notes-load-status")?.remove();
    const snapshot = JSON.stringify(notes);
    if (offline && snapshot === renderedNotes) notesStatus("API tidak tersedia. Hanya catatan lokal yang ditampilkan.", true);
    if (snapshot === renderedNotes) return;
    renderedNotes = snapshot;

    const focusedButton = notesView.contains(document.activeElement) ? document.activeElement : null;
    const focusedNote = focusedButton?.closest(".saved-note-row")?.dataset.noteId;
    const focusedAction = focusedButton?.classList.contains("saved-note-remove")
      ? ".saved-note-remove"
      : ".saved-note-file";
    notesView.replaceChildren();
    if (offline) notesStatus("API tidak tersedia. Hanya catatan lokal yang ditampilkan.", true);
    if (!notes.length) {
      const message = document.createElement("p");
      message.textContent = "Belum ada catatan. Simpan dari Notes → File → Save.";
      notesView.append(message);
      if (focusedButton && !notesView.hidden) rootBack.focus({ preventScroll: true });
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
        showNote(openApp(notesApp), note);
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
          window.dispatchEvent(new Event("nyan-recycle-changed"));
          await refreshNotes();
          if (!notesView.hidden) (notesView.querySelector(".saved-note-file") ?? rootBack).focus();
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

  function notesStatus(text, keepList = false) {
    let message = notesView.querySelector(".notes-load-status");
    if (!message) {
      message = document.createElement("p");
      message.className = "notes-load-status";
      message.setAttribute("role", "status");
      if (keepList) notesView.prepend(message);
      else notesView.replaceChildren(message);
    }
    message.textContent = text;
  }

  const [rootBack, projectBack, notesRefresh] = toolbar.querySelectorAll("button");
  notesRefresh.onclick = () => refreshNotes();
  let projectsReady;
  const projectFolders = new Map();
  function showProjects() {
    showSection(gallery, rootBack);
    projectsReady ??= populateProjects();
    return projectsReady;
  }
  async function populateProjects() {
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.textContent = "Memuat proyek…";
    gallery.replaceChildren(message);
    try {
      const projects = await loadProjects();
      gallery.replaceChildren();
      renderProjects(projects);
    } catch {
      message.textContent = "Proyek gagal dimuat. Kembali ke Files lalu buka Projects lagi untuk mencoba ulang.";
      gallery.replaceChildren(message);
      projectsReady = undefined;
    }
  }
  projectsFolder.onclick = showProjects;
  content.openProject = async project => {
    await showProjects();
    if (gallery.isConnected && !gallery.hidden) projectFolders.get(project.slug ?? project.name)?.click();
  };
  notesFolder.onclick = () => {
    refreshNotes();
    showSection(notesView, rootBack);
  };
  collectionFolder.onclick = () => showSection(collection, rootBack);
  rootBack.onclick = () => {
    const folder = !collection.hidden ? collectionFolder : !notesView.hidden ? notesFolder : projectsFolder;
    showSection(root, folder);
  };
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
        detail.innerHTML = '<h2></h2><button type="button" class="project-screenshot"><img class="project-cover" alt=""></button><p></p><ul class="project-tech" aria-label="Teknologi"></ul><a class="project-repo" hidden>Lihat repositori GitHub</a>';
        detail.querySelector("h2").textContent = project.name;
        const cover = detail.querySelector("img");
        cover.src = project.image;
        const screenshot = detail.querySelector(".project-screenshot");
        const label = "Tangkapan layar " + project.name;
        screenshot.setAttribute("aria-label", "Buka tangkapan layar " + project.name);
        screenshot.title = "Buka di Image Viewer";
        screenshot.onclick = () => openApp(imageViewer).showImages([{ src: project.image, label }]);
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

        projectBack.onclick = () => {
          detail.hidden = true;
          gallery.hidden = false;
          projectBack.hidden = true;
          rootBack.hidden = false;
          folder.focus({ preventScroll: true });
          content.scrollTop = previousScroll;
        };
        gallery.hidden = true;
        rootBack.hidden = true;
        projectBack.hidden = false;
        detail.hidden = false;
        content.scrollTop = 0;
        projectBack.focus({ preventScroll: true });
      };
      gallery.append(folder);
      projectFolders.set(project.slug ?? project.name, folder);
    }
  }
}
