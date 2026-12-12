import { ApiError, escapeHtml, loadPost, loadPosts, withContentSnapshot } from "./api.js";

function renderBlogPage(content, posts) {
  const archive = posts.map(post =>
    `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></li>`
  ).join("");

  return `<section class="classic-blog" aria-labelledby="nyanfox-blog-title">
    <header class="classic-blog-header">
      <h2 id="nyanfox-blog-title"><a href="/blog">Blog NoviHe</a></h2>
      <p>Catatan proyek dan pengembangan Nyandows98</p>
    </header>
    <div class="classic-blog-columns">
      <div class="classic-posts">${content}</div>
      <aside class="classic-blog-sidebar" aria-label="Arsip blog">
        <h3>Arsip blog</h3>
        <ul>${archive}</ul>
      </aside>
    </div>
  </section>`;
}

export function renderBlogList(posts) {
  const items = posts.map(post => `<article class="classic-post">
      <p class="classic-category">${escapeHtml(post.category)}</p>
      <h3><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h3>
      <p>${escapeHtml(post.summary)}</p>
      <a class="classic-read" href="/blog/${escapeHtml(post.slug)}">Baca selengkapnya</a>
    </article>`).join("");
  return renderBlogPage(items || '<p class="classic-empty">Belum ada postingan.</p>', posts);
}

function renderBlogPost(post, posts) {
  return renderBlogPage(`<article class="classic-post">
      <p class="classic-category">${escapeHtml(post.category)}</p>
      <h3>${escapeHtml(post.title)}</h3>
      <p>${escapeHtml(post.summary)}</p>
      <p>${escapeHtml(post.body)}</p>
    </article>
    <a class="classic-project-back" href="/blog">Kembali ke daftar postingan</a>`, posts);
}

export function renderBlogMissing() {
  return '<p class="classic-empty" role="alert">Postingan tidak ditemukan. <a href="/blog">Kembali ke blog</a>.</p>';
}

export function renderBlogUnavailable() {
  return '<p class="classic-empty" role="alert">Blog gagal dimuat. Periksa koneksi lalu buka ulang halaman.</p>';
}

export async function loadBlog(path) {
  const slug = path.split("/")[2];

  if (slug) {
    const archive = withContentSnapshot(loadPosts, "blog.json").catch(() => null);
    const result = await withContentSnapshot(() => loadPost(slug), "blog.json");
    const post = Array.isArray(result) ? result.find(item => item.slug === slug) : result;
    if (!post) throw new ApiError("Postingan tidak ditemukan.", 404);
    const posts = (await archive) ?? (Array.isArray(result) ? result : [post]);
    return { html: renderBlogPost(post, posts), title: post.title };
  }

  const posts = await withContentSnapshot(loadPosts, "blog.json");
  return { html: renderBlogList(posts), title: "Blog NoviHe" };
}
