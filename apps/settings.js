import { defaultWallpaper, desktopOptions, desktopTheme, hasImageWallpaper, resetDesktopPreferences, setDesktopOption, setDesktopTheme, setImageWallpaper, setWallpaper, wallpaper } from "./desktop-preferences.js";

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
  title: "Control Panel",
  icon: "settings",
  mount: setupSettings,
  activate: syncSettings,
  content: `<h2>Tampilan desktop</h2>
    <p><label>Tema <select class="desktop-theme"><option value="light">Terang</option><option value="dark">Gelap retro</option></select></label></p>
    <label>Pilih warna latar <input type="color" value="${defaultWallpaper}" aria-label="Warna latar desktop"></label>
    <p><button type="button" class="remove-wallpaper" disabled>Hapus gambar wallpaper</button></p>
    <fieldset class="desktop-options"><legend>Desktop</legend>
      <label><input type="checkbox" name="pet"> Tampilkan kucing</label>
      <label><input type="checkbox" name="sounds"> Suara Start dan buka jendela</label>
      <label><input type="checkbox" name="seconds"> Tampilkan detik pada jam</label>
    </fieldset>
    <p><button type="button" class="reset-desktop">Reset desktop</button></p>
    <div class="settings-note-limit">
      <label><input type="checkbox" id="notes-limit" checked aria-describedby="notes-limit-description"> Batas Notes</label>
      <p id="notes-limit-description">1 catatan baru dan 2 edit per 3 jam di browser ini.</p>
    </div>`
};

function syncSettings({ panel }) {
  panel.querySelector("input[type=color]").value = wallpaper();
  panel.querySelector(".desktop-theme").value = desktopTheme();
  panel.querySelector(".remove-wallpaper").disabled = !hasImageWallpaper();
  const options = desktopOptions();
  for (const input of panel.querySelectorAll(".desktop-options input")) input.checked = options[input.name];
  panel.querySelector("#notes-limit").checked = notesLimitEnabled();
}

function setupSettings({ panel }) {
  const colorInput = panel.querySelector("input[type=color]");
  colorInput.addEventListener("input", event => {
    document.body.style.setProperty("--wallpaper-tint", event.target.value);
  });
  colorInput.addEventListener("change", () => setWallpaper(colorInput.value));
  const theme = panel.querySelector(".desktop-theme");
  theme.onchange = () => setDesktopTheme(theme.value);
  for (const input of panel.querySelectorAll(".desktop-options input")) {
    input.onchange = () => setDesktopOption(input.name, input.checked);
  }
  panel.querySelector(".remove-wallpaper").onclick = () => {
    setImageWallpaper("");
    syncSettings({ panel });
  };
  panel.querySelector(".reset-desktop").onclick = () => {
    resetDesktopPreferences();
    syncSettings({ panel });
    window.dispatchEvent(new Event("nyan-desktop-reset"));
  };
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
