import { loadBlog, renderBlogMissing, renderBlogUnavailable } from "./blog.js";
import { renderProjectsPage } from "./projects-page.js";
import { findHytamMembers, hytamDescription, hytamPath, hytamTitle, mountHytam } from "./hytam-tech.js";

export function isNyanfoxRoute(path = location.pathname) {
  return path === hytamPath || /^\/(?:blog|projects)(?:\/[a-z0-9-]+)?\/?$/.test(path);
}

function renderBlogPage(page, path) {
  page.innerHTML = '<p role="status" class="classic-empty">Memuat postingan…</p>';

  loadBlog(path)
    .then(result => {
      if (page.dataset.path !== path) return;
      page.innerHTML = result.html;
      page.dataset.title = result.title;
      if (location.pathname === path) document.title = "Nyandows98 | " + result.title;
    })
    .catch(error => {
      if (page.dataset.path !== path) return;
      const missing = error?.status === 404;
      page.innerHTML = missing ? renderBlogMissing() : renderBlogUnavailable();
      page.dataset.title = missing ? "Postingan tidak ditemukan" : "Blog gagal dimuat";
      if (location.pathname === path) document.title = "Nyandows98 | " + page.dataset.title;
    });
}

export function syncNyanfox({ panel }) {
  const path = location.pathname;
  const showPage = isNyanfoxRoute(path);
  const showHytam = path === hytamPath;
  const [, section, slug] = path.split("/");
  const page = panel.querySelector(".nyanfox-page-blog");

  if (!showPage) {
    document.title = "Nyandows98";
  } else if (showHytam) {
    document.title = "Nyandows98 | " + hytamTitle;
  } else if (section === "blog") {
    document.title = "Nyandows98 | " + (page.dataset.title ?? "Blog NoviHe");
  } else if (!slug) {
    document.title = "Nyandows98 | Projects NoviHe";
  }

  panel.querySelector(".nyanfox-page-search").hidden = showPage;
  page.hidden = !showPage;

  if (showPage && page.dataset.path !== path) {
    page.dataset.path = path;
    delete page.dataset.title;
    page.scrollTop = 0;

    if (showHytam) {
      mountHytam(page);
    } else if (section === "projects") {
      if (slug) document.title = "Nyandows98 | Projects NoviHe";
      renderProjectsPage(page, path).then(title => {
        if (page.dataset.path !== path) return;
        page.dataset.title = title;
        if (location.pathname === path) document.title = "Nyandows98 | " + title;
      });
    } else {
      renderBlogPage(page, path);
    }
  } else if (showPage && section === "projects" && slug && page.dataset.title) {
    document.title = "Nyandows98 | " + page.dataset.title;
  }

  panel.querySelector(".nyanfox-address").value = showPage ? path : "Goonyan Search";
  panel.querySelectorAll(".nyanfox-bookmarks a").forEach(link => {
    link.setAttribute("aria-current", showPage && path.split("/")[1] === link.pathname.slice(1) ? "page" : "false");
  });
}

const searchDestinations = {
  blog: { path: "/blog", title: "Blog NoviHe", description: "Catatan pengembangan, artikel teknis, dan cerita di balik Nyandows98." },
  projects: { path: "/projects", title: "Projects NoviHe", description: "Portofolio aplikasi web dan sistem informasi yang dibuat NoviHe." },
  hytam: { path: hytamPath, title: hytamTitle, description: hytamDescription }
};
const projectKeywords = ["project", "projects", "projek", "proyek", "perojek"];
const hytamKeywords = ["hitam", "hytam", "hytam tech", "hytam-tech", "tech"];

function setupSearch(panel) {
  const search = panel.querySelector(".goonyan");
  const form = search.querySelector("form");
  const input = form.querySelector(".goonyan-query");
  const results = search.querySelector(".goonyan-results");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    const keyword = query.toLowerCase().replace(/\s+/g, " ");
    const match = keyword === "blog" ? searchDestinations.blog
      : projectKeywords.includes(keyword) ? searchDestinations.projects
      : hytamKeywords.includes(keyword) ? searchDestinations.hytam
      : null;
    const matches = match ? [match] : findHytamMembers(keyword);
    results.hidden = false;
    search.classList.add("goonyan-with-results");
    const count = document.createElement("p");
    count.className = "goonyan-result-count";
    count.textContent = matches.length + " hasil untuk " + query;
    results.replaceChildren(count);
    if (!matches.length) {
      const empty = document.createElement("h3");
      empty.textContent = "Nyan Not Found";
      results.append(empty);
      return;
    }
    for (const match of matches) {
      const article = document.createElement("article");
      const address = document.createElement("p");
      address.className = "goonyan-result-address";
      address.textContent = match.url ?? "nobinyan.my.id" + match.path;
      const title = document.createElement("h3");
      const link = document.createElement("a");
      link.href = match.url ?? match.path;
      if (match.url) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      link.textContent = match.title;
      title.append(link);
      const description = document.createElement("p");
      description.textContent = match.description;
      article.append(address, title, description);
      results.append(article);
    }
  });
  return () => {
    form.reset();
    results.hidden = true;
    search.classList.remove("goonyan-with-results");
    input.focus();
  };
}

function setNyanfoxPath(path) {
  if (location.pathname !== path) history.pushState(null, "", path);
}

export function openNyanfoxPath(openApp, path) {
  setNyanfoxPath(path);
  openApp(nyanfox);
}

export const nyanfox = {
  name: "Nyanfox",
  icon: "nyanfox",
  windowClass: "nyanfox-window",
  maximized: true,
  mount: entry => {
    const resetSearch = setupSearch(entry.panel);
    function navigate(path) {
      setNyanfoxPath(path);
      syncNyanfox(entry);
    }
    entry.panel.querySelector(".nyanfox-home").onclick = () => {
      navigate("/");
      resetSearch();
    };
    entry.panel.addEventListener("click", event => {
      const link = event.target.closest("a[href]");
      if (!link || link.origin !== location.origin || !isNyanfoxRoute(link.pathname) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(link.pathname);
    });
  },
  activate: syncNyanfox,
  content: `<div class="nyanfox-toolbar">
    <button type="button" class="nyanfox-home">Home</button>
    <input class="nyanfox-address" aria-label="Halaman aktif" value="Goonyan Search" readonly>
  </div>
  <nav class="nyanfox-bookmarks" aria-label="Bookmark Nyanfox">
    <a class="nyanfox-blog-link" href="/blog"><span class="app-icon notes" aria-hidden="true"></span>Blog</a>
    <a class="nyanfox-blog-link" href="/projects"><span class="app-icon files" aria-hidden="true"></span>Projects</a>
    <a class="nyanfox-blog-link" href="${hytamPath}"><img src="/assets/media/hytam-tech-icon.png" width="13" height="13" alt="">${hytamTitle}</a>
  </nav>
  <div class="nyanfox-page nyanfox-page-search">
    <section class="goonyan" aria-label="Goonyan Search">
      <h2 class="goonyan-wordmark">Goo<span>nyan</span></h2>
      <form>
        <label class="goonyan-label" for="goonyan-query">Goonyan Search</label>
        <input id="goonyan-query" class="goonyan-query" type="search" name="q" required autocomplete="off">
        <button type="submit">Goonyan Search</button>
      </form>
      <section class="goonyan-results" aria-label="Hasil pencarian" aria-live="polite" hidden></section>
    </section>
  </div>
  <div class="nyanfox-page nyanfox-page-blog" hidden></div>`
};
