export const hytamPath = "/hytam-tech";
export const hytamTitle = "HYTAM-TECH";
export const hytamDescription = "Parodi terminal Hytam Tech versi Nyandows98.";

const panes = ["home", "members", "repos", "about", "gallery", "contribute"];
const paneButtons = panes.map((pane, index) => `<button type="button" data-hytam-open="${pane}">${index}:${pane}</button>`).join("");
const members = [
  ["Adibayuluthfiansyah", "Adibayu Cat", "Penjaga markas dan kardus utama.", "Adibayu Luthfiansyah Setyawan", "Morn1ngst4r"],
  ["aw4e", "paw4e", "Nunggu Rust selesai build di terminal.", "awe"],
  ["aydinsak", "Aydin Meow", "Refactor web sambil nyari tempat tidur.", "aydin shidqi"],
  ["dasbasic", "Dasbiscuit", "Ngerapihin jaringan dan gulungan kabel.", "orangmalesbelajarngoding"],
  ["Dawnistrator", "Dawnispurr", "Patroli infrastruktur tengah malam.", "Dawn"],
  ["Faarrel", "Furrrel", "Jaga backend supaya enggak minta dielus tiap deploy.", "Faarrel"],
  ["luciaans", "Lucia Paws", "Buka banyak pane, tidur di salah satunya.", "Lucians K."],
  ["NoviHe", "NoviNyan", "Ngurus data sebelum balik ke desktop Nyandows.", "Novi Herlambang"],
  ["ScaredChallenger", "ScaredyCat", "Kaget tiap ada warning, langsung dibenerin.", "Chandra Adi", "RequiemFrost"]
];
const memberUrl = handle => "https://github.com/" + handle;

export function findHytamMembers(keyword) {
  const query = keyword.replace(/^@|\.$/g, "");
  if (!query) return [];
  return members
    .filter(([handle, title, , realName, ...profileAliases]) =>
      [handle, title, realName, ...profileAliases].some(value => value.toLowerCase().includes(query))
    )
    .map(([handle, title, description]) => ({ url: memberUrl(handle), title, description }));
}
const memberUsage = [["69.4", "18.2"], ["88.1", "24.5"], ["42.0", "15.8"], ["12.5", "9.4"], ["77.7", "21.0"], ["55.3", "16.6"], ["91.2", "27.3"], ["38.9", "14.1"], ["64.0", "19.5"]];

