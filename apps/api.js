const isBrowser = typeof window !== "undefined";

const PRODUCTION_API_BASE = "https://api.movcuan.biz.id";

function resolveBase() {
  if (!isBrowser) {
    return process.env.SITE_API_BASE ?? PRODUCTION_API_BASE;
  }

  if (["127.0.0.1", "localhost"].includes(location.hostname)) {
    return window.NYAN_API_BASE ?? "http://127.0.0.1:8000";
  }

  return window.NYAN_API_BASE ?? PRODUCTION_API_BASE;
}

export const API_BASE = resolveBase();

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
  );
}

export async function apiGet(path) {
  let response;

  try {
    response = await fetch(API_BASE + path, { headers: { Accept: "application/json" } });
  } catch {
    throw new ApiError("Jaringan bermasalah.", 0);
  }

  if (!response.ok) {
    throw new ApiError("Permintaan gagal (" + response.status + ").", response.status);
  }

  return response.json();
}

export async function withContentSnapshot(load, snapshot) {
  try {
    return await load();
  } catch (error) {
    if (!(error instanceof ApiError) || (error.status !== 0 && error.status < 500)) throw error;
    const response = await fetch(new URL("../data/" + snapshot, import.meta.url));
    if (!response.ok) throw error;
    return response.json();
  }
}

async function loadPaged(path) {
  const items = [];
  let page = 1;
  let lastPage = 1;

  do {
    const payload = await apiGet(path + "?per_page=50&page=" + page);
    items.push(...(payload.data ?? []));
    lastPage = payload.meta?.last_page ?? 1;
    page += 1;
  } while (page <= lastPage);

  return items;
}

export function loadPosts() {
  return loadPaged("/api/v1/posts");
}

export function loadProjects() {
  return loadPaged("/api/v1/projects");
}

export async function loadPost(slug) {
  const payload = await apiGet("/api/v1/posts/" + encodeURIComponent(slug));
  return payload.data;
}

export function trackVisit() {
  if (!isBrowser) return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  if (location.pathname.startsWith("/admin")) return;

  const body = JSON.stringify({ path: location.pathname, referrer: document.referrer || null });

  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(API_BASE + "/api/v1/visits", new Blob([body], { type: "application/json" }));
      return;
    }

    fetch(API_BASE + "/api/v1/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true
    });
  } catch {
    // Tracking bersifat best-effort.
  }
}
