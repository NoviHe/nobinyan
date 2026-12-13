import { randomUUID, timingSafeEqual } from "node:crypto";
import { createRedisStore } from "./notes.js";

function validAdmin(request, token) {
  if (!token) return false;
  const wanted = Buffer.from("Bearer " + token);
  const provided = Buffer.from(request.headers.get("authorization") ?? "");
  return provided.length === wanted.length && timingSafeEqual(provided, wanted);
}

export function createGuestbookHandler(store, { development = false, token = process.env.NYAN_GUESTBOOK_ADMIN_TOKEN } = {}) {
  const response = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  return async request => {
    try {
      if (request.method === "GET") {
        const state = JSON.parse(await store.read() ?? "{}");
        return response(200, { entries: state.public ?? [] });
      }
      if (request.method !== "POST") return response(405, { error: "Metode tidak didukung." });
      if (request.headers.get("sec-fetch-site") === "cross-site" ||
          request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        return response(403, { error: "Permintaan ditolak." });
      }
      const text = await request.text();
      if (text.length > 4096) return response(400, { error: "Permintaan terlalu besar." });
      let input;
      try { input = JSON.parse(text); } catch { return response(400, { error: "JSON tidak valid." }); }
      const action = input?.action;
      if (!["submit", "pending", "approve", "reject"].includes(action)) {
        return response(400, { error: "Aksi Guestbook tidak valid." });
      }
      if (action !== "submit" && !development && !validAdmin(request, token)) {
        return response(403, { error: "Token moderator tidak valid atau belum dikonfigurasi." });
      }
      const name = typeof input.name === "string" ? input.name.trim() : "";
      const message = typeof input.message === "string" ? input.message.trim() : "";
      if (action === "submit" && (!name || name.length > 40 || !message || message.length > 300)) {
        return response(400, { error: "Nama harus 1–40 karakter dan salam 1–300 karakter." });
      }
      for (let attempt = 0; attempt < 5; attempt++) {
        const before = await store.read();
        const state = JSON.parse(before ?? "{}");
        state.pending ??= [];
        state.public ??= [];
        if (action === "pending") return response(200, { entries: state.pending });

        if (action === "submit") {
          if (state.pending.some(entry => entry.name === name && entry.message === message)) {
            return response(200, { pending: true });
          }
          if (state.pending.length >= 50) return response(429, { error: "Antrean salam penuh. Coba lagi nanti." });
          state.pending.unshift({ id: randomUUID(), name, message, createdAt: new Date().toISOString() });
        } else {
          const index = state.pending.findIndex(entry => entry.id === input.id);
          if (index === -1) return response(404, { error: "Salam sudah tidak ada di antrean." });
          const [entry] = state.pending.splice(index, 1);
          if (action === "approve") state.public = [entry, ...state.public].slice(0, 30);
        }
        if (await store.writeIfUnchanged(before, JSON.stringify(state))) {
          return action === "submit" ? response(201, { pending: true }) : response(200, { moderated: true });
        }
      }
      return response(409, { error: "Guestbook baru saja berubah. Coba lagi." });
    } catch {
      return response(503, { error: "Penyimpanan Guestbook sedang tidak tersedia." });
    }
  };
}

const handler = createGuestbookHandler(createRedisStore("nyandows98:guestbook"));
export const GET = handler;
export const POST = handler;
