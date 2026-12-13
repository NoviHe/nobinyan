import { createServer } from "node:http";
import { readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { createNotesHandler } from "./api/notes.js";
import { createGuestbookHandler } from "./api/guestbook.js";
import { renderSitePage, robots, sitemap } from "./site-pages.mjs";

function fileStore(dataFile) {
  async function read() {
    try { return await readFile(dataFile, "utf8"); }
    catch (error) { if (error.code === "ENOENT") return null; throw error; }
  }
  let pending = Promise.resolve();
  return {
    read,
    writeIfUnchanged(before, next) {
      const write = pending.then(async () => {
        if (await read() !== before) return false;
        await writeFile(dataFile + ".tmp", next);
        await rename(dataFile + ".tmp", dataFile);
        return true;
      });
      pending = write.catch(() => {});
      return write;
    }
  };
}
const notes = createNotesHandler(fileStore(process.env.NYAN_NOTES_FILE ?? join(tmpdir(), "nyandows98-preview-notes.json")), { development: true });
const guestbook = createGuestbookHandler(fileStore(process.env.NYAN_GUESTBOOK_FILE ?? join(tmpdir(), "nyandows98-preview-guestbook.json")), { development: true });
const apiRoutes = new Map([["/api/notes", notes], ["/api/guestbook", guestbook]]);

const files = new Map([
  ["/desktop.js", ["desktop.js", "text/javascript; charset=utf-8"]],
  ["/style.css", ["style.css", "text/css; charset=utf-8"]],
  ["/data/blog.json", ["data/blog.json", "application/json"]],
  ["/data/projects.json", ["data/projects.json", "application/json"]],
  ["/assets/media/boot-melody.wav", ["assets/media/boot-melody.wav", "audio/wav"]],
  ["/assets/media/desktop-afternoon.wav", ["assets/media/desktop-afternoon.wav", "audio/wav"]]
]);
createServer(async (incoming, outgoing) => {
  const url = new URL(incoming.url, "http://localhost");
  try {
    const handler = apiRoutes.get(url.pathname);
    if (handler) {
      const init = { method: incoming.method, headers: incoming.headers };
      if (["POST", "PUT", "PATCH"].includes(incoming.method)) {
        init.body = Readable.toWeb(incoming);
        init.duplex = "half";
      }
      const response = await handler(new Request(url, init));
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt") {
      const xml = url.pathname === "/sitemap.xml";
      outgoing.writeHead(200, { "Content-Type": xml ? "application/xml" : "text/plain" }).end(xml ? sitemap : robots);
      return;
    }
    if (/^\/projek(?:\/|$)/.test(url.pathname)) {
      const destination = url.pathname.replace(/^\/projek/, "/projects").replace(/\/$/, "");
      outgoing.writeHead(308, { Location: destination + url.search }).end();
      return;
    }
    const canonicalPath = url.pathname.replace(/\/$/, "") || "/";
    const page = await renderSitePage(canonicalPath);
    if (page) {
      if (canonicalPath !== url.pathname) {
        outgoing.writeHead(308, { Location: canonicalPath + url.search }).end();
        return;
      }
      outgoing.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(page);
      return;
    }
    const image = /^\/assets\/media\/(?:projects\/)?[a-z0-9-]+\.(webp|png|gif|svg)$/.exec(url.pathname);
    const module = /^\/apps\/[a-z-]+\.js$/.test(url.pathname);
    const file = files.get(url.pathname)
      ?? (image ? [url.pathname.slice(1), image[1] === "svg" ? "image/svg+xml" : "image/" + image[1]] : null)
      ?? (module ? [url.pathname.slice(1), "text/javascript; charset=utf-8"] : null);
    if (!file) { outgoing.writeHead(404).end(); return; }
    const content = await readFile(new URL(file[0], import.meta.url));
    outgoing.writeHead(200, { "Content-Type": file[1] }).end(content);
  } catch (error) {
    outgoing.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
}).listen(Number(process.env.NYAN_PORT ?? 8766), "127.0.0.1", () => {
  console.log("Preview Nyandows98: http://127.0.0.1:" + (process.env.NYAN_PORT ?? 8766));
});
