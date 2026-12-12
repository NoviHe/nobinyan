const posts = [
  {
    slug: "nyandows98",
    title: "Nyandows98, desktop kecil di browser",
    category: "Nyandows98",
    summary: "Membawa jendela, taskbar, dan menu Start ke sebuah situs pribadi.",
    body: "Nyandows98 berawal dari ide membuat situs pribadi yang terasa seperti membuka desktop. Setiap aplikasi punya jendelanya sendiri, dari Notes dan Files sampai Calculator. Nyanfox sekarang jadi tempat membaca catatan pengembangan ini."
  },
  {
    slug: "di-balik-skoola",
    title: "Di balik Skoola",
    category: "Proyek",
    summary: "Satu sistem sekolah dengan portal publik dan panel akademik.",
    body: "Skoola memisahkan kebutuhan calon siswa dari pekerjaan operator sekolah. Portal publik memuat profil, berita, dan pendaftaran. Panel akademik menangani verifikasi pendaftar, kelas, absensi, dan nilai."
  },
  {
    slug: "notes-bersama",
    title: "Membuat Notes yang bisa dibaca bersama",
    category: "Catatan teknis",
    summary: "Dari teks di browser menjadi daftar catatan publik.",
    body: "Catatan yang disimpan dari Notes muncul di Files dan bisa dibaca pengunjung lain. Daftar bersama menyimpan sepuluh catatan terbaru, sementara izin edit dan hapus tetap terikat pada browser pembuat."
  }
];

export function renderBlog(path) {
  const slug = path.split("/")[2];
  const post = posts.find(item => item.slug === slug);
  const body = post ? `<article class="classic-post">
    <p class="classic-category">${post.category}</p>
    <h3>${post.title}</h3>
    <p>${post.summary}</p>
    <p>${post.body}</p>
    <a href="/blog">Kembali ke daftar postingan</a>
  </article>` : slug ? `<p>Postingan tidak ditemukan. <a href="/blog">Kembali ke blog</a>.</p>`
    : posts.map(item => `<article class="classic-post">
      <p class="classic-category">${item.category}</p>
      <h3><a href="/blog/${item.slug}">${item.title}</a></h3>
      <p>${item.summary}</p>
      <a class="classic-read" href="/blog/${item.slug}">Baca selengkapnya</a>
    </article>`).join("");

  return `<section class="classic-blog" aria-labelledby="nyanfox-blog-title">
    <header class="classic-blog-header">
      <h2 id="nyanfox-blog-title"><a href="/blog">Blog NoviHe</a></h2>
      <p>Catatan proyek dan pengembangan Nyandows98</p>
    </header>
    <div class="classic-blog-columns">
      <div class="classic-posts">${body}</div>
      <aside class="classic-blog-sidebar" aria-label="Arsip blog">
        <h3>Arsip blog</h3>
        <ul>${posts.map(item => `<li><a href="/blog/${item.slug}">${item.title}</a></li>`).join("")}</ul>
      </aside>
    </div>
  </section>`;
}
