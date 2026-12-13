import { setImageWallpaper } from "./desktop-preferences.js";

export const imageViewer = {
  name: "Image Viewer",
  icon: "image",
  windowClass: "image-viewer-window",
  content: `<div class="image-viewer-tools">
    <button type="button" class="image-open">Buka gambar</button>
    <input type="file" accept="image/*" hidden>
    <button type="button" class="image-wallpaper" disabled>Jadikan wallpaper</button>
  </div>
  <p class="image-viewer-status" role="status" hidden></p>
  <figure class="image-viewer" hidden>
    <img>
    <figcaption aria-live="polite"></figcaption>
  </figure>
  <div class="image-viewer-controls" hidden>
    <button type="button" aria-label="Gambar sebelumnya">←</button>
    <button type="button" aria-label="Gambar berikutnya">→</button>
  </div>`,
  mount(entry) {
    const { panel } = entry;
    const image = panel.querySelector(".image-viewer img");
    const figure = image.closest("figure");
    const fileInput = panel.querySelector('input[type="file"]');
    const wallpaperButton = panel.querySelector(".image-wallpaper");
    const status = panel.querySelector(".image-viewer-status");
    const caption = panel.querySelector("figcaption");
    const controls = panel.querySelector(".image-viewer-controls");
    const [previous, next] = controls.querySelectorAll("button");
    let images = [];
    let index = 0;
    let localUrl;
    let request = 0;

    function report(text) {
      status.textContent = text;
      status.hidden = !text;
    }

    function releaseLocalFile() {
      request++;
      if (localUrl) URL.revokeObjectURL(localUrl);
      localUrl = undefined;
    }

    function showImage() {
      const { src, label } = images[index];
      image.alt = label;
      image.src = src;
      figure.hidden = false;
      wallpaperButton.disabled = src !== localUrl;
      caption.textContent = images.length > 1 ? `${label} (${index + 1}/${images.length})` : label;
      controls.hidden = images.length < 2;
    }

    function step(delta) {
      if (images.length < 2) return;
      index = (index + delta + images.length) % images.length;
      showImage();
    }

    entry.showImages = screenshots => {
      releaseLocalFile();
      report("");
      images = screenshots;
      index = 0;
      showImage();
    };
    entry.releaseLocalFile = releaseLocalFile;
    panel.querySelector(".image-open").onclick = () => fileInput.click();
    fileInput.onchange = async () => {
      const [file] = fileInput.files;
      fileInput.value = "";
      if (!file) return;
      const id = ++request;
      const url = URL.createObjectURL(file);
      const preview = new Image();
      preview.src = url;
      try {
        await preview.decode();
        if (id !== request) {
          URL.revokeObjectURL(url);
          return;
        }
        releaseLocalFile();
        localUrl = url;
        images = [{ src: url, label: file.name }];
        index = 0;
        report("");
        showImage();
      } catch {
        URL.revokeObjectURL(url);
        if (id === request) report("Gambar tidak bisa dibuka.");
      }
    };
    wallpaperButton.onclick = async () => {
      const current = localUrl;
      try {
        await image.decode();
        if (!current || current !== localUrl) return;
        const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#f8e4ed";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        report(setImageWallpaper(canvas.toDataURL("image/jpeg", 0.82))
          ? "Wallpaper disimpan di browser ini."
          : "Wallpaper aktif selama sesi ini. Penyimpanan browser tidak tersedia.");
      } catch {
        if (current === localUrl) report("Gambar tidak bisa dijadikan wallpaper.");
      }
    };
    previous.onclick = () => step(-1);
    next.onclick = () => step(1);
    panel.addEventListener("keydown", event => {
      if (images.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    });
  },
  unmount({ releaseLocalFile }) {
    releaseLocalFile();
  }
};
