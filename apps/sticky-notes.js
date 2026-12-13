import { forgetWindowPosition } from "./desktop-preferences.js";

const key = "nyandows98.sticky-notes";
const colors = ["#fff0ab", "#ffcedd", "#c9ebdf", "#ded4fa"];
let memos = [];
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(saved)) memos = saved.filter(memo => typeof memo?.id === "string" && typeof memo.text === "string");
} catch {
  // Memo tetap bisa digunakan selama halaman terbuka.
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(memos));
    return true;
  } catch {
    return false;
  }
}

function openMemo(openApp, memo) {
  openApp({
    id: "sticky-" + memo.id,
    name: "Memo",
    icon: "notes",
    windowClass: "sticky-memo-window",
    content: `<textarea aria-label="Isi memo" maxlength="500" data-initial-focus></textarea>
      <div class="sticky-tools"><label>Warna <select>${colors.map((color, index) =>
        `<option value="${color}">${["Kuning", "Merah muda", "Hijau", "Ungu"][index]}</option>`
      ).join("")}</select></label><button type="button">Hapus memo</button></div><p class="sticky-status" role="status" hidden></p>`,
    mount({ panel, app }) {
      const editor = panel.querySelector("textarea");
      const select = panel.querySelector("select");
      const status = panel.querySelector(".sticky-status");
      editor.value = memo.text;
      select.value = colors.includes(memo.color) ? memo.color : colors[0];
      panel.style.setProperty("--memo-color", select.value);
      function persist() {
        status.hidden = save();
        if (!status.hidden) status.textContent = "Memo hanya tersimpan selama sesi ini.";
      }
      editor.oninput = () => {
        memo.text = editor.value;
        persist();
        window.dispatchEvent(new Event("nyan-memos-changed"));
      };
      select.onchange = () => {
        memo.color = select.value;
        panel.style.setProperty("--memo-color", memo.color);
        persist();
      };
      panel.querySelector(".sticky-tools button").onclick = () => {
        memos = memos.filter(item => item.id !== memo.id);
        save();
        forgetWindowPosition(app.id);
        window.dispatchEvent(new Event("nyan-memos-changed"));
        panel.querySelector(".titlebar button:last-child").click();
      };
    }
  });
}

export const stickyNotes = {
  name: "Sticky Notes",
  icon: "notes",
  windowClass: "sticky-list-window",
  content: '<button type="button" class="sticky-new">Memo baru</button><p class="sticky-empty"></p><ul class="sticky-list"></ul>',
  mount(entry, openApp) {
    const { panel } = entry;
    entry.memoLifecycle = new AbortController();
    const create = panel.querySelector(".sticky-new");
    const empty = panel.querySelector(".sticky-empty");
    const list = panel.querySelector(".sticky-list");
    function syncMemos() {
      create.disabled = memos.length >= 12;
      empty.hidden = memos.length > 0;
      empty.textContent = "Belum ada memo.";
      list.replaceChildren(...memos.map(memo => {
        const row = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = memo.text.trim().split("\n")[0].slice(0, 45) || "Memo kosong";
        button.onclick = () => openMemo(openApp, memo);
        row.append(button);
        return row;
      }));
    }
    create.onclick = () => {
      if (memos.length >= 12) return;
      const memo = { id: crypto.randomUUID(), text: "", color: colors[0] };
      memos.unshift(memo);
      save();
      syncMemos();
      openMemo(openApp, memo);
    };
    window.addEventListener("nyan-memos-changed", syncMemos, { signal: entry.memoLifecycle.signal });
    syncMemos();
  },
  unmount({ memoLifecycle }) {
    memoLifecycle.abort();
  }
};