export const hytamPage = String.raw`<article class="hytam-terminal" aria-label="Terminal HYTAM-TECH">
  <div class="hytam-terminal-body">
    <section data-hytam-pane="home">
    <div class="hytam-home-copy">
    <p class="hytam-prompt">tamu@nyandows:~$ ssh hytam-nyan</p>
        <h1>HYTAM-TECH</h1>
        <p class="hytam-tagline">Nyan on TOP!</p>
        <p>Selamat datang di markas. Build jalan, kucing tidur di atas keyboard.</p>
    <nav class="hytam-menu" aria-label="Menu markas" hidden>
      ${[
        ["members", "Kenalan dengan penghuni markas."],
        ["repos", "Lihat proyek di rak build."],
        ["about", "Kenapa server ini mengeong?"],
        ["gallery", "Album kucing ASCII."],
        ["contribute", "Kirim ide buat markas."]
      ].map(([pane, description], index) => `<div><button type="button" data-hytam-open="${pane}">${index + 1}:${pane}</button><span>${description}</span></div>`).join("")}
    </nav>
    <div class="hytam-status">
      <p class="hytam-prompt">tamu@nyandows:~$ status</p>
      <dl>
        <div><dt>shell</dt><dd>nyanmux</dd></div>
        <div><dt>stack</dt><dd>Rust + kumis</dd></div>
        <div><dt>status</dt><dd><strong>[ OK ]</strong> siap mengeong</dd></div>
      </dl>
    </div>
    </div>
      <div class="hytam-art">
        <pre class="hytam-cat" role="img" aria-label="Ilustrasi kucing dari karakter Braille">
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⡀⠀⠀⠀⠀⠀⠄
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⡿⠇⠀⠀⠀⠀⢻⡄
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡇⠀⠀⠀⠀⡸⣞⡇
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠃⠀⠀⠀⢀⣧⢿⣽⡀
⠀⢴⣿⠆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⠀⠀⠀⠀⣼⣞⡿⣞⡅
⠀⠀⠈⠓⢤⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣾⠀⠀⠀⣰⣟⢾⣽⢫⡿
⠀⠀⠀⠀⠀⠙⢦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣠⢤⣶⡻⣞⣿⣺⢯⣽⣳⡀
⢠⣄⡀⠀⠀⠀⠀⠙⢦⡀⠀⠀⠀⠀⣀⣠⣤⣿⣽⣻⢾⣽⣷⣾⣽⣻⣞⣷⣳⡄
⠈⢻⣿⣶⣄⡀⠀⠀⠀⣉⣲⣴⢶⣞⡿⣽⣞⡷⣯⢿⡽⣞⣿⠟⠋⠁⠉⠈⠳⣟⣆
⠀⠀⢻⣿⣿⣿⣿⢶⣾⣿⡽⣯⣟⡾⣽⡷⣯⣟⡽⡾⣽⡯⠁⠀⠀⠀⠀⠀⠀⢮⣭⣦⡀
⠀⠀⠉⢞⣿⣿⢯⡿⣿⣯⣟⣷⣯⢿⣳⣟⡷⣽⣼⣻⣽⠀⠀⠀⠀⠀⠀⠀⢀⣼⡯⡗⠋⠤
⠀⠀⠀⢾⣿⣿⣯⣽⣾⣿⣾⣗⡿⣯⡷⣯⣟⡷⣞⣼⣿⣀⠀⠀⠀⠀⢀⣠⡿⣏⡗⠈⠐⠈⠅
⠀⠀⢀⣼⠛⠏⠉⠉⠽⢟⢿⣿⣿⣿⣿⣷⣻⢾⡽⣞⡷⠄⡹⣶⢿⣻⢿⣻⡽⢯⣼⢦⠶⠁⠈
⠀⠀⣸⣯⠇⠀⠀⠀⠀⠀⠁⣽⣿⣿⣿⣷⣯⣿⣽⣛⡦⠀⠀⢩⣿⣹⢯⣷⢻⣟⠺⢣⡖⣘⠤⠓
⠀⠀⢈⣿⡃⠁⠀⠀⠀⢀⣤⣾⣟⢿⣻⣿⣿⣟⡾⣽⡳⠄⠎⢳⣯⢯⣟⡾⢯⣞⣯⣓⠉⢀⠀⠀⡄⢢⡀
⠀⠀⣸⣷⣷⣶⣳⣶⣺⣿⣿⣳⢯⣟⣿⣿⣳⢯⠛⠅⠃⠀⠀⣴⣿⡿⣬⢶⠾⠙⣊⣥⠾⡒⠊⢁⢠⠣⣌
⠀⠀⢺⡽⣾⡽⣯⣟⣿⡿⣯⣿⣿⣾⢿⣿⠳⢏⣈⢠⠀⠀⣰⢿⡿⣽⣉⡶⠌⠋⠉⣀⡀⠁⠀⠀⠀⣘⡐⣂
⠀⠀⠘⣽⣳⣟⣳⣟⣾⣽⣿⣿⣿⣿⣿⣦⣜⡻⡽⠆⠧⣴⡟⣯⢟⡳⣭⠲⠄⠐⠀⠀⠀⠈⠁⠉⠑⢊⡕⢃⠄
⠀⠀⠀⠹⣿⣾⣿⣯⣿⣾⣿⣿⣿⣿⣿⣿⣿⣿⣾⢧⠀⠹⠾⡵⡞⡽⢢⣃⠐⠀⠀⠄⡐⠀⠀⠀⡘⢦⠘⣌
⠀⠀⠀⠐⠹⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⢯⡏⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⠒⡈⠀⡀⠄⡑⠢⣉⠴⣈⣆
⠀⠀⠀⠀⠀⣀⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⢯⣏⡴⣶⣵⣢⢤⢠⡀⡄⢠⠐⡰⢌⡱⠀⡁⡀⠆⡥⠆⡥⣛⡽⣾
⠀⠀⡀⠔⠉⠀⠀⢽⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣼⣻⢷⣯⡽⣞⣷⣻⡼⣡⢋⡔⠣⠜⡐⢐⠠⡓⣤⣙⣲⣽⣻⢷
⠀⠀⠀⠀⠀⠀⠀⠘⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⡿⣽⣞⣷⣻⡴⣣⢜⡱⣊⡕⣊⠠⡙⡰⣭⢷⣯⣿⢿</pre>
      </div>
    </section>
    <section data-hytam-pane="members">
      <p class="hytam-prompt">tamu@nyandows:~$ htop -u penghuni-markas</p>
      <h2>Penghuni Markas</h2>
      <label class="hytam-member-filter" hidden>grep: <input type="search" placeholder="Cari nama, handle, atau aktivitas" autocomplete="off"></label>
      <div class="hytam-member-table">
        <table>
          <caption>${members.length} member · CPU dan MEM simulasi</caption>
          <thead><tr><th scope="col">PID</th><th scope="col">USER</th><th scope="col">CPU%</th><th scope="col">MEM%</th><th scope="col">COMMAND</th></tr></thead>
          <tbody>
            ${members.map(([handle, name, description], index) => `<tr>
              <td>${1001 + index}</td>
              <th scope="row"><a href="${memberUrl(handle)}" target="_blank" rel="noopener noreferrer">${name} ↗<small>@${handle}</small></a></th>
              <td>${memberUsage[index][0]}%</td>
              <td>${memberUsage[index][1]}%</td>
              <td>${description}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <p class="hytam-members-empty" role="status" hidden>Member tidak ditemukan.</p>
    </section>
    <section data-hytam-pane="repos">
      <p class="hytam-prompt">tamu@nyandows:~$ ls ~/repos</p>
      <h2>Rak Proyek</h2>
      <ul class="hytam-list">
        <li><strong>nyanmux</strong><span>Terminal markas yang sedang kamu buka.</span></li>
        <li><strong>paw-checker</strong><span>Proyek fiktif untuk mendeteksi kaki di atas keyboard.</span></li>
        <li><a href="https://github.com/Hytam-Tech" target="_blank" rel="noopener noreferrer">Hytam Tech di GitHub ↗</a><span>Repositori komunitas asli.</span></li>
      </ul>
    </section>
    <section data-hytam-pane="about">
      <p class="hytam-prompt">tamu@nyandows:~$ cat ABOUT.md</p>
      <h2>Tentang Markas</h2>
      <p>HYTAM-TECH adalah parodi terminal Hytam Tech di dalam Nyanfox. Markas ini pakai kucing ASCII, proyek fiktif, dan perintah yang berjalan di browser.</p>
      <p>Ketik <code>help</code> di terminal untuk melihat perintah.</p>
    </section>
    <section data-hytam-pane="gallery">
      <p class="hytam-prompt">tamu@nyandows:~$ ls ~/gallery</p>
      <h2>Galeri ASCII</h2>
      <div class="hytam-gallery">
        <figure><pre aria-hidden="true"> /\_/\
