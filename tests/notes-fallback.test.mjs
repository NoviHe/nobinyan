import assert from "node:assert/strict";
import { test } from "node:test";
import { requestNotes } from "../apps/notes-api.js";
import { requestGuestbook } from "../apps/guestbook.js";

test("missing Laravel endpoints save notes and guestbook entries in the browser", async () => {
  const storage = new Map();
  globalThis.localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value)
  };
  globalThis.fetch = async () => Response.json({ error: { code: "not_found" } }, { status: 404 });

  await requestNotes({ action: "create", text: "Catatan sebelum deploy" });
  await requestGuestbook({ action: "submit", name: "Tamu", message: "Salam sebelum deploy" });

  assert.equal((await requestNotes()).notes[0].text, "Catatan sebelum deploy");
  assert.equal((await requestGuestbook()).entries[0].message, "[Lokal] Salam sebelum deploy");
});

test("offline notes survive recovery without modifying public records", async () => {
  const storage = new Map();
  globalThis.localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value)
  };
  globalThis.fetch = async () => { throw new TypeError("Offline"); };
  const { note, local } = await requestNotes({ action: "create", text: "Draft" });
  assert.equal(local, true);
  await assert.rejects(requestNotes({ action: "delete", id: "remote" }), /API mati/);

  globalThis.fetch = async () => Response.json({ notes: [{ id: "remote" }], recycledNotes: [] });
  assert.deepEqual((await requestNotes()).notes.map(item => item.id), [note.id, "remote"]);
  await requestNotes({ action: "delete", id: note.id });
  assert.equal((await requestNotes()).recycledNotes.length, 1);
  await requestNotes({ action: "restore", id: note.id });
  assert.equal((await requestNotes()).notes[0].text, "Draft");

  globalThis.fetch = async () => Response.json({ message: "Rate limited" }, { status: 429 });
  await assert.rejects(requestNotes({ action: "create", text: "Blocked" }), /Rate limited/);
});

test("Guestbook uses Laravel and distinguishes outages from moderation denial", async () => {
  globalThis.fetch = async (url, options) => {
    assert.match(url, /\/api\/v1\/guestbook$/);
    assert.equal(options.headers.Authorization, "Bearer test-moderator");
    return Response.json({ error: "Token moderator tidak valid" }, { status: 403 });
  };
  await assert.rejects(
    requestGuestbook({ action: "pending" }, "test-moderator"),
    /Token moderator/
  );
  globalThis.fetch = async () => Response.json({ message: "Unavailable" }, { status: 503 });
  await assert.rejects(requestGuestbook({ action: "pending" }, "test-moderator"), /memerlukan koneksi/);
  await requestGuestbook({ action: "submit", name: "Tamu", message: "Halo" });
  globalThis.fetch = async () => Response.json({ entries: [{ name: "Server", message: "Publik" }] });
  assert.deepEqual((await requestGuestbook()).entries.map(entry => entry.message), ["[Lokal] Halo", "Publik"]);
});
