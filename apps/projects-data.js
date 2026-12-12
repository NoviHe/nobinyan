import { loadProjects as loadFromApi, withContentSnapshot } from "./api.js";

let pendingProjects;

export function loadProjects() {
  if (!pendingProjects) {
    pendingProjects = withContentSnapshot(loadFromApi, "projects.json").catch(error => {
      pendingProjects = undefined;
      throw error;
    });
  }

  return pendingProjects;
}
