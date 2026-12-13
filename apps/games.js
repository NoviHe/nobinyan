import { pixelPuzzle } from "./pixel-puzzle.js";

const icons = ["notes", "files", "settings", "nyanfox", "paint", "media-player"];
const labels = ["Notes", "Files", "Settings", "Nyanfox", "Paint", "Media Player"];
const bestKey = "nyandows98.memory-best";

const memoryMatch = {
  name: "Memory Match",
  icon: "pixel-puzzle",
  windowClass: "memory-window",
  content: `<div class="memory-board" role="group" aria-label="Papan Memory Match">${icons.concat(icons).map(() =>
    '<button type="button"><span class="app-icon" aria-hidden="true"></span></button>'
  ).join("")}</div>
  <p class="memory-status" role="status"></p><button type="button" class="memory-reset">Main ulang</button>`,
  mount(entry) {
    const { panel } = entry;
    const tiles = [...panel.querySelectorAll(".memory-board button")];
    const status = panel.querySelector(".memory-status");
    let deck, first, matches, moves, timeout;
    let best = 0;
    try { best = Number(localStorage.getItem(bestKey)) || 0; } catch {}

    function show(index, visible) {
      const tile = tiles[index];
      tile.classList.toggle("memory-revealed", visible);
      tile.querySelector("span").className = "app-icon" + (visible ? " " + icons[deck[index]] : "");
      tile.setAttribute("aria-label", `Kartu ${index + 1}${visible ? ", " + labels[deck[index]] : ""}`);
      tile.setAttribute("aria-pressed", String(visible));
    }

    function report() {
      status.textContent = (matches === icons.length ? "Selesai! " : "") +
        `Percobaan: ${moves}` + (best ? ` · Rekor: ${best}` : "");
    }

    function reset() {
      clearTimeout(timeout);
      timeout = undefined;
      deck = [...icons.keys(), ...icons.keys()];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      first = undefined;
      matches = 0;
      moves = 0;
      tiles.forEach((tile, index) => { tile.removeAttribute("aria-disabled"); show(index, false); });
      report();
    }

    tiles.forEach((tile, index) => {
      tile.onclick = () => {
        if (timeout || first === index || tile.hasAttribute("aria-disabled")) return;
        show(index, true);
        if (first === undefined) {
          first = index;
          return;
        }
        const previous = first;
        first = undefined;
        moves++;
        if (deck[previous] === deck[index]) {
          tiles[previous].setAttribute("aria-disabled", "true");
          tile.setAttribute("aria-disabled", "true");
          matches++;
          if (matches === icons.length && (!best || moves < best)) {
            best = moves;
            try { localStorage.setItem(bestKey, String(best)); } catch {}
          }
        } else {
          timeout = setTimeout(() => {
            show(previous, false);
            show(index, false);
            timeout = undefined;
          }, 650);
        }
        report();
      };
    });
    panel.querySelector(".memory-reset").onclick = reset;
    entry.stopMemory = () => clearTimeout(timeout);
    reset();
  },
  unmount({ stopMemory }) {
    stopMemory();
  }
};

export const games = {
  name: "Games",
  icon: "pixel-puzzle",
  content: '<div class="games-list"><button type="button">Pixel Puzzle</button><button type="button">Memory Match</button></div>',
  mount({ panel }, openApp) {
    const [puzzle, memory] = panel.querySelectorAll(".games-list button");
    puzzle.onclick = () => openApp(pixelPuzzle);
    memory.onclick = () => openApp(memoryMatch);
  }
};
