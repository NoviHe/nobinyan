import { requestNotes } from "./notes-api.js";

export const recycleBin = {
  name: "Recycle Bin",
  icon: "recycle-bin",
  windowClass: "recycle-bin-window",
  content: `<p class="recycle-status" role="status">Memuat Recycle Bin…</p>
    <ul class="recycle-list" aria-label="Catatan yang dihapus"></ul>`,
  mount(entry) {
    const { panel } = entry;
    const status = panel.querySelector(".recycle-status");
    const list = panel.querySelector(".recycle-list");
    const lifecycle = new AbortController();
    entry.recycleLifecycle = lifecycle;
    let requestId = 0;

    async function refresh() {
      const request = ++requestId;
      try {
        const { recycledNotes = [], offline } = await requestNotes();
        if (lifecycle.signal.aborted || request !== requestId) return;
        status.textContent = recycledNotes.length ? "Catatan bisa dipulihkan hingga 7 hari." : "Recycle Bin kosong.";
        if (offline) status.textContent = "API tidak tersedia. Hanya Recycle Bin lokal yang ditampilkan.";
        list.replaceChildren();
        for (const note of recycledNotes) {
          const row = document.createElement("li");
          const name = document.createElement("span");
          name.textContent = note.name;
          const restore = document.createElement("button");
          restore.type = "button";
          restore.textContent = "Pulihkan";
          restore.setAttribute("aria-label", "Pulihkan " + note.name);
          restore.onclick = async () => {
            restore.disabled = true;
            try {
              await requestNotes({ action: "restore", id: note.id });
              window.dispatchEvent(new Event("nyan-notes-saved"));
              await refresh();
              if (panel.contains(document.activeElement) || document.activeElement === document.body) {
                (list.querySelector("button") ?? panel).focus();
              }
            } catch (error) {
              status.textContent = error.message;
              restore.disabled = false;
            }
          };
          row.append(name, restore);
          list.append(row);
        }
      } catch (error) {
        if (!lifecycle.signal.aborted && request === requestId) status.textContent = error.message;
      }
    }

    window.addEventListener("nyan-recycle-changed", refresh, { signal: lifecycle.signal });
    refresh();
  },
  unmount({ recycleLifecycle }) {
    recycleLifecycle.abort();
  }
};
