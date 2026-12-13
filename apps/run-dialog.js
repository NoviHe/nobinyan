import { notes } from "./notes.js";
import { terminal } from "./terminal.js";
import { openNyanfoxPath } from "./nyanfox.js";

export function createRunDialog(openApp, start) {
  const commands = new Map([
    ["blog", () => openNyanfoxPath(openApp, "/blog")],
    ["projects", () => openNyanfoxPath(openApp, "/projects")],
    ["notes", () => openApp(notes)],
    ["terminal", () => openApp(terminal)]
  ]);
  const dialog = document.createElement("dialog");
  dialog.className = "run-dialog";
  dialog.setAttribute("aria-labelledby", "run-title");
  dialog.innerHTML = `<form>
    <h2 id="run-title">Run…</h2>
    <label for="run-command">Buka</label>
    <input id="run-command" type="text" autofocus required autocomplete="off" spellcheck="false" aria-describedby="run-help">
    <p id="run-help">${[...commands.keys()].join(" · ")}</p>
    <p class="run-error" role="alert" hidden></p>
    <div class="run-actions">
      <button type="button">Batal</button>
      <button type="submit">Buka</button>
    </div>
  </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector("form");
  const input = dialog.querySelector("input");
  const error = dialog.querySelector(".run-error");

  form.onsubmit = event => {
    event.preventDefault();
    const launch = commands.get(input.value.trim().toLowerCase());
    if (!launch) {
      error.textContent = "Perintah tidak dikenal. Pilih salah satu perintah di atas.";
      error.hidden = false;
      input.focus();
      return;
    }
    dialog.close("opened");
    launch();
  };
  input.oninput = () => { error.hidden = true; };
  dialog.querySelector('button[type="button"]').onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    if (dialog.returnValue !== "opened") start.focus();
  });

  return () => {
    form.reset();
    error.hidden = true;
    dialog.returnValue = "";
    dialog.showModal();
  };
}
