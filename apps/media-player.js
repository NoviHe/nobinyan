const tracks = [
  { title: "Boot Melody", src: "/assets/media/boot-melody.wav" },
  { title: "Desktop Afternoon", src: "/assets/media/desktop-afternoon.wav" }
];

export const mediaPlayer = {
  name: "Media Player",
  icon: "media-player",
  windowClass: "media-player-window",
  content: `<audio controls preload="metadata" aria-label="Pemutar musik"></audio>
    <p class="media-player-error" role="status" hidden>Audio gagal diputar. Pilih lagu untuk mencoba lagi.</p>
    <ul class="media-playlist" aria-label="Playlist">${tracks.map(track =>
      `<li><button type="button">${track.title}</button></li>`
    ).join("")}</ul>`,
  mount({ panel }) {
    const audio = panel.querySelector("audio");
    const error = panel.querySelector(".media-player-error");
    const buttons = [...panel.querySelectorAll(".media-playlist button")];

    function selectTrack(index) {
      error.hidden = true;
      audio.src = tracks[index].src;
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    }

    audio.addEventListener("error", () => { error.hidden = false; });
    buttons.forEach((button, index) => {
      button.onclick = () => {
        selectTrack(index);
        audio.play().catch(failure => {
          if (failure.name !== "AbortError") error.hidden = false;
        });
      };
    });
    selectTrack(0);
  },
  unmount({ panel }) {
    panel.querySelector("audio").pause();
  }
};
