import { renderBlog } from "./blog.js";
import { renderProjectsPage } from "./projects-page.js";

export function isNyanfoxRoute(path = location.pathname) {
  return /^\/(?:blog|projek)(?:\/[a-z0-9-]+)?\/?$/.test(path);
}

export function syncNyanfox({ panel }) {
  const path = location.pathname;
  const showPage = isNyanfoxRoute(path);
  panel.querySelector(".nyanfox-page-search").hidden = showPage;
  const page = panel.querySelector(".nyanfox-page-blog");
  page.hidden = !showPage;
  if (showPage && page.dataset.path !== path) {
    page.dataset.path = path;
    page.scrollTop = 0;
    if (path.split("/")[1] === "projek") renderProjectsPage(page, path);
    else page.innerHTML = renderBlog(path);
  }
  panel.querySelector(".nyanfox-address").value = showPage ? path : "Goonyan Search";
  panel.querySelectorAll(".nyanfox-bookmarks a").forEach(link => {
    link.setAttribute("aria-current", showPage && path.split("/")[1] === link.pathname.slice(1) ? "page" : "false");
  });
}

export const nyanfox = {
  name: "Nyanfox",
  icon: "nyanfox",
  windowClass: "nyanfox-window",
  maximized: true,
  mount: entry => {
    function navigate(path) {
      if (location.pathname !== path) history.pushState(null, "", path);
      syncNyanfox(entry);
    }
    entry.panel.querySelector(".nyanfox-home").onclick = () => {
      navigate("/");
      const query = entry.panel.querySelector(".goonyan-query");
      query.value = "";
      query.focus();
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
    <a class="nyanfox-blog-link" href="/projek"><span class="app-icon files" aria-hidden="true"></span>Projek</a>
  </nav>
  <div class="nyanfox-page nyanfox-page-search">
    <section class="goonyan" aria-label="Goonyan Search">
      <h2 class="goonyan-wordmark">Goo<span>nyan</span></h2>
      <form action="https://www.google.com/search" method="get" target="_blank" rel="noopener">
        <label class="goonyan-label" for="goonyan-query">Goonyan Search</label>
        <input id="goonyan-query" class="goonyan-query" type="search" name="q" required autocomplete="off">
        <button type="submit">Goonyan Search</button>
      </form>
    </section>
  </div>
  <div class="nyanfox-page nyanfox-page-blog" hidden></div>`
};
