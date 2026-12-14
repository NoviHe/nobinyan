import { requestCommunity } from "./community-api.js";
import { localNotes } from "./local-notes.js";

export async function requestNotes(input) {
  const key = "nyandows98.notes-visitor";
  let visitor = localStorage.getItem(key);
  if (!/^[a-f0-9-]{36}$/.test(visitor ?? "")) {
    visitor = crypto.randomUUID();
    localStorage.setItem(key, visitor);
    visitor = localStorage.getItem(key);
  }
  const localVisitor = "browser";
  if (input?.id) {
    const { notes, recycledNotes } = localNotes(null, localVisitor);
    if ([...notes, ...recycledNotes].some(note => note.id === input.id)) {
      return localNotes(input, localVisitor);
    }
  }
  const remote = await requestCommunity("notes", input, { "X-Nyan-Visitor": visitor });
  if (input) {
    if (remote) return remote;
    if (input.action !== "create") throw new Error("API mati. Perubahan catatan publik belum disimpan.");
    return localNotes(input, localVisitor);
  }
  const local = localNotes(null, localVisitor);
  return {
    offline: !remote,
    notes: [...local.notes, ...(remote?.notes ?? [])],
    recycledNotes: [...local.recycledNotes, ...(remote?.recycledNotes ?? [])]
  };
}
