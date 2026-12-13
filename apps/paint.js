export const paint = {
  name: "Paint",
  icon: "paint",
  windowClass: "paint-window",
  content: `<div class="paint-toolbar">
    <button type="button" aria-pressed="true">Pensil</button>
    <button type="button" aria-pressed="false">Penghapus</button>
    <label>Warna <input type="color" value="#332444"></label>
    <button type="button" class="paint-export">Simpan PNG</button>
  </div>
  <canvas class="paint-canvas" width="640" height="400" aria-label="Kanvas Paint">Browser ini tidak mendukung kanvas.</canvas>`,
  mount({ panel }) {
    const canvas = panel.querySelector("canvas");
    const context = canvas.getContext("2d");
    const [pencil, eraser, exportButton] = panel.querySelectorAll(".paint-toolbar button");
    const color = panel.querySelector("input[type=color]");
    let erasing = false;
    let activeStroke;

    function selectTool(useEraser) {
      erasing = useEraser;
      pencil.setAttribute("aria-pressed", String(!erasing));
      eraser.setAttribute("aria-pressed", String(erasing));
    }

    pencil.onclick = () => selectTool(false);
    eraser.onclick = () => selectTool(true);
    color.oninput = () => selectTool(false);
    exportButton.onclick = () => {
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "nyandows98-paint.png";
      link.click();
    };

    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.lineCap = "round";
    context.lineJoin = "round";

    function point(event) {
      const bounds = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - bounds.left) * canvas.width / bounds.width,
        y: (event.clientY - bounds.top) * canvas.height / bounds.height
      };
    }

    canvas.addEventListener("pointerdown", event => {
      if (event.button !== 0 || activeStroke) return;
      const start = point(event);
      const ink = erasing ? "#fff" : color.value;
      const width = erasing ? 20 : 4;
      canvas.setPointerCapture(event.pointerId);
      activeStroke = { pointerId: event.pointerId, last: start };
      context.fillStyle = ink;
      context.strokeStyle = ink;
      context.lineWidth = width;
      context.beginPath();
      context.arc(start.x, start.y, width / 2, 0, 2 * Math.PI);
      context.fill();
    });

    canvas.addEventListener("pointermove", event => {
      if (event.pointerId !== activeStroke?.pointerId) return;
      const next = point(event);
      context.beginPath();
      context.moveTo(activeStroke.last.x, activeStroke.last.y);
      context.lineTo(next.x, next.y);
      context.stroke();
      activeStroke.last = next;
    });

    function endStroke(event) {
      if (event.pointerId === activeStroke?.pointerId) activeStroke = undefined;
    }
    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);
    canvas.addEventListener("lostpointercapture", endStroke);
  }
};
