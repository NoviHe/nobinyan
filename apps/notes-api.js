export async function requestNotes(input) {
  const options = input
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }
    : { cache: "no-store" };
  const response = await fetch("/api/notes", options);
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("API Notes tidak tersedia di server ini.");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Layanan catatan sedang tidak tersedia.");
  return data;
}
