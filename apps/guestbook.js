import { requestCommunity } from "./community-api.js";

export async function requestGuestbook(input, token) {
  const remote = await requestCommunity("guestbook", input, token ? { Authorization: "Bearer " + token } : {});
  const key = "nyandows98.offline-guestbook";
  if (!input) {
    const entries = JSON.parse(localStorage.getItem(key) ?? "[]");
    return { entries: [...entries, ...(remote?.entries ?? [])] };
  }
  if (remote) return remote;
  if (input.action !== "submit") throw new Error("Moderasi memerlukan koneksi ke API.");
  const entries = JSON.parse(localStorage.getItem(key) ?? "[]");
  const name = input.name.trim();
  const message = input.message.trim();
  if (!name || name.length > 40 || !message || message.length > 300) throw new Error("Nama atau salam tidak valid.");
  const entry = { name, message: "[Lokal] " + message, createdAt: new Date().toISOString() };
  entries.unshift(entry);
  localStorage.setItem(key, JSON.stringify(entries.slice(0, 30)));
  return { entry };
}

export const guestbook = {
  name: "Guestbook",
  icon: "notes",
  windowClass: "guestbook-window",
  content: `<form class="guest-form">
    <label>Nama <input name="name" maxlength="40" required></label>
    <label>Salam <textarea name="message" maxlength="300" required></textarea></label>
    <button type="submit">Kirim salam</button>
  </form>
  <p class="guest-status" role="status">Salam tampil setelah disetujui.</p>
  <ul class="guest-public" aria-label="Salam yang disetujui"></ul>
  <details class="guest-moderation"><summary>Moderasi</summary>
    <form class="guest-admin"><label>Token moderator <input type="password" autocomplete="off"></label>
      <button type="submit">Lihat antrean</button>
    </form>
    <p class="guest-admin-status" role="status"></p>
    <ul class="guest-pending" aria-label="Antrean moderasi"></ul>
  </details>`,
  mount({ panel }) {
    const form = panel.querySelector(".guest-form");
    const status = panel.querySelector(".guest-status");
    const admin = panel.querySelector(".guest-admin");
    const adminStatus = panel.querySelector(".guest-admin-status");
    const tokenInput = admin.querySelector("input");
    const approved = panel.querySelector(".guest-public");
    const pending = panel.querySelector(".guest-pending");
    const submit = form.querySelector("button");

    function render(list, entries, actions) {
      list.replaceChildren(...entries.map(entry => {
        const item = document.createElement("li");
        const name = document.createElement("strong");
        const message = document.createElement("p");
        name.textContent = entry.name;
        message.textContent = entry.message;
        item.append(name, message);
        if (actions) item.append(...actions(entry));
        return item;
      }));
    }

    async function refresh() {
      try {
        const { entries = [] } = await requestGuestbook();
        render(approved, entries);
      } catch (error) {
        status.textContent = error.message;
      }
    }

    form.onsubmit = async event => {
      event.preventDefault();
      const values = new FormData(form);
      submit.disabled = true;
      try {
        const result = await requestGuestbook({ action: "submit", name: values.get("name"), message: values.get("message") });
        form.reset();
        status.textContent = result.entry ? "Salam disimpan di browser ini. Tidak dikirim ke publik." : "Salam masuk antrean moderasi.";
        if (result.entry) await refresh();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        submit.disabled = false;
      }
    };

    async function moderate(token) {
      try {
        const { entries = [] } = await requestGuestbook({ action: "pending" }, token);
        adminStatus.textContent = entries.length ? `${entries.length} salam menunggu.` : "Antrean kosong.";
        render(pending, entries, entry => ["approve", "reject"].map(action => {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = action === "approve" ? "Setujui" : "Tolak";
          button.onclick = async () => {
            const buttons = [...button.parentElement.querySelectorAll("button")];
            buttons.forEach(item => { item.disabled = true; });
            try {
              await requestGuestbook({ action, id: entry.id }, token);
              await Promise.all([moderate(token), refresh()]);
            } catch (error) {
              adminStatus.textContent = error.message;
              buttons.forEach(item => { item.disabled = false; });
            }
          };
          return button;
        }));
      } catch (error) {
        pending.replaceChildren();
        adminStatus.textContent = error.message;
      }
    }

    admin.onsubmit = event => {
      event.preventDefault();
      moderate(tokenInput.value.trim());
    };
    refresh();
  }
};
