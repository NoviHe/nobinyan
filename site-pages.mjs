import { readFile } from "node:fs/promises";
import { loadPosts, loadPost, loadProjects } from "./apps/api.js";
import { renderBlogList } from "./apps/blog.js";
import { hytamDescription, hytamPage, hytamPath, hytamTitle } from "./apps/hytam-tech.js";

const origin = "https://nobinyan.my.id";
const templateFile = new URL("index.html", import.meta.url);
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
);
const navigation = '<nav aria-label="Halaman situs"><a href="/">Desktop</a> · <a href="/blog">Blog</a> · <a href="/projects">Projects</a></nav>';

const fallbackPosts = JSON.parse(await readFile(new URL("data/blog.json", import.meta.url), "utf8"));
const fallbackProjects = JSON.parse(await readFile(new URL("data/projects.json", import.meta.url), "utf8"));

function normalizeProject(project) {
  return {
    slug: project.slug ?? slug(project.name),
    name: project.name,
    description: project.description,
    image: /^https?:\/\//.test(project.image) ? project.image : origin + project.image,
    tech: project.tech ?? [],
    repository: project.repository ?? null
  };
}

async function getPosts() {
  try {
    return await loadPosts();
  } catch (error) {
    console.warn("[site-pages] API posts tidak tersedia, memakai snapshot:", error.message);
    return fallbackPosts;
  }
}

async function getProjects() {
  try {
    return (await loadProjects()).map(normalizeProject);
  } catch (error) {
    console.warn("[site-pages] API projects tidak tersedia, memakai snapshot:", error.message);
    return fallbackProjects.map(normalizeProject);
  }
}

const posts = await getPosts();
const projectData = await getProjects();
const projectPath = project => "/projects/" + project.slug;

const pages = new Map([
  ["/", {
    title: "Nyandows98",
    description: "Jelajahi proyek Laravel, aplikasi web, dan catatan pengembangan NoviHe dalam desktop interaktif Nyandows98.",
    content: "<h1>Nyandows98</h1><p>Desktop interaktif berisi portofolio dan catatan pengembangan NoviHe.</p>"
  }],
  [hytamPath, {
    title: "Nyandows98 | " + hytamTitle,
    description: hytamDescription,
    content: hytamPage
  }],
  ["/blog", {
    title: "Nyandows98 | Blog NoviHe",
    description: "Catatan NoviHe tentang pengembangan aplikasi, proyek, dan pembuatan Nyandows98.",
    content: "<h1>Blog NoviHe</h1>" + renderBlogList(posts).replace('id="nyanfox-blog-title"', 'id="static-blog-title"').replace('aria-labelledby="nyanfox-blog-title"', 'aria-labelledby="static-blog-title"')
  }],
  ["/projects", {
    title: "Nyandows98 | Projects NoviHe",
    description: "Portofolio aplikasi web NoviHe, termasuk Skoola, Siakad-app, dan Inventori SMK.",
    content: "<h1>Projects NoviHe</h1><ul>" + projectData.map(project =>
      `<li><a href="${projectPath(project)}">${escape(project.name)}</a></li>`
    ).join("") + "</ul>"
  }]
]);

for (const summary of posts) {
  let post = summary;

  if (post.body === undefined) {
    try {
      post = await loadPost(post.slug);
    } catch {
      // Snapshot hanya berisi ringkasan; biarkan halaman tetap terbentuk.
    }
  }

  pages.set("/blog/" + post.slug, {
    title: "Nyandows98 | " + post.title,
    description: post.summary,
    type: "article",
    content: `<article><h1>${escape(post.title)}</h1><p>${escape(post.summary)}</p><p>${escape(post.body)}</p></article>`
  });
}

for (const project of projectData) {
  pages.set(projectPath(project), {
    title: "Nyandows98 | " + project.name,
    description: project.description.length > 160 ? project.description.slice(0, 157).replace(/\s+\S*$/, "") + "…" : project.description,
    image: project.image,
    content: `<article><h1>${escape(project.name)}</h1><img src="${escape(project.image)}" alt="Tangkapan layar ${escape(project.name)}"><p>${escape(project.description)}</p><p>${escape(project.tech.join(" · "))}</p>${project.repository ? `<a href="${escape(project.repository)}">Repositori GitHub</a>` : ""}</article>`
  });
}

export const sitePaths = [...pages.keys()];
export const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + sitePaths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join("\n") + "\n</urlset>\n";
export const robots = `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;

export async function renderSitePage(path) {
  const page = pages.get(path);
  if (!page) return null;
  const canonical = origin + path;
  const image = page.image ?? "/assets/media/nyandows98.svg";
  const head = `<title>${escape(page.title)}</title>
<meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${escape(page.title)}">
<meta property="og:description" content="${escape(page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="${page.type ?? "website"}">${page.image ? `\n<meta property="og:image" content="${escape(image)}">` : ""}`;
  const template = await readFile(templateFile, "utf8");
  return template.replace("<!-- site-head -->", () => head)
    .replace("<!-- site-content -->", () => `<main class="static-page">${navigation}${page.content}</main>`);
}
