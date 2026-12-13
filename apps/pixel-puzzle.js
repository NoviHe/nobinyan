const size = 3;
const empty = size * size - 1;
const solved = board => board.every((tile, index) => tile === index);

function neighbors(index) {
  const row = Math.floor(index / size);
  const column = index % size;
  return [
    ...(column > 0 ? [index - 1] : []),
    ...(column < size - 1 ? [index + 1] : []),
    ...(row > 0 ? [index - size] : []),
    ...(row < size - 1 ? [index + size] : [])
  ];
}

function shuffledBoard() {
  const board = Array.from({ length: size * size }, (_, index) => index);
  let blank = empty;
  let previous = -1;
  for (let step = 0; step < 36; step++) {
    const options = neighbors(blank).filter(index => index !== previous);
    const next = options[Math.floor(Math.random() * options.length)];
    [board[blank], board[next]] = [board[next], board[blank]];
    previous = blank;
    blank = next;
  }
  if (solved(board)) [board[empty], board[empty - 1]] = [board[empty - 1], board[empty]];
  return board;
}

export const pixelPuzzle = {
  name: "Pixel Puzzle",
  icon: "pixel-puzzle",
  windowClass: "pixel-puzzle-window",
  content: `<p>Geser keping di sebelah kotak kosong untuk menyusun gambar.</p>
    <div class="puzzle-board" role="group" aria-label="Papan Pixel Puzzle">
      ${Array.from({ length: size * size }, () => '<button type="button"></button>').join("")}
    </div>
    <div class="puzzle-footer"><p role="status"></p><button type="button" class="puzzle-shuffle">Acak ulang</button></div>`,
  mount({ panel }) {
    const board = panel.querySelector(".puzzle-board");
    const cells = [...board.querySelectorAll("button")];
    const status = panel.querySelector(".puzzle-footer p");
    let tiles;
    let moves;

    function render() {
      const finished = solved(tiles);
      const movable = neighbors(tiles.indexOf(empty));
      tiles.forEach((tile, index) => {
        const cell = cells[index];
        const blank = tile === empty && !finished;
        cell.classList.toggle("puzzle-blank", blank);
        cell.style.backgroundPosition = `${tile % size * 50}% ${Math.floor(tile / size) * 50}%`;
        cell.setAttribute("aria-label", blank ? "Kotak kosong" : `Keping ${tile + 1}`);
        cell.setAttribute("aria-disabled", String(finished || !movable.includes(index)));
      });
      status.textContent = finished ? `Selesai dalam ${moves} langkah!` : `Langkah: ${moves}`;
    }

    function move(index) {
      const blank = tiles.indexOf(empty);
      if (solved(tiles) || !neighbors(blank).includes(index)) return;
      [tiles[blank], tiles[index]] = [tiles[index], tiles[blank]];
      moves++;
      render();
    }

    function reset() {
      tiles = shuffledBoard();
      moves = 0;
      render();
    }

    cells.forEach((cell, index) => { cell.onclick = () => move(index); });
    panel.querySelector(".puzzle-shuffle").onclick = reset;
    reset();
  }
};