( -.- )
 /   \  zZ</pre><figcaption>Jaga malam</figcaption></figure>
        <figure><pre aria-hidden="true"> /\_/\
( o.o )
|_____|
 \___/</pre><figcaption>Inspeksi kardus</figcaption></figure>
        <figure><pre aria-hidden="true"> /\_/\
( &gt;.&lt; )
 /| |\
 [ESC]</pre><figcaption>Build gagal</figcaption></figure>
      </div>
    </section>
    <section data-hytam-pane="contribute">
      <p class="hytam-prompt">tamu@nyandows:~$ cat CONTRIBUTING.md</p>
      <h2>Ikut Kontribusi</h2>
      <p>Punya gambar kucing ASCII atau ide perintah? Mulai dari satu sketsa yang tetap terbaca di terminal kecil.</p>
      <p>Untuk kontribusi ke komunitas asli, lihat petunjuk di <a href="https://hytamtech.web.id/contribute" target="_blank" rel="noopener noreferrer">situs Hytam Tech ↗</a>.</p>
    </section>
  </div>
  <form class="hytam-command" hidden>
    <label>tamu@nyandows:~$ <input aria-label="Perintah terminal" placeholder="help" autocomplete="off" spellcheck="false"></label>
    <button type="submit">Jalankan</button>
    <output aria-live="polite"></output>
  </form>
  <footer class="hytam-session">
    <span>[nyan]</span>
    <nav class="hytam-tabs" aria-label="Panel terminal" hidden>${paneButtons}</nav>
    <button type="button" data-hytam-command hidden aria-expanded="false">[:] Perintah</button>
    <span>Parodi · <a href="https://hytamtech.web.id/" target="_blank" rel="noopener noreferrer">Situs asli ↗</a></span>
  </footer>
