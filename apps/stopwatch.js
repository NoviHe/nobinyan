function formatTime(milliseconds) {
  const tenths = Math.floor(milliseconds / 100);
  const minutes = String(Math.floor(tenths / 600)).padStart(2, "0");
  const seconds = String(Math.floor(tenths / 10) % 60).padStart(2, "0");
  return `${minutes}:${seconds}.${tenths % 10}`;
}

export const stopwatch = {
  name: "Stopwatch",
  icon: "stopwatch",
  windowClass: "stopwatch-window",
  content: `<p class="stopwatch-time" role="timer" aria-label="Waktu berlalu">00:00.0</p>
    <button type="button" data-start>Mulai</button>
    <button type="button" data-lap disabled>Catat lap</button>
    <button type="button" data-reset>Reset</button>
    <ol class="stopwatch-laps" aria-label="Waktu tiap lap"></ol>`,
  mount(entry) {
    const { panel } = entry;
    const display = panel.querySelector(".stopwatch-time");
    const laps = panel.querySelector(".stopwatch-laps");
    const start = panel.querySelector("[data-start]");
    const lap = panel.querySelector("[data-lap]");
    let elapsed = 0;
    let lastLap = 0;
    let startedAt = null;
    const now = () => elapsed + (startedAt === null ? 0 : performance.now() - startedAt);
    const render = () => { display.textContent = formatTime(now()); };

    start.onclick = () => {
      if (startedAt === null) {
        startedAt = performance.now();
        entry.stopwatchInterval = setInterval(render, 100);
      } else {
        elapsed = now();
        startedAt = null;
        clearInterval(entry.stopwatchInterval);
      }
      lap.disabled = startedAt === null;
      start.textContent = lap.disabled ? "Lanjut" : "Jeda";
      render();
    };
    lap.onclick = () => {
      const total = now();
      const row = document.createElement("li");
      row.textContent = formatTime(total - lastLap);
      laps.append(row);
      lastLap = total;
    };
    panel.querySelector("[data-reset]").onclick = () => {
      clearInterval(entry.stopwatchInterval);
      startedAt = null;
      elapsed = lastLap = 0;
      laps.replaceChildren();
      lap.disabled = true;
      start.textContent = "Mulai";
      render();
    };
  },
  unmount(entry) {
    clearInterval(entry.stopwatchInterval);
  }
};
