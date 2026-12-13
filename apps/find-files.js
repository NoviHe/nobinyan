import { files } from "./files.js";
import { notes, showNote } from "./notes.js";
import { requestNotes } from "./notes-api.js";
import { loadProjects } from "./projects-data.js";

export const findFiles = {
  name: "Find Files",
  icon: "find-files",
  windowClass: "find-files-window",
  content: `<form class="find-form">
    <label for="find-query">Nama proyek atau catatan</label>
    <div><input id="find-query" type="search" data-initial-focus required><button type="submit">Cari</button></div>
  </form>
  <p class="find-status" role="status"></p>
  <ul class="find-results"></ul>`,
  mount({ panel }, openApp) {
    const form = panel.querySelector(".find-form");
    const input = form.querySelector("input");
    const status = panel.querySelector(".find-status");
    const results = panel.querySelector("ul");
    let request = 0;

    form.onsubmit = async event => {
      event.preventDefault();
      const query = input.value.trim().toLowerCase();
      if (!query) return;
      const active = ++request;
      status.textContent = "Mencari…";
      results.replaceChildren();
      const [projects, saved] = await Promise.allSettled([loadProjects(), requestNotes()]);
      if (!panel.isConnected || active !== request) return;
      for (const project of projects.value ?? []) {
        if (project.name.toLowerCase().includes(query)) addResult(project.name, "Projects", () => {
          openApp(files).panel.querySelector(".content").openProject(project);
        });
      }
      for (const note of saved.value?.notes ?? []) {
        if (note.name.toLowerCase().includes(query)) addResult(note.name, "Notes", () => showNote(openApp(notes), note));
      }
      const count = results.childElementCount;
      const unavailable = [projects.status === "rejected" && "Projects", saved.status === "rejected" && "Notes"].filter(Boolean);
      status.textContent = (count ? `${count} hasil.` : "Tidak ada hasil.") +
        (unavailable.length ? ` ${unavailable.join(" dan ")} gagal dimuat.` : "");
    };

    function addResult(name, folder, open) {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${folder} · ${name}`;
      button.onclick = open;
      row.append(button);
      results.append(row);
    }
  }
};