</article>`;

export function mountHytam(page) {
  page.innerHTML = hytamPage;
  const terminal = page.querySelector(".hytam-terminal");
  const body = terminal.querySelector(".hytam-terminal-body");
  const sections = terminal.querySelectorAll("[data-hytam-pane]");
  const tabs = terminal.querySelector(".hytam-tabs");
  const form = terminal.querySelector(".hytam-command");
  const input = form.querySelector("input");
  const output = form.querySelector("output");
  const commandButton = terminal.querySelector("[data-hytam-command]");
  const filter = terminal.querySelector(".hytam-member-filter");
  const memberRows = [...terminal.querySelectorAll(".hytam-member-table tbody tr")];
  const emptyMembers = terminal.querySelector(".hytam-members-empty");

  function openPane(pane) {
    sections.forEach(section => { section.hidden = section.dataset.hytamPane !== pane; });
    tabs.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.hytamOpen === pane));
    });
    body.scrollTop = 0;
  }

  function toggleCommand(open) {
    form.hidden = !open;
    commandButton.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else commandButton.focus();
  }

  terminal.querySelector(".hytam-menu").hidden = false;
  filter.hidden = false;
  filter.querySelector("input").addEventListener("input", event => {
    const query = event.target.value.trim().toLowerCase();
    memberRows.forEach(row => { row.hidden = !row.textContent.toLowerCase().includes(query); });
    emptyMembers.hidden = memberRows.some(row => !row.hidden);
  });
  tabs.hidden = false;
  commandButton.hidden = false;
  openPane("home");
  terminal.querySelectorAll("[data-hytam-open]").forEach(button => {
    button.addEventListener("click", () => {
      openPane(button.dataset.hytamOpen);
      if (button.closest(".hytam-menu")) tabs.querySelector('[aria-pressed="true"]').focus();
    });
  });
  commandButton.addEventListener("click", () => toggleCommand(form.hidden));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const command = input.value.trim().toLowerCase();
    if (!command) return;
    input.value = "";
    if (panes.includes(command)) {
      openPane(command);
      output.textContent = "";
    } else {
      output.textContent = command === "help" ? "Panel: " + panes.join(", ") + ". Lainnya: meow, clear."
        : command === "meow" ? "nyaa~"
        : command === "clear" ? ""
        : "Perintah tidak dikenal. Ketik help.";
    }
  });
  terminal.addEventListener("keydown", event => {
    if (event.key === "Escape" && !form.hidden) {
      event.stopPropagation();
      toggleCommand(false);
    } else if (event.key === ":" && !event.target.closest("input") && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      toggleCommand(true);
    }
  });
}
