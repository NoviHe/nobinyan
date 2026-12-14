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
  if (state.notes.length >= notesLimit) return [409, { error: "Daftar catatan lokal penuh." }];
  const note = { id: crypto.randomUUID(), owner: visitor, timestamp, text,
    name: filename(timestamp) };
  state.notes.unshift(note);
  return [201, { note: publicNote(note, visitor) }];
}

export function localNotes(input, visitor) {
  const key = "nyandows98.offline-notes";
  const state = JSON.parse(localStorage.getItem(key) ?? "null") ?? empty();
  if (!input) {
    return {
      notes: state.notes.map(note => ({ ...publicNote(note, visitor), name: "[Lokal] " + note.name })),
      recycledNotes: recentTrash(state).map(({ id, name, deletedAt }) => ({ id, name: "[Lokal] " + name, deletedAt }))
    };
  }
  const [code, result] = update(state, input, visitor, input.unlimited === true || !["localhost", "127.0.0.1"].includes(globalThis.location?.hostname));
  if (code >= 400) throw new Error(result.error);
  if (!result.unchanged) localStorage.setItem(key, JSON.stringify(state));
  if (result.note) result.note.name = "[Lokal] " + result.note.name;
  return { ...result, local: true };
}
