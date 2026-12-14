import { API_BASE } from "./api.js";

export async function requestCommunity(resource, input, headers = {}) {
  let response;
  try {
    response = await fetch(API_BASE + "/api/v1/" + resource, {
      method: input ? "POST" : "GET",
      headers: { Accept: "application/json", ...(input && { "Content-Type": "application/json" }), ...headers },
      body: input ? JSON.stringify(input) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(5000)
    });
  } catch {
    return null;
  }
  if (response.status >= 500 || !response.headers.get("content-type")?.includes("application/json")) return null;
  const data = await response.json().catch(() => null);
  if (!data || (response.status === 404 && (!data.error || data.error.code === "not_found"))) return null;
  if (!response.ok) {
    const error = typeof data.error === "string" ? data.error : data.error?.message;
    throw new Error(error ?? data.message ?? "Permintaan ditolak.");
  }
  return data;
}
