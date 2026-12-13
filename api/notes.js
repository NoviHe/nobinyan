import { randomUUID } from "node:crypto";

const quotaWindowMs = 3 * 60 * 60 * 1000;
const trashWindowMs = 7 * 24 * 60 * 60 * 1000;
const notesLimit = 10;
const trashLimit = 100;
const empty = () => ({ notes: [], trash: [], quotas: {}, sequence: 0 });
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit"
});

function publicNote({ owner, ...note }, visitor) {
  return { ...note, editable: owner === visitor };
}

function recentTrash(state, now = Date.now()) {
  return (state.trash ?? []).filter(note => note.deletedAt > now - trashWindowMs);
}

function update(state, input, visitor, bypass) {
  if (!input || typeof input !== "object") return [400, { error: "Permintaan tidak valid." }];
  const { id, text, action } = input;
  const now = Date.now();
  state.trash = recentTrash(state, now);
  if (action === "restore") {
    const trashIndex = state.trash.findIndex(note => note.id === id && note.owner === visitor);
    if (trashIndex === -1) return [404, { error: "Catatan tidak tersedia di Recycle Bin." }];
    if (state.notes.length >= notesLimit) {
      return [409, { error: "Daftar Notes penuh. Kosongkan satu tempat sebelum memulihkan." }];
    }
    const [{ deletedAt, ...restored }] = state.trash.splice(trashIndex, 1);
    state.notes.push(restored);
    state.notes.sort((left, right) => right.timestamp - left.timestamp);
    return [200, { note: publicNote(restored, visitor) }];
  }
  const index = action === "create" ? -1 : state.notes.findIndex(note => note.id === id);
  const existing = state.notes[index];
  if (action !== "create") {
    if (!existing) return [404, { error: "File sudah tidak tersedia." }];
    if (existing.owner !== visitor) return [403, { error: "Hanya pembuat yang bisa mengubah file ini." }];
  }
  if (action === "delete") {
    state.notes.splice(index, 1);
    state.trash = [{ ...existing, deletedAt: now }, ...state.trash].slice(0, trashLimit);
    return [200, { deleted: true }];
  }
  if (!["create", "edit"].includes(action) || typeof text !== "string" || !text.trim() || text.length > 500) {
    return [400, { error: "Isi catatan harus terdiri dari 1–500 karakter." }];
  }
  if (existing?.text === text) return [200, { note: publicNote(existing, visitor), unchanged: true }];
  const [day, month] = dateFormat.format(now).split("/");
  for (const [key, quota] of Object.entries(state.quotas)) {
    if (!(quota.expiresAt > now)) delete state.quotas[key];
  }
  if (!bypass) {
    const quota = state.quotas[visitor] ??= { create: 0, edit: 0, expiresAt: now + quotaWindowMs };
    if (quota[action] >= (action === "create" ? 1 : 2)) {
      return [429, { error: action === "create"
        ? "Jatah 1 catatan baru per 3 jam sudah terpakai."
        : "Jatah 2 edit per 3 jam sudah terpakai." }];
    }
    quota[action]++;
  }
  if (existing) {
    existing.text = text;
    return [200, { note: publicNote(existing, visitor) }];
  }
  let timestamp = Math.max(now, state.sequence + 1);
  const filename = time => `from_anonymous_${day}${month}_${String(time % 10000).padStart(4, "0")}.txt`;
  while ([...state.notes, ...state.trash].some(note => note.name === filename(timestamp))) timestamp++;
  state.sequence = timestamp;
  const note = { id: randomUUID(), owner: visitor, timestamp, text,
    name: filename(timestamp) };
  state.notes = [note, ...state.notes].slice(0, notesLimit);
  return [201, { note: publicNote(note, visitor) }];
}

export function createNotesHandler(store, { development = false } = {}) {
  return async request => {
    const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)nyan_visitor=([a-f0-9-]{36})(?:;|$)/)?.[1];
    const visitor = cookie ?? randomUUID();
    const headers = { "Cache-Control": "no-store" };
    if (!cookie) {
      const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
      headers["Set-Cookie"] = `nyan_visitor=${visitor}; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000${secure}`;
    }
    const response = (status, payload) => Response.json(payload, { status, headers });
    try {
      if (request.method === "GET") {
        const data = await store.read();
        const state = data === null ? empty() : JSON.parse(data);
        const recycledNotes = recentTrash(state)
          .filter(note => note.owner === visitor)
          .map(({ id, name, deletedAt }) => ({ id, name, deletedAt }));
        return response(200, { notes: state.notes.map(note => publicNote(note, visitor)), recycledNotes });
      }
      if (request.method !== "POST") return response(405, { error: "Metode tidak didukung." });
      if (request.headers.get("sec-fetch-site") === "cross-site") return response(403, { error: "Permintaan ditolak." });
      const body = await request.text();
      if (body.length > 4096) return response(400, { error: "Permintaan terlalu besar." });
      let input;
      try { input = JSON.parse(body); } catch { return response(400, { error: "JSON tidak valid." }); }
      for (let attempt = 0; attempt < 5; attempt++) {
        const before = await store.read();
        const state = before === null ? empty() : JSON.parse(before);
        const [code, result] = update(state, input, visitor, development && input?.unlimited === true);
        if (code >= 400 || result.unchanged) return response(code, result);
        if (await store.writeIfUnchanged(before, JSON.stringify(state))) return response(code, result);
      }
      return response(409, { error: "Daftar catatan baru saja berubah. Coba lagi." });
    } catch {
      return response(503, { error: "Penyimpanan catatan sedang tidak tersedia." });
    }
  };
}

const compareAndSet = "local old=redis.call('GET',KEYS[1]); if (old or '')~=ARGV[1] then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";

async function redis(command) {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("Missing Redis configuration");
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command)
  });
  const result = await response.json();
  if (!response.ok || result.error) throw new Error("Redis request failed");
  return result.result;
}

export function createRedisStore(key) {
  return {
    read: () => redis(["GET", key]),
    writeIfUnchanged: async (before, next) => await redis(["EVAL", compareAndSet, 1, key, before ?? "", next]) === 1
  };
}

const handler = createNotesHandler(createRedisStore("nyandows98:shared-notes"));

export const GET = handler;
export const POST = handler;
