import { loadProjects } from "./projects-data.js";

function projectLink(project) {
  const link = document.createElement("a");
  const slug = project.slug ?? project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  link.href = "/projects/" + slug;
  link.textContent = project.name;
  return link;
}

export async function renderProjectsPage(page, path) {
  page.innerHTML = `<section class="classic-blog" aria-labelledby="projects-title">
    <header class="classic-blog-header">
      <h2 id="projects-title"><a href="/projects">Projects NoviHe</a></h2>
      <p>Portofolio aplikasi dan eksperimen</p>
    </header>
    <div class="classic-blog-columns">
      <div class="classic-posts"><p role="status">Memuat proyek…</p></div>
      <aside class="classic-blog-sidebar" aria-label="Daftar proyek"><h3>Daftar proyek</h3><ul></ul></aside>
    </div>
  </section>`;
  const entries = page.querySelector(".classic-posts");
  const sidebar = page.querySelector(".classic-blog-sidebar ul");
  let projects;
  try {
    projects = await loadProjects();
  } catch {
    entries.querySelector("p").textContent = "Projects gagal dimuat. Buka ulang halaman untuk mencoba lagi.";
    if (page.dataset.path === path) delete page.dataset.path;
    return;
  }
  if (!entries.isConnected) return;
  const slug = path.split("/")[2];
  entries.replaceChildren();
  let selectedTitle;
  for (const project of projects) {
    const item = document.createElement("li");
    item.append(projectLink(project));
    sidebar.append(item);
    const link = projectLink(project);
    if (slug && link.pathname !== "/projects/" + slug) continue;
    if (slug) selectedTitle = project.name;

    const article = document.createElement("article");
    article.className = "classic-post";
    const heading = document.createElement("h3");
    heading.append(slug ? project.name : link);
    const category = document.createElement("p");
    category.className = "classic-category";
    category.textContent = project.tech.join(" · ");
    const image = document.createElement("img");
    image.className = slug ? "project-cover" : "classic-project-thumb";
    image.src = project.image;
    image.alt = "Tangkapan layar " + project.name;
    image.loading = "lazy";
    const summary = document.createElement("p");
    summary.textContent = project.description;
    article.append(category, heading);

    if (slug) {
      article.append(image, summary);
      if (slug === "skoola") {
        const spotlight = document.createElement("section");
        spotlight.className = "project-spotlight";
        spotlight.innerHTML = `<h4>Yang diselesaikan Skoola</h4>
          <p>Calon siswa memakai portal publik untuk melihat informasi sekolah dan mendaftar. Operator memakai panel akademik untuk memverifikasi pendaftar serta mengelola kelas, jadwal, absensi, dan nilai.</p>
          <a href="/blog/di-balik-skoola">Baca Di balik Skoola</a>`;
        article.append(spotlight);
      }
      if (project.repository) {
        const repo = document.createElement("a");
        repo.href = project.repository;
        repo.textContent = "Lihat repositori GitHub";
        article.append(repo);
      }
    } else {
      summary.className = "classic-project-summary";
      const intro = document.createElement("div");
      intro.className = "classic-project-intro";
      intro.append(image, summary);
      const read = projectLink(project);
      read.className = "classic-read";
      read.textContent = "Lihat proyek";
      article.append(intro, read);
    }
    entries.append(article);
  }
  if (slug) {
    if (!entries.firstChild) entries.append("Projects tidak ditemukan.");
    const back = document.createElement("a");
    back.className = "classic-project-back";
    back.href = "/projects";
    back.textContent = "Kembali ke daftar proyek";
    entries.append(back);
    return selectedTitle ?? "Projects tidak ditemukan";
  }
}
