export const notesDevelopment = ["localhost", "127.0.0.1"].includes(location.hostname);
const notesLimitKey = "nyandows98.notes-limit";

export function notesLimitEnabled() {
  try {
    return localStorage.getItem(notesLimitKey) !== "off";
  } catch {
    return true;
  }
}

export const settings = {
  name: "Settings",
  icon: "settings",
  mount: setupSettings,
  activate: syncSettings,
  content: `<h2>Warna desktop</h2>
    <label>Pilih warna latar <input type="color" value="#f8e4ed" aria-label="Warna latar desktop"></label>
    <div class="settings-note-limit">
      <label><input type="checkbox" id="notes-limit" checked aria-describedby="notes-limit-description"> Batas Notes</label>
      <p id="notes-limit-description">1 catatan baru dan 2 edit per 3 jam di browser ini.</p>
    </div>`
};

function syncSettings({ panel }) {
  panel.querySelector("#notes-limit").checked = notesLimitEnabled();
}

function setupSettings({ panel }) {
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
}
