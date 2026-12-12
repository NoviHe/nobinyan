let pendingProjects;

export function loadProjects() {
  if (!pendingProjects) {
    pendingProjects = fetch("/data/projects.json").then(async response => {
      if (!response.ok) throw new Error("Daftar proyek gagal dimuat.");
      const projects = await response.json();
      if (!Array.isArray(projects)) throw new Error("Format daftar proyek tidak valid.");
      return projects;
    }).catch(error => {
      pendingProjects = undefined;
      throw error;
    });
  }
  return pendingProjects;
}
