const storageKey = "nyandows98.desktop";
const imageKey = "nyandows98.wallpaper-image";
export const defaultWallpaper = "#f8e4ed";
let preferences = {};
let imageWallpaper = "";

try {
  preferences = JSON.parse(localStorage.getItem(storageKey)) ?? {};
  const image = localStorage.getItem(imageKey);
  if (/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(image ?? "")) imageWallpaper = image;
} catch {
  // Preferensi tetap bisa dipakai selama halaman ini terbuka.
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(preferences));
  } catch {
    // Jika penyimpanan diblokir, pertahankan perubahan di memori.
  }
}

export function wallpaper() {
  const color = preferences.wallpaper;
  return typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color) ? color : defaultWallpaper;
}

export function setWallpaper(color) {
  preferences = { ...preferences, wallpaper: color };
  save();
}

export function desktopTheme() {
  return preferences.theme === "dark" ? "dark" : "light";
}

export function desktopOptions() {
  return { pet: preferences.pet !== false, sounds: preferences.sounds === true, seconds: preferences.seconds === true };
}

export function setDesktopOption(key, value) {
  preferences = { ...preferences, [key]: value };
  save();
  window.dispatchEvent(new Event("nyan-desktop-options"));
}

export function setDesktopTheme(theme) {
  preferences = { ...preferences, theme };
  save();
  applyDesktopAppearance();
}

export function hasImageWallpaper() {
  return Boolean(imageWallpaper);
}

export function setImageWallpaper(image) {
  imageWallpaper = image;
  applyDesktopAppearance();
  try {
    if (image) localStorage.setItem(imageKey, image);
    else localStorage.removeItem(imageKey);
    return true;
  } catch {
    return false;
  }
}

export function applyDesktopAppearance() {
  document.documentElement.dataset.theme = desktopTheme();
  document.body.style.setProperty("--wallpaper-tint", wallpaper());
  if (imageWallpaper) document.body.style.setProperty("--wallpaper-image", `url("${imageWallpaper}")`);
  else document.body.style.removeProperty("--wallpaper-image");
  document.body.classList.toggle("has-image-wallpaper", Boolean(imageWallpaper));
}

export function windowPosition(key) {
  const point = preferences.positions?.[key];
  return Number.isFinite(point?.x) && Number.isFinite(point?.y) ? point : null;
}

export function setWindowPosition(key, x, y) {
  preferences = { ...preferences, positions: { ...preferences.positions, [key]: { x, y } } };
  save();
}

export function forgetWindowPosition(key) {
  if (!preferences.positions || !Object.hasOwn(preferences.positions, key)) return;
  delete preferences.positions[key];
  save();
}

export function resetDesktopPreferences() {
  preferences = {};
  save();
  setImageWallpaper("");
  window.dispatchEvent(new Event("nyan-desktop-options"));
}
