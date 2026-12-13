import { forgetWindowPosition } from "./desktop-preferences.js";

const key = "nyandows98.sticky-notes";
const colors = ["#fff0ab", "#ffcedd", "#c9ebdf", "#ded4fa"];

function readMemos() {
  const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(saved)) throw new Error("Data memo tidak valid.");
  return saved.filter(memo => typeof memo?.id === "string" && typeof memo.text === "string");
}

function changeMemos(change) {
  function commit() {
    const memos = readMemos();
    const saved = change(memos) !== false;
    if (saved) localStorage.setItem(key, JSON.stringify(memos));
    window.dispatchEvent(new Event("nyan-memos-changed"));
    return saved;
  }
  return navigator.locks ? navigator.locks.request(key, commit) : commit();
}

window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) window.dispatchEvent(new Event("nyan-memos-changed"));
});

function showError(status, message) {
  status.hidden = false;
  status.textContent = message;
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
    mount(entry) {
      const { panel, app } = entry;
      const editor = panel.querySelector("textarea");
      const select = panel.querySelector("select");
      const status = panel.querySelector(".sticky-status");
      const close = panel.querySelector(".titlebar button:last-child");
      const remove = panel.querySelector(".sticky-tools button");
      let draft;
      let closeRequested = false;
      let saving = false;
      let deleting = false;

      function sync() {
        if (saving || deleting) return;
        let current;
        try {
          current = readMemos().find(item => item.id === memo.id);
        } catch {
          showError(status, "Memo gagal dibaca. Coba lagi.");
          return;
        }
        if (!current) {
          if (draft) {
            showError(status, "Memo dihapus di tab lain. Salin perubahan sebelum menutup.");
            editor.readOnly = select.disabled = remove.disabled = true;
            entry.beforeClose = () => confirm("Tutup dan buang perubahan yang belum tersimpan?");
          } else {
            close.click();
          }
          return;
        }
        const text = draft?.text ?? current.text;
        if (editor.value !== text) editor.value = text;
        select.value = draft?.color ?? (colors.includes(current.color) ? current.color : colors[0]);
        panel.style.setProperty("--memo-color", select.value);
      }

      async function persist() {
        if (saving || deleting) return;
        saving = true;
        try {
          const saved = await changeMemos(memos => {
            const current = memos.find(item => item.id === memo.id);
            if (!current) return false;
            Object.assign(current, draft);
          });
          status.hidden = true;
          if (saved) draft = undefined;
        } catch {
          showError(status, "Memo gagal disimpan. Coba lagi atau salin isi memo.");
        } finally {
          saving = false;
          if (closeRequested && !draft && !deleting) close.click();
          else sync();
          closeRequested = false;
        }
      }
      editor.oninput = () => {
        draft = { ...draft, text: editor.value };
        persist();
      };
      select.onchange = () => {
        draft = { ...draft, color: select.value };
        panel.style.setProperty("--memo-color", select.value);
        persist();
      };
      entry.beforeClose = () => {
        if (deleting) return false;
        if (!draft && !saving) return true;
        closeRequested = true;
        persist();
        return false;
      };
      remove.onclick = async () => {
        if (deleting) return;
        deleting = true;
        remove.disabled = editor.readOnly = select.disabled = true;
        try {
          await changeMemos(memos => {
            const index = memos.findIndex(item => item.id === memo.id);
            if (index === -1) return false;
            memos.splice(index, 1);
          });
        } catch {
          deleting = remove.disabled = editor.readOnly = select.disabled = false;
          showError(status, "Memo gagal dihapus. Coba lagi.");
          return;
        }
        forgetWindowPosition(app.id);
        entry.beforeClose = undefined;
        close.click();
      };
      entry.memoLifecycle = new AbortController();
      window.addEventListener("nyan-memos-changed", sync, { signal: entry.memoLifecycle.signal });
      queueMicrotask(sync);
    },
    unmount({ memoLifecycle }) {
      memoLifecycle.abort();
    }
  });
}

export const stickyNotes = {
  name: "Sticky Notes",
  icon: "notes",
  windowClass: "sticky-list-window",
  content: '<button type="button" class="sticky-new">Memo baru</button><p class="sticky-empty" role="status"></p><ul class="sticky-list"></ul>',
  mount(entry, openApp) {
    const { panel } = entry;
    entry.memoLifecycle = new AbortController();
    const create = panel.querySelector(".sticky-new");
    const empty = panel.querySelector(".sticky-empty");
    const list = panel.querySelector(".sticky-list");
    function syncMemos() {
      let memos;
      try {
        memos = readMemos();
      } catch {
        showError(empty, "Memo gagal dibaca. Periksa penyimpanan browser.");
        return;
      }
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
    create.onclick = async () => {
      const memo = { id: crypto.randomUUID(), text: "", color: colors[0] };
      try {
        const created = await changeMemos(memos => {
          if (memos.length >= 12) return false;
          memos.unshift(memo);
        });
        if (created && !entry.memoLifecycle.signal.aborted) openMemo(openApp, memo);
      } catch {
        showError(empty, "Memo baru gagal disimpan. Periksa penyimpanan browser.");
      }
    };
    window.addEventListener("nyan-memos-changed", syncMemos, { signal: entry.memoLifecycle.signal });
    syncMemos();
  },
  unmount({ memoLifecycle }) {
    memoLifecycle.abort();
  }
};
