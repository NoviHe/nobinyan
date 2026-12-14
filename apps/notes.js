import { notesDevelopment, notesLimitEnabled } from "./settings.js";
import { requestNotes } from "./notes-api.js";

export const notes = {
  name: "Notes",
  title: "Untitled - Notes",
  icon: "notes",
  framed: false,
  mount: setupNotes,
  content: `<textarea aria-label="Isi catatan" maxlength="500">Nyan! Selamat datang di Nyandows98.

Aku NoviHe. Ini desktop kecilku di internet. Kalau baru mampir, buka Start → My Profile untuk kenalan, atau tulis sesuatu di Notes ini.</textarea>`,
  menu: `<div class="notes-menu" role="group" aria-label="Notes menu">
    <details class="notes-file">
      <summary><u>F</u>ile</summary>
      <div class="notes-dropdown">
        <button type="button">New</button>
        <button type="button">Save</button>
      </div>
    </details>
    ${["Edit", "Search", "Help"].map(label =>
      `<button type="button" aria-disabled="true" tabindex="-1"><u>${label[0]}</u>${label.slice(1)}</button>`
    ).join("")}
  </div>`
};

export function showNote(entry, note) {
  const { panel, task } = entry;
  const title = note?.name ?? notes.title;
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
function setupNotes(entry) {
  const { panel } = entry;
  const editor = panel.querySelector("textarea");
  const file = panel.querySelector(".notes-file");
  const [newNote, save] = file.querySelectorAll("button");
  const status = document.createElement("p");
  status.className = "note-status";
  status.setAttribute("role", "status");
  editor.after(status);
  const visibility = document.createElement("p");
  visibility.id = "notes-visibility";
  visibility.className = "note-status";
  visibility.textContent = "Catatan yang dikirim ke server bisa dibaca siapa saja.";
  status.after(visibility);
  editor.setAttribute("aria-describedby", visibility.id);
  panel.dataset.noteId = "";
  newNote.onclick = () => {
    panel.dataset.noteId = "";
    file.open = false;
    showNote(entry, null);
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
        showNote(entry, result.note);
        status.textContent = result.local ? "Catatan disimpan di browser ini." : result.unchanged ? "Tidak ada perubahan untuk disimpan." : "Disimpan di Files → Notes.";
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
